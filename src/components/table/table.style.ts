import styled, { css } from "styled-components";
import { TableContextProps } from "./__internal__/contexts";
import { BorderThickness } from "./table.component";
import borderThicknessStyles from "./__internal__/config";
import addFocusStyling from "../../style/utils/add-focus-styling";

interface StyledTableWrapperProps {
  $maxWidth?: string;
}

const StyledTableWrapper = styled.div<StyledTableWrapperProps>`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  height: auto;

  ${({ $maxWidth }) =>
    $maxWidth &&
    css`
      max-width: ${$maxWidth};
    `}
`;

interface InnerWrapperProps {
  $variant: TableContextProps["variant"];
  $hasPagination: boolean;
  $maxHeight?: string;
  $showOuterBorder?: boolean;
  $isVerticallyScrollable: boolean;
}

const StyledInnerWrapper = styled.div<
  InnerWrapperProps & StyledTableWrapperProps
>`
  > div[data-element="table-scroll-container"] {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    max-width: 100%;
    overflow-x: auto;
    overflow-y: hidden;
  }

  border-radius: var(--global-radius-container-m);
  overflow: clip;
  isolation: isolate;
  width: auto;
  min-width: 0;
  max-width: 100%;
  height: auto;
  position: relative;

  &:has(> div[data-element="table-scroll-container"]:focus-visible) {
    ${addFocusStyling()}
  }

  ${({ $maxHeight, $maxWidth, $isVerticallyScrollable }) =>
    ($maxHeight || $maxWidth) &&
    css`
      ${$maxWidth &&
      css`
        max-width: ${$maxWidth};
      `}

      > div[data-element="table-scroll-container"] {
        ${$maxWidth &&
        css`
          max-width: ${$maxWidth};
          overscroll-behavior-x: none;
        `}
        ${$maxHeight &&
        css`
          max-height: ${$maxHeight};

          ${$isVerticallyScrollable &&
          css`
            overflow-y: auto;
            overscroll-behavior-y: none;
          `}
        `}
        -webkit-overflow-scrolling: touch;
      }
    `}

  ${({ $showOuterBorder, $variant }) =>
    $showOuterBorder &&
    $variant === "prominent" &&
    css`
      border: var(--global-borderwidth-xs) solid var(--table-row-border-default);
    `}

  ${({ $showOuterBorder, $variant }) =>
    $showOuterBorder &&
    $variant !== "prominent" &&
    css`
      &:not(:has(> div > table > :is(thead, tfoot))) {
        border: var(--global-borderwidth-xs) solid
          var(--table-row-border-default);
      }

      &:has(> div > table > :is(thead, tfoot)) > div {
        > table > thead {
          position: relative;

          &::after {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 2;
            pointer-events: none;
            border: var(--global-borderwidth-xs) solid
              var(--table-header-subtle-border-default);
            border-start-start-radius: var(--global-radius-container-m);
            border-start-end-radius: var(--global-radius-container-m);
          }
        }

        /* Sticky edge cells stay at the viewport edge while the header scrolls. */
        > table[data-has-first-column="true"] > thead::after {
          border-inline-start: 0;
          border-start-start-radius: 0;
        }

        > table[data-has-last-column="true"] > thead::after {
          border-inline-end: 0;
          border-start-end-radius: 0;
        }

        > table[data-has-first-column="true"]
          > thead
          > tr
          > :is(th, td)[data-table-header-edge-start] {
          border-inline-start: var(--global-borderwidth-xs) solid
            var(--table-header-subtle-border-default);
        }

        > table[data-has-last-column="true"]
          > thead
          > tr
          > :is(th, td)[data-table-header-edge-end] {
          border-inline-end: var(--global-borderwidth-xs) solid
            var(--table-header-subtle-border-default);
        }

        > table[data-has-first-column="true"]
          > thead
          > tr:first-child
          > :is(th, td):first-child {
          border-start-start-radius: var(--global-radius-container-m);
          box-shadow: inset 0 var(--global-borderwidth-xs) 0
            var(--table-header-subtle-border-default);
        }

        > table[data-has-last-column="true"]
          > thead
          > tr:first-child
          > :is(th, td):last-child {
          border-start-end-radius: var(--global-radius-container-m);
          box-shadow: inset 0 var(--global-borderwidth-xs) 0
            var(--table-header-subtle-border-default);
        }

        > table > :is(tbody, tfoot) > tr > td:first-child,
        > table > :is(tbody, tfoot) > tr > th:first-child {
          border-inline-start: var(--global-borderwidth-xs) solid
            var(--table-row-border-default);
        }

        > table > :is(tbody, tfoot) > tr > td:last-child,
        > table > :is(tbody, tfoot) > tr > th:last-child {
          border-inline-end: var(--global-borderwidth-xs) solid
            var(--table-row-border-default);
        }

        /*
        * Draw both bottom corners and the bottom edge as one shape.
        * The short side sections overlap the cell borders, hiding the join.
        */
        &::after {
          content: "";
          position: absolute;
          inset-inline: 0;
          inset-block-end: 0;
          height: calc(
            var(--global-radius-container-m) + var(--global-borderwidth-xs) +
              8px
          );
          box-sizing: border-box;
          z-index: 20;
          pointer-events: none;

          border-inline: var(--global-borderwidth-xs) solid
            var(--table-row-border-default);
          border-block-end: var(--global-borderwidth-xs) solid
            var(--table-row-border-default);

          border-end-start-radius: var(--global-radius-container-m);
          border-end-end-radius: var(--global-radius-container-m);
        }
      }
    `}

  ${({ $hasPagination }) =>
    $hasPagination &&
    css`
      margin-bottom: var(--global-space-comp-m);
    `}
`;

interface StyledTableProps {
  $align?: "left" | "center" | "right";
  $isZebraStriped?: boolean;
  $hasOverflow?: boolean;
  $variant: TableContextProps["variant"];
  $horizontalBorderThickness: BorderThickness;
  $verticalBorderThickness: BorderThickness;
}

const StyledTable = styled.table<StyledTableProps>`
  --table-sticky-header-height: 0px;
  --table-sticky-footer-height: 0px;

  /* Border defaults — override via borderWidth props on Table rows and cells */
  --table-cell-border-horizontal-width: ${({ $horizontalBorderThickness }) =>
    borderThicknessStyles[$horizontalBorderThickness]};
  --table-cell-border-vertical-width: ${({ $verticalBorderThickness }) =>
    borderThicknessStyles[$verticalBorderThickness]};
  --table-header-border-color: ${({ $variant }) =>
    $variant === "prominent"
      ? "var(--table-header-harsh-border-default)"
      : "var(--table-header-subtle-border-default)"};

  border-spacing: 0;
  border-collapse: separate;

  &[data-has-first-column="true"] {
    && {
      th:first-child,
      td:first-child {
        position: sticky;
        left: 0;
        z-index: 1;

        &::after {
          content: "";
          position: absolute;
          top: 0px;
          bottom: 0px;
          right: 0px;
          width: 4px;
          z-index: 2;
          pointer-events: none;
          box-shadow: var(--global-depth-sticky-l);
        }
      }

      thead th:first-child {
        z-index: 4;
      }

      /* First logical column is occupied by the first row's rowspan */
      thead
        > tr:first-child:has(> th:first-child[rowspan]:not([rowspan="1"]))
        ~ tr
        > th:first-child:not([data-table-header-edge-start]) {
        position: relative;
        left: auto;
        z-index: auto;

        &::after {
          content: none;
        }
      }

      thead th:first-child[rowspan]:not([rowspan="1"]) {
        border-right: var(--table-cell-border-vertical-width) solid
          var(--table-header-border-color);
      }

      tr:has(> th:first-child[rowspan]:not([rowspan="1"]))
        + tr
        > th:first-child:not([data-table-header-edge-start]) {
        position: relative;
        box-shadow: none;
        z-index: unset;
      }
    }
  }

  &[data-has-last-column="true"] {
    th:nth-last-child(2),
    td:nth-last-child(2) {
      border-right: none;
    }

    && {
      th:last-child,
      td:last-child {
        position: sticky;
        right: 0;
        z-index: 1;
        border-left: var(--table-cell-border-vertical-width) solid
          var(--table-row-border-default);

        &::after {
          content: "";
          position: absolute;
          top: 0px;
          bottom: 0px;
          left: 0px;
          width: 4px;
          z-index: 2;
          pointer-events: none;
          box-shadow: var(--global-depth-sticky-r);
        }
      }

      thead th:last-child {
        z-index: 4;
      }

      tr:has(> th:last-child[rowspan]:not([rowspan="1"]))
        + tr
        > th:last-child:not([data-table-header-edge-end]) {
        position: relative;
        box-shadow: none;
        z-index: unset;
        border-right: none;
      }

      /* Last logical column is occupied by the first row's rowspan */
      thead
        > tr:first-child:has(> th:last-child[rowspan]:not([rowspan="1"]))
        ~ tr
        > th:last-child:not([data-table-header-edge-end]) {
        position: relative;
        right: auto;
        z-index: auto;
        border-left: none;

        &::after {
          content: none;
        }
      }
    }
  }

  && tbody tr[data-is-dragging="true"] > th:first-child,
  && tbody tr[data-is-dragging="true"] > td:first-child,
  && tbody tr[data-is-dragging="true"] > th:last-child,
  && tbody tr[data-is-dragging="true"] > td:last-child {
    content: none;
  }

  tbody {
    > tr {
      > td:not(:last-child),
      > th:not(:last-child) {
        border-right: var(--table-cell-border-vertical-width) solid
          var(--table-row-border-default);
      }
    }

    > tr:not([aria-hidden="true"]):has(~ tr:not([aria-hidden="true"])) {
      > td,
      > th {
        border-bottom: none;
        box-shadow: inset 0
          calc(0px - var(--table-cell-border-horizontal-width)) 0 0
          var(--table-row-border-default);
      }
    }
  }

  & thead {
    /* Keep the focus ring above the subtle header's border overlay. */
    tr > th:focus-within {
      position: relative;
      z-index: 3;
    }

    tr:first-child
      > th:first-child
      > div
      > button[data-component="sort"]:focus {
      border-start-start-radius: var(--global-radius-container-m);
    }

    tr:first-child > th:last-child > div > button[data-component="sort"]:focus {
      border-start-end-radius: var(--global-radius-container-m);
    }

    tr:last-child > th,
    tr:not(:last-child) > th[rowspan]:not([rowspan="1"]) {
      border-bottom: var(--global-borderwidth-xs) solid
        var(--table-header-border-color);
    }
  }

  & tfoot {
    td,
    th {
      background-color: var(--table-footer-bg-default);

      &:not(:last-child) {
        border-right: var(--table-cell-border-vertical-width) solid
          var(--table-row-border-default);
      }
    }

    tr:first-child td,
    tr:first-child th {
      border-top: var(--global-borderwidth-xs) solid
        var(--table-row-border-default);
    }
  }

  & thead {
    tr {
      th {
        &:not(:last-child) {
          border-right: var(--table-cell-border-vertical-width) solid
            var(--table-header-border-color);
        }
      }
    }

    /* Add border-right if row above has rowspan on the last column */
    tr:has(> th:last-child[rowspan]:not([rowspan="1"])) + tr > th:last-child {
      border-right: var(--table-cell-border-vertical-width) solid
        var(--table-header-border-color);
    }

    ${({ $variant }) => css`
      ${$variant !== "prominent" &&
      css`
        /* The spanning cell should not draw one continuous divider. */
        tr > th:first-child[rowspan]:not([rowspan="1"]) {
          border-right-color: transparent;
        }

        /* Cells that need to paint the replacement divider. */
        tr > th:first-child[rowspan]:not([rowspan="1"]) + th,
        tr:has(> th:first-child[rowspan]:not([rowspan="1"]))
          + tr
          > th:first-child {
          position: relative;
          border-left-color: transparent;
        }

        tr > th:first-child[rowspan]:not([rowspan="1"]) + th::before,
        tr:has(> th:first-child[rowspan]:not([rowspan="1"]))
          + tr
          > th:first-child::before {
          content: "";
          position: absolute;
          inset-block: 0;
          inset-inline-start: 0;
          width: var(--table-cell-border-vertical-width);
          background-color: var(--table-header-border-color);
          pointer-events: none;
          left: -1px;
          top: 0px;
          bottom: -1px;
        }
      `}
    `}
  }

  &[data-has-sticky-header="true"] {
    thead {
      position: sticky;
      top: 0;
      z-index: 10;
    }

    tbody :focus {
      scroll-margin-block-start: calc(
        var(--table-sticky-header-height) + var(--global-space-comp-xs)
      );
    }
  }

  &[data-has-sticky-footer="true"] {
    tfoot {
      position: sticky;
      bottom: 0;
      z-index: 10;
    }

    tbody :focus {
      scroll-margin-block-end: calc(
        var(--table-sticky-footer-height) + var(--global-space-comp-xs)
      );
    }
  }

  & tbody {
    tr[data-is-selected="false"] {
      td,
      th {
        background-color: var(--table-row-bg-default);
      }
    }

    tr[data-component="table-sub-row"] {
      td,
      th {
        background-color: var(--table-row-bg-alt2);
      }
    }

    ${({ $isZebraStriped }) =>
      $isZebraStriped &&
      css`
        tr:nth-child(even of :not([data-component*="sub-row"])):not(
            [data-is-selected="true"]
          ) {
          td,
          th {
            background-color: var(--table-row-bg-alt);
          }
        }
      `}
  }
`;

export { StyledTableWrapper, StyledTable, StyledInnerWrapper };
