import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const publishDir = path.join(repo, "dist/package");
const directory = fs.mkdtempSync(path.join(os.tmpdir(), "carbon-smoke-"));
function runNpm(args, cwd = directory) {
  const npmCli = process.env.npm_execpath;
  assert.ok(npmCli, "Run the smoke checks using npm run test:smoke");
  return execFileSync(process.execPath, [npmCli, ...args], {
    cwd,
    encoding: "utf8",
  });
}

function runNode(args) {
  execFileSync(process.execPath, args, {
    cwd: directory,
    stdio: "inherit",
  });
}

try {
  assert.ok(
    fs.existsSync(path.join(publishDir, "package.json")),
    "Build Carbon first: npm run build && npm run test:smoke",
  );

  const [packed] = JSON.parse(
    runNpm(
      ["pack", "--ignore-scripts", "--json", "--pack-destination", directory],
      publishDir,
    ),
  );
  const lock = JSON.parse(
    fs.readFileSync(path.join(repo, "package-lock.json"), "utf8"),
  );
  const packageJson = JSON.parse(
    fs.readFileSync(path.join(repo, "package.json"), "utf8"),
  );
  // Pin peers and type dependencies to the versions used by the repository.
  // Install a tarball, not a link: undeclared development dependencies must not
  // be available to the consumer through Carbon's source checkout.
  const dependencies = [
    ...Object.keys(packageJson.peerDependencies),
    "@types/react",
    "@types/react-dom",
    "@types/styled-components",
  ].map((name) => `${name}@${lock.packages[`node_modules/${name}`].version}`);

  fs.writeFileSync(
    path.join(directory, "package.json"),
    JSON.stringify({
      name: "carbon-smoke-consumer",
      private: true,
      type: "module",
    }),
  );
  // Preserve the release-age policy and its package exclusions rather than
  // resolving the isolated consumer's dependencies with npm's defaults.
  fs.copyFileSync(path.join(repo, ".npmrc"), path.join(directory, ".npmrc"));
  process.stdout.write("Installing packed Carbon in an isolated consumer…\n");
  runNpm([
    "install",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    path.join(directory, packed.filename),
    ...dependencies,
  ]);

  const installedLib = JSON.parse(
    fs.readFileSync(
      path.join(directory, "node_modules/carbon-react/lib/package.json"),
      "utf8",
    ),
  );
  assert.equal(installedLib.type, "module", "The installed lib must be ESM");

  // Check shipped modules and assets outside internal directories through the
  // installed tarball. JavaScript also had extensionless deep import paths,
  // and index files had directory import paths before the exports map.
  fs.writeFileSync(
    path.join(directory, "exports.mjs"),
    `import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("./node_modules/carbon-react/", import.meta.url));
let checked = 0;
function check(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (/^_*internal_*$/.test(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      check(file);
    } else if ([".js", ".css", ".json", ".svg", ".woff", ".woff2", ".ttf"].some((suffix) => entry.name.endsWith(suffix))) {
      const specifier = "carbon-react/" + path.relative(root, file).replaceAll(path.sep, "/");
      assert.equal(import.meta.resolve(specifier), pathToFileURL(file).href, specifier);
      checked++;
      if (entry.name.endsWith(".js") && !entry.name.endsWith(".svg.js")) {
        const extensionless = specifier.slice(0, -".js".length);
        assert.equal(import.meta.resolve(extensionless), pathToFileURL(file).href, extensionless);
        checked++;
        if (entry.name === "index.js") {
          const directorySpecifier = extensionless.slice(0, -"/index".length);
          assert.equal(import.meta.resolve(directorySpecifier), pathToFileURL(file).href, directorySpecifier);
          checked++;
        }
      }
    }
  }
}
check(path.join(root, "lib"));
console.log("Resolved " + checked + " shipped file and deep import paths");
`,
  );
  process.stdout.write("Package deep import paths\n");
  runNode([path.join(directory, "exports.mjs")]);

  fs.cpSync(new URL("./fixtures/", import.meta.url), directory, {
    recursive: true,
  });
  const entry = path.join(directory, "ssr.mjs");

  process.stdout.write("Direct Node SSR\n");
  runNode([entry]);

  for (const bundled of [false, true]) {
    const mode = bundled ? "bundled" : "externalized";
    const outDir = path.join(directory, mode);
    const result = await build({
      root: directory,
      configFile: false,
      logLevel: "warn",
      ssr: {
        noExternal: bundled ? ["carbon-react"] : undefined,
      },
      build: {
        ssr: entry,
        outDir,
        rollupOptions: {
          output: { entryFileNames: "ssr.mjs" },
        },
      },
    });
    // Verify that the two runs actually exercise different loading paths.
    const code = result.output
      .filter((output) => output.type === "chunk")
      .map((output) => output.code)
      .join("\n");
    const externalImport = /from\s*["']carbon-react\//;
    if (bundled) assert.doesNotMatch(code, externalImport);
    else assert.match(code, externalImport);

    process.stdout.write(`Vite SSR: Carbon ${mode}\n`);
    runNode([path.join(outDir, "ssr.mjs")]);
  }

  process.stdout.write("TypeScript NodeNext consumer\n");
  runNode([
    path.join(repo, "node_modules/typescript/bin/tsc"),
    "--project",
    path.join(directory, "tsconfig.json"),
  ]);
  process.stdout.write("All package smoke checks passed.\n");
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
