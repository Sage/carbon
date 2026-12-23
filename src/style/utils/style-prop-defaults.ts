/** Unthemed spacing prefers global tokens and falls back to legacy tokens. */
export const defaultSpace = [
  "var(--global-space-none, var(--spacing000))",
  "var(--global-space-layout-3-xs, var(--spacing100))",
  "var(--global-space-layout-2-xs, var(--spacing200))",
  "var(--global-space-layout-xs, var(--spacing300))",
  "var(--global-space-layout-s, var(--spacing400))",
  "var(--global-space-layout-m, var(--spacing500))",
  "var(--global-space-layout-l, var(--spacing600))",
  "var(--global-space-layout-xl, var(--spacing700))",
  "var(--global-space-layout-2-xl, var(--spacing800))",
  "var(--global-space-layout-3-xl, var(--spacing900))",
  "var(--global-space-layout-4-xl, var(--spacing1000))",
];

/** Existing Carbon themes continue to supply this legacy scale. */
export const legacySpace = [
  "var(--spacing000)",
  "var(--spacing100)",
  "var(--spacing200)",
  "var(--spacing300)",
  "var(--spacing400)",
  "var(--spacing500)",
  "var(--spacing600)",
  "var(--spacing700)",
  "var(--spacing800)",
  "var(--spacing900)",
  "var(--spacing1000)",
];

// These were supplied implicitly by styled-system, including under CarbonProvider.
export const defaultBreakpoints = ["40em", "52em", "64em"];
