import { MarginProps } from "styled-system";
import { TagProps } from "../../__internal__/utils/helpers/tags";

export type TrackerVariants =
  | "neutral"
  | "warning"
  | "information"
  | "error"
  | "success";

/** Props shared by the bar and ring forms (variantType). */
export interface ProgressTrackerBaseProps extends MarginProps, TagProps {
  /** Color variant, shared by the bar and ring. Defaults to "neutral". */
  variant?: TrackerVariants;
  /** Current progress as a percentage, shared by the bar and ring. Defaults to 0. */
  progress?: number;
  /** Description displayed with the bar or ring. */
  description?: string;
  /** Value to display as current progress on the bar or ring. */
  currentProgressLabel?: string;
  /** Value to display as the maximum progress limit on the bar or ring. */
  maxProgressLabel?: string;
  /** Text between the current and maximum value labels on the bar or ring. */
  customValuePreposition?: string;
}
