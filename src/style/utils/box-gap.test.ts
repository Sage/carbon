import gap, { getGapValue } from "./box-gap";

describe.each([
  ["default export", gap],
  ["named export", getGapValue],
] as const)("box gap %s", (_name, resolveGap) => {
  test.each([
    [0, "var(--global-space-none, var(--spacing000))"],
    [1, "var(--global-space-layout-3-xs, var(--spacing100))"],
    [2, "var(--global-space-layout-2-xs, var(--spacing200))"],
    [3, "var(--global-space-layout-xs, var(--spacing300))"],
    [4, "var(--global-space-layout-s, var(--spacing400))"],
    [5, "var(--global-space-layout-m, var(--spacing500))"],
    [6, "var(--global-space-layout-l, var(--spacing600))"],
    [7, "var(--global-space-layout-xl, var(--spacing700))"],
    [8, "var(--global-space-layout-2-xl, var(--spacing800))"],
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
