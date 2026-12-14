import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import generateExports from "./generate-exports.mjs";
import stagePackage from "./stage.mjs";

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
  const button = {
    types: "./lib/components/button/index.d.ts",
    default: "./lib/components/button/index.js",
  };
  assert.deepEqual(exports["./lib/components/button"], button);
  assert.deepEqual(exports["./lib/components/button/index"], button);
  assert.deepEqual(exports["./lib"], {
    types: "./lib/index.d.ts",
    default: "./lib/index.js",
  });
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

test("stages current metadata and assets without modifying the source manifest", (t) => {
  const repo = fixture(t, ["index.js", "style/fonts.css"]);
  const source = `${JSON.stringify({
    name: "carbon-react",
    version: "999.0.0",
    private: true,
    files: ["lib"],
    dependencies: { lodash: "^4.17.21" },
    scripts: { prepare: "source-only" },
    devDependencies: { vite: "source-only" },
    release: {},
    "lint-staged": {},
  })}\n`;
  fs.writeFileSync(path.join(repo, "package.json"), source);
  fs.writeFileSync(path.join(repo, "README.md"), "Readme");
  fs.writeFileSync(path.join(repo, "LICENSE"), "License");
  const directory = stagePackage(repo);
  const metadata = JSON.parse(
    fs.readFileSync(path.join(directory, "package.json")),
  );
  assert.equal(metadata.version, "999.0.0");
  assert.deepEqual(metadata.dependencies, { lodash: "^4.17.21" });
  assert.equal(metadata.exports["./lib"], "./lib/index.js");
  assert.equal(metadata.scripts, undefined);
  assert.equal(metadata.devDependencies, undefined);
  assert.equal(metadata.release, undefined);
  assert.equal(metadata.private, undefined);
  assert.equal(
    fs.readFileSync(path.join(directory, "LICENSE"), "utf8"),
    "License",
  );
  assert.ok(fs.existsSync(path.join(directory, "lib/style/fonts.css")));
  assert.equal(
    fs.readFileSync(path.join(repo, "package.json"), "utf8"),
    source,
  );
  fs.writeFileSync(path.join(directory, "obsolete.js"), "stale");
  const first = fs.readFileSync(path.join(directory, "package.json"), "utf8");
  stagePackage(repo);
  assert.ok(!fs.existsSync(path.join(directory, "obsolete.js")));
  assert.equal(
    fs.readFileSync(path.join(directory, "package.json"), "utf8"),
    first,
  );
});
