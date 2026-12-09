import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const repo = fileURLToPath(new URL("../../", import.meta.url));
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
    fs.existsSync(path.join(repo, "lib/package.json")),
    "Build Carbon first: npm run build && npm run test:smoke",
  );

  const [packed] = JSON.parse(
    runNpm(
      ["pack", "--ignore-scripts", "--json", "--pack-destination", directory],
      repo,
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
