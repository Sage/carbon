import {
  getFusionTokensVersion,
  isMissingRelease,
  isReleasingCommit,
} from "./check-fusion-token-release.mjs";

const lockFile = (version) =>
  JSON.stringify({
    packages: {
      "node_modules/@sage/design-tokens": { version: "4.29.0" },
      "node_modules/@sage/design-tokens-fusion": { version },
    },
  });

describe("getFusionTokensVersion", () => {
  it("reads the installed version of the Fusion alias", () => {
    expect(getFusionTokensVersion(lockFile("18.17.1"))).toBe("18.17.1");
  });
});

describe("isReleasingCommit", () => {
  it.each([
    "fix(deps): bump fusion tokens",
    "feat: add white-labelling",
    "perf(table): render faster",
    "chore!: drop old tokens",
    "chore: bump tokens\n\nBREAKING CHANGE: tokens were renamed",
    "chore: bump tokens\n\nBREAKING-CHANGE: tokens were renamed",
    "chore: bump tokens\n\nbreaking change: tokens were renamed",
    "chore: bump tokens\n\nBREAKING CHANGE tokens were renamed",
    'revert: "chore: bump tokens"',
    'Revert "chore: bump tokens"',
  ])("returns true for %j", (message) => {
    expect(isReleasingCommit(message)).toBe(true);
  });

  it.each([
    "chore(deps): upgrade fusion tokens",
    "build(deps): update fusion tokens",
    "chore: bump tokens\n\nfix: mentioned in the body only",
    "chore: bump tokens\n\nthis is not a BREAKING CHANGE: just a mention",
  ])("returns false for %j", (message) => {
    expect(isReleasingCommit(message)).toBe(false);
  });
});

describe("isMissingRelease", () => {
  it("returns true when the tokens change without a releasing commit", () => {
    expect(
      isMissingRelease({
        baseLockFile: lockFile("18.15.0"),
        headLockFile: lockFile("18.17.1"),
        messages: ["chore(deps): upgrade fusion tokens"],
      }),
    ).toBe(true);
  });

  it("returns false when any commit creates a release", () => {
    expect(
      isMissingRelease({
        baseLockFile: lockFile("18.15.0"),
        headLockFile: lockFile("18.17.1"),
        messages: ["chore(deps): upgrade fusion tokens", "fix: update styles"],
      }),
    ).toBe(false);
  });

  it("returns false when the tokens are unchanged", () => {
    expect(
      isMissingRelease({
        baseLockFile: lockFile("18.17.1"),
        headLockFile: lockFile("18.17.1"),
        messages: ["chore: tidy up"],
      }),
    ).toBe(false);
  });
});
