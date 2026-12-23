import { defaultSpace, legacySpace } from "./style-prop-defaults";

export const GAP_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export type AllowedNumericalValues = (typeof GAP_VALUES)[number];
export type Gap = AllowedNumericalValues | string;

export const getGapValue = (
  gapValue: number | string,
  hasTheme = false,
): string =>
  typeof gapValue === "number"
    ? (hasTheme ? legacySpace : defaultSpace)[gapValue]
    : gapValue;

export default getGapValue;
