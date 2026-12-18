import styled, { css } from "styled-components";
import { StyledButton } from "../button/__next__/button.style";
import StyledIcon from "../icon/icon.style";

const buttonDimensions = {
  small: "var(--global-size-s)",
  medium: "var(--global-size-m)",
  large: "var(--global-size-l)",
};

const getActiveLabelColor = (variantType: string, isWhite?: boolean) => {
  if (variantType !== "secondary") {
    return "var(--button-typical-primary-label-active)";
  }

  if (isWhite) {
    return "var(--button-typical-secondary-inverse-label-active)";
  }

  return "var(--button-typical-secondary-label-active)";
};

type StyledSplitButtonToggleProps = {
  $displayed: boolean;
  $size: "small" | "medium" | "large";
  isWhite?: boolean;
};

const StyledSplitButtonToggle = styled(
  StyledButton,
).attrs<StyledSplitButtonToggleProps>(({ isWhite }) => ({
  $inverse: isWhite,
}))<StyledSplitButtonToggleProps>`
  ${({ $displayed, $size, isWhite, $variantType }) => css`
    border-top-left-radius: var(--global-size-none);
    border-bottom-left-radius: var(--global-size-none);

    ${$displayed
      ? css`
          &:not(:disabled) {
            background-color: ${isWhite
              ? "var(--button-typical-secondary-bg-active)"
              : "var(--button-typical-primary-bg-active)"};
            border-color: ${isWhite
              ? "var(--button-typical-secondary-bg-active)"
              : "var(--button-typical-primary-bg-active)"};

            &,
            ${StyledIcon} {
              color: ${getActiveLabelColor($variantType, isWhite)};
            }
          }
        `
      : ""}

    position: relative;

    ${$variantType === "secondary"
      ? css`
          margin-left: calc(-1 * var(--global-borderwidth-s));
          &:hover,
          &:active {
            z-index: 1;
          }
          &:focus {
            z-index: 2;
          }
        `
      : css`
          margin-left: var(--global-space-comp-2-xs);
        `}

    width: ${buttonDimensions[$size]};
    min-height: ${buttonDimensions[$size]};
    height: 100%;
    padding: var(--global-space-none);
  `}
`;

export default StyledSplitButtonToggle;
