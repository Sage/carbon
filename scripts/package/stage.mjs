import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import generateExports from "./generate-exports.mjs";

export default function stagePackage(repo) {
  const libDir = path.join(repo, "lib");
  const exports = generateExports(libDir);
  const source = JSON.parse(
    fs.readFileSync(path.join(repo, "package.json"), "utf8"),
  );
  // The published artifact has no source-checkout lifecycle or release scripts.
  const metadata = { ...source };
  for (const field of [
    "scripts",
    "devDependencies",
    "release",
    "lint-staged",
    "private",
  ]) {
    delete metadata[field];
  }
  const directory = path.join(repo, "dist/package");
  fs.rmSync(directory, { recursive: true, force: true });
  fs.mkdirSync(directory, { recursive: true });
  fs.cpSync(libDir, path.join(directory, "lib"), { recursive: true });
  for (const name of ["README.md", "LICENSE"]) {
    fs.copyFileSync(path.join(repo, name), path.join(directory, name));
  }
  fs.writeFileSync(
    path.join(directory, "package.json"),
    `${JSON.stringify({ ...metadata, exports }, null, 2)}\n`,
  );
  return directory;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const repo = fileURLToPath(new URL("../../", import.meta.url));
  stagePackage(repo);
  process.stdout.write(
    "Staged publish package with generated exports in dist/package.\n",
  );
}
