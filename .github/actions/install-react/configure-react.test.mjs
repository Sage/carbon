import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { prepareReactVersion, verifyReactVersion } from "./configure-react.mjs";

function fixture(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "carbon-react-ci-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const devDependencies = {
    react: "^18.3.1",
    "react-dom": "^18.3.1",
    "@types/react": "^18.3.1",
    "@types/react-dom": "^18.3.1",
    unrelated: "^1.0.0",
  };
  const manifest = {
    name: "fixture",
    peerDependencies: { react: "^17.0.2 || ^18.0.0" },
    devDependencies,
  };
  const lock = {
    lockfileVersion: 3,
    packages: {
      "": { devDependencies, peerDependencies: manifest.peerDependencies },
      "node_modules/react": { version: "18.3.1" },
      "node_modules/react-dom": { version: "18.3.1" },
      "node_modules/@types/react": { version: "18.3.23" },
      "node_modules/@types/react-dom": { version: "18.3.7" },
      "node_modules/@types/prop-types": { version: "15.7.14" },
      "node_modules/unrelated": { version: "1.0.0", integrity: "unchanged" },
    },
  };
  fs.writeFileSync(
    path.join(directory, "package.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  fs.writeFileSync(
    path.join(directory, "package-lock.json"),
    `${JSON.stringify(lock, null, 2)}\n`,
  );
  return directory;
}

function read(directory, name) {
  return fs.readFileSync(path.join(directory, name), "utf8");
}

test("React 18 preserves the canonical manifest and lockfile byte for byte", (t) => {
  const directory = fixture(t);
  const manifest = read(directory, "package.json");
  const lock = read(directory, "package-lock.json");
  assert.equal(prepareReactVersion(directory, "18").react, "18.3.1");
  assert.equal(read(directory, "package.json"), manifest);
  assert.equal(read(directory, "package-lock.json"), lock);
});

test("React 19 changes only the selected dependency graph and preserves public peers", (t) => {
  const directory = fixture(t);
  const beforeManifest = JSON.parse(read(directory, "package.json"));
  const beforeLock = JSON.parse(read(directory, "package-lock.json"));
  const overlay = JSON.parse(
    fs.readFileSync(new URL("./react-19-lock.json", import.meta.url), "utf8"),
  );
  const versions = prepareReactVersion(directory, "19");
  const manifest = JSON.parse(read(directory, "package.json"));
  const lock = JSON.parse(read(directory, "package-lock.json"));
  assert.deepEqual(versions, overlay.devDependencies);
  assert.deepEqual(manifest.peerDependencies, beforeManifest.peerDependencies);
  assert.deepEqual(
    lock.packages[""].peerDependencies,
    beforeLock.packages[""].peerDependencies,
  );
  assert.equal(manifest.devDependencies.unrelated, "^1.0.0");
  assert.deepEqual(
    lock.packages["node_modules/unrelated"],
    beforeLock.packages["node_modules/unrelated"],
  );
  assert.deepEqual(
    lock.packages["node_modules/@types/prop-types"],
    beforeLock.packages["node_modules/@types/prop-types"],
  );
  assert.equal(lock.packages["node_modules/scheduler"].version, "0.28.0");
  const prepared = read(directory, "package-lock.json");
  prepareReactVersion(directory, "19");
  assert.equal(read(directory, "package-lock.json"), prepared);
});

test("an unsupported React major fails before modifying either file", (t) => {
  const directory = fixture(t);
  const manifest = read(directory, "package.json");
  const lock = read(directory, "package-lock.json");
  assert.throws(() => prepareReactVersion(directory, "20"), /must be 18 or 19/);
  assert.equal(read(directory, "package.json"), manifest);
  assert.equal(read(directory, "package-lock.json"), lock);
});

test("a React 19 checkout cannot silently run as the React 18 matrix leg", (t) => {
  const directory = fixture(t);
  prepareReactVersion(directory, "19");
  assert.throws(
    () => prepareReactVersion(directory, "18"),
    /React 18 lock entry/,
  );
});

test("a stale manifest/lockfile pair is rejected before preparing React 19", (t) => {
  const directory = fixture(t);
  const manifest = JSON.parse(read(directory, "package.json"));
  manifest.devDependencies.react = "19.3.1";
  fs.writeFileSync(
    path.join(directory, "package.json"),
    JSON.stringify(manifest),
  );
  const lock = read(directory, "package-lock.json");
  assert.throws(
    () => prepareReactVersion(directory, "19"),
    /disagree for react/,
  );
  assert.equal(read(directory, "package-lock.json"), lock);
});

test("verification rejects old type packages even when the runtime is correct", (t) => {
  const directory = fixture(t);
  const versions = prepareReactVersion(directory, "19");
  for (const [name, version] of Object.entries(versions)) {
    const packageDirectory = path.join(directory, "node_modules", name);
    fs.mkdirSync(packageDirectory, { recursive: true });
    fs.writeFileSync(
      path.join(packageDirectory, "package.json"),
      JSON.stringify({ version }),
    );
  }
  assert.deepEqual(verifyReactVersion(directory, "19"), versions);
  fs.writeFileSync(
    path.join(directory, "node_modules/@types/react/package.json"),
    JSON.stringify({ version: "18.3.23" }),
  );
  assert.throws(
    () => verifyReactVersion(directory, "19"),
    /Expected @types\/react@19\.3\.0; installed 18\.3\.23/,
  );
});
