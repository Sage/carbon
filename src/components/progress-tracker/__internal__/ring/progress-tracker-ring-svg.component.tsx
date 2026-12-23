import React from "react";
import type { TrackerVariants } from "../../progress-tracker.types";

const ringVariants: Record<TrackerVariants, string> = {
  neutral: "var(--progress-loader-fg-default)",
  success: "var(--progress-loader-fg-complete)",
  information: "var(--progress-fg-info)",
  warning: "var(--progress-fg-caution)",
  error: "var(--progress-fg-error)",
};

const inverseRingVariants: Record<TrackerVariants, string> = {
  neutral: "var(--progress-inverse-fg-default)",
  success: "var(--progress-inverse-fg-alt)",
  information: "var(--progress-inverse-fg-info)",
  warning: "var(--progress-inverse-fg-caution)",
  error: "var(--progress-inverse-fg-error)",
};

const VIEWBOX_SIZE = 64;
const CENTER = VIEWBOX_SIZE / 2;
const STROKE_WIDTH = 8;
const END_RADIUS = STROKE_WIDTH / 2;
const RING_RADIUS = CENTER - END_RADIUS;
const NORMALIZED_CIRCUMFERENCE = 100;

// Rounded ends extend beyond the line. Calculate their angular size from the
// rounded end radius and ring radius, then convert it to the normalized
// circumference. Insetting each end keeps the visible arc close to the progress.
const END_INSET =
  (Math.asin(END_RADIUS / RING_RADIUS) / (2 * Math.PI)) *
  NORMALIZED_CIRCUMFERENCE;

const getArcStroke = (progress: number) => {
  const isFullRing = progress >= 100;
  const isShortArc = progress < 2 * END_INSET;
  // The arc length excludes the rounded ends.
  const arcLength = isShortArc ? progress : progress - 2 * END_INSET;

  return {
    strokeLinecap: isShortArc ? ("butt" as const) : ("round" as const),
    strokeDasharray: isFullRing
      ? undefined
      : `${arcLength} ${NORMALIZED_CIRCUMFERENCE}`,
    strokeDashoffset: !isFullRing && !isShortArc ? -END_INSET : undefined,
  };
};

interface ProgressTrackerRingSvgProps {
  progress: number;
  inverse: boolean;
  variant: TrackerVariants;
}

const ProgressTrackerRingSvg = ({
  progress,
  inverse,
  variant,
}: ProgressTrackerRingSvgProps) => {
  const { strokeLinecap, strokeDasharray, strokeDashoffset } =
    getArcStroke(progress);

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      aria-hidden="true"
    >
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RING_RADIUS}
        fill="none"
        strokeWidth={STROKE_WIDTH}
        stroke={
          inverse
            ? "var(--progress-loader-inverse-bg-default)"
            : "var(--progress-loader-bg-default)"
        }
      />
      {progress > 0 && (
        <circle
          data-element="progress-ring-arc"
          cx={CENTER}
          cy={CENTER}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap={strokeLinecap}
          pathLength={NORMALIZED_CIRCUMFERENCE}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          stroke={
            inverse ? inverseRingVariants[variant] : ringVariants[variant]
          }
        />
      )}
    </svg>
  );
};

export default ProgressTrackerRingSvg;
