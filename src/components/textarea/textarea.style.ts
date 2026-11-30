import styled, { css } from "styled-components";
import { margin } from "styled-system";

import applyBaseTheme from "../../style/themes/apply-base-theme";
import addFocusStyling from "../../style/utils/add-focus-styling";
import { getDefaultMinHeightBySize } from "./textarea.component";

type ResizeOptions = "none" | "both" | "horizontal" | "vertical";
type TextAreaSize = "small" | "medium" | "large";

const isHorizontallyResizable = (resize: ResizeOptions) =>
  resize === "both" || resize === "horizontal";

const sizeMap = {
  small: {
    horizontalPadding: "var(--global-space-comp-s)",
    verticalPadding: "var(--global-space-comp-xs)",
    font: "var(--global-font-static-comp-regular-s)",
    labelGap: "var(--global-space-comp-xs)",
    inlineLabelGap: "var(--global-space-comp-l)",
    inlineLabelPadding: "var(--global-space-comp-xs)",
    validationSpacing: "var(--global-space-comp-xs)",
  },
  medium: {
    horizontalPadding: "var(--global-space-comp-m)",
    verticalPadding: "var(--global-space-comp-s)",
    font: "var(--global-font-static-comp-regular-m)",
    labelGap: "var(--global-space-comp-s)",
    inlineLabelGap: "var(--global-space-comp-l)",
    inlineLabelPadding: "var(--global-space-comp-s)",
    validationSpacing: "var(--global-space-comp-xs)",
  },
  large: {
    horizontalPadding: "var(--global-space-comp-l)",
    verticalPadding: "var(--global-space-comp-m)",
    font: "var(--global-font-static-comp-regular-l)",
    labelGap: "var(--global-space-comp-m)",
    inlineLabelGap: "var(--global-space-comp-xl)",
    inlineLabelPadding: "var(--global-space-comp-s)",
    validationSpacing: "var(--global-space-comp-s)",
  },
};

interface StyledTextareaProps {
  $labelInline?: boolean;
  $size: TextAreaSize;
}

const StyledTextarea = styled.div.attrs(applyBaseTheme)<StyledTextareaProps>`
  ${({ $labelInline, $size }) => css`
    margin-bottom: var(--fieldSpacing);
    ${margin}

    display: flex;
    flex-direction: column;
    gap: ${sizeMap[$size].labelGap};

    ${$labelInline &&
    css`
      flex-direction: row;
      gap: ${sizeMap[$size].inlineLabelGap};
    `}
  `}
`;

interface LabelWrapperProps {
  $labelInline?: boolean;
  $labelWrapperWidth?: number;
  $size: TextAreaSize;
}

export const LabelWrapper = styled.div<LabelWrapperProps>`
  ${({ $labelInline, $size, $labelWrapperWidth }) => css`
    display: flex;
    flex-direction: column;
    align-self: stretch;
    ${$labelWrapperWidth && `width: ${$labelWrapperWidth}%;`}

    ${$labelInline &&
    css`
      align-items: end;
      text-align: right;
      padding: ${sizeMap[$size].inlineLabelPadding} var(--global-space-none);
    `}
  `}
`;

interface InputWrapperProps {
  $maxWidth?: string;
  $inputWidth?: number;
}

export const InputWrapper = styled.div<InputWrapperProps>`
  ${({ $maxWidth, $inputWidth }) => css`
    display: flex;
    flex-direction: column;
    position: relative;
    width: ${$inputWidth ? `${$inputWidth}%` : "100%"};
    min-width: 0;

    ${$maxWidth &&
    css`
      max-width: ${$maxWidth};
    `}
  `}
`;

interface TextareaInputContainerProps {
  $disabled?: boolean;
  $error?: boolean;
  $readOnly?: boolean;
  $hasValidation?: boolean;
  $validationTop?: boolean;
  $resize: ResizeOptions;
  $size: TextAreaSize;
}

export const TextareaInputContainer = styled.div<TextareaInputContainerProps>`
  ${({
    $disabled,
    $error,
    $readOnly,
    $hasValidation,
    $validationTop,
    $resize,
    $size,
  }) => css`
    background: var(--input-typical-bg-default);
    border: var(--global-borderwidth-xs) solid
      var(--input-typical-border-default);
    border-radius: var(--global-radius-action-m);
    box-sizing: border-box;
    display: flex;
    width: 100%;
    min-width: 0;
    position: relative;

    ${isHorizontallyResizable($resize) &&
    css`
      width: fit-content;
      max-width: 100%;
    `}

    ${$hasValidation &&
    css`
      ${$validationTop &&
      css`
        margin-top: ${sizeMap[$size].validationSpacing};
      `}
      ${!$validationTop &&
      css`
        margin-bottom: ${sizeMap[$size].validationSpacing};
      `}
    `}
    
    ${$error &&
    css`
      border: var(--global-borderwidth-s) solid
        var(--input-validation-border-error);
    `}

    ${$readOnly &&
    css`
      background: var(--input-typical-bg-read-only);
      border: var(--global-borderwidth-xs) solid
        var(--input-typical-border-read-only);
    `}

    ${$disabled &&
    css`
      background: var(--input-typical-bg-disabled);
      border: var(--global-borderwidth-xs) solid
        var(--input-typical-border-disabled);
    `}

    &:focus-within {
      ${addFocusStyling()}
      z-index: 1;
    }
  `}
`;

interface StyledTextareaInputProps {
  $disabled?: boolean;
  $hasIcon?: boolean;
  $minHeight?: number;
  $maxHeight?: number;
  $readOnly?: boolean;
  $resize: ResizeOptions;
  $size: TextAreaSize;
}

export const StyledTextareaInput = styled.textarea<StyledTextareaInputProps>`
  ${({
    $disabled,
    $hasIcon,
    $minHeight,
    $maxHeight,
    $readOnly,
    $resize,
    $size,
  }) => css`
    background: transparent;
    border: none;
    box-sizing: border-box;
    color: var(--input-typical-txt-default);
    flex: 1 0 0;
    font: ${sizeMap[$size].font};
    margin: 0;
    max-width: 100%;
    min-height: ${$minHeight || getDefaultMinHeightBySize($size)}px;
    ${$maxHeight && `max-height: ${$maxHeight}px;`}
    min-width: 0;
    outline: none;
    padding: ${sizeMap[$size].verticalPadding}
      ${sizeMap[$size].horizontalPadding};
    resize: ${$resize};
    width: 100%;

    ${isHorizontallyResizable($resize) &&
    css`
      flex: 0 1 auto;
      width: 100vw;
    `}

    ${$hasIcon &&
    css`
      padding-right: var(--global-size-m);
    `}

    ${$disabled &&
    css`
      color: var(--input-typical-txt-disabled);
      cursor: not-allowed;
    `}

    ${$readOnly &&
    css`
      color: var(--input-typical-txt-read-only);
    `}

    &::-webkit-scrollbar {
      width: 12px;
      border-radius: var(--global-radius-container-circle);
    }

    &::-webkit-scrollbar-track {
      background-color: var(--container-scrollbar-bg-default);
      border-radius: 0 var(--global-radius-container-circle)
        var(--global-radius-container-circle) 0;
      margin-top: 1px;

      ${$resize !== "none" &&
      css`
        border-radius: 0 var(--global-radius-container-circle) 0 0;
      `}
    }

    &::-webkit-scrollbar-thumb {
      border-radius: var(--global-radius-container-circle);
      background-clip: padding-box;
      border: var(--global-space-comp-2-xs) solid transparent;
      background-color: var(--container-scrollbar-fg-default);
      min-height: ${$size === "large" ? "41px" : "33px"};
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
  `}
`;

interface TextareaIconWrapperProps {
  $size: TextAreaSize;
}

export const TextareaIconWrapper = styled.span<TextareaIconWrapperProps>`
  align-items: center;
  display: flex;
  height: 100%;
  pointer-events: none;
  position: absolute;
  right: ${({ $size }) => sizeMap[$size].horizontalPadding};
  top: 0;
`;

export default StyledTextarea;
