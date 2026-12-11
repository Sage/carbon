import { defaultSpace } from "./style-prop-defaults";

export const GAP_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export type AllowedNumericalValues = (typeof GAP_VALUES)[number];
export type Gap = AllowedNumericalValues | string;

// Gaps deliberately ignore the theme, including any consumer spacing scale.
export const getGapValue = (gapValue: number | string): string =>
  typeof gapValue === "number" ? defaultSpace[gapValue] : gapValue;

export default getGapValue;
