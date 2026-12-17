import styled, { css } from "styled-components";
import { margin } from "styled-system";

import applyBaseTheme from "../../style/themes/apply-base-theme";
import StyledValidationMessage from "../../__internal__/validation-message/validation-message.style";
import StyledLabel from "../../__internal__/label/label.style";
import { DateInputProps } from "./date.component";

interface StyledDateInputProps
  extends Pick<DateInputProps, "inputWidth" | "maxWidth" | "labelInline"> {
  applyDateRangeStyling?: boolean;
  size: Required<DateInputProps>["size"];
}

export const dateInputWidthBySize = {
  large: "176px",
  medium: "144px",
  small: "128px",
};

const StyledDateInput = styled.div.attrs(applyBaseTheme)<StyledDateInputProps>`
  margin-bottom: var(--fieldSpacing);
  ${margin}

  ${({ labelInline }) =>
    labelInline &&
    css`
      [data-component="date-input"] {
        gap: var(--global-space-comp-m);
      }
    `}

  ${({ size }) => css`
    [data-role="input-wrapper"] {
      min-width: ${dateInputWidthBySize[size]};
    }
  `}

  ${({ inputWidth, maxWidth, size }) =>
    !inputWidth &&
    css`
      [data-role="input-wrapper"] {
        width: ${maxWidth ?? dateInputWidthBySize[size]};
        max-width: 100%;
      }
    `}

  ${({ applyDateRangeStyling, labelInline, maxWidth, size }) =>
    applyDateRangeStyling &&
    css`
      [data-role="input-wrapper"] {
        width: ${maxWidth ?? dateInputWidthBySize[size]};
        flex: 0 0 auto;
      }

      ${!labelInline &&
      css`
        ${StyledValidationMessage}, ${StyledLabel} {
          overflow-wrap: anywhere;
        }
      `}
    `}
`;

export default StyledDateInput;
