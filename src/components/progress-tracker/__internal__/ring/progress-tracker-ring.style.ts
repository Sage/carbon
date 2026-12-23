import styled, { css } from "styled-components";
import { margin } from "styled-system";
import applyBaseTheme from "../../../../style/themes/apply-base-theme";
import progressRingSizeMap from "./progress-tracker-ring.config";
import type {
  RingSize,
  LabelsPosition,
  TextArrangement,
  RingLayout,
} from "./progress-tracker-ring.types";

// Inline layouts place outside text either side by side or in two rows.
const isTextSideBySide = (
  layout: RingLayout | undefined,
  textArrangement: TextArrangement | undefined,
  labelsPosition: LabelsPosition | undefined,
) =>
  layout === "inline" &&
  textArrangement === "sideBySide" &&
  labelsPosition === "outside";

const isTextStacked = (
  layout: RingLayout | undefined,
  textArrangement: TextArrangement | undefined,
  labelsPosition: LabelsPosition | undefined,
) =>
  layout === "inline" &&
  textArrangement === "stacked" &&
  labelsPosition === "outside";

const getRingGridColumns = ({
  $layout,
  $size,
  $labelsPosition,
}: {
  $layout: RingLayout;
  $size: RingSize;
  $labelsPosition: LabelsPosition;
}) => {
  // Text below the ring uses a single column.
  if ($layout === "textBelow") return "minmax(0, 1fr)";
  if (
    isTextSideBySide(
      $layout,
      progressRingSizeMap[$size].textArrangement,
      $labelsPosition,
    )
  ) {
    return "max-content max-content minmax(0, 1fr)";
  }
  return "max-content minmax(0, 1fr)";
};

export const StyledProgressTrackerRing = styled.div.attrs(applyBaseTheme)<{
  $inverse: boolean;
  $size: RingSize;
  $layout: RingLayout;
  $labelsPosition: LabelsPosition;
}>`
  position: relative;
  display: grid;
  width: 100%;
  grid-template-columns: ${getRingGridColumns};
  column-gap: ${({ $size }) => progressRingSizeMap[$size].contentGap};
  row-gap: ${({ $layout, $size }) =>
    $layout === "inline" ? "0" : progressRingSizeMap[$size].contentGap};
  min-width: 0;
  color: ${({ $inverse }) =>
    $inverse
      ? "var(--progress-inverse-label-default)"
      : "var(--progress-label-default)"};
  font: ${({ $size }) => progressRingSizeMap[$size].descriptionFont};
  ${margin}
`;

type RingContainerProps = {
  $ringSize: string;
  $layout: RingLayout;
  $textArrangement: TextArrangement;
  $labelsPosition: LabelsPosition;
  $hasDescription: boolean;
};

// Span both text rows only when the description is present.
const getRingGridRow = ({
  $layout,
  $textArrangement,
  $labelsPosition,
  $hasDescription,
}: RingContainerProps) =>
  $hasDescription && isTextStacked($layout, $textArrangement, $labelsPosition)
    ? "1 / span 2"
    : "1";

export const StyledRingContainer = styled.span<RingContainerProps>`
  position: relative;
  display: inline-flex;
  flex: none;
  width: ${({ $ringSize }) => $ringSize};
  height: ${({ $ringSize }) => $ringSize};
  align-items: center;
  justify-content: center;
  grid-column: 1;
  grid-row: ${getRingGridRow};
  align-self: start;
  svg {
    position: absolute;
    inset: 0;
  }
`;

const getLabelGridPlacement = ({
  $labelsPosition,
  $layout,
}: {
  $labelsPosition?: LabelsPosition;
  $layout?: RingLayout;
}) =>
  $labelsPosition !== "inside" &&
  css`
    grid-column: ${$layout === "textBelow" ? "1" : "2"};
    grid-row: ${$layout === "textBelow" ? "2" : "1"};
    align-self: center;
    justify-self: start;
  `;

export const StyledRingLabel = styled.span<{
  $size: RingSize;
  $layout?: RingLayout;
  $labelsPosition?: LabelsPosition;
}>`
  white-space: nowrap;
  font: ${({ $size }) => progressRingSizeMap[$size].labelFont};
  ${getLabelGridPlacement}
  ${({ $labelsPosition, $layout, $size }) =>
    isTextSideBySide(
      $layout,
      progressRingSizeMap[$size].textArrangement,
      $labelsPosition,
    ) &&
    css`
      align-self: start;
      margin-top: max(
        0px,
        calc((${progressRingSizeMap[$size].ringSize} - 1lh) / 2)
      );
    `}
`;
const descriptionTextStyles = css`
  hyphens: auto;
  overflow-wrap: anywhere;
  min-width: 0;
`;

type DescriptionProps = {
  $layout?: RingLayout;
  $textArrangement?: TextArrangement;
  $labelsPosition?: LabelsPosition;
};

const getDescriptionGridPlacement = ({
  $layout,
  $textArrangement,
  $labelsPosition,
}: DescriptionProps) => {
  if (!$layout) return undefined;

  // Below layouts place the description on its own row.
  if ($layout === "descriptionBelow") {
    return css`
      grid-column: 1 / -1;
      grid-row: 2;
    `;
  }

  if ($layout === "textBelow") {
    return css`
      grid-column: 1;
      grid-row: ${$labelsPosition === "inside" ? "2" : "3"};
    `;
  }

  const sideBySide = isTextSideBySide(
    $layout,
    $textArrangement,
    $labelsPosition,
  );
  const stacked = isTextStacked($layout, $textArrangement, $labelsPosition);

  return css`
    grid-column: ${sideBySide ? "3" : "2"};
    grid-row: ${stacked ? "2" : "1"};
  `;
};

export const StyledRingDescription = styled.span<DescriptionProps>`
  ${descriptionTextStyles}
  align-self: ${({ $layout }) => ($layout ? "center" : undefined)};
  ${getDescriptionGridPlacement}
`;

export const StyledDescriptionMeasure = styled.span`
  ${descriptionTextStyles}
  position: absolute;
  visibility: hidden;
  pointer-events: none;
  left: 0;
  top: 0;
  display: block;
`;
