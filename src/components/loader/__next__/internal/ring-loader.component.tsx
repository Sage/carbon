import React, { useContext } from "react";

import { LoaderProps } from "../loader.component";
import {
  StyledRingCircleSvg,
  StyledLoaderLabel,
  StyledRingLoaderWrapper,
  StyledRingArc,
  StyledRingRotator,
  StyledRingTrack,
} from "../loader.style";

import useLocale from "../../../../hooks/__internal__/useLocale";
import useIdPolyfill from "../../../../hooks/__internal__/useIdPolyfill";
import ButtonContext from "../../../button/__next__/button.context";
import getAnimationTime from "./get-animation-time";

const RingLoader = ({
  inverse,
  size,
  variant,
  hasMotion,
  isTracked,
  animationTime,
  loaderLabel,
  showLabel,
  isSuccess,
  isError,
}: LoaderProps) => {
  const locale = useLocale();
  const { isInsideButton } = useContext(ButtonContext);
  const generatedId = useIdPolyfill();
  const gradientId = `loader-ring-gradient-${generatedId}`;
  const resolvedAnimationTime = getAnimationTime(animationTime, 0.783);

  const isAiRingVariant = variant === "ai-stacked" || variant === "ai-inline";
  const usesAiGradient = isAiRingVariant && !isSuccess && !isError;
  const ringVariant =
    isInsideButton || variant === "inline" || variant === "ai-inline"
      ? "inline"
      : "stacked";
  let ringSize = "medium";
  if (isInsideButton) {
    ringSize = "extra-small";
  } else if (size && ["extra-small", "small", "large"].includes(size)) {
    ringSize = size;
  }

  return (
    <StyledRingLoaderWrapper
      $loaderVariant={ringVariant}
      data-role="ring-loader-container"
    >
      <StyledRingCircleSvg
        $size={ringSize}
        role="presentation"
        viewBox="0 0 64 64"
        data-role="ring-loader-svg"
      >
        {usesAiGradient && (
          <defs>
            <linearGradient
              data-role="ai-ring-gradient"
              id={gradientId}
              x1="18.5"
              y1="30.5"
              x2="65"
              y2="30.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--mode-color-ai-alt-stop-1)" />
              <stop offset="40%" stopColor="var(--mode-color-ai-alt-stop-2)" />
              <stop offset="90%" stopColor="var(--mode-color-ai-alt-stop-3)" />
            </linearGradient>
          </defs>
        )}
        <StyledRingTrack data-role="outer-arc" $inverse={inverse} />
        <StyledRingRotator
          data-role="ring-rotator"
          $hasMotion={hasMotion}
          $isTracked={isTracked}
          $animationTime={resolvedAnimationTime}
        >
          <StyledRingArc
            data-role="inner-arc"
            pathLength="1"
            $inverse={inverse}
            $hasMotion={hasMotion}
            $isTracked={isTracked}
            $animationTime={resolvedAnimationTime}
            $isSuccess={isSuccess}
            $isError={isError}
            $isGradientVariant={usesAiGradient}
            $gradientId={usesAiGradient ? gradientId : undefined}
          />
        </StyledRingRotator>
      </StyledRingCircleSvg>
      {showLabel && (
        <StyledLoaderLabel
          $inverse={inverse}
          data-role="loader-label"
          variant="span"
          $loaderVariant={ringVariant}
          $loaderType="ring"
          $size={ringSize}
          $isInsideButton={isInsideButton}
        >
          {loaderLabel || locale?.loader.loading()}
        </StyledLoaderLabel>
      )}
    </StyledRingLoaderWrapper>
  );
};

export default RingLoader;
