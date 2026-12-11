import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import fg from "fast-glob";
import { format } from "prettier";
import { Project } from "ts-morph";
import ts from "typescript";

import sourceFileHasRuntimeExport from "./component-exports.mjs";
import {
  toKebabCase,
  validateComponentMetadata,
} from "./component-metadata.mjs";
import {
  findDeprecatedImport,
  hasNamespaceImportFrom,
  hasStorybookImport,
} from "./example-imports.mjs";
import extractRelatedTypeDeclarations from "./related-types.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

test("skill frontmatter contains valid YAML", async () => {
  const skillFiles = fg.sync(
    ["skills/**/SKILL.md", ".github/skills/**/SKILL.md"],
    { cwd: repoRoot },
  );

  for (const skillFile of skillFiles) {
    const source = fs.readFileSync(path.join(repoRoot, skillFile), "utf8");
    const frontmatter = source.match(
      /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/,
    )?.[1];

    assert.ok(frontmatter, `${skillFile} must begin with YAML frontmatter`);
    await assert.doesNotReject(
      format(frontmatter, { parser: "yaml" }),
      `${skillFile} must contain valid YAML frontmatter`,
    );
    assert.match(frontmatter, /^name:\s+\S+/m, `${skillFile} must have a name`);
    assert.match(
      frontmatter,
      /^description:\s+\S+/m,
      `${skillFile} must have a description`,
    );
  }
});

test("accepts concise authored component guidance", () => {
  const metadata = validateComponentMetadata({
    component: "Pill",
    summary: "Compact visual indicator.",
    useWhen: ["Showing a short status."],
    avoidWhen: ["The element performs an action."],
    alternatives: [{ component: "Badge", when: "Showing a count." }],
    pitfalls: ["Label removable pills."],
    relatedTypes: ["PillProps"],
    examples: [{ story: "Wrapped", description: "Allow long labels to wrap." }],
  });

  assert.equal(metadata.component, "Pill");
});

test("does not require guidance that would only repeat the summary", () => {
  const metadata = validateComponentMetadata({
    component: "Pill",
    summary: "Compact visual indicator.",
  });

  assert.equal(metadata.component, "Pill");
  assert.equal(metadata.useWhen, undefined);
});

test("rejects duplicate curated stories", () => {
  assert.throws(
    () =>
      validateComponentMetadata({
        component: "Pill",
        summary: "Compact visual indicator.",
        useWhen: ["Showing a short status."],
        examples: [
          { story: "Wrapped", description: "First." },
          { story: "Wrapped", description: "Second." },
        ],
      }),
    /selects story "Wrapped" more than once/,
  );
});

test("rejects unknown fields so guidance cannot be silently dropped", () => {
  assert.throws(
    () =>
      validateComponentMetadata({
        component: "Pill",
        summary: "Compact visual indicator.",
        useWhen: ["Showing a short status."],
        usage: "This field is not supported.",
      }),
    /unknown field "usage"/,
  );
});

test("rejects unknown nested fields so guidance cannot be silently dropped", () => {
  assert.throws(
    () =>
      validateComponentMetadata({
        component: "Pill",
        summary: "Compact visual indicator.",
        examples: [
          {
            story: "Wrapped",
            description: "Allow long labels to wrap.",
            source: "pill.stories.tsx",
          },
        ],
      }),
    /examples\[0\] contains unknown field "source"/,
  );
});

test("rejects empty optional sections", () => {
  assert.throws(
    () =>
      validateComponentMetadata({
        component: "Pill",
        summary: "Compact visual indicator.",
        pitfalls: [],
      }),
    /field "pitfalls" must be a non-empty array when provided/,
  );
});

test("accepts Playground highlights with or without a story override", () => {
  const metadata = { component: "Pill", summary: "Compact visual indicator." };
  const playground = { story: "Playground", highlights: ["Show a label."] };
  assert.deepEqual(
    validateComponentMetadata({ ...metadata, playground }).playground,
    playground,
  );
  assert.deepEqual(
    validateComponentMetadata({
      ...metadata,
      playground: { highlights: playground.highlights },
    }).playground,
    { highlights: playground.highlights },
  );
  assert.throws(
    () =>
      validateComponentMetadata({
        ...metadata,
        playground: { ...playground, highlights: [] },
      }),
    /playground\.highlights.*non-empty array/,
  );
});

test("rejects duplicate related API types", () => {
  assert.throws(
    () =>
      validateComponentMetadata({
        component: "Pill",
        summary: "Compact visual indicator.",
        relatedTypes: ["PillProps", "PillProps"],
      }),
    /field "relatedTypes" must not contain duplicate values/,
  );
});

test("extracts selected public API types and their local dependencies", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const typesFile = project.createSourceFile(
    "/component/types.ts",
    `
      interface InternalOption { label: string; value: string }
      export interface PublicConfig { options: InternalOption[] }
      export type PublicChange = { config: PublicConfig; reason: "edit" };
    `,
  );
  const entryFile = project.createSourceFile(
    "/component/index.ts",
    `export type { PublicChange } from "./types";`,
  );

  const declarations = extractRelatedTypeDeclarations(
    entryFile,
    ["PublicChange"],
    new Set([typesFile.getFilePath(), entryFile.getFilePath()]),
  );

  assert.equal(declarations.length, 3);
  assert.match(declarations[0], /interface InternalOption/);
  assert.match(declarations[1], /interface PublicConfig/);
  assert.match(declarations[2], /type PublicChange/);
});

test("omits hidden nested properties and dependencies referenced only by them", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const entryFile = project.createSourceFile(
    "/component/index.ts",
    `
      type HiddenOnly = { secret: boolean };
      export type PublicConfig<T> = {
        [K in keyof T]: {
          /** Visible documentation. */
          shown: T[K];
          /**
           * Hidden documentation.
           * @skillHidden
           */
          hidden: HiddenOnly;
        };
      };
    `,
  );
  const declarations = extractRelatedTypeDeclarations(
    entryFile,
    ["PublicConfig"],
    new Set([entryFile.getFilePath()]),
  );
  assert.equal(declarations.length, 1);
  assert.match(declarations[0], /shown: T\[K\]/);
  assert.doesNotMatch(declarations[0], /hidden|Hidden|secret/);
  assert.match(entryFile.getFullText(), /hidden: HiddenOnly/);
});

test("rejects related API types that are not publicly exported", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const entryFile = project.createSourceFile(
    "/component/index.ts",
    `interface InternalConfig { value: string }`,
  );

  assert.throws(
    () =>
      extractRelatedTypeDeclarations(
        entryFile,
        ["InternalConfig"],
        new Set([entryFile.getFilePath()]),
      ),
    /Related type InternalConfig is not a public interface, type alias or enum/,
  );
});

test("separates single-letter words when kebab-casing names", () => {
  assert.equal(toKebabCase("InAFlexContainer"), "in-a-flex-container");
  assert.equal(toKebabCase("InAMenu"), "in-a-menu");
  assert.equal(toKebabCase("ButtonNext"), "button-next");
  assert.equal(
    toKebabCase("InverseOnDarkBackground"),
    "inverse-on-dark-background",
  );
});

test("keeps authored metadata and generated skills out of the npm package", () => {
  const packageJson = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "package.json"), "utf8"),
  );

  assert.deepEqual([...packageJson.files].sort(), ["esm", "lib"]);
  assert.equal(
    path
      .relative(repoRoot, path.join(repoRoot, "docs", "component-metadata"))
      .split(path.sep)[0],
    "docs",
  );
});

test("checks deprecations against the imported binding rather than its module", () => {
  const deprecatedComponents = [
    {
      name: "List",
      importName: "List",
      importPath: "carbon-react/lib/components/typography",
      supportsDefaultImport: false,
      supportsNamedImport: true,
    },
    {
      name: "Button",
      importName: "Button",
      importPath: "carbon-react/lib/components/button",
      supportsDefaultImport: true,
      supportsNamedImport: false,
    },
  ];

  assert.equal(
    findDeprecatedImport(
      'import Typography from "carbon-react/lib/components/typography";',
      deprecatedComponents,
    ),
    null,
  );
  assert.equal(
    findDeprecatedImport(
      'import { List as LegacyList } from "carbon-react/lib/components/typography";',
      deprecatedComponents,
    )?.name,
    "List",
  );
  assert.equal(
    findDeprecatedImport(
      'import { default as LegacyButton } from "carbon-react/lib/components/button";',
      deprecatedComponents,
    )?.name,
    "Button",
  );
});

test("identifies Storybook-only example imports", () => {
  assert.equal(
    hasStorybookImport('import { action } from "storybook/actions";'),
    true,
  );
  assert.equal(
    hasStorybookImport('import { Meta } from "@storybook/react-vite";'),
    true,
  );
  assert.equal(hasStorybookImport('import "storybook/preview-api";'), true);
  assert.equal(hasStorybookImport('import { useState } from "react";'), false);
});

test("identifies namespace imports from Carbon component modules", () => {
  const componentPrefix = "carbon-react/lib/components/";

  assert.equal(
    hasNamespaceImportFrom(
      'import * as TypographyComponents from "carbon-react/lib/components/typography";',
      componentPrefix,
    ),
    true,
  );
  assert.equal(
    hasNamespaceImportFrom(
      'import Typography from "carbon-react/lib/components/typography";',
      componentPrefix,
    ),
    false,
  );
  assert.equal(
    hasNamespaceImportFrom('import * as React from "react";', componentPrefix),
    false,
  );
});

test("distinguishes runtime exports from type-only exports", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const sourceFile = project.createSourceFile(
    "component.ts",
    `
      interface TypeOnlyComponent {}
      const RuntimeComponent = () => null;
      export { type TypeOnlyComponent, RuntimeComponent };
    `,
  );

  assert.equal(
    sourceFileHasRuntimeExport(sourceFile, "TypeOnlyComponent"),
    false,
  );
  assert.equal(
    sourceFileHasRuntimeExport(sourceFile, "RuntimeComponent"),
    true,
  );
});

test("generated component imports match their public export binding", () => {
  const expectedImports = new Map([
    [
      "typography.md",
      'import Typography from "carbon-react/lib/components/typography";',
    ],
    [
      "list.md",
      'import { List } from "carbon-react/lib/components/typography";',
    ],
    ["pages.md", 'import Pages from "carbon-react/lib/components/pages";'],
    ["page.md", 'import { Page } from "carbon-react/lib/components/pages";'],
    ["card.md", 'import Card from "carbon-react/lib/components/card";'],
    [
      "card-column.md",
      'import { CardColumn } from "carbon-react/lib/components/card";',
    ],
    [
      "radio-button.md",
      'import RadioButton from "carbon-react/lib/components/radio-button";',
    ],
    [
      "radio-button-group.md",
      'import { RadioButtonGroup } from "carbon-react/lib/components/radio-button";',
    ],
  ]);

  for (const [fileName, importStatement] of expectedImports) {
    const markdown = fs.readFileSync(
      path.join(repoRoot, "skills", "carbon-react", "components", fileName),
      "utf8",
    );
    assert.ok(
      markdown.includes(`\`${importStatement}\``),
      `${fileName} should document ${importStatement}`,
    );
  }
});

test("generated props follow aliased public type re-exports", () => {
  const markdown = fs.readFileSync(
    path.join(repoRoot, "skills", "carbon-react", "components", "image.md"),
    "utf8",
  );

  assert.ok(markdown.includes("- Props interface: `ImageProps`"));
  assert.ok(markdown.includes("| alt | string \\| undefined |"));
  assert.ok(markdown.includes("| src | string \\| undefined |"));
});

test("generated props tables keep each prop on one row", () => {
  const componentFiles = fg.sync("skills/carbon-react/components/*.md", {
    cwd: repoRoot,
    absolute: true,
  });

  for (const filePath of componentFiles) {
    const markdown = fs.readFileSync(filePath, "utf8");
    const props = markdown.split("\n## Props\n")[1]?.split("\n## ")[0] ?? "";
    if (!props.startsWith("|")) continue;
    const brokenRow = props
      .split("\n")
      .find((line) => line.trim() && !line.startsWith("|"));
    assert.equal(
      brokenRow,
      undefined,
      `${path.basename(filePath)} has a props table row split across lines`,
    );
  }
});

test("generated curated examples contain valid TSX", () => {
  const exampleFiles = fg.sync("skills/carbon-react/examples/**/*.md", {
    cwd: repoRoot,
    absolute: true,
  });
  assert.ok(exampleFiles.length, "expected at least one curated example");

  for (const filePath of exampleFiles) {
    const markdown = fs.readFileSync(filePath, "utf8");
    assert.doesNotMatch(
      markdown,
      /Source story:/,
      `${path.relative(repoRoot, filePath)} must not reference repository-only story source`,
    );
    const snippets = [...markdown.matchAll(/```tsx\n([\s\S]*?)```/g)];
    assert.ok(
      snippets.length,
      `${path.relative(repoRoot, filePath)} must contain a TSX snippet`,
    );

    for (const [, code] of snippets) {
      const sourceFile = ts.createSourceFile(
        filePath.replace(/\.md$/, ".tsx"),
        code,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );
      assert.deepEqual(
        sourceFile.parseDiagnostics.map((diagnostic) =>
          ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
        ),
        [],
        `${path.relative(repoRoot, filePath)} contains invalid TSX`,
      );
    }
  }
});
