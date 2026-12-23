import React from "react";
import ProgressTracker, { ProgressTrackerProps } from ".";

// Exports prevent unused-local errors for these compile-time examples.
// The existing bar interface remains extendable and compatible with ComponentProps.
interface ExtendedProgressTrackerProps extends ProgressTrackerProps {
  custom: string;
}
export const barProps: React.ComponentProps<typeof ProgressTracker> = {};
export const extendedBarProps: ExtendedProgressTrackerProps = {
  custom: "value",
};

// Bar: default and explicit discriminator.
export const defaultBar = (
  <ProgressTracker labelsPosition="top" length="100px" />
);
export const explicitBar = (
  <ProgressTracker variantType="bar" labelWidth="120px" />
);
// @ts-expect-error Ring positions are not supported by the default bar.
export const invalidBarPosition = <ProgressTracker labelsPosition="inside" />;
// @ts-expect-error Ring-only props require the ring discriminator.
export const invalidDefaultBarInverse = <ProgressTracker inverse />;

// Ring: outside labels work for every size; inside labels require m or l.
export const defaultRing = (
  <ProgressTracker variantType="ring" aria-label="Setup" />
);
export const smallOutsideRing = (
  <ProgressTracker
    variantType="ring"
    aria-label="Setup"
    size="small"
    labelsPosition="outside"
  />
);
export const mediumInsideRing = (
  <ProgressTracker
    variantType="ring"
    aria-label="Setup"
    size="medium"
    labelsPosition="inside"
  />
);
export const largeInsideRing = (
  <ProgressTracker
    variantType="ring"
    aria-label="Setup"
    size="large"
    labelsPosition="inside"
  />
);
export const invalidRingLength = (
  // @ts-expect-error Length is only supported for the bar.
  <ProgressTracker variantType="ring" aria-label="Setup" length="100px" />
);
export const invalidRingLabelWidth = (
  // @ts-expect-error labelWidth is only supported for the bar.
  <ProgressTracker variantType="ring" aria-label="Setup" labelWidth="120px" />
);
export const invalidSmallInsideRing = (
  // @ts-expect-error Small rings cannot place labels inside.
  <ProgressTracker
    variantType="ring"
    aria-label="Setup"
    size="small"
    labelsPosition="inside"
  />
);
