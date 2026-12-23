import React, { useEffect, useRef, useState } from "react";
import useLocale from "../../../../hooks/__internal__/useLocale";
import tagComponent from "../../../../__internal__/utils/helpers/tags";
import type { ProgressTrackerBaseProps } from "../../progress-tracker.types";
import ProgressTrackerRingSvg from "./progress-tracker-ring-svg.component";
import progressRingSizeMap from "./progress-tracker-ring.config";

import {
  StyledProgressTrackerRing,
  StyledRingContainer,
  StyledRingLabel,
  StyledRingDescription,
  StyledDescriptionMeasure,
} from "./progress-tracker-ring.style";
import type {
  RingLayout,
  RingSize,
  LabelsPosition,
} from "./progress-tracker-ring.types";
type RingLabelPlacementProps =
  | {
      /** Size of the ring. Defaults to "medium". */
      size?: RingSize;
      /** Position of the ring's value label. Defaults to "outside". */
      labelsPosition?: Extract<LabelsPosition, "outside">;
    }
  | {
      /** Size of the ring when its value label is inside. Defaults to "medium". */
      size?: "medium" | "large";
      /** Place the value label inside a medium or large ring. */
      labelsPosition: Extract<LabelsPosition, "inside">;
    };

export type ProgressTrackerRingProps = ProgressTrackerBaseProps &
  RingLabelPlacementProps & {
    /** Select the ring form of the progress tracker. */
    variantType: "ring";
    /** Use the ring on a contrasting background. Defaults to false. */
    inverse?: boolean;
  };

const ProgressTrackerRing = ({
  variantType: _variantType,
  progress = 0,
  size = "medium",
  labelsPosition = "outside",
  description,
  currentProgressLabel,
  maxProgressLabel,
  customValuePreposition,
  variant = "neutral",
  inverse = false,
  ...rest
}: ProgressTrackerRingProps) => {
  const locale = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [layout, setLayout] = useState<RingLayout>("inline");
  const value = Number.isFinite(progress)
    ? Math.min(100, Math.max(0, progress))
    : 0;
  const { ringSize, textArrangement } = progressRingSizeMap[size];
  const displayedCurrentLabel = currentProgressLabel || `${value}%`;
  const displayedMaxLabel = currentProgressLabel ? maxProgressLabel : "100%";
  useEffect(() => {
    const root = rootRef.current;
    const ring = ringRef.current;
    const measure = measureRef.current;
    if (!root || !ring) return undefined;
    const update = () => {
      const gap = parseFloat(getComputedStyle(root).columnGap) || 0;
      const ringWidth = ring.getBoundingClientRect().width;
      const valueWidth =
        labelsPosition === "outside"
          ? valueRef.current?.getBoundingClientRect().width || 0
          : 0;
      const available = root.clientWidth;
      if (
        labelsPosition === "outside" &&
        available < ringWidth + gap + valueWidth
      ) {
        setLayout("textBelow");
        return;
      }
      if (!description || !measure) {
        setLayout("inline");
        return;
      }
      const reserved =
        ringWidth +
        gap +
        (textArrangement === "sideBySide" && labelsPosition === "outside"
          ? valueWidth + gap
          : 0);
      const width = Math.max(0, available - reserved);
      measure.style.width = `${width}px`;
      const lineHeight = parseFloat(getComputedStyle(measure).lineHeight);
      setLayout(
        width <= 0 ||
          (lineHeight > 0 &&
            measure.getBoundingClientRect().height > lineHeight * 3 + 0.5)
          ? "descriptionBelow"
          : "inline",
      );
    };
    update();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(update);
    observer?.observe(root);
    observer?.observe(ring);
    if (valueRef.current) observer?.observe(valueRef.current);
    if (measure) observer?.observe(measure);
    document.fonts?.addEventListener("loadingdone", update);
    return () => {
      observer?.disconnect();
      document.fonts?.removeEventListener("loadingdone", update);
    };
  }, [
    description,
    size,
    labelsPosition,
    displayedCurrentLabel,
    displayedMaxLabel,
    customValuePreposition,
    textArrangement,
  ]);
  const label = (
    <StyledRingLabel
      ref={valueRef}
      data-element="progress-ring-value"
      $size={size}
      $layout={layout}
      $labelsPosition={labelsPosition}
    >
      {displayedCurrentLabel}
      {displayedMaxLabel &&
        ` ${customValuePreposition || locale.progressTracker.of()} ${displayedMaxLabel}`}
    </StyledRingLabel>
  );
  return (
    <StyledProgressTrackerRing
      {...rest}
      {...tagComponent("progress-ring", rest)}
      ref={rootRef}
      $inverse={inverse}
      $size={size}
      $layout={layout}
      $labelsPosition={labelsPosition}
    >
      <StyledRingContainer
        ref={ringRef}
        $ringSize={ringSize}
        $layout={layout}
        $textArrangement={textArrangement}
        $labelsPosition={labelsPosition}
        $hasDescription={!!description}
      >
        <ProgressTrackerRingSvg
          progress={value}
          inverse={inverse}
          variant={variant}
        />
        {labelsPosition === "inside" && label}
      </StyledRingContainer>
      {labelsPosition === "outside" && label}
      {description && (
        <StyledRingDescription
          data-element="progress-tracker-description"
          $layout={layout}
          $textArrangement={textArrangement}
          $labelsPosition={labelsPosition}
        >
          {description}
        </StyledRingDescription>
      )}
      {description && (
        <StyledDescriptionMeasure ref={measureRef} aria-hidden="true">
          {description}
        </StyledDescriptionMeasure>
      )}
    </StyledProgressTrackerRing>
  );
};

ProgressTrackerRing.displayName = "ProgressTrackerRing";
export default ProgressTrackerRing;
