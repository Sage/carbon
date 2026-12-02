import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const packageNames = ["react", "react-dom", "@types/react", "@types/react-dom"];

function readState(directory, major) {
  if (!["18", "19"].includes(major)) {
    throw new Error("React CI version must be 18 or 19");
  }

  const manifest = JSON.parse(
    fs.readFileSync(path.join(directory, "package.json"), "utf8"),
  );
  const lock = JSON.parse(
    fs.readFileSync(path.join(directory, "package-lock.json"), "utf8"),
  );

  if (lock.lockfileVersion !== 3 || !lock.packages?.[""]) {
    throw new Error("React CI setup requires a version 3 npm lockfile");
  }

  for (const name of packageNames) {
    if (
      !manifest.devDependencies?.[name] ||
      manifest.devDependencies[name] !==
        lock.packages[""].devDependencies?.[name]
    ) {
      throw new Error(`Manifest and lockfile disagree for ${name}`);
    }
  }

  return { manifest, lock };
}

function expectedVersions(lock, major) {
  const versions = Object.fromEntries(
    packageNames.map((name) => {
      const version = lock.packages[`node_modules/${name}`]?.version;
      if (!version?.startsWith(`${major}.`)) {
        throw new Error(`Expected React ${major} lock entry for ${name}`);
      }
      return [name, version];
    }),
  );

  if (versions.react !== versions["react-dom"]) {
    throw new Error("React and React DOM must have matching versions");
  }

  return versions;
}

export function prepareReactVersion(directory, major) {
  const { manifest, lock } = readState(directory, major);

  if (major === "19") {
    const overlay = JSON.parse(
      fs.readFileSync(new URL("./react-19-lock.json", import.meta.url), "utf8"),
    );

    Object.assign(manifest.devDependencies, overlay.devDependencies);
    Object.assign(lock.packages[""].devDependencies, overlay.devDependencies);
    for (const [packagePath, metadata] of Object.entries(overlay.packages)) {
      if (metadata === null) {
        delete lock.packages[packagePath];
      } else {
        lock.packages[packagePath] = metadata;
      }
    }
  }

  const versions = expectedVersions(lock, major);

  if (major === "19") {
    fs.writeFileSync(
      path.join(directory, "package.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    fs.writeFileSync(
      path.join(directory, "package-lock.json"),
      `${JSON.stringify(lock, null, 2)}\n`,
    );
  }

  return versions;
}

export function verifyReactVersion(directory, major) {
  const { lock } = readState(directory, major);
  const versions = expectedVersions(lock, major);

  for (const [name, expected] of Object.entries(versions)) {
    const installed = JSON.parse(
      fs.readFileSync(
        path.join(directory, "node_modules", name, "package.json"),
        "utf8",
      ),
    ).version;
    if (installed !== expected) {
      throw new Error(`Expected ${name}@${expected}; installed ${installed}`);
    }
  }

  return versions;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  try {
    const [operation, major] = process.argv.slice(2);
    const configure = new Map([
      ["prepare", prepareReactVersion],
      ["verify", verifyReactVersion],
    ]).get(operation);
    if (!configure)
      throw new Error("Use prepare or verify, followed by 18 or 19");
    process.stdout.write(
      `${JSON.stringify(configure(process.cwd(), major), null, 2)}\n`,
    );
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}
