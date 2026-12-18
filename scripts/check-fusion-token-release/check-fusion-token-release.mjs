/* eslint-disable no-console */
import { execFileSync } from "node:child_process";

// Fusion tokens are a dev dependency, but they are built into the published CSS.
// Dependabot skips npm aliases, so they are upgraded by hand and need a releasing commit.
const LOCK_ENTRY = "node_modules/@sage/design-tokens-fusion";

export function getFusionTokensVersion(lockFile) {
  return JSON.parse(lockFile).packages?.[LOCK_ENTRY]?.version;
}

export function isReleasingCommit(message) {
  const [header] = message.trim().split("\n");

  return (
    /^(feat|fix|perf)(\([^)]*\))?!?: /.test(header) ||
    /^\w+(\([^)]*\))?!: /.test(header) ||
    /^(revert: |Revert ")/.test(header) ||
    /^BREAKING[ -]CHANGE[:\s]/im.test(message)
  );
}

export function isMissingRelease({ baseLockFile, headLockFile, messages }) {
  return (
    getFusionTokensVersion(baseLockFile) !==
      getFusionTokensVersion(headLockFile) && !messages.some(isReleasingCommit)
  );
}

function runGitCommand(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 50 * 1024 * 1024,
  });
}

function main() {
  const { BASE_SHA, HEAD_SHA } = process.env;

  if (!BASE_SHA || !HEAD_SHA) {
    throw new Error("BASE_SHA and HEAD_SHA must be set.");
  }

  // Compare with the commit where this branch started (the merge base), so that
  // token upgrades made on master since then are not counted as this pull request's.
  const mergeBase = runGitCommand("merge-base", BASE_SHA, HEAD_SHA).trim();

  const baseLockFile = runGitCommand("show", `${mergeBase}:package-lock.json`);
  const headLockFile = runGitCommand("show", `${HEAD_SHA}:package-lock.json`);

  const missingRelease = isMissingRelease({
    baseLockFile,
    headLockFile,
    messages: runGitCommand(
      "log",
      "--no-merges",
      "--format=%B%x00",
      `${mergeBase}..${HEAD_SHA}`,
    )
      .split("\0")
      .filter((message) => message.trim()),
  });

  if (missingRelease) {
    console.error(
      '::error::@sage/design-tokens-fusion changed, which changes the published CSS. Add a "fix:" or "feat:" commit so that it is released.',
    );
    process.exit(1);
  }

  const baseVersion = getFusionTokensVersion(baseLockFile);
  const headVersion = getFusionTokensVersion(headLockFile);

  console.log(
    baseVersion === headVersion
      ? `design-tokens-fusion is unchanged (${headVersion}). No release commit needed.`
      : `design-tokens-fusion changed from ${baseVersion} to ${headVersion}. Commit prefix is OK, so it can be released.`,
  );
}

// Only auto-run when executed as a CLI, not when imported by tests.
if (process.env.NODE_ENV !== "test") {
  main();
}
