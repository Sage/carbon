import React from "react";
import ProgressTrackerBar from "./__internal__/bar/progress-tracker-bar.component";
import ProgressTrackerRing from "./__internal__/ring/progress-tracker-ring.component";
export type { ProgressTrackerBaseProps } from "./progress-tracker.types";
// Preserve the existing import path for consumers of this type.
export type { TrackerVariants } from "./progress-tracker.types";
import type { ProgressTrackerProps as ProgressTrackerBarProps } from "./__internal__/bar/progress-tracker-bar.component";
import type { ProgressTrackerRingProps } from "./__internal__/ring/progress-tracker-ring.component";
export type { ProgressTrackerProps } from "./__internal__/bar/progress-tracker-bar.component";

type RingOnlyProps = Exclude<
  keyof ProgressTrackerRingProps,
  keyof ProgressTrackerBarProps
>;
type BarOnlyProps = Exclude<
  keyof ProgressTrackerBarProps,
  keyof ProgressTrackerRingProps
>;
type Disallow<T extends string> = Partial<Record<T, never>>;

type ProgressTrackerComponentProps =
  | (ProgressTrackerBarProps & Disallow<RingOnlyProps>)
  | (ProgressTrackerRingProps & Disallow<BarOnlyProps>);

interface ProgressTrackerComponent {
  (props: ProgressTrackerComponentProps): React.ReactElement;
  // Keep React.ComponentProps<typeof ProgressTracker> as bar props for backward compatibility.
  (props: ProgressTrackerBarProps): React.ReactElement;
  displayName?: string;
}

export const ProgressTracker: ProgressTrackerComponent = ({
  progress = 0,
  variant = "neutral",
  ...props
}: ProgressTrackerComponentProps) => {
  if (props.variantType === "ring") {
    return (
      <ProgressTrackerRing {...props} progress={progress} variant={variant} />
    );
  }
  return (
    <ProgressTrackerBar {...props} progress={progress} variant={variant} />
  );
};

ProgressTracker.displayName = "ProgressTracker";

export default ProgressTracker;
