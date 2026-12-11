import gap, { getGapValue } from "./box-gap";

describe.each([
  ["default export", gap],
  ["named export", getGapValue],
] as const)("box gap %s", (_name, resolveGap) => {
  test.each([
    [0, "var(--global-space-none)"],
    [1, "var(--global-space-layout-3-xs)"],
    [2, "var(--global-space-layout-2-xs)"],
    [3, "var(--global-space-layout-xs)"],
    [4, "var(--global-space-layout-s)"],
    [5, "var(--global-space-layout-m)"],
    [6, "var(--global-space-layout-l)"],
    [7, "var(--global-space-layout-xl)"],
    [8, "var(--global-space-layout-2-xl)"],
  ] as const)("maps numeric gap %s to %s", (value, expected) => {
    expect(resolveGap(value)).toBe(expected);
  });

  test.each([
    "20px",
    "20%",
    "var(--custom-gap)",
    "var(--spacing200)",
    "calc(1rem + 2px)",
  ])("preserves the supplied CSS string %s", (value) => {
    expect(resolveGap(value)).toBe(value);
  });
});
