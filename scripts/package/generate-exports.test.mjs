import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import generateExports from "./generate-exports.mjs";
import updatePackageExports from "./update-exports.mjs";

function fixture(t, files) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "carbon-exports-"));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  for (const file of files) {
    const target = path.join(repo, "lib", file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, "");
  }
  return repo;
}

test("derives file and directory aliases without filename suffix exceptions", (t) => {
  const repo = fixture(t, [
    "index.js",
    "index.d.ts",
    "components/button/index.js",
    "components/button/index.d.ts",
    "components/button/new-helper-name.js",
    "locales/fr-fr.js",
    "style/utils/new-util.js",
    "style/utils/package.json",
    "__spec_helper__/mock-dom-rect.js",
  ]);
  const exports = generateExports(path.join(repo, "lib"));
  const button = "./lib/components/button/index.js";
  assert.deepEqual(exports["./lib/components/button"], button);
  assert.deepEqual(exports["./lib/components/button/index"], button);
  assert.equal(exports["./lib"], "./lib/index.js");
  for (const name of [
    "components/button/new-helper-name",
    "locales/fr-fr",
    "style/utils/new-util",
    "__spec_helper__/mock-dom-rect",
  ]) {
    assert.equal(exports[`./lib/${name}`], `./lib/${name}.js`);
  }
  assert.equal(exports["./lib/*.css"], "./lib/*.css");
  assert.equal(exports["./lib/*.json"], "./lib/*.json");
  assert.equal(exports["./lib/style/utils/*"], undefined);
});

test("supports declaration-only modules without advertising runtime exports", (t) => {
  const repo = fixture(t, [
    "components/icon/icon-type.d.ts",
    "components/types-only/index.d.ts",
  ]);
  const exports = generateExports(path.join(repo, "lib"));
  assert.deepEqual(exports["./lib/components/icon/icon-type"], {
    types: "./lib/components/icon/icon-type.d.ts",
  });
  assert.deepEqual(exports["./lib/components/types-only"], {
    types: "./lib/components/types-only/index.d.ts",
  });
});

test("does not generate aliases for private directories or SVG wrapper modules", (t) => {
  const repo = fixture(t, [
    "__internal__/helper.js",
    "components/button/__internal__/helper.js",
    "components/button/internal/helper.js",
    "components/button/___internal___/helper.js",
    "components/button/checker.svg.js",
    "unlisted-family/index.js",
  ]);
  const exports = generateExports(path.join(repo, "lib"));
  assert.deepEqual(
    Object.keys(exports).filter((key) => !key.includes("*")),
    ["./package.json"],
  );
  assert.equal(exports["./lib/*.js"], "./lib/*.js");
  assert.equal(exports["./lib/*.svg"], "./lib/*.svg");
});

test("fails if file and directory entry points claim the same alias", (t) => {
  const repo = fixture(t, [
    "components/button.js",
    "components/button/index.js",
  ]);
  assert.throws(
    () => generateExports(path.join(repo, "lib")),
    /Conflicting export \.\/lib\/components\/button:/,
  );
});

test("updates only root exports and produces no changes on a second run", (t) => {
  const repo = fixture(t, ["index.js", "components/button/index.js"]);
  const source = {
    name: "carbon-react",
    version: "999.0.0-beta.0",
    files: ["lib"],
    dependencies: { lodash: "^4.17.21" },
    scripts: { prepare: "source-only" },
    devDependencies: { vite: "source-only" },
    release: { plugins: ["@semantic-release/npm"] },
    "lint-staged": {},
  };
  fs.writeFileSync(path.join(repo, "package.json"), JSON.stringify(source));
  const libMetadata = '{"type":"module"}\n';
  fs.writeFileSync(path.join(repo, "lib/package.json"), libMetadata);
  assert.equal(updatePackageExports(repo), true);
  const first = fs.readFileSync(path.join(repo, "package.json"), "utf8");
  const { exports, ...unchanged } = JSON.parse(first);
  assert.deepEqual(unchanged, source);
  assert.equal(exports["./lib"], "./lib/index.js");
  assert.equal(
    exports["./lib/components/button"],
    "./lib/components/button/index.js",
  );
  assert.equal(
    fs.readFileSync(path.join(repo, "lib/package.json"), "utf8"),
    libMetadata,
  );
  assert.equal(updatePackageExports(repo), false);
  assert.equal(fs.readFileSync(path.join(repo, "package.json"), "utf8"), first);
});

test("leaves the root manifest untouched when aliases collide", (t) => {
  const repo = fixture(t, [
    "components/button.js",
    "components/button/index.js",
  ]);
  const source = '{"name":"carbon-react","exports":{"./old":"./old.js"}}\n';
  fs.writeFileSync(path.join(repo, "package.json"), source);
  assert.throws(() => updatePackageExports(repo), /Conflicting export/);
  assert.equal(
    fs.readFileSync(path.join(repo, "package.json"), "utf8"),
    source,
  );
});

test("the existing metadata build writes lib metadata and root compatibility exports", (t) => {
  const repo = fixture(t, [
    "index.js",
    "components/button/index.js",
    "components/button/index.d.ts",
  ]);
  const source = { name: "carbon-react", version: "999.0.0", files: ["lib"] };
  fs.writeFileSync(path.join(repo, "package.json"), JSON.stringify(source));
  const script = fileURLToPath(
    new URL("../generate_package_json_files/index.mjs", import.meta.url),
  );
  execFileSync(process.execPath, [script], { cwd: repo, stdio: "pipe" });
  assert.deepEqual(
    JSON.parse(fs.readFileSync(path.join(repo, "lib/package.json"))),
    { type: "module" },
  );
  assert.deepEqual(
    JSON.parse(
      fs.readFileSync(path.join(repo, "lib/components/button/package.json")),
    ),
    {
      type: "module",
      sideEffects: false,
      module: "./index.js",
      types: "./index.d.ts",
    },
  );
  const { exports, ...unchanged } = JSON.parse(
    fs.readFileSync(path.join(repo, "package.json")),
  );
  assert.deepEqual(unchanged, source);
  assert.equal(
    exports["./lib/components/button"],
    "./lib/components/button/index.js",
  );
});
