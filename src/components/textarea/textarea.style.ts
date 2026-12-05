import styled, { css } from "styled-components";
import { margin } from "styled-system";

import StyledHintText from "../../__internal__/hint-text/hint-text.style";
import InputPresentationStyle from "../../__internal__/legacy-input/input-presentation.style";
import InputIconToggleStyle from "../../__internal__/input-icon-toggle/input-icon-toggle.style";
import StyledValidationMessage from "../../__internal__/validation-message/validation-message.style";
import applyBaseTheme from "../../style/themes/apply-base-theme";
import { TextareaProps, getDefaultMinHeightBySize } from "./textarea.component";
import addFocusStyling from "../../style/utils/add-focus-styling";

export type ResizeOptions = "none" | "both" | "horizontal" | "vertical";

export type TextAreaSize = "small" | "medium" | "large";
export interface StyledTextAreaProps
  extends Pick<TextareaProps, "minHeight" | "borderRadius"> {
  /** When true, label is placed in line an input */
  labelInline?: boolean;
  /** When true, adjusts padding for icon */
  hasIcon?: boolean;
  /** Specify the resize behavior of the textarea */
  $resize?: "none" | "both" | "horizontal" | "vertical";
  /** Specify a custom max-width for the textarea */
  $maxWidth?: string;
  $size: TextAreaSize;
  $readOnly?: boolean;
  $hasHint?: boolean;
  $isRequired?: boolean;
  $disabled?: boolean;
  $hasWarning?: boolean;
  $hasError?: boolean;
  $labelSpacing?: 1 | 2;
  $labelWidth: number;
  $inputWidth?: number | undefined;
  $hideBorders?: boolean;
  $labelAlign?: "left" | "right";
  $labelInline?: boolean;
  $align?: "left" | "right";
}

interface StyledTextareaLabelContainerProps {
  $labelInline?: boolean;
  $labelAlign?: "left" | "right";
  $labelSpacing?: 1 | 2;
  $size: TextAreaSize;
}

interface StyledTextareaFieldLineProps {
  $labelInline?: boolean;
}

const LEGACY_LABEL_CONTAINER_WIDTH = 30;

const InputSizes = {
  small: {
    horizontalPadding: "var(--global-space-comp-s)",
    verticalPadding: "var(--global-space-comp-xs)",
  },
  medium: {
    horizontalPadding: "var(--global-space-comp-m)",
    verticalPadding: "var(--global-space-comp-s)",
  },
  large: {
    horizontalPadding: "var(--global-space-comp-l)",
    verticalPadding: "var(--global-space-comp-m)",
  },
};

const getResizeWidth = ({
  $resize,
  labelInline,
  $labelWidth,
  $inputWidth,
}: {
  $resize?: ResizeOptions;
  labelInline?: boolean;
  $labelWidth: number;
  $inputWidth?: number;
}) => {
  if (!$resize || $resize === "none") {
    return;
  }

  const widthValue = $inputWidth || 100 - $labelWidth;

  return labelInline ? `${widthValue}vw` : "100vw";
};

export const getFont = (size: TextAreaSize, format: "medium" | "regular") => {
  const sizeMap = {
    small: `var(--global-font-static-comp-${format}-s)`,
    medium: `var(--global-font-static-comp-${format}-m)`,
    large: `var(--global-font-static-comp-${format}-l)`,
  };

  return css`
    font: ${sizeMap[size]};
  `;
};

const getMarginBottom = (hasHint: boolean, size?: TextAreaSize) => {
  if (hasHint) {
    return css`
      margin-bottom: 0px;
    `;
  }

  const sizeMap = {
    small: "var(--global-space-comp-xs)",
    medium: "var(--global-space-comp-s)",
    large: "var(--global-space-comp-m)",
  };

  return css`
    ${size && `margin-bottom: ${sizeMap[size]};`};
  `;
};

const StyledTextarea = styled.div.attrs(applyBaseTheme)<StyledTextAreaProps>`
  margin-bottom: var(--fieldSpacing);
  ${margin};

  textarea[data-element="input"] {
    background: transparent;
    border: none;
    ${({ $size }) => getFont($size, "regular")}
    box-sizing: border-box;
    color: var(--input-typical-txt-default);
    display: block;
    flex-grow: 1;
    margin: 0;
    min-width: 0;
    outline: none;
    border-radius: ${({ borderRadius }) =>
      !borderRadius && "var(--global-radius-action-m)"};
    resize: ${({ $resize }) => $resize};
    min-height: ${({ minHeight, $size }) =>
      minHeight ? `${minHeight}px` : getDefaultMinHeightBySize($size)};
    padding: ${({ $size }) =>
      `${InputSizes[$size].verticalPadding} ${InputSizes[$size].horizontalPadding}`};
    width: ${({ $resize, labelInline, $labelWidth, $inputWidth }) =>
      getResizeWidth({ $resize, labelInline, $labelWidth, $inputWidth }) ||
      "100%"};
    ${({ $resize, $maxWidth }) =>
      $resize !== "none" && $maxWidth && `max-width: ${$maxWidth};`};

    ${({ hasIcon }) => hasIcon && "padding-right: var(--global-size-m);"}

    ${({ $align }) => $align && `text-align: ${$align};`}
 
    ${({ $disabled }) =>
      $disabled && `color: var(--input-typical-txt-disabled);`}
    
    &::-webkit-scrollbar {
      width: 12px;
      border-radius: var(--global-radius-container-circle);
    }

    &::-webkit-scrollbar-track {
      background-color: var(--container-scrollbar-bg-default);
      border-radius: 0 var(--global-radius-container-circle)
        var(--global-radius-container-circle) 0;
      margin-top: 1px; // To prevent the scrollbar track from overlapping with the validation box-shadow inset
      ${(props) =>
        props.$resize !== "none" &&
        css`
          border-radius: 0 var(--global-radius-container-circle) 0 0;
        `}
    }

    &::-webkit-scrollbar-thumb {
      border-radius: var(--global-radius-container-circle);
      background-clip: padding-box;
      border: var(--global-space-comp-2-xs) solid transparent;
      background-color: var(--container-scrollbar-fg-default);
      ${({ $size }) =>
        $size === "large" ? "min-height: 41px;" : "min-height: 33px;"};
    }

    &::-webkit-resizer {
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='5' height='5' viewBox='0 0 5 5' fill='none'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M4.12983 2.12983C4.32507 2.32507 4.32507 2.64162 4.12983 2.83686L2.83686 4.12983C2.64162 4.32507 2.32507 4.32507 2.12983 4.12983C1.93459 3.93459 1.93459 3.61804 2.12983 3.4228L3.4228 2.12983C3.61804 1.93459 3.93459 1.93459 4.12983 2.12983ZM3.12202 0.146431C3.31726 0.341672 3.31726 0.658221 3.12202 0.853462L0.853462 3.12202C0.658221 3.31726 0.341672 3.31726 0.146431 3.12202C-0.0488103 2.92678 -0.0488103 2.61023 0.146431 2.41499L2.41499 0.146431C2.61023 -0.0488103 2.92678 -0.0488104 3.12202 0.146431Z' fill='%2375838F'/%3E%3C/svg%3E");
      background-size: 6px 6px;
      background-repeat: no-repeat;
      background-position: center;
      border-radius: 0 0 var(--global-radius-container-circle) 0;
    }

    &.has-scrollbar::-webkit-resizer {
      background-color: var(--container-scrollbar-bg-default);
    }

    &::-webkit-scrollbar-corner {
      background: transparent;
      border-radius: 0 0 var(--global-radius-container-circle) 0;
    }
  }

  [data-role="textarea-label-container"] {
    ${({ $hasHint, $size }) => getMarginBottom(!!$hasHint, $size)}
  }

  ${({ labelInline, $labelSpacing, $size }) =>
    labelInline &&
    css`
      [data-role="textarea-label-container"] {
        padding-top: ${$size === "small"
          ? "var(--global-space-comp-xs)"
          : "var(--global-space-comp-s)"};
        margin-bottom: 0px;
        ${!$labelSpacing &&
        `padding-right: ${$size === "large" ? "var(--global-space-comp-xl)" : "var(--global-space-comp-l)"};`}
      }
    `}

  [data-component="label"] {
    color: ${({ $disabled }) =>
      $disabled
        ? "var(--input-labelset-label-disabled)"
        : "var(--input-labelset-label-default)"};
    ${({ $size }) => getFont($size, "medium")}
    ${({ $readOnly }) =>
      $readOnly && "color: var(--input-labelset-label-read-only);"}
    ${({ $isRequired, $size, $disabled }) =>
      $isRequired &&
      css`
        ::after {
          ${getFont($size, "medium")}
          color: var(--input-labelset-label-${$disabled
            ? "disabled"
            : "required"});
          margin-left: var(--global-space-comp-xs);
        }
      `}
  }

  ${InputIconToggleStyle} {
    height: 40px;
    position: absolute;
    height: 100%;
    top: 0px;
    right: 4px;
  }

  ${InputPresentationStyle} {
    background: var(--input-typical-bg-default);
    ${({ $hideBorders }) =>
      $hideBorders
        ? `border: 1px solid transparent;`
        : `border: 1px solid var(--input-typical-border-default);`}
    ${({ $hasError }) =>
      $hasError &&
      `box-shadow: inset 0 0 0 1px var(--input-validation-border-error);
        border-color: var(--input-validation-border-error) !important;`}
    padding: 1px; // To prevent the validation box-shadow inset from overlapping with the scrollbar track
    border-radius: ${({ borderRadius }) =>
      !borderRadius && "var(--global-radius-action-m)"};
    min-height: var(--global-size-4-xl);

    width: ${({ $resize }) => ($resize !== "none" ? "auto" : "100%")};
    max-width: 100%;

    ${({ $disabled }) =>
      $disabled &&
      css`
        background: var(--input-typical-bg-disabled);
        border-color: var(--input-typical-border-disabled);
      `}
    ${({ $readOnly }) =>
      $readOnly &&
      css`
        background: var(--input-typical-bg-read-only);
        border-color: var(--input-typical-border-read-only);
      `}
  }

  ${InputPresentationStyle}:focus-within {
    ${addFocusStyling()}
    z-index: 2;
  }

  ${StyledHintText} {
    display: flex;
    ${({ $size }) => getMarginBottom(false, $size)}
    color: ${({ $disabled }) =>
      $disabled
        ? "var(--input-labelset-label-disabled)"
        : "var(--input-labelset-label-default)"};
  }

  ${({ $labelAlign }) => css`
    ${StyledHintText} {
      justify-content: ${$labelAlign !== "right" ? "flex-start" : "flex-end"};
    }
  `};

  ${StyledValidationMessage} {
    ${({ $hasWarning, $size }) =>
      $hasWarning &&
      css`
        color: var(--input-validation-label-warn);
        ${getFont($size, "regular")}
      `}
    ${({ $hasError, $size }) =>
      $hasError &&
      css`
        color: var(--input-validation-label-error);
        ${getFont($size, "medium")}
      `}
  }
`;

export const StyledTextareaFieldLine = styled.div<StyledTextareaFieldLineProps>`
  display: ${({ $labelInline }) => ($labelInline ? "flex" : "block")};
`;

const getLabelSpacing = (labelSpacing?: number, size?: TextAreaSize) => {
  if (labelSpacing) {
    return `var(${
      labelSpacing === 1 ? "--global-space-comp-s" : "--global-space-comp-l"
    })`;
  }
  return size === "large"
    ? "var(--global-space-comp-xl)"
    : "var(--global-space-comp-l)";
};

export const StyledTextareaLabelContainer = styled.div<StyledTextareaLabelContainerProps>`
  display: flex;
  flex-direction: column;
  margin-bottom: var(--global-space-comp-s);
  ${({ $labelInline, $labelAlign, $labelSpacing, $size }) => {
    const resolvedAlign = $labelInline
      ? ($labelAlign ?? "right")
      : ($labelAlign ?? "left");

    const resolvedSpacing = $labelInline
      ? getLabelSpacing($labelSpacing, $size)
      : undefined;

    return css`
      align-items: ${resolvedAlign !== "right" ? "flex-start" : "flex-end"};

      [data-component="label"] {
        width: 100%;
        text-align: ${resolvedAlign !== "right" ? "left" : "right"};
      }

      ${$labelInline &&
      css`
        box-sizing: border-box;
        margin-bottom: 0;
        width: ${LEGACY_LABEL_CONTAINER_WIDTH}%;
        padding-right: ${resolvedSpacing};
      `}
    `;
  }}
`;

export const StyledTextareaInput = styled.textarea``;

export const StyledTextareaValidationContainer = styled.div<{
  labelInline?: boolean;
  $inputWidth?: number;
  $labelWidth: number;
}>`
  position: relative;
  width: ${({ labelInline, $inputWidth, $labelWidth }) =>
    labelInline ? `${$inputWidth || 100 - $labelWidth}%` : "100%"};
`;

export default StyledTextarea;
