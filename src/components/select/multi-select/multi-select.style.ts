import styled, { css } from "styled-components";
import Pill from "../../pill";
import StyledPill, { StyledDeleteButton } from "../../pill/pill.style";
import StyledSelect, { type StyledSelectProps } from "../select.style";

interface StyledSelectMultiSelectProps extends StyledSelectProps {
  size: string;
}

const StyledSelectMultiSelect = styled(
  StyledSelect,
)<StyledSelectMultiSelectProps>`
  && [data-role="input-text-container"] {
    ${StyledPill} {
      max-width: 100%;

      [data-element="multi-select-pill-text"] {
        font: var(--global-font-static-comp-medium-m);
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
`;

const StyledMultiSelectPill = styled(Pill)`
  ${({ fill, borderColor }) =>
    !borderColor &&
    css`
      && ${StyledDeleteButton}:hover {
        color: ${fill
          ? "var(--pill-generic-label-hover)"
          : "var(--pill-generic-label-alt-hover)"};
      }
    `}
`;

const StyledSelectedValuesDescription = styled.div`
  display: none;
`;

export {
  StyledSelectMultiSelect,
  StyledMultiSelectPill,
  StyledSelectedValuesDescription,
};
