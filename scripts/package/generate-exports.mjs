import fs from "node:fs";
import path from "node:path";

// Preserve the PR's existing import families, rather than treating every
// source directory as a new supported entry point.
const publicRoots = new Set([
  "components",
  "hooks",
  "locales",
  "style",
  "__spec_helper__",
]);
const internalDirectory = /^_*internal_*$/;
const assetExtensions = ["css", "json", "svg", "woff", "woff2", "ttf"];

function* modules(directory, relative = "") {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const name = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) {
      if (!internalDirectory.test(entry.name)) {
        yield* modules(path.join(directory, entry.name), name);
      }
    } else if (entry.isFile()) {
      yield name;
    }
  }
}

export default function generateExports(libDir) {
  const entries = new Map([
    ["./package.json", "./package.json"],
    // Explicit file imports and assets keep their existing passthrough behavior.
    ["./lib/*.js", "./lib/*.js"],
    ...assetExtensions.map((extension) => [
      `./lib/*.${extension}`,
      `./lib/*.${extension}`,
    ]),
  ]);
  const emittedModules = new Map();
  for (const file of modules(libDir)) {
    const [root] = file.split("/");
    if (
      file !== "index.js" &&
      file !== "index.d.ts" &&
      !publicRoots.has(root)
    ) {
      continue;
    }
    const extension = file.endsWith(".d.ts")
      ? ".d.ts"
      : file.endsWith(".js")
        ? ".js"
        : undefined;
    // SVG wrappers have an actual .svg asset at their extensionless path.
    if (!extension || file.endsWith(".svg.js")) continue;
    const name = file.slice(0, -extension.length);
    const module = emittedModules.get(name) ?? {};
    module[extension === ".js" ? "runtime" : "types"] = `./lib/${file}`;
    emittedModules.set(name, module);
  }

  function add(alias, target) {
    const previous = entries.get(alias);
    if (previous && JSON.stringify(previous) !== JSON.stringify(target)) {
      throw new Error(
        `Conflicting export ${alias}: ${JSON.stringify(previous)} and ${JSON.stringify(target)}`,
      );
    }
    entries.set(alias, target);
  }

  for (const [name, { runtime, types }] of emittedModules) {
    // Runtime targets also resolve their adjacent .d.ts in TypeScript. Only
    // declaration-only modules need a conditional target with no runtime path.
    const target = runtime ?? { types };
    add(`./lib/${name}`, target);
    if (path.posix.basename(name) === "index") {
      const directory = path.posix.dirname(name);
      add(directory === "." ? "./lib" : `./lib/${directory}`, target);
    }
  }

  return Object.fromEntries(
    [...entries].sort(([left], [right]) =>
      left < right ? -1 : left > right ? 1 : 0,
    ),
  );
}
