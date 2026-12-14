import fs from "node:fs";
import path from "node:path";
import generateExports from "./generate-exports.mjs";

export default function updatePackageExports(repo) {
  const manifest = path.join(repo, "package.json");
  const source = fs.readFileSync(manifest, "utf8");
  const metadata = JSON.parse(source);
  metadata.exports = generateExports(path.join(repo, "lib"));
  const output = `${JSON.stringify(metadata, null, 2)}\n`;
  if (output === source) return false;
  fs.writeFileSync(manifest, output);
  return true;
}
