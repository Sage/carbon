import styled, { css } from "styled-components";
import applyBaseTheme from "../../style/themes/apply-base-theme";
import visuallyHidden from "../../style/utils/visually-hidden";

const sizeMap = {
  small: {
    font: "var(--global-font-static-comp-regular-s)",
    fontOverLimit: "var(--global-font-static-comp-medium-s)",
    paddingTop: "var(--global-space-comp-xs)",
  },
  medium: {
    font: "var(--global-font-static-comp-regular-m)",
    fontOverLimit: "var(--global-font-static-comp-medium-m)",
    paddingTop: "var(--global-space-comp-xs)",
  },
  large: {
    font: "var(--global-font-static-comp-regular-l)",
    fontOverLimit: "var(--global-font-static-comp-medium-l)",
    paddingTop: "var(--global-space-comp-s)",
  },
};

const StyledCharacterCount = styled.div.attrs(applyBaseTheme)<{
  isOverLimit: boolean;
  $size: "small" | "medium" | "large";
  $disabled?: boolean;
}>`
  ${({ isOverLimit, $size, $disabled }) => css`
    text-align: left;
    color: var(--input-typical-txt-alt);
    font: ${sizeMap[$size].font};
    padding-top: ${sizeMap[$size].paddingTop};

    ${isOverLimit &&
    css`
      font: ${sizeMap[$size].fontOverLimit};
      color: var(--input-validation-label-error);
    `};

    ${$disabled &&
    css`
      color: var(--input-typical-txt-disabled);
    `}
  `}
`;

const VisuallyHiddenCharacterCount = styled.div`
  ::after {
    content: " ";
  }

  ${visuallyHidden}
`;

const VisuallyHiddenHint = styled.div`
  ::before {
    content: " ";
  }

  ::after {
    content: " ";
  }

  ${visuallyHidden}
`;

export {
  StyledCharacterCount,
  VisuallyHiddenCharacterCount,
  VisuallyHiddenHint,
};
