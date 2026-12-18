import styled, { css } from "styled-components";

import { space, padding } from "styled-system";
import StyledFormField from "../../__internal__/form-field/form-field.style";
import applyBaseTheme from "../../style/themes/apply-base-theme";
import { FormButtonAlignment } from "./form.config";
import StyledInlineInputs from "../inline-inputs/inline-inputs.style";
import StyledSelect from "../select/select.style";
import { StyledSelectMultiSelect } from "../select/multi-select/multi-select.style";

interface StyledFormContentProps {
  $stickyFooter?: boolean;
  $isInModal?: boolean;
  $fieldSpacing?: string;
  $disableStickyOnSmallScreen?: boolean;
}

export const StyledFormContent = styled.div<StyledFormContentProps>`
  height: 100%;

  ${({ $stickyFooter, $isInModal }) =>
    $stickyFooter &&
    $isInModal &&
    css`
      flex-grow: 1;
      min-height: 0;
      overflow-y: auto;
    `}

  ${({ $fieldSpacing }) =>
    $fieldSpacing &&
    css`
      --fieldSpacing: ${$fieldSpacing};

      ${StyledFormField} {
        margin-top: var(--global-space-none);
      }

      // field spacing is also applied to form field here so we need to override
      ${StyledInlineInputs} ${StyledFormField},
      ${StyledInlineInputs} ${StyledSelect},
      ${StyledInlineInputs} ${StyledSelectMultiSelect} {
        margin-bottom: var(--global-space-none);
      }
    `}

  ${({ $stickyFooter, $disableStickyOnSmallScreen }) =>
    $stickyFooter &&
    $disableStickyOnSmallScreen &&
    css`
      @media screen and (max-width: 600px) {
        > *:last-child:not(${StyledFormField}) {
          padding-bottom: var(--global-space-none);
        }

        > *:last-child ${StyledFormField}:last-child {
          margin-bottom: var(--global-space-none);
        }
      }
    `}
`;

interface StyledFormFooterProps {
  $hasFooterChildren?: boolean;
  $stickyFooter?: boolean;
  $stickyFooterVariant?: "light" | "grey";
  $fullWidthButtons?: boolean;
  $buttonAlignment?: FormButtonAlignment;
  $disableStickyOnSmallScreen?: boolean;
}

export const StyledFormFooter = styled.div.attrs(
  applyBaseTheme,
)<StyledFormFooterProps>`
  ${({ $hasFooterChildren }) =>
    !$hasFooterChildren &&
    css`
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: var(--global-space-comp-m);
    `}

  ${({ $buttonAlignment }) =>
    $buttonAlignment === "right" &&
    css`
      justify-content: flex-end;
    `}

  ${({ $stickyFooter, $stickyFooterVariant, $fullWidthButtons }) => css`
    ${!$stickyFooter &&
    css`
      margin-top: var(--global-space-layout-l);
    `}

    ${$stickyFooter &&
    css`
      background-color: ${$stickyFooterVariant === "light"
        ? "var(--colorsUtilityYang100)"
        : "var(--colorsUtilityMajor025)"};
      box-shadow: var(--boxShadow150);
      box-sizing: border-box;
      ${$stickyFooterVariant === "grey" &&
      "border-top: 1px solid var(--colorsUtilityMajor050);"}
      padding: var(--global-space-layout-2-xs) var(--global-space-layout-s);
      width: 100%;
      z-index: 1000;
      position: sticky;
      bottom: 0;
    `}

    ${$fullWidthButtons &&
    css`
      flex-direction: column;
      align-items: stretch;
    `}
  `}

  ${padding}

  ${({ $disableStickyOnSmallScreen }) =>
    $disableStickyOnSmallScreen &&
    css`
      @media screen and (max-width: 600px) {
        position: static;
        box-shadow: none;
        padding-top: var(--global-space-none);
      }
    `}
`;

interface StyledFormProps extends StyledFormContentProps {
  $height?: string;
}

export const StyledForm = styled.form.attrs(applyBaseTheme)<StyledFormProps>`
  ${space}

  ${({ $height }) =>
    $height &&
    css`
      height: ${$height};
    `}

  ${({ $stickyFooter, $isInModal }) =>
    $stickyFooter &&
    css`
      display: flex;
      flex-direction: column;
      position: relative;

      ${$isInModal &&
      css`
        flex-grow: 1;
        min-height: 0;
        height: 100%;
      `}
    `}
`;

export const StyledRightButtons = styled.div<{
  $buttonAlignment?: FormButtonAlignment;
}>`
  display: flex;
  gap: var(--global-space-comp-m);

  ${({ $buttonAlignment }) => $buttonAlignment === "left" && "flex-grow: 1;"}
`;

export const StyledLeftButtons = styled.div<{
  $buttonAlignment?: FormButtonAlignment;
}>`
  display: flex;
  justify-content: flex-end;
  gap: var(--global-space-comp-m);

  ${({ $buttonAlignment }) => $buttonAlignment === "right" && "flex-grow: 1;"}
`;
