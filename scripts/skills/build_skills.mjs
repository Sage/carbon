// @ts-check
import path from "node:path";
import fs from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import fg from "fast-glob";
import { JSDoc, Node, Project, SyntaxKind, ts } from "ts-morph";
import sourceFileHasRuntimeExport from "./component-exports.mjs";
import { loadComponentMetadata, toKebabCase } from "./component-metadata.mjs";
import {
  findDeprecatedImport,
  hasNamespaceImportFrom,
  hasStorybookImport,
} from "./example-imports.mjs";
import {
  extractDefaultsFromDeclaration,
  extractDefaultsFromExport,
  getLiteralUnionValues,
} from "./prop-extraction.mjs";
import extractRelatedTypeDeclarations from "./related-types.mjs";
import extractDocumentedControls from "./playground-controls.mjs";
import {
  findDeprecatedSkillPropertyUses,
  findHiddenSkillPropertyUses,
  isHiddenFromSkills,
} from "./skill-visibility.mjs";
import collectStoryDependencies from "./story-dependencies.mjs";

/**
 * @typedef {Object} ComponentCandidate
 * @property {string} name
 * @property {string} [displayName]
 * @property {string} moduleSpecifier
 * @property {string} entryFilePath File whose `name` export is the component.
 */

/**
 * @typedef {Object} PropsDefinition
 * @property {string} name
 * @property {import("ts-morph").InterfaceDeclaration | import("ts-morph").TypeAliasDeclaration} node
 */

/**
 * @typedef {Object} PropInfo
 * @property {string} name
 * @property {string} type
 * @property {boolean} required
 * @property {Array<string | number | boolean> | null} literals
 * @property {string | null} description
 * @property {string | null} defaultValue
 * @property {boolean} deprecated
 * @property {Array<string | number | boolean>} deprecatedValues
 * @property {string | null} deprecationReason
 * @property {string[]} relatedTypeDeclarations
 */

/**
 * @typedef {Object} ComponentData
 * @property {string} name
 * @property {string} importName
 * @property {string} moduleSpecifier
 * @property {PropInfo[]} props
 * @property {boolean} missingPropsInterface
 * @property {string | null} propsInterfaceName
 * @property {"default" | "named"} importStyle
 * @property {boolean} supportsDefaultImport
 * @property {boolean} supportsNamedImport
 * @property {boolean} deprecated
 * @property {string | null} deprecationReason
 */

/**
 * @typedef {Object} StoryEntry
 * @property {string} exportName
 * @property {string} name
 * @property {string | null} argsText
 * @property {string | null} renderText
 * @property {string | null} importsText
 * @property {"csf" | "mdx"} kind
 * @property {string} [source]
 * @property {import("ts-morph").Node[]} [roots]
 * @property {string[]} [dependencies]
 * @property {boolean} [publicImportsResolved]
 * @property {string[]} [documentedControls]
 */

/**
 * @typedef {Object} StoryMeta
 * @property {string | null} title
 * @property {string | null} componentIdentifier
 * @property {string | null} componentModule
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const packageName = "carbon-react";

const checkMode = process.argv.includes("--check");
const metadataStatusMode = process.argv.includes("--metadata-status");
const buildOutputFolder = "lib";
const indexFilePath = path.join(repoRoot, "src", "index.ts");
const skillsRoot = path.join(repoRoot, "skills", "carbon-react");
const componentsOutDir = path.join(skillsRoot, "components");
const examplesOutDir = path.join(skillsRoot, "examples");
const referencesDir = path.join(skillsRoot, "references", "docs");
const componentMetadataDir = path.join(repoRoot, "docs", "component-metadata");
/** @type {Project | undefined} */
let exampleProject;

/** @type {string[]} */
const docsReferenceFiles = [
  "docs/usage.mdx",
  "docs/installation.mdx",
  "docs/recommended-practices.mdx",
  "docs/usage-with-routing.mdx",
  "docs/extending-styles-using-styled-components.mdx",
  "docs/colors.mdx",
  "docs/i18n.mdx",
  "docs/deprecation-migration.mdx",
];

const docsReferenceTargets = docsReferenceFiles.map(
  (relativePath) =>
    `references/docs/${path.basename(relativePath).replace(/\.mdx?$/, ".md")}`,
);

const project = new Project({
  tsConfigFilePath: path.join(repoRoot, "tsconfig.json"),
  skipAddingFilesFromTsConfig: true,
});

project.addSourceFileAtPath(indexFilePath);
project.addSourceFilesAtPaths([
  path.join(repoRoot, "src", "components", "**", "*.ts"),
  path.join(repoRoot, "src", "components", "**", "*.tsx"),
]);

const indexFile = project.getSourceFileOrThrow(indexFilePath);

/** @type {ComponentCandidate[]} */
const componentCandidates = [];

// Scan __next__ directories for upcoming components
const nextComponentFiles = fg.sync(
  [
    "src/components/**/__next__/index.{ts,tsx}",
    "src/components/**/__next__/*.component.{ts,tsx}",
  ],
  {
    cwd: repoRoot,
    absolute: true,
    ignore: ["**/__internal__/**"],
  },
);

for (const filePath of nextComponentFiles) {
  const sourceFile = project.addSourceFileAtPathIfExists(filePath);
  if (!sourceFile) continue;

  const exported = sourceFile.getExportedDeclarations();
  for (const [exportName, declarations] of exported.entries()) {
    if (exportName === "default" || exportName.endsWith("Props")) continue;
    if (!/^[A-Z]/.test(exportName)) continue;

    const relativePath =
      "./" +
      path.relative(path.join(repoRoot, "src"), filePath).replace(/\\/g, "/");
    const rawModuleSpecifier = relativePath
      .replace(/\/index\.(ts|tsx)$/, "")
      .replace(/\.(ts|tsx)$/, "");
    const moduleSpecifier = rawModuleSpecifier.replace(
      /(\/__next__)\/.*\.component$/,
      "$1",
    );

    // Keep original name for props lookup, use display name for output
    componentCandidates.push({
      name: exportName, // Original name for props lookup
      displayName: `${exportName}Next`, // Display name for output files
      moduleSpecifier,
      entryFilePath: filePath,
    });
  }
}

for (const exportDecl of indexFile.getExportDeclarations()) {
  const moduleSpecifier = exportDecl.getModuleSpecifierValue();
  if (!moduleSpecifier || !moduleSpecifier.startsWith("./components/")) {
    continue;
  }

  const namedExports = exportDecl.getNamedExports();
  if (exportDecl.isTypeOnly()) {
    continue;
  }

  // Only treat runtime exports from src/index.ts as components. Type-only
  // exports (Props, handles) would create false component entries.

  for (const namedExport of namedExports) {
    if (namedExport.isTypeOnly()) {
      continue;
    }
    const exportName =
      namedExport.getAliasNode()?.getText() ?? namedExport.getName();
    if (exportName === "default" || exportName.endsWith("Props")) {
      continue;
    }
    if (!/^[A-Z]/.test(exportName)) {
      continue;
    }
    componentCandidates.push({
      name: exportName,
      moduleSpecifier,
      entryFilePath: indexFilePath,
    });
  }
}

const uniqueComponentCandidates =
  dedupeComponentCandidates(componentCandidates);

/** @type {ComponentData[]} */
const componentData = [];
/** @type {Map<string, {modulePath: string, moduleFiles: string[]}>} */
const componentSourceByName = new Map();

for (const candidate of uniqueComponentCandidates) {
  const modulePath = resolveModulePath(
    indexFilePath,
    candidate.moduleSpecifier,
  );
  if (!modulePath) {
    continue;
  }

  const moduleDir = getModuleDir(modulePath);
  const moduleFiles = fg
    .sync(["**/*.{ts,tsx}"], {
      cwd: moduleDir,
      absolute: true,
      ignore: [
        "**/*.spec.*",
        "**/*.test.*",
        "**/*.stories.*",
        "**/*.pw.*",
        "**/*.mdx",
        "**/__internal__/**",
        "**/__next__/**",
      ],
    })
    .sort();

  for (const filePath of moduleFiles) {
    project.addSourceFileAtPathIfExists(filePath);
  }

  const propsName = `${candidate.name}Props`;
  const propsDefinition = resolvePropsDefinition(
    project,
    modulePath,
    moduleFiles,
    propsName,
  );
  // Use ts-morph to follow type re-exports (e.g., AlertProps -> DialogProps)
  // so deprecated components still yield accurate props.
  const defaultsMap = collectDefaultProps(project, moduleFiles, candidate.name);
  // The exported declaration is authoritative, e.g. when its local name differs.
  for (const [key, value] of extractDefaultsFromExport(
    project.getSourceFileOrThrow(candidate.entryFilePath),
    candidate.name,
  )) {
    defaultsMap.set(key, value);
  }
  const hasDefaultExport = moduleHasDefaultExport(project, modulePath);
  const hasNamedExport = moduleHasNamedExport(
    project,
    modulePath,
    candidate.name,
  );
  const defaultMatchesNamedExport =
    hasNamedExport &&
    moduleDefaultMatchesNamedExport(project, modulePath, candidate.name);
  const supportsDefaultImport =
    hasDefaultExport && (!hasNamedExport || defaultMatchesNamedExport);
  const supportsNamedImport = hasNamedExport;
  const importStyle = supportsDefaultImport ? "default" : "named";
  const deprecationInfo = detectDeprecation(
    project,
    modulePath,
    moduleFiles,
    candidate.name,
  );

  // Deprecation can be attached to the component export, its props interface,
  // or a type alias, so we scan multiple nodes in detectDeprecation().

  const props = propsDefinition
    ? extractPropsFromDefinition(propsDefinition, defaultsMap)
    : [];

  componentData.push({
    name: candidate.displayName ?? candidate.name,
    importName: candidate.name,
    moduleSpecifier: candidate.moduleSpecifier,
    props,
    missingPropsInterface: !propsDefinition,
    propsInterfaceName: propsDefinition?.name ?? null,
    importStyle,
    supportsDefaultImport,
    supportsNamedImport,
    deprecated: deprecationInfo.deprecated,
    deprecationReason: deprecationInfo.reason,
    relatedTypeDeclarations: [],
  });
  componentSourceByName.set(candidate.displayName ?? candidate.name, {
    modulePath,
    moduleFiles,
  });
}

const storyDataByComponent = await extractStoryData(project, repoRoot);
const componentMetadata = await loadComponentMetadata(componentMetadataDir);
for (const component of componentData) {
  const relatedTypes = componentMetadata.get(component.name)?.relatedTypes;
  if (!relatedTypes?.length) continue;

  const source = componentSourceByName.get(component.name);
  if (!source) continue;
  component.relatedTypeDeclarations = extractRelatedTypeDeclarations(
    project.getSourceFileOrThrow(source.modulePath),
    relatedTypes,
    new Set(source.moduleFiles),
  );
}
validateMetadataReferences(
  componentMetadata,
  componentData,
  storyDataByComponent,
);

if (metadataStatusMode) {
  const activeComponents = componentData.filter(
    ({ deprecated }) => !deprecated,
  );
  const reviewed = activeComponents
    .filter(({ name }) => componentMetadata.has(name))
    .map(({ name }) => name)
    .sort();
  const pending = activeComponents
    .filter(({ name }) => !componentMetadata.has(name))
    .map(({ name }) => name)
    .sort();
  const deprecated = componentData
    .filter(
      ({ name, deprecated }) => deprecated && !componentMetadata.has(name),
    )
    .map(({ name }) => name)
    .sort();
  await new Promise((resolve) =>
    process.stdout.write(
      `Active components with authored metadata: ${reviewed.length}/${activeComponents.length}\n${reviewed.join("\n")}\n\nPending active review: ${pending.length}/${activeComponents.length}\n${pending.join("\n")}\n\nDeprecated without authored metadata (not required): ${deprecated.length}\n${deprecated.join("\n")}\n`,
      () => resolve(undefined),
    ),
  );
  process.exit(0);
}

/** @type {Array<{path: string, content: string}>} */
const wouldWrite = [];

/** @type {Map<string, "lf" | "crlf">} */
const lineEndingPreferences = !checkMode
  ? await collectLineEndingPreferences([
      componentsOutDir,
      examplesOutDir,
      referencesDir,
      skillsRoot,
    ])
  : new Map();

const skillRootContent = renderSkillRootContent();
wouldWrite.push({
  path: path.join(skillsRoot, "SKILL.md"),
  content: skillRootContent,
});

for (const relativePath of docsReferenceFiles) {
  const sourcePath = path.join(repoRoot, relativePath);
  if (!existsSync(sourcePath)) {
    continue;
  }
  const fileName = path.basename(sourcePath);
  const targetPath = path
    .join(referencesDir, fileName)
    .replace(/\.mdx?$/, ".md");
  const content = await fs.readFile(sourcePath, "utf8");
  wouldWrite.push({
    path: targetPath,
    content: content.replace(/\r\n/g, "\n"),
  });
}

const indexLines = ["# Carbon Component Catalog", "", "## Components", ""];

for (const component of componentData.sort((a, b) =>
  a.name.localeCompare(b.name),
)) {
  const stories = storyDataByComponent.get(component.name) ?? [];
  const metadata = componentMetadata.get(component.name) ?? null;
  const fileName = `${toKebabCase(component.name)}.md`;
  const filePath = path.join(componentsOutDir, fileName);
  const curatedExamples = metadata
    ? (metadata.examples?.map((example) => {
        const story = stories.find(
          (candidate) => candidate.exportName === example.story,
        );
        if (!story) {
          throw new Error(
            `Component metadata for ${component.name} references missing story ${example.story}`,
          );
        }
        const exampleFileName = `${toKebabCase(example.story)}.md`;
        const examplePath = path.join(
          examplesOutDir,
          toKebabCase(component.name),
          exampleFileName,
        );
        wouldWrite.push({
          path: examplePath,
          content: renderExampleMarkdown(component, story),
        });
        return {
          title: story.name,
          description: example.description,
          path: `../examples/${toKebabCase(component.name)}/${exampleFileName}`,
        };
      }) ?? [])
    : [];
  const markdown = renderComponentMarkdown(
    component,
    stories,
    metadata,
    curatedExamples,
  );

  wouldWrite.push({ path: filePath, content: markdown });
  const deprecatedLabel = component.deprecated ? " (deprecated)" : "";
  const summary = metadata ? ` — ${metadata.summary}` : "";
  indexLines.push(
    `- [${component.name}](components/${fileName})${deprecatedLabel}${summary}`,
  );
}

const indexContent = indexLines.join("\n");
wouldWrite.push({
  path: path.join(skillsRoot, "index.md"),
  content: indexContent,
});

if (checkMode) {
  const { hasDiff, diffSummary } = await checkWouldWrite(wouldWrite, {
    componentsOutDir,
    examplesOutDir,
    referencesDir,
  });
  if (hasDiff) {
    // eslint-disable-next-line no-console -- CI output
    console.error(
      "Skills build check failed: files on disk differ from expected output:\n",
    );
    // eslint-disable-next-line no-console -- CI output
    console.error(diffSummary);
    process.exit(1);
  }
  // eslint-disable-next-line no-console -- CI output
  console.log(
    `Check passed: ${componentData.length} component skill files are up to date.`,
  );
} else {
  await fs.rm(componentsOutDir, { recursive: true, force: true });
  await fs.rm(examplesOutDir, { recursive: true, force: true });
  await fs.rm(referencesDir, { recursive: true, force: true });
  for (const { path: filePath, content } of wouldWrite) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const contentToWrite = await applyExistingLineEndingPreference(
      filePath,
      content,
      lineEndingPreferences,
    );
    await fs.writeFile(filePath, contentToWrite, "utf8");
  }
  // eslint-disable-next-line no-console -- Log summary of generated components and output location
  console.log(
    `Generated ${componentData.length} component skill files in ${path.relative(
      repoRoot,
      componentsOutDir,
    )}`,
  );
}

/**
 * Normalize a file path for consistent key lookups across platforms.
 * @param {string} filePath
 * @returns {string}
 */
function normalizePathKey(filePath) {
  return filePath.replace(/\\/g, "/").toLowerCase();
}

/**
 * Collect line ending preferences from existing files in directories.
 * @param {string[]} directories
 * @returns {Promise<Map<string, "lf" | "crlf">>}
 */
async function collectLineEndingPreferences(directories) {
  /** @type {Map<string, "lf" | "crlf">} */
  const preferences = new Map();

  for (const dir of directories) {
    if (!existsSync(dir)) {
      continue;
    }

    const files = await fs.readdir(dir, {
      recursive: true,
      withFileTypes: true,
    });

    for (const file of files) {
      if (!file.isFile()) {
        continue;
      }

      const parentPath = file.parentPath ?? file.path ?? dir;
      const fullPath = path.join(parentPath, file.name);

      try {
        const content = await fs.readFile(fullPath, "utf8");
        const hasLines = content.includes("\r\n");
        const key = normalizePathKey(fullPath);
        preferences.set(key, hasLines ? "crlf" : "lf");
      } catch {
        // Ignore files we can't read
      }
    }
  }

  return preferences;
}

/**
 * Apply existing line ending preference to content.
 * @param {string} filePath
 * @param {string} content
 * @param {Map<string, "lf" | "crlf">} preferences
 * @returns {Promise<string>}
 */
async function applyExistingLineEndingPreference(
  filePath,
  content,
  preferences,
) {
  const key = normalizePathKey(filePath);
  const preference = preferences.get(key);

  // Default to LF for new files or if no preference found
  if (preference === "crlf") {
    return content.replace(/\n/g, "\r\n");
  }

  return content;
}

/**
 * Resolve a module specifier from the index file to an absolute file path.
 * @param {string} indexPath
 * @param {string} moduleSpecifier
 * @returns {string | null}
 */
function resolveModulePath(indexPath, moduleSpecifier) {
  return resolveModulePathFrom(indexPath, moduleSpecifier);
}

/**
 * Resolve a module specifier relative to a base file path.
 * @param {string} baseFilePath
 * @param {string} moduleSpecifier
 * @returns {string | null}
 */
function resolveModulePathFrom(baseFilePath, moduleSpecifier) {
  const basePath = path.resolve(path.dirname(baseFilePath), moduleSpecifier);
  const candidates = [];

  if (existsSync(basePath)) {
    const stats = statSync(basePath);
    if (stats.isFile()) {
      candidates.push(basePath);
    }
  }

  candidates.push(`${basePath}.ts`, `${basePath}.tsx`);
  candidates.push(path.join(basePath, "index.ts"));
  candidates.push(path.join(basePath, "index.tsx"));

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Return the directory for a resolved module path.
 * @param {string} modulePath
 * @returns {string}
 */
function getModuleDir(modulePath) {
  if (existsSync(modulePath)) {
    return modulePath.endsWith(".ts") || modulePath.endsWith(".tsx")
      ? path.dirname(modulePath)
      : modulePath;
  }
  return path.dirname(modulePath);
}

/**
 * Find a type/interface definition by name in a list of files.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string[]} filePaths
 * @param {string} typeName
 * @returns {PropsDefinition | null}
 */
function findTypeDefinitionInFiles(projectInstance, filePaths, typeName) {
  for (const filePath of filePaths) {
    const sourceFile =
      projectInstance.getSourceFile(filePath) ||
      projectInstance.addSourceFileAtPathIfExists(filePath);
    if (!sourceFile) {
      continue;
    }
    const interfaceMatch = sourceFile.getInterface(typeName);
    if (interfaceMatch) {
      return { name: interfaceMatch.getName(), node: interfaceMatch };
    }
    const aliasMatch = sourceFile.getTypeAlias(typeName);
    if (aliasMatch) {
      return { name: aliasMatch.getName(), node: aliasMatch };
    }
  }
  return null;
}

/**
 * Resolve props definition for a component, following type re-exports.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} modulePath
 * @param {string[]} moduleFiles
 * @param {string} propsName
 * @returns {PropsDefinition | null}
 */
function resolvePropsDefinition(
  projectInstance,
  modulePath,
  moduleFiles,
  propsName,
) {
  const directMatch = findTypeDefinitionInFiles(
    projectInstance,
    moduleFiles,
    propsName,
  );
  if (directMatch) {
    return directMatch;
  }

  // Props are sometimes re-exported from another module; follow the type-only
  // export to locate the real definition.

  const entryFile =
    projectInstance.getSourceFile(modulePath) ||
    projectInstance.addSourceFileAtPathIfExists(modulePath);
  if (!entryFile) {
    return null;
  }

  // Follow the public export binding first. This handles aliased re-exports
  // such as `export type { StyledImageProps as ImageProps }`, where the public
  // type name does not exist as a declaration in the component module.
  const exportedDeclarations =
    entryFile.getExportedDeclarations().get(propsName) ?? [];
  for (const declaration of exportedDeclarations) {
    if (
      declaration.isKind(SyntaxKind.InterfaceDeclaration) ||
      declaration.isKind(SyntaxKind.TypeAliasDeclaration)
    ) {
      return { name: propsName, node: declaration };
    }
  }

  for (const exportDecl of entryFile.getExportDeclarations()) {
    if (!exportDecl.isTypeOnly()) {
      continue;
    }
    const moduleSpecifier = exportDecl.getModuleSpecifierValue();
    if (!moduleSpecifier) {
      continue;
    }
    for (const namedExport of exportDecl.getNamedExports()) {
      const alias = namedExport.getAliasNode()?.getText();
      const exportedName = namedExport.getName();
      if (alias !== propsName && exportedName !== propsName) {
        continue;
      }

      const targetName = alias ? exportedName : propsName;
      const resolved = resolveModulePathFrom(modulePath, moduleSpecifier);
      if (!resolved) {
        continue;
      }
      const targetFiles = fg
        .sync(["**/*.{ts,tsx}"], {
          cwd: getModuleDir(resolved),
          absolute: true,
          ignore: [
            "**/*.spec.*",
            "**/*.test.*",
            "**/*.stories.*",
            "**/*.pw.*",
            "**/*.mdx",
            "**/__internal__/**",
            "**/__next__/**",
          ],
        })
        .sort();

      const resolvedDefinition = findTypeDefinitionInFiles(
        projectInstance,
        targetFiles,
        targetName,
      );
      if (resolvedDefinition) {
        return resolvedDefinition;
      }
    }
  }

  return null;
}

/**
 * Determine if a module has a default export.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} modulePath
 * @returns {boolean}
 */
function moduleHasDefaultExport(projectInstance, modulePath) {
  const sourceFile =
    projectInstance.getSourceFile(modulePath) ||
    projectInstance.addSourceFileAtPathIfExists(modulePath);
  if (!sourceFile) {
    return false;
  }
  if (sourceFile.getDefaultExportSymbol()) {
    return true;
  }
  const exportAssignment = sourceFile
    .getExportAssignments()
    .find((assignment) => !assignment.isExportEquals());
  return Boolean(exportAssignment);
}

/**
 * Determine whether a module exposes a named runtime binding.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} modulePath
 * @param {string} exportName
 * @returns {boolean}
 */
function moduleHasNamedExport(projectInstance, modulePath, exportName) {
  const sourceFile =
    projectInstance.getSourceFile(modulePath) ||
    projectInstance.addSourceFileAtPathIfExists(modulePath);
  return sourceFile
    ? sourceFileHasRuntimeExport(sourceFile, exportName)
    : false;
}

/**
 * Determine whether a module's default and named exports resolve to the same
 * runtime declaration, in which case the conventional default import is valid.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} modulePath
 * @param {string} exportName
 * @returns {boolean}
 */
function moduleDefaultMatchesNamedExport(
  projectInstance,
  modulePath,
  exportName,
) {
  const sourceFile =
    projectInstance.getSourceFile(modulePath) ||
    projectInstance.addSourceFileAtPathIfExists(modulePath);
  if (!sourceFile) return false;

  const exported = sourceFile.getExportedDeclarations();
  const defaultDeclarations = exported.get("default") ?? [];
  const namedDeclarations = exported.get(exportName) ?? [];
  const declarationKey = (/** @type {import("ts-morph").Node} */ declaration) =>
    `${declaration.getSourceFile().getFilePath()}:${declaration.getStart()}:${declaration.getKind()}`;
  const namedKeys = new Set(namedDeclarations.map(declarationKey));

  return defaultDeclarations.some((declaration) =>
    namedKeys.has(declarationKey(declaration)),
  );
}

/**
 * Extract prop metadata from a props definition, including defaults and deprecations.
 * @param {PropsDefinition} propsDefinition
 * @param {Map<string, string>} defaultsMap
 * @returns {PropInfo[]}
 */
function extractPropsFromDefinition(propsDefinition, defaultsMap) {
  const type = propsDefinition.node.getType();
  return type
    .getProperties()
    .filter((symbol) => !shouldExcludePropSymbol(symbol))
    .map((symbol) => {
      const declaration = symbol
        .getDeclarations()
        .find(
          (decl) =>
            decl.isKind(SyntaxKind.PropertySignature) ||
            decl.isKind(SyntaxKind.PropertyDeclaration),
        );
      const propType = declaration
        ? declaration.getType()
        : symbol.getTypeAtLocation(propsDefinition.node);
      const literals = getLiteralUnionValues(propType);
      const jsDocs = declaration?.getJsDocs?.() ?? [];
      const description = jsDocs
        .map((doc) => doc.getDescription().trim())
        .filter(Boolean)
        .join(" ");
      const deprecationInfo = getDeprecationFromJsDocs(jsDocs);
      const required = declaration?.isKind(SyntaxKind.PropertySignature)
        ? !declaration.hasQuestionToken()
        : true;

      const resolvedText = propType.getText(
        declaration ?? propsDefinition.node,
      );
      const typeNode = declaration?.getTypeNode?.();
      const typeText = (
        resolvedText.includes("import(") && typeNode
          ? typeNode.getText()
          : resolvedText
      )
        .replace(/\s+/g, " ")
        .trim();
      const deprecatedValues = extractDeprecatedLiteralValues(
        deprecationInfo.reason,
        literals,
        typeText,
      );

      return {
        name: symbol.getName(),
        type: typeText,
        required,
        literals,
        description: description || null,
        defaultValue: defaultsMap.get(symbol.getName()) ?? null,
        deprecated: deprecationInfo.deprecated && !deprecatedValues.length,
        deprecatedValues,
        deprecationReason: deprecationInfo.reason,
      };
    });
}

/**
 * Some existing JSDoc uses @deprecated on a prop to describe one deprecated
 * literal rather than the whole prop. Preserve that distinction in the skill.
 *
 * @param {string | null} reason
 * @param {Array<string | number | boolean> | null} literals
 * @param {string} typeText
 * @returns {Array<string | number | boolean>}
 */
function extractDeprecatedLiteralValues(reason, literals, typeText) {
  if (!reason) return [];
  const deprecatedClause = reason.match(
    /^(.*?)(?:\bis\s+deprecated\b|\bare\s+deprecated\b)/i,
  )?.[1];
  if (!deprecatedClause) return [];
  const mentionedValues = [...deprecatedClause.matchAll(/`([^`]+)`/g)].map(
    (match) => match[1],
  );
  const candidates = literals?.length ? literals : mentionedValues;
  return candidates.filter((literal) => {
    if (!deprecatedClause.includes(`\`${String(literal)}\``)) return false;
    const value = String(literal);
    return (
      typeText.includes(`"${value}"`) ||
      typeText.includes(`'${value}'`) ||
      typeText.split(/\s*\|\s*/).includes(value)
    );
  });
}

/**
 * Determine whether a prop symbol should be excluded from generated docs.
 * @param {import("ts-morph").Symbol} symbol
 * @returns {boolean}
 */
function shouldExcludePropSymbol(symbol) {
  const declarations = symbol
    .getDeclarations()
    .filter(
      (declaration) =>
        declaration.isKind(SyntaxKind.PropertySignature) ||
        declaration.isKind(SyntaxKind.PropertyDeclaration),
    );

  if (!declarations.length) {
    return false;
  }

  // Only exclude when every contributing declaration is explicitly internal/private.
  // This avoids removing public props that share a symbol across legacy and internal types.
  return declarations.every((declaration) => {
    const jsDocs = getJsDocsFromNode(declaration);
    return isHiddenFromSkills(declaration) || hasExcludedVisibilityTag(jsDocs);
  });
}

/**
 * Detect JSDoc visibility tags that should hide a prop from generated docs.
 * @param {import("ts-morph").JSDoc[]} jsDocs
 * @returns {boolean}
 */
function hasExcludedVisibilityTag(jsDocs) {
  for (const doc of jsDocs) {
    for (const tag of doc.getTags()) {
      const tagName = tag.getTagName().toLowerCase();
      if (
        tagName === "private" ||
        tagName === "ignore" ||
        tagName === "internal" ||
        tagName === "hidden"
      ) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Collect default prop values from destructured parameters and defaultProps.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string[]} filePaths
 * @param {string} componentName
 * @returns {Map<string, string>}
 */
function collectDefaultProps(projectInstance, filePaths, componentName) {
  const defaults = new Map();

  for (const filePath of filePaths) {
    const sourceFile =
      projectInstance.getSourceFile(filePath) ||
      projectInstance.addSourceFileAtPathIfExists(filePath);
    if (!sourceFile) {
      continue;
    }

    const defaultExportSymbol = sourceFile.getDefaultExportSymbol();
    if (defaultExportSymbol) {
      const declarations = defaultExportSymbol.getDeclarations();
      for (const declaration of declarations) {
        const defaultsFromDeclaration =
          extractDefaultsFromDeclaration(declaration);
        for (const [key, value] of defaultsFromDeclaration.entries()) {
          defaults.set(key, value);
        }
      }
    }

    const namedFunction = sourceFile
      .getFunctions()
      .find((fn) => fn.getName() === componentName);
    if (namedFunction) {
      const defaultsFromDeclaration =
        extractDefaultsFromDeclaration(namedFunction);
      for (const [key, value] of defaultsFromDeclaration.entries()) {
        defaults.set(key, value);
      }
    }

    const namedVariable = sourceFile
      .getVariableDeclarations()
      .find((decl) => decl.getName() === componentName);
    if (namedVariable) {
      const defaultsFromDeclaration =
        extractDefaultsFromDeclaration(namedVariable);
      for (const [key, value] of defaultsFromDeclaration.entries()) {
        defaults.set(key, value);
      }
    }

    const assignments = sourceFile.getDescendantsOfKind(
      SyntaxKind.BinaryExpression,
    );
    for (const assignment of assignments) {
      const left = assignment.getLeft();
      const right = assignment.getRight();
      if (!right || !right.isKind(SyntaxKind.ObjectLiteralExpression)) {
        continue;
      }

      if (!left.isKind(SyntaxKind.PropertyAccessExpression)) {
        continue;
      }

      const expressionText = left.getExpression().getText();
      const nameText = left.getName();
      if (expressionText !== componentName || nameText !== "defaultProps") {
        continue;
      }

      for (const prop of right.getProperties()) {
        if (!prop.isKind(SyntaxKind.PropertyAssignment)) {
          continue;
        }
        const propName = prop.getName();
        const initializer = prop.getInitializer();
        if (initializer) {
          defaults.set(propName, initializer.getText());
        }
      }
    }
  }

  return defaults;
}

/**
 * Extract story data from CSF and MDX files for usage examples.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} rootDir
 * @returns {Promise<Map<string, StoryEntry[]>>}
 */
async function extractStoryData(projectInstance, rootDir) {
  const storyFiles = fg
    .sync(
      [
        "src/**/*.stories.@(js|jsx|ts|tsx)",
        "docs/**/*.stories.@(js|jsx|ts|tsx)",
      ],
      { cwd: rootDir, absolute: true },
    )
    .sort();
  const mdxFiles = fg
    .sync(["src/**/*.mdx", "docs/**/*.mdx"], {
      cwd: rootDir,
      absolute: true,
    })
    .sort();

  /** @type {Map<string, StoryEntry[]>} */
  const storyMap = new Map();

  for (const filePath of storyFiles) {
    const sourceFile =
      projectInstance.getSourceFile(filePath) ||
      projectInstance.addSourceFileAtPathIfExists(filePath);
    if (!sourceFile) {
      continue;
    }

    const meta = extractStoryMeta(sourceFile);
    const stories = extractStoryExports(sourceFile);
    const componentName = inferComponentName(meta, filePath, rootDir);

    if (!componentName) {
      continue;
    }

    const existing = storyMap.get(componentName) ?? [];
    for (const story of stories) {
      existing.push({
        ...story,
        source: path.relative(rootDir, filePath),
      });
    }
    storyMap.set(componentName, existing);
  }

  const storiesBySource = new Map();
  for (const stories of storyMap.values()) {
    for (const story of stories) {
      storiesBySource.set(`${story.source}:${story.exportName}`, story);
    }
  }

  for (const filePath of mdxFiles) {
    if (!filePath.replace(/\\/g, "/").includes("/src/components/")) {
      continue;
    }
    const componentName = inferComponentNameFromPath(filePath, rootDir);
    if (!componentName) {
      continue;
    }
    const content = await fs.readFile(filePath, "utf8");
    for (const { module, story, names } of extractDocumentedControls(content)) {
      const storyPath = resolveModulePathFrom(filePath, module);
      if (!storyPath) continue;
      const entry = storiesBySource.get(
        `${path.relative(rootDir, storyPath)}:${story}`,
      );
      if (entry)
        entry.documentedControls = [
          ...new Set([...(entry.documentedControls ?? []), ...names]),
        ];
    }
    const examples = extractMdxExamples(content.replace(/\r\n/g, "\n"));
    if (!examples.length) {
      continue;
    }
    const existing = storyMap.get(componentName) ?? [];
    for (const example of examples) {
      existing.push({
        exportName: example.name,
        name: example.name,
        argsText: example.code,
        renderText: null,
        importsText: null,
        source: path.relative(rootDir, filePath),
        kind: "mdx",
      });
    }
    storyMap.set(componentName, existing);
  }

  return storyMap;
}

/**
 * Extracts story metadata from a source file by looking for the default export and analyzing its structure to find properties like "title" and "component". It resolves any references to identifiers or imported modules to determine the associated component information. The function returns an object containing the extracted metadata.
 * @param {import("ts-morph").SourceFile} sourceFile
 * @returns {StoryMeta}
 */
function extractStoryMeta(sourceFile) {
  const exportAssignment = sourceFile
    .getExportAssignments()
    .find((assignment) => !assignment.isExportEquals());
  if (!exportAssignment) {
    return { title: null, componentIdentifier: null, componentModule: null };
  }

  const expression = exportAssignment.getExpression();
  const objectLiteral = resolveObjectLiteral(expression, sourceFile);
  if (!objectLiteral) {
    return { title: null, componentIdentifier: null, componentModule: null };
  }

  const titleProp = objectLiteral.getProperty("title");
  const title = titleProp?.isKind(SyntaxKind.PropertyAssignment)
    ? getStringLiteralValue(titleProp.getInitializer())
    : null;

  const componentProp = objectLiteral.getProperty("component");
  const componentIdentifier = componentProp?.isKind(
    SyntaxKind.PropertyAssignment,
  )
    ? getIdentifierText(componentProp.getInitializer())
    : null;

  const componentModule = componentIdentifier
    ? resolveImportModule(sourceFile, componentIdentifier)
    : null;

  return { title, componentIdentifier, componentModule };
}

/**
 * Extracts story exports from a source file by looking for exported functions and variables, as well as any associated story metadata such as story names and args. It returns an array of story entries with the extracted information.
 * @param {import("ts-morph").SourceFile} sourceFile
 * @returns {StoryEntry[]}
 */
function extractStoryExports(sourceFile) {
  /** @type {StoryEntry[]} */
  const stories = [];
  const exported = sourceFile.getExportedDeclarations();
  const storyNameOverrides = new Map();
  const storyArgsOverrides = new Map();

  const assignments = sourceFile.getDescendantsOfKind(
    SyntaxKind.BinaryExpression,
  );
  for (const assignment of assignments) {
    const left = assignment.getLeft();
    const right = assignment.getRight();
    if (!left.isKind(SyntaxKind.PropertyAccessExpression) || !right) {
      continue;
    }
    const targetName = left.getExpression().getText();
    const propertyName = left.getName();
    if (propertyName === "storyName") {
      const value = getStringLiteralValue(right);
      if (value) {
        storyNameOverrides.set(targetName, value);
      }
    }
    if (
      propertyName === "args" &&
      right.isKind(SyntaxKind.ObjectLiteralExpression)
    ) {
      storyArgsOverrides.set(targetName, right);
    }
  }

  for (const [exportName, declarations] of exported.entries()) {
    if (exportName === "default") {
      continue;
    }

    for (const declaration of declarations) {
      if (declaration.isKind(SyntaxKind.FunctionDeclaration)) {
        const renderText = declaration.getText();
        stories.push({
          exportName,
          name: storyNameOverrides.get(exportName) ?? exportName,
          argsText: storyArgsOverrides.get(exportName)?.getText() ?? null,
          renderText,
          importsText: extractRelevantImports(sourceFile, [renderText]),
          roots: [
            declaration,
            ...[storyArgsOverrides.get(exportName)].filter(Boolean),
          ],
          kind: "csf",
        });
        continue;
      }

      if (!declaration.isKind(SyntaxKind.VariableDeclaration)) {
        continue;
      }

      const initializer = declaration.getInitializer();
      if (!initializer) {
        continue;
      }

      if (initializer.isKind(SyntaxKind.ObjectLiteralExpression)) {
        // CSF object style: export const Story = { args, render }
        const argsProperty = initializer.getProperty("args");
        const renderProperty = initializer.getProperty("render");
        const argsText = argsProperty?.isKind(SyntaxKind.PropertyAssignment)
          ? (argsProperty.getInitializer()?.getText() ?? null)
          : (storyArgsOverrides.get(exportName)?.getText() ?? null);
        const renderText = renderProperty?.isKind(SyntaxKind.PropertyAssignment)
          ? (renderProperty.getInitializer()?.getText() ?? null)
          : null;

        stories.push({
          exportName,
          name: storyNameOverrides.get(exportName) ?? exportName,
          argsText,
          renderText,
          importsText: extractRelevantImports(sourceFile, [
            argsText,
            renderText,
          ]),
          roots: [
            renderProperty
              ?.asKind(SyntaxKind.PropertyAssignment)
              ?.getInitializer(),
            argsProperty
              ?.asKind(SyntaxKind.PropertyAssignment)
              ?.getInitializer() ?? storyArgsOverrides.get(exportName),
          ].filter((node) => node !== undefined),
          kind: "csf",
        });
        continue;
      }

      if (
        initializer.isKind(SyntaxKind.ArrowFunction) ||
        initializer.isKind(SyntaxKind.FunctionExpression)
      ) {
        // CSF function style: export const Story = () => <Component />
        const renderText = initializer.getText();
        stories.push({
          exportName,
          name: storyNameOverrides.get(exportName) ?? exportName,
          argsText: storyArgsOverrides.get(exportName)?.getText() ?? null,
          renderText,
          importsText: extractRelevantImports(sourceFile, [renderText]),
          roots: [
            initializer,
            ...[storyArgsOverrides.get(exportName)].filter(Boolean),
          ],
          kind: "csf",
        });
      }
    }
  }

  return stories;
}

/**
 * Keep only imports referenced by a generated example. This removes Storybook
 * types, actions and unrelated story setup from the agent-facing snippet.
 *
 * @param {import("ts-morph").SourceFile} sourceFile
 * @param {Array<string | null>} codeParts
 * @returns {string | null}
 */
function extractRelevantImports(sourceFile, codeParts) {
  const code = codeParts.filter(Boolean).join("\n");
  const uses = (/** @type {string} */ identifier) =>
    new RegExp(`\\b${identifier.replace(/[$]/g, "\\$")}\\b`).test(code);
  const imports = [];

  for (const declaration of sourceFile.getImportDeclarations()) {
    const defaultImport = declaration.getDefaultImport()?.getText() ?? null;
    const namespaceImport = declaration.getNamespaceImport()?.getText() ?? null;
    const namedImports = declaration.getNamedImports().filter((namedImport) => {
      const localName =
        namedImport.getAliasNode()?.getText() ?? namedImport.getName();
      return uses(localName);
    });

    const selectedDefault =
      defaultImport && uses(defaultImport) ? defaultImport : null;
    const selectedNamespace =
      namespaceImport && uses(namespaceImport) ? namespaceImport : null;
    if (!selectedDefault && !selectedNamespace && !namedImports.length)
      continue;

    const specifiers = [];
    if (selectedDefault) specifiers.push(selectedDefault);
    if (selectedNamespace) specifiers.push(`* as ${selectedNamespace}`);
    if (namedImports.length) {
      specifiers.push(
        `{ ${namedImports
          .map((namedImport) => {
            const alias = namedImport.getAliasNode()?.getText();
            return alias
              ? `${namedImport.getName()} as ${alias}`
              : namedImport.getName();
          })
          .join(", ")} }`,
      );
    }
    imports.push(
      `import ${specifiers.join(", ")} from ${JSON.stringify(declaration.getModuleSpecifierValue())};`,
    );
  }

  return imports.length ? imports.join("\n") : null;
}

/**
 * Infers the component name associated with a story by checking the story's metadata for a title or component reference, and if those are not available, by analyzing the file path to find the nearest directory that likely corresponds to the component name. The function uses PascalCase formatting for the inferred component name.
 * @param {StoryMeta} meta
 * @param {string} filePath
 * @param {string} rootDir
 * @returns {string | null}
 */
function inferComponentName(meta, filePath, rootDir) {
  if (meta?.title) {
    // Storybook titles are often "Category/Component"; the last segment
    // typically matches the component name in Carbon.
    const lastSegment = meta.title.split("/").pop() ?? "";
    return toPascalCase(lastSegment);
  }

  if (meta?.componentModule) {
    const resolved = resolveModulePath(filePath, meta.componentModule);
    if (resolved && resolved.includes(`${path.sep}components${path.sep}`)) {
      return inferComponentNameFromPath(resolved, rootDir);
    }
  }

  return inferComponentNameFromPath(filePath, rootDir);
}

/**
 * @param {string} filePath
 * @param {string} rootDir
 * @returns {string | null}
 */
function inferComponentNameFromPath(filePath, rootDir) {
  const relative = path.relative(rootDir, filePath);
  const parts = relative.split(path.sep);
  const componentsIndex = parts.indexOf("components");
  if (componentsIndex === -1 || componentsIndex === parts.length - 1) {
    return null;
  }
  const immediateDir = path.basename(path.dirname(filePath));
  if (immediateDir && immediateDir !== "__internal__") {
    return toPascalCase(immediateDir);
  }

  const fallbackFolder = parts[componentsIndex + 1];
  return toPascalCase(fallbackFolder);
}

/**
 * @param {import("ts-morph").Expression | undefined} expression
 * @param {import("ts-morph").SourceFile} sourceFile
 * @returns {import("ts-morph").ObjectLiteralExpression | null}
 */
function resolveObjectLiteral(expression, sourceFile) {
  if (!expression) {
    return null;
  }
  if (expression.isKind(SyntaxKind.ObjectLiteralExpression)) {
    return expression;
  }
  if (expression.isKind(SyntaxKind.Identifier)) {
    const name = expression.getText();
    const variable = sourceFile.getVariableDeclaration(name);
    if (variable) {
      const initializer = variable.getInitializer();
      if (initializer?.isKind(SyntaxKind.ObjectLiteralExpression)) {
        return initializer;
      }
    }
  }
  return null;
}

/**
 * @param {import("ts-morph").Node | undefined} node
 * @returns {string | null}
 */
function getStringLiteralValue(node) {
  if (!node) {
    return null;
  }
  if (node.isKind(SyntaxKind.StringLiteral)) {
    return node.getLiteralValue();
  }
  if (node.isKind(SyntaxKind.NoSubstitutionTemplateLiteral)) {
    return node.getLiteralValue();
  }
  return null;
}

/**
 * @param {import("ts-morph").Node | undefined} node
 * @returns {string | null}
 */
function getIdentifierText(node) {
  if (!node) {
    return null;
  }
  if (node.isKind(SyntaxKind.Identifier)) {
    return node.getText();
  }
  if (node.isKind(SyntaxKind.AsExpression)) {
    return getIdentifierText(node.getExpression());
  }
  if (node.isKind(SyntaxKind.TypeAssertionExpression)) {
    return getIdentifierText(node.getExpression());
  }
  return null;
}

/**
 * Normalizes a JSDoc comment by converting it to a single line and trimming whitespace.
 * @param {import("ts-morph").SourceFile} sourceFile
 * @param {string} identifierName
 * @returns {string | null}
 */
function resolveImportModule(sourceFile, identifierName) {
  for (const importDecl of sourceFile.getImportDeclarations()) {
    const moduleSpecifier = importDecl.getModuleSpecifierValue();
    const defaultImport = importDecl.getDefaultImport();
    if (defaultImport?.getText() === identifierName) {
      return moduleSpecifier;
    }
    const namedImports = importDecl.getNamedImports();
    for (const namedImport of namedImports) {
      const importName = namedImport.getName();
      const alias = namedImport.getAliasNode()?.getText();
      if (importName === identifierName || alias === identifierName) {
        return moduleSpecifier;
      }
    }
  }
  return null;
}

/**
 * Extracts code examples from MDX content by looking for code blocks and returns them as an array of objects containing the example name and code.
 * @param {string} content
 * @returns {Array<{name: string, code: string}>}
 */
function extractMdxExamples(content) {
  const examples = [];
  const codeBlockRegex = /```(?:tsx|jsx|ts|js)?\n([\s\S]*?)```/g;
  let match;
  let index = 1;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const code = match[1]?.trim();
    if (!code) {
      continue;
    }
    examples.push({
      name: `MDX Example ${index}`,
      code,
    });
    index += 1;
  }

  return examples;
}

/**
 * Renders the content for the root skill file.
 * @returns {string}
 */
function renderSkillRootContent() {
  const docsByUse = new Map([
    ["installation.md", "installation and configuration"],
    ["usage.md", "package setup and basic use"],
    ["recommended-practices.md", "project-wide conventions"],
    ["usage-with-routing.md", "routing integration"],
    ["extending-styles-using-styled-components.md", "style extension"],
    ["colors.md", "colours and tokens"],
    ["i18n.md", "translation"],
    ["deprecation-migration.md", "deprecation migration"],
  ]);
  const docsList = docsReferenceTargets
    .map(
      (fileName) =>
        `- \`${fileName}\`: ${docsByUse.get(path.basename(fileName)) ?? "related guidance"}.`,
    )
    .join("\n");
  return `---\nname: carbon-react\ndescription: Use for Carbon React selection and implementation, including imports, props, defaults, deprecations, examples, and guidance.\n---\n\n# Carbon Component Catalog\n\n## Check the installed version\n\nBefore choosing imports, props or examples, check the installed version in the workspace that owns the change, for example with \`npm ls carbon-react --depth=0\`. If dependencies are unavailable, look for the resolved version in that workspace's lockfile. A version range in \`package.json\` is not evidence of an exact installed version.\n\nUse the skill from the matching Carbon release tag where available. If the skill came from an unpinned checkout or a different release, use the installed package's public exports and types, or documentation and skills from the matching release tag, to verify the API. If you cannot verify the version or an API, say so before relying on it.\n\nUse \`index.md\` to select a component, then open its file and only the relevant linked examples.\n\nComponent files combine authored selection guidance with source-derived API details. Curated components link to selected examples; others retain generated Storybook examples.\n\nLoad references only when needed:\n\n${docsList}\n\nBefore finishing, confirm that imports and props match the installed package and that deprecated APIs are either avoided or handled using the migration guidance.\n`;
}

/**
 * Checks that files on disk match the expected content. Returns diffs for CI.
 * @param {Array<{path: string, content: string}>} wouldWrite
 * @param {{componentsOutDir: string, examplesOutDir: string, referencesDir: string}} outputDirs
 * @returns {Promise<{hasDiff: boolean, diffSummary: string}>}
 */
async function checkWouldWrite(
  wouldWrite,
  { componentsOutDir, examplesOutDir, referencesDir },
) {
  /** @type {string[]} */
  const diffs = [];
  const expectedPaths = new Set(wouldWrite.map((w) => w.path));

  for (const { path: filePath, content } of wouldWrite) {
    let existing;
    try {
      existing = await fs.readFile(filePath, "utf8");
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "code" in err &&
        err?.code === "ENOENT"
      ) {
        diffs.push(`  Missing: ${path.relative(repoRoot, filePath)}`);
        continue;
      }
      throw err;
    }
    if (existing.replace(/\r\n/g, "\n") !== content.replace(/\r\n/g, "\n")) {
      diffs.push(`  Modified: ${path.relative(repoRoot, filePath)}`);
    }
  }

  for (const dir of [componentsOutDir, examplesOutDir, referencesDir]) {
    if (!existsSync(dir)) {
      continue;
    }
    const entries = await fs.readdir(dir, {
      recursive: true,
      withFileTypes: true,
    });
    for (const entry of entries) {
      if (!entry.isFile()) {
        continue;
      }
      const parentPath = entry.parentPath ?? entry.path ?? dir;
      const fullPath = path.join(parentPath, entry.name);
      if (!expectedPaths.has(fullPath)) {
        diffs.push(`  Extra: ${path.relative(repoRoot, fullPath)}`);
      }
    }
  }

  return {
    hasDiff: diffs.length > 0,
    diffSummary: diffs.join("\n"),
  };
}

/**
 * Detect deprecation markers on component declarations and types.
 * @param {import("ts-morph").Project} projectInstance
 * @param {string} modulePath
 * @param {string[]} moduleFiles
 * @param {string} componentName
 * @returns {{deprecated: boolean, reason: string | null}}
 */
function detectDeprecation(
  projectInstance,
  modulePath,
  moduleFiles,
  componentName,
) {
  /** @type {import("ts-morph").Node[]} */
  const candidates = [];

  const entryFile =
    projectInstance.getSourceFile(modulePath) ||
    projectInstance.addSourceFileAtPathIfExists(modulePath);
  if (entryFile) {
    const defaultExportSymbol = entryFile.getDefaultExportSymbol();
    if (defaultExportSymbol) {
      candidates.push(...defaultExportSymbol.getDeclarations());
    }
  }

  for (const filePath of moduleFiles) {
    const sourceFile =
      projectInstance.getSourceFile(filePath) ||
      projectInstance.addSourceFileAtPathIfExists(filePath);
    if (!sourceFile) {
      continue;
    }

    const namedFunction = sourceFile
      .getFunctions()
      .find((fn) => fn.getName() === componentName);
    if (namedFunction) {
      candidates.push(namedFunction);
    }

    const namedClass = sourceFile
      .getClasses()
      .find((decl) => decl.getName() === componentName);
    if (namedClass) {
      candidates.push(namedClass);
    }

    const namedVariable = sourceFile
      .getVariableDeclarations()
      .find((decl) => decl.getName() === componentName);
    if (namedVariable) {
      candidates.push(namedVariable);
      const variableStatement = namedVariable.getVariableStatement();
      if (variableStatement) {
        // Some components place @deprecated on the export const statement.
        candidates.push(variableStatement);
      }
    }

    const namedInterface = sourceFile.getInterface(componentName);
    if (namedInterface) {
      candidates.push(namedInterface);
    }

    const namedTypeAlias = sourceFile.getTypeAlias(componentName);
    if (namedTypeAlias) {
      candidates.push(namedTypeAlias);
    }

    const propsInterface = sourceFile.getInterface(`${componentName}Props`);
    if (propsInterface) {
      candidates.push(propsInterface);
    }

    const propsTypeAlias = sourceFile.getTypeAlias(`${componentName}Props`);
    if (propsTypeAlias) {
      candidates.push(propsTypeAlias);
    }
  }

  for (const candidate of candidates) {
    const jsDocs = getJsDocsFromNode(candidate);
    for (const doc of jsDocs) {
      for (const tag of doc.getTags()) {
        if (tag.getTagName() === "deprecated") {
          const comment = normalizeJsDocComment(tag.getComment());
          const docComment = doc.getDescription().trim();
          return {
            deprecated: true,
            reason: comment || docComment || null,
          };
        }
      }
    }
  }

  return { deprecated: false, reason: null };
}

/**
 * Safely read JSDoc arrays from arbitrary nodes.
 * @param {import("ts-morph").Node} node
 * @returns {import("ts-morph").JSDoc[]}
 */
function getJsDocsFromNode(node) {
  if (JSDoc.isJSDocable(node)) {
    return node.getJsDocs();
  }
  return [];
}

/**
 * @param {ReturnType<import("ts-morph").JSDocTag["getComment"]>} comment
 * @returns {string | null}
 */
function normalizeJsDocComment(comment) {
  if (!comment) {
    return null;
  }
  if (typeof comment === "string") {
    return comment.trim() || null;
  }
  if (Array.isArray(comment)) {
    return (
      comment
        .map((part) => part?.getText() ?? "")
        .join("")
        .trim() || null
    );
  }
  return null;
}

/**
 * Extract deprecation metadata from a JSDoc array.
 * @param {import("ts-morph").JSDoc[]} jsDocs
 * @returns {{deprecated: boolean, reason: string | null}}
 */
function getDeprecationFromJsDocs(jsDocs) {
  for (const doc of jsDocs) {
    for (const tag of doc.getTags()) {
      if (tag.getTagName() === "deprecated") {
        const comment = normalizeJsDocComment(tag.getComment());
        const docComment = doc.getDescription().trim();
        return {
          deprecated: true,
          reason: comment || docComment || null,
        };
      }
    }
  }
  return { deprecated: false, reason: null };
}

/**
 * Render a component markdown file with authored guidance and AST-derived API.
 * @param {ComponentData} component
 * @param {StoryEntry[]} stories
 * @param {import("./component-metadata.mjs").ComponentMetadata | null} metadata
 * @param {Array<{title: string, description: string, path: string}>} curatedExamples
 * @returns {string}
 */
function renderComponentMarkdown(
  component,
  stories,
  metadata,
  curatedExamples,
) {
  const frontmatter = [
    "---",
    `name: carbon-component-${toKebabCase(component.name)}`,
    `description: Carbon ${component.name} component props and usage examples.`,
    "---",
    "",
  ].join("\n");

  const lines = [frontmatter, `# ${component.name}`, ""];

  if (metadata) {
    lines.push(metadata.summary, "");
    renderTextList(lines, "When to use", metadata.useWhen ?? []);
    renderTextList(lines, "When not to use", metadata.avoidWhen ?? []);

    if (metadata.alternatives?.length) {
      lines.push("## Choose instead", "");
      for (const alternative of metadata.alternatives) {
        lines.push(`- **${alternative.component}:** ${alternative.when}`);
      }
      lines.push("");
    }

    renderTextList(lines, "Pitfalls", metadata.pitfalls ?? []);
  }

  const playgroundName = metadata?.playground?.story ?? "Playground";
  const playground = stories.find(
    (story) =>
      story.exportName === playgroundName && story.documentedControls?.length,
  );
  const publicProps = new Set(
    component.props.filter((prop) => !prop.deprecated).map((prop) => prop.name),
  );
  const controls =
    playground?.documentedControls?.filter((name) => publicProps.has(name)) ??
    [];
  const highlights = metadata?.playground?.highlights ?? [];
  if (controls.length || highlights.length) {
    lines.push("## Playground", "");
    if (controls.length) {
      lines.push(
        `Documented component controls: ${controls.map((name) => `\`${name}\``).join(", ")}.`,
        "",
      );
    }
    if (highlights.length)
      lines.push(...highlights.map((item) => `- ${item}`), "");
  }

  const importPath = `${packageName}/${buildOutputFolder}/${component.moduleSpecifier.replace("./", "")}`;
  const importStatement =
    component.importStyle === "default"
      ? `import ${component.importName} from "${importPath}";`
      : `import { ${component.importName} } from "${importPath}";`;

  lines.push("## Import");
  lines.push(`\`${importStatement}\`\n`);

  lines.push("## Source");
  lines.push(`- Export: \`${component.moduleSpecifier}\``);
  if (component.propsInterfaceName) {
    lines.push(`- Props interface: \`${component.propsInterfaceName}\``);
  } else if (component.missingPropsInterface) {
    lines.push("- Props interface: not found");
  }
  if (component.deprecated) {
    lines.push("- Deprecated: Yes");
    if (component.deprecationReason) {
      lines.push(`- Deprecation reason: ${component.deprecationReason}`);
    }
  }
  lines.push("");

  lines.push("## Props");
  if (!component.props.length) {
    lines.push("No props metadata found.");
  } else {
    const sortedProps = [...component.props].sort((a, b) => {
      const aDeprecated = a.deprecated || a.deprecatedValues.length > 0;
      const bDeprecated = b.deprecated || b.deprecatedValues.length > 0;
      if (aDeprecated !== bDeprecated) return aDeprecated ? 1 : -1;
      if (a.required !== b.required) return a.required ? -1 : 1;
      const aData = a.name.startsWith("data-");
      const bData = b.name.startsWith("data-");
      const aAria = a.name.startsWith("aria-");
      const bAria = b.name.startsWith("aria-");
      const groupOrder = (
        /** @type {boolean} */ data,
        /** @type {boolean} */ aria,
      ) => (data ? 1 : aria ? 2 : 0);
      const ga = groupOrder(aData, aAria);
      const gb = groupOrder(bData, bAria);
      if (ga !== gb) return ga - gb;
      return a.name.localeCompare(b.name);
    });
    const hasDeprecatedProps = sortedProps.some(
      (prop) => prop.deprecated || prop.deprecatedValues.length > 0,
    );
    if (hasDeprecatedProps) {
      lines.push(
        "| Name | Type | Required | Literals | Deprecated | Deprecation reason | Description | Default |",
        "| --- | --- | --- | --- | --- | --- | --- | --- |",
      );
    } else {
      lines.push(
        "| Name | Type | Required | Literals | Description | Default |",
        "| --- | --- | --- | --- | --- | --- |",
      );
    }
    for (const prop of sortedProps) {
      const literals = prop.literals?.join(" | ") ?? "";
      const description = prop.description?.replace(/\s+/g, " ") ?? "";
      const defaultValue = (prop.defaultValue ?? "").replace(/\s+/g, " ");
      if (hasDeprecatedProps) {
        const deprecated = prop.deprecated
          ? "Yes"
          : prop.deprecatedValues.length
            ? `Values: ${prop.deprecatedValues.map((value) => JSON.stringify(value)).join(", ")}`
            : "";
        const deprecationReason = (prop.deprecationReason ?? "")
          .replace(/\s+/g, " ")
          .trim();
        lines.push(
          `| ${prop.name} | ${escapePipes(prop.type)} | ${prop.required ? "Yes" : "No"} | ${escapePipes(literals)} | ${deprecated} | ${escapePipes(deprecationReason)} | ${escapePipes(description)} | ${escapePipes(defaultValue)} |`,
        );
      } else {
        lines.push(
          `| ${prop.name} | ${escapePipes(prop.type)} | ${prop.required ? "Yes" : "No"} | ${escapePipes(literals)} | ${escapePipes(description)} | ${escapePipes(defaultValue)} |`,
        );
      }
    }
  }
  lines.push("");

  if (component.relatedTypeDeclarations.length) {
    lines.push(
      "## Related API types",
      "",
      "```ts",
      component.relatedTypeDeclarations.join("\n\n"),
      "```",
      "",
    );
  }

  lines.push("## Examples");
  if (metadata) {
    if (!curatedExamples.length) {
      lines.push("No examples have been curated for agent use.");
    } else {
      lines.push(
        "Load only the example needed for the current task; playground stories are intentionally omitted.",
        "",
      );
      for (const example of curatedExamples) {
        lines.push(
          `- [${example.title}](${example.path}) — ${example.description}`,
        );
      }
    }
  } else if (!stories.some((story) => !isDocumentedPlayground(story))) {
    lines.push("No Storybook examples found.");
  } else {
    for (const story of stories.filter(
      (entry) => !isDocumentedPlayground(entry),
    )) {
      lines.push(`### ${story.name}`);
      lines.push("");
      if (story.argsText) {
        lines.push(
          "**Args**",
          "",
          "```tsx",
          story.argsText.replace(/\r\n/g, "\n"),
          "```",
          "",
        );
      }
      if (story.renderText) {
        lines.push(
          "**Render**",
          "",
          "```tsx",
          story.renderText.replace(/\r\n/g, "\n"),
          "```",
          "",
        );
      }
      lines.push("");
    }
  }

  return lines.join("\n");
}

/** @param {StoryEntry} story */
function isDocumentedPlayground(story) {
  return (
    story.exportName === "Playground" && !!story.documentedControls?.length
  );
}

/**
 * @param {string[]} lines
 * @param {string} heading
 * @param {string[]} items
 */
function renderTextList(lines, heading, items) {
  if (!items.length) return;
  lines.push(`## ${heading}`, "");
  for (const item of items) lines.push(`- ${item}`);
  lines.push("");
}

/**
 * Render one deliberately selected story independently from the component API
 * and the rest of the story file.
 *
 * @param {ComponentData} component
 * @param {StoryEntry} story
 * @returns {string}
 */
function renderExampleMarkdown(component, story) {
  if (!story.renderText) {
    throw new Error(
      `Curated story ${component.name}.${story.exportName} has no render function`,
    );
  }

  const imports = getExampleImports(story);
  const exampleName = `${component.name}${story.exportName}Example`;
  let render = normalizeCodeIndentation(story.renderText.trim());

  const argsFunctionPattern =
    /^(async\s+)?\(\s*(?:args|\{\s*\.\.\.args\s*\})\s*\)\s*=>\s*\{/;

  if (story.argsText && argsFunctionPattern.test(render)) {
    const argsText = normalizeCodeIndentation(story.argsText.trim());
    render = render.replace(
      argsFunctionPattern,
      (_, asyncKeyword = "") =>
        `${asyncKeyword}() => {\n  const args = ${argsText.replace(/\n/g, "\n  ")} as const;`,
    );
  } else if (
    story.roots?.[0] &&
    Node.isFunctionLikeDeclaration(story.roots[0]) &&
    story.roots[0].getParameters().length
  ) {
    throw new Error(
      `Curated story ${component.name}.${story.exportName} has render parameters the skill generator cannot supply. Use a self-contained render or a block-bodied arrow function with an args parameter and a literal story args object.`,
    );
  }

  const definition = /^function\s/.test(render)
    ? `export ${render}`
    : `export const ${exampleName} = ${render};`;
  const code = [imports, ...(story.dependencies ?? []), definition]
    .filter(Boolean)
    .join("\n\n");

  validateExampleTypes(component, story, code);
  return `# ${component.name}: ${story.name}\n\n\`\`\`tsx\n${code}\n\`\`\`\n`;
}

/** @param {ComponentData} component @param {StoryEntry} story @param {string} code */
function validateExampleTypes(component, story, code) {
  exampleProject ??= new Project({
    tsConfigFilePath: path.join(repoRoot, "tsconfig.json"),
    skipAddingFilesFromTsConfig: true,
    compilerOptions: {
      baseUrl: undefined,
      paths: {
        "carbon-react": [path.join(repoRoot, "src/index.ts")],
        "carbon-react/lib/*": [path.join(repoRoot, "src/*")],
      },
      noUnusedLocals: false,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const file = exampleProject.createSourceFile(
    path.join(repoRoot, "skills", `${component.name}-${story.exportName}.tsx`),
    code,
  );
  const diagnostics = file.getPreEmitDiagnostics();
  if (diagnostics.length) {
    throw new Error(
      `Curated story ${component.name}.${story.exportName} does not type-check:\n${exampleProject.formatDiagnosticsWithColorAndContext(diagnostics)}`,
    );
  }
  const hiddenUses = findHiddenSkillPropertyUses(file);
  if (hiddenUses.length) {
    const details = hiddenUses
      .map(({ name, line }) => `${name} (example line ${line})`)
      .join(", ");
    throw new Error(
      `Curated story ${component.name}.${story.exportName} uses @skillHidden properties: ${details}. Remove these from the example or select a different story.`,
    );
  }
  const deprecatedUses = findDeprecatedSkillPropertyUses(file, (reason, type) =>
    extractDeprecatedLiteralValues(reason, null, type),
  );
  if (deprecatedUses.length) {
    const details = deprecatedUses
      .map(({ name, line }) => `${name} (example line ${line})`)
      .join(", ");
    throw new Error(
      `Curated story ${component.name}.${story.exportName} uses deprecated props or values: ${details}. Use the documented replacement or select a different story.`,
    );
  }
}

/** @param {StoryEntry} story */
function getExampleImports(story) {
  return story.publicImportsResolved
    ? (story.importsText ?? "")
    : rewriteExampleImports(story.importsText, story.source);
}

/**
 * Find the same declaration at a public component entry point, including
 * implementation default exports exposed publicly under a named binding.
 * @param {import("ts-morph").Node[]} bindings
 */
function resolveStoryImports(bindings) {
  const groups = new Map();
  const componentsRoot = path.join(repoRoot, "src", "components");
  for (const binding of bindings) {
    const declaration = binding.getFirstAncestorByKindOrThrow(
      SyntaxKind.ImportDeclaration,
    );
    const specifier = declaration.getModuleSpecifierValue();
    const isNamespace = Node.isNamespaceImport(binding);
    const named = binding.asKind(SyntaxKind.ImportSpecifier);
    const local = (
      named?.getAliasNode() ??
      named?.getNameNode() ??
      (Node.isNamespaceImport(binding)
        ? binding.getNameNode()
        : declaration.getDefaultImport())
    )?.getText();
    let exported = named?.getName() ?? (isNamespace ? "*" : "default");
    let publicPath = specifier;
    if (specifier.startsWith(".")) {
      const target = declaration.getModuleSpecifierSourceFile();
      const relative =
        target && path.relative(componentsRoot, target.getFilePath());
      const sourceDeclarations = target
        ?.getExportedDeclarations()
        .get(exported);
      if (
        !relative ||
        relative.startsWith("..") ||
        !sourceDeclarations?.length
      ) {
        throw new Error(
          `No public Carbon export for ${local} from ${specifier}`,
        );
      }
      const parts = relative.split(path.sep);
      const componentLength = parts[0] === "__experimental__" ? 2 : 1;
      const entryLength =
        parts[componentLength] === "__next__"
          ? componentLength + 1
          : componentLength;
      const entry = parts.slice(0, entryLength).join("/");
      const entryPath = resolveModulePathFrom(
        indexFilePath,
        `./components/${entry}`,
      );
      const exports =
        entryPath &&
        project.getSourceFile(entryPath)?.getExportedDeclarations();
      const matches =
        exports &&
        [...exports].filter(([, declarations]) =>
          declarations.some((node) => sourceDeclarations.includes(node)),
        );
      const match =
        matches && (matches.find(([name]) => name === exported) ?? matches[0]);
      if (!match)
        throw new Error(
          `No public Carbon export for ${local} from ${specifier}`,
        );
      [exported] = match;
      publicPath = `${packageName}/${buildOutputFolder}/components/${entry}`;
    } else if (specifier.startsWith(`${packageName}/lib/components/`)) {
      const entry = specifier.slice(`${packageName}/lib/components/`.length);
      if (!/^(?:__experimental__\/)?[a-z0-9-]+(?:\/__next__)?$/.test(entry)) {
        throw new Error(
          `Expected a public Carbon entry point for ${local} from ${specifier}`,
        );
      }
    } else if (specifier !== "react" && specifier !== packageName) {
      throw new Error(`Unsupported consumer import ${specifier} (${local})`);
    }
    const typeOnly = declaration.isTypeOnly();
    const key = JSON.stringify([publicPath, typeOnly]);
    const group = groups.get(key) ?? {
      publicPath,
      typeOnly,
      direct: [],
      named: [],
    };
    if (exported === "default" || isNamespace)
      group.direct.push(isNamespace ? `* as ${local}` : local);
    else
      group.named.push(
        `${named?.isTypeOnly() && !typeOnly ? "type " : ""}${exported}${exported === local ? "" : ` as ${local}`}`,
      );
    groups.set(key, group);
  }
  return [...groups.values()]
    .map(
      ({ publicPath, typeOnly, direct, named }) =>
        `import ${typeOnly ? "type " : ""}${[...direct, ...(named.length ? [`{ ${named.join(", ")} }`] : [])].join(", ")} from ${JSON.stringify(publicPath)};`,
    )
    .join("\n");
}

/**
 * Remove source-file indentation while preserving the relative indentation of
 * a function body copied from a variable initializer.
 *
 * @param {string} code
 * @returns {string}
 */
function normalizeCodeIndentation(code) {
  const lines = code.split("\n");
  const indents = lines
    .slice(1, -1)
    .filter((line) => line.trim())
    .map((line) => line.match(/^\s*/)?.[0].length ?? 0)
    .filter((indent) => indent > 0);
  const indentation = indents.length
    ? Math.max(0, Math.min(...indents) - 2)
    : 0;
  if (!indentation) return code;
  const prefix = " ".repeat(indentation);
  return [
    lines[0],
    ...lines
      .slice(1)
      .map((line) =>
        line.startsWith(prefix) ? line.slice(indentation) : line,
      ),
  ].join("\n");
}

/**
 * Convert story-relative component imports into consumer-facing Carbon imports.
 * Build helpers outside src/components retain their source import so a reviewer
 * can decide whether that story is suitable as a public example.
 *
 * @param {string | null} importsText
 * @param {string | undefined} storySource
 * @returns {string}
 */
function rewriteExampleImports(importsText, storySource) {
  if (!importsText || !storySource) return importsText ?? "";
  const storyPath = path.join(repoRoot, storySource);

  return importsText.replace(
    /(from\s+)(["'])(\.[^"']*)\2/g,
    (match, prefix, quote, moduleSpecifier) => {
      const modulePath = resolveModulePathFrom(storyPath, moduleSpecifier);
      if (!modulePath) return match;
      const relative = path
        .relative(path.join(repoRoot, "src", "components"), modulePath)
        .replace(/\\/g, "/");
      if (relative.startsWith("../")) return match;

      const publicModule = relative
        .replace(/\/index\.(?:ts|tsx)$/, "")
        .replace(/\.(?:ts|tsx)$/, "")
        .replace(/\/[^/]+\.component$/, "");
      return `${prefix}${quote}${packageName}/${buildOutputFolder}/components/${publicModule}${quote}`;
    },
  );
}

/**
 * Validate authored links against AST-discovered components and Storybook
 * exports. Invalid metadata must fail generation rather than drift silently.
 *
 * @param {Map<string, import("./component-metadata.mjs").ComponentMetadata>} metadataByComponent
 * @param {ComponentData[]} components
 * @param {Map<string, StoryEntry[]>} storiesByComponent
 */
function validateMetadataReferences(
  metadataByComponent,
  components,
  storiesByComponent,
) {
  const componentNames = new Set(components.map(({ name }) => name));
  const componentsByName = new Map(
    components.map((component) => [component.name, component]),
  );
  const deprecatedImports = components
    .filter(({ deprecated }) => deprecated)
    .map(
      ({
        name,
        importName,
        moduleSpecifier,
        supportsDefaultImport,
        supportsNamedImport,
      }) => ({
        name,
        importName,
        supportsDefaultImport,
        supportsNamedImport,
        importPath: `${packageName}/${buildOutputFolder}/${moduleSpecifier.replace("./", "")}`,
      }),
    );

  for (const metadata of metadataByComponent.values()) {
    if (!componentNames.has(metadata.component)) {
      throw new Error(
        `Component metadata references unknown public component ${metadata.component}`,
      );
    }
    for (const alternative of metadata.alternatives ?? []) {
      if (alternative.component === metadata.component) {
        throw new Error(
          `Component metadata for ${metadata.component} recommends itself as an alternative`,
        );
      }
      const alternativeComponent = componentsByName.get(alternative.component);
      if (!alternativeComponent) {
        throw new Error(
          `Component metadata for ${metadata.component} references unknown alternative ${alternative.component}`,
        );
      }
      if (alternativeComponent.deprecated) {
        throw new Error(
          `Component metadata for ${metadata.component} recommends deprecated alternative ${alternative.component}`,
        );
      }
    }

    const stories = storiesByComponent.get(metadata.component) ?? [];
    if (
      metadata.playground &&
      !stories.some(
        (story) =>
          story.kind === "csf" &&
          story.exportName === (metadata.playground?.story ?? "Playground") &&
          story.renderText,
      )
    ) {
      throw new Error(
        `Component metadata for ${metadata.component} references missing Playground story ${metadata.playground.story ?? "Playground"}`,
      );
    }
    for (const example of metadata.examples ?? []) {
      if (/playground/i.test(example.story)) {
        throw new Error(
          `Component metadata for ${metadata.component} must not curate playground story ${example.story}`,
        );
      }
      const story = stories.find(
        (candidate) => candidate.exportName === example.story,
      );
      if (!story) {
        throw new Error(
          `Component metadata for ${metadata.component} references missing story export ${example.story}`,
        );
      }
      if (!story.renderText) {
        throw new Error(
          `Curated story ${metadata.component}.${example.story} has no render function`,
        );
      }
      if (story.roots?.length) {
        try {
          const extracted = collectStoryDependencies(story.roots);
          story.dependencies = extracted.declarations;
          story.importsText = resolveStoryImports(extracted.imports);
          story.publicImportsResolved = true;
        } catch (error) {
          throw new Error(
            `Curated story ${metadata.component}.${example.story}: ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }
      const imports = getExampleImports(story);
      if (hasStorybookImport(imports)) {
        throw new Error(
          `Curated story ${metadata.component}.${example.story} imports Storybook-only code that is unavailable to consumers`,
        );
      }
      if (/from\s+["']\./.test(imports)) {
        throw new Error(
          `Curated story ${metadata.component}.${example.story} contains a relative import that cannot be used by a consumer`,
        );
      }
      if (
        hasNamespaceImportFrom(
          imports,
          `${packageName}/${buildOutputFolder}/components/`,
        )
      ) {
        throw new Error(
          `Curated story ${metadata.component}.${example.story} uses a namespace import from a Carbon component module; use explicit default or named imports`,
        );
      }
      const deprecatedDependency = findDeprecatedImport(
        imports,
        deprecatedImports,
      );
      if (deprecatedDependency) {
        throw new Error(
          `Curated story ${metadata.component}.${example.story} imports deprecated component ${deprecatedDependency.name}`,
        );
      }
    }
  }
}

/**
 * Escape pipes for markdown table cells.
 * @param {string} value
 * @returns {string}
 */
function escapePipes(value) {
  return value?.replace(/\|/g, "\\|") ?? "";
}

/**
 * Capitalize the first character of a string.
 * @param {string} value
 * @returns {string}
 */
function capitalizeFirstLetter(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Convert a string to PascalCase.
 * @param {string} value
 * @returns {string | null}
 */
function toPascalCase(value) {
  if (!value) {
    return null;
  }
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((part) => capitalizeFirstLetter(part))
    .join("");
}

/**
 * Deduplicate component candidates by their rendered output name.
 * Prefers candidates that preserve original symbol names for props lookup
 * and candidates whose module specifier points at an index barrel.
 * @param {ComponentCandidate[]} candidates
 * @returns {ComponentCandidate[]}
 */
function dedupeComponentCandidates(candidates) {
  /** @type {Map<string, ComponentCandidate>} */
  const byOutputName = new Map();

  for (const candidate of candidates) {
    const outputName = candidate.displayName ?? candidate.name;
    const existing = byOutputName.get(outputName);
    if (!existing) {
      byOutputName.set(outputName, candidate);
      continue;
    }

    if (
      scoreComponentCandidate(candidate) > scoreComponentCandidate(existing)
    ) {
      byOutputName.set(outputName, candidate);
    }
  }

  return Array.from(byOutputName.values());
}

/**
 * Score a candidate for deterministic duplicate resolution.
 * @param {ComponentCandidate} candidate
 * @returns {number}
 */
function scoreComponentCandidate(candidate) {
  let score = 0;
  if (candidate.displayName) {
    // Preserves original export name for props lookup (e.g., Tab -> TabNext).
    score += 2;
  }
  if (!candidate.moduleSpecifier.includes(".component")) {
    // Prefer index/barrel paths over concrete implementation files.
    score += 1;
  }
  return score;
}
