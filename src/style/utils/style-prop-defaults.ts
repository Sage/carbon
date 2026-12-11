/** Unthemed Box spacing uses the new tokens, without constructing a theme. */
export const defaultSpace = [
  "var(--global-space-none)",
  "var(--global-space-layout-3-xs)",
  "var(--global-space-layout-2-xs)",
  "var(--global-space-layout-xs)",
  "var(--global-space-layout-s)",
  "var(--global-space-layout-m)",
  "var(--global-space-layout-l)",
  "var(--global-space-layout-xl)",
  "var(--global-space-layout-2-xl)",
  "var(--global-space-layout-3-xl)",
  "var(--global-space-layout-4-xl)",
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
