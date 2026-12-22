import React, {
  ReactNode,
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { TableContext, TableContextProps } from "./__internal__/contexts";
import markHeaderEdges from "./__internal__/utils/mark-header-edges";
import {
  StyledTableWrapper,
  StyledTable,
  StyledInnerWrapper,
} from "./table.style";

export type BorderThickness = "none" | "small" | "medium" | "large";

export interface TableProps
  extends Pick<
    React.TableHTMLAttributes<HTMLTableElement>,
    "summary" | "aria-label" | "aria-labelledby" | "aria-describedby"
  > {
  /**
   * The content of the table.
   */
  children: React.ReactNode;
  /**
   * Indicates whether the table is draggable.
   */
  isDraggable?: boolean;
  /**
   * The maximum width of the table.
   * This constrains the table scroll container and enables horizontal scrolling.
   */
  maxWidth?: string;
  /**
   * The maximum height of the table's scroll container.
   * This constrains the table scroll container and enables vertical scrolling.
   */
  maxHeight?: string;
  /**
   * The pagination component for the table.
   */
  pagination?: ReactNode;
  /**
   * Indicates which column(s) should remain sticky when scrolling.
   */
  stickyColumn?: "first" | "last" | "both";
  /**
   * Indicates which row(s) should remain sticky when scrolling.
   */
  stickyRow?: "header" | "footer" | "both";
  /**
   * The variant of the table.
   */
  variant?: TableContextProps["variant"];
  /**
   * The size of the table.
   */
  size?: TableContextProps["size"];
  /**
   * Indicates whether the table should have zebra striping.
   */
  isZebraStriped?: boolean;
  /**
   * The outer borders of the table. This only applies to the `subtle-white`
   * and `subtle-grey` variants; the `prominent` variant always has an outer border.
   */
  outerBorders?: "none" | "small";
  /**
   * The thickness of the horizontal borders within the table.
   */
  horizontalBorderThickness?: BorderThickness;
  /**
   * The thickness of the vertical borders within the table.
   */
  verticalBorderThickness?: BorderThickness;
}

const useIsomorphicEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const Table = ({
  children,
  maxHeight,
  maxWidth,
  isDraggable = false,
  pagination,
  stickyColumn,
  stickyRow,
  variant = "prominent",
  size = "medium",
  isZebraStriped = false,
  outerBorders = "small",
  horizontalBorderThickness = "small",
  verticalBorderThickness = "small",
  ...props
}: TableProps) => {
  const hasStickyFirstColumn =
    stickyColumn === "first" || stickyColumn === "both";
  const hasStickyLastColumn =
    stickyColumn === "last" || stickyColumn === "both";
  const hasStickyHeader = stickyRow === "header" || stickyRow === "both";
  const hasStickyFooter = stickyRow === "footer" || stickyRow === "both";
  const showOuterBorder = variant === "prominent" || outerBorders !== "none";
  const hasPagination = !!pagination;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [isHorizontallyScrollable, setIsHorizontallyScrollable] =
    useState(false);
  const [isVerticallyScrollable, setIsVerticallyScrollable] = useState(false);

  const checkIsScrollable = useCallback(() => {
    const element = scrollContainerRef.current;

    /* istanbul ignore if */
    if (!element) return;

    setIsHorizontallyScrollable(element.scrollWidth - element.clientWidth > 1);
    setIsVerticallyScrollable(element.scrollHeight - element.clientHeight > 1);
  }, []);

  const handleBodyFocusCapture = useCallback(
    (event: React.FocusEvent<HTMLTableElement>) => {
      const { target } = event;

      if (
        (!hasStickyHeader && !hasStickyFooter) ||
        !(target instanceof Element) ||
        !target.closest("tbody")
      ) {
        return;
      }

      const table = event.currentTarget;
      const targetBounds = target.getBoundingClientRect();
      const headerBounds = hasStickyHeader
        ? table.tHead?.getBoundingClientRect()
        : undefined;
      const footerBounds = hasStickyFooter
        ? table.tFoot?.getBoundingClientRect()
        : undefined;

      if (headerBounds && targetBounds.top < headerBounds.bottom) {
        target.scrollIntoView({ block: "start", inline: "nearest" });
      } else if (footerBounds && targetBounds.bottom > footerBounds.top) {
        target.scrollIntoView({ block: "end", inline: "nearest" });
      }
    },
    [hasStickyFooter, hasStickyHeader],
  );

  useIsomorphicEffect(() => {
    const container = scrollContainerRef.current;
    const table = tableRef.current;

    /* istanbul ignore if */
    if (!container) return;

    const observer = new ResizeObserver(checkIsScrollable);

    observer.observe(container);

    /* istanbul ignore else */
    if (table) {
      observer.observe(table);
    }

    checkIsScrollable();

    return () => observer.disconnect();
  }, [checkIsScrollable]);

  useIsomorphicEffect(() => {
    const table = tableRef.current;
    if (!table || variant === "prominent" || !showOuterBorder) return;

    if (table.tHead) markHeaderEdges(table.tHead);
    const observer = new MutationObserver((mutations) => {
      const header = table.tHead;
      if (
        header &&
        mutations.some(
          (mutation) =>
            mutation.target === table || header.contains(mutation.target),
        )
      ) {
        markHeaderEdges(header);
      }
    });
    observer.observe(table, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["rowspan", "colspan"],
    });
    return () => {
      observer.disconnect();
      table.tHead
        ?.querySelectorAll(
          "[data-table-header-edge-start], [data-table-header-edge-end]",
        )
        .forEach((cell) => {
          cell.removeAttribute("data-table-header-edge-start");
          cell.removeAttribute("data-table-header-edge-end");
        });
    };
  }, [children, showOuterBorder, variant]);

  useIsomorphicEffect(() => {
    const table = tableRef.current;

    /* istanbul ignore if */
    if (!table) return;

    const header = hasStickyHeader ? table.tHead : null;
    const footer = hasStickyFooter ? table.tFoot : null;

    const updateStickyRowHeights = () => {
      table.style.setProperty(
        "--table-sticky-header-height",
        `${header?.offsetHeight ?? 0}px`,
      );
      table.style.setProperty(
        "--table-sticky-footer-height",
        `${footer?.offsetHeight ?? 0}px`,
      );
    };

    if (!header && !footer) {
      updateStickyRowHeights();
      return;
    }

    const observer = new ResizeObserver(updateStickyRowHeights);

    if (header) observer.observe(header);
    if (footer) observer.observe(footer);

    updateStickyRowHeights();

    return () => observer.disconnect();
  }, [children, hasStickyFooter, hasStickyHeader]);

  const contextValues = useMemo(
    () => ({
      isDraggable,
      variant,
      size,
    }),
    [isDraggable, variant, size],
  );

  return (
    <TableContext.Provider value={contextValues}>
      <StyledTableWrapper
        $maxWidth={maxWidth}
        data-component="table-wrapper"
        data-role="table-wrapper"
      >
        <StyledInnerWrapper
          $variant={variant}
          $maxHeight={maxHeight}
          $maxWidth={maxWidth}
          $isVerticallyScrollable={isVerticallyScrollable}
          $hasPagination={hasPagination}
          $showOuterBorder={showOuterBorder}
          data-component="table-inner-wrapper"
          data-role="table-inner-wrapper"
        >
          <div
            data-element="table-scroll-container"
            ref={scrollContainerRef}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={
              isHorizontallyScrollable || isVerticallyScrollable ? 0 : undefined
            }
          >
            <StyledTable
              data-role="table"
              {...props}
              ref={tableRef}
              onFocusCapture={handleBodyFocusCapture}
              data-component="table"
              data-has-first-column={hasStickyFirstColumn}
              data-has-last-column={hasStickyLastColumn}
              data-has-sticky-header={hasStickyHeader}
              data-has-sticky-footer={hasStickyFooter}
              data-size={size}
              $isZebraStriped={isZebraStriped}
              $hasOverflow={!!maxWidth}
              $variant={variant}
              $horizontalBorderThickness={horizontalBorderThickness}
              $verticalBorderThickness={verticalBorderThickness}
            >
              {children}
            </StyledTable>
          </div>
        </StyledInnerWrapper>
        {pagination}
      </StyledTableWrapper>
    </TableContext.Provider>
  );
};

export default Table;
