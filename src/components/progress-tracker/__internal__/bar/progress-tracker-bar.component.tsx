import React from "react";
import useLocale from "../../../../hooks/__internal__/useLocale";
import tagComponent from "../../../../__internal__/utils/helpers/tags";
import type { ProgressTrackerBaseProps } from "../../progress-tracker.types";
import {
  StyledProgressBar,
  StyledLabelWrapper,
  StyledProgressTracker,
  StyledValue,
  StyledValuesWrapper,
} from "./progress-tracker-bar.style";

/**
 * Props for the bar form. The existing name is retained for compatibility
 * with consumers who use or extend ProgressTrackerProps.
 */
export interface ProgressTrackerProps extends ProgressTrackerBaseProps {
  /** The form of the progress tracker. Defaults to "bar"; use "ring" for the ring form. */
  variantType?: "bar";
  /** Size of the bar. Defaults to "medium". The ring also has a size prop with its own options. */
  size?: "small" | "medium" | "large";
  /** Length of the bar, as any valid CSS string. Defaults to "256px". */
  length?: string;
  /**
   * Flag to control the bar's error state.
   * @deprecated Please use variant="error" instead.
   */
  error?: boolean;
  /** Position of the bar's value labels. Defaults to "top". The ring has different positions. */
  labelsPosition?: "top" | "bottom" | "left";
  /** Width of the bar's label when its position is "left". */
  labelWidth?: string;
}

const ProgressTrackerBar = ({
  variantType: _variantType,
  size = "medium",
  length = "256px",
  error,
  progress = 0,
  description,
  currentProgressLabel,
  customValuePreposition,
  maxProgressLabel,
  labelsPosition = "top",
  labelWidth,
  variant = "neutral",
  ...rest
}: ProgressTrackerProps) => {
  const l = useLocale();
  const prefixLabels = labelsPosition !== "bottom";
  const internalVariant = error ? "error" : variant;

  const renderValueLabels = () => {
    let displayedCurrentProgressLabel, displayedMaxProgressLabel;

    if (currentProgressLabel) {
      displayedCurrentProgressLabel = currentProgressLabel;
      displayedMaxProgressLabel = maxProgressLabel || undefined;
    } else {
      displayedCurrentProgressLabel = `${progress}%`;
      displayedMaxProgressLabel = "100%";
    }

    return (
      <StyledLabelWrapper
        data-role="values-label"
        $size={size}
        $labelWidth={labelWidth}
      >
        <StyledValuesWrapper>
          <StyledValue data-element="current-progress-label" $size={size}>
            {displayedCurrentProgressLabel}
          </StyledValue>

          {displayedMaxProgressLabel && (
            <>
              <span data-element="custom-preposition">
                {customValuePreposition || l.progressTracker.of()}
              </span>
              <StyledValue data-element="max-progress-label" $size={size}>
                {displayedMaxProgressLabel}
              </StyledValue>
            </>
          )}
        </StyledValuesWrapper>

        {description && (
          <span data-element="progress-tracker-description">{description}</span>
        )}
      </StyledLabelWrapper>
    );
  };

  return (
    <StyledProgressTracker
      $length={length}
      $labelsPosition={labelsPosition}
      $size={size}
      {...rest}
      {...tagComponent("progress-bar", rest)}
    >
      {prefixLabels && renderValueLabels()}
      <StyledProgressBar
        data-role="progress-bar"
        aria-hidden="true"
        $variant={internalVariant}
        $size={size}
        $progress={progress}
      />
      {!prefixLabels && renderValueLabels()}
    </StyledProgressTracker>
  );
};

export default ProgressTrackerBar;
