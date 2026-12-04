import React, {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
  useCallback,
} from "react";
import invariant from "invariant";

import Event from "../../../__internal__/utils/helpers/events";
import { TagProps } from "../../../__internal__/utils/helpers/tags";
import { TableBorderSize } from "..";
import StyledFlatTableRow from "./flat-table-row.style";
import DrawerSidebarContext from "../../drawer/__internal__/drawer-sidebar.context";
import FlatTableRowHeader from "../flat-table-row-header";
import { useStrictFlatTableContext } from "../__internal__/strict-flat-table.context";
import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
import FlatTableRowContext from "./__internal__/flat-table-row.context";
import SubRowProvider, { SubRowContext } from "./__internal__/sub-row-provider";
import { buildPositionMap } from "../__internal__";
import FlatTableHeadContext from "../flat-table-head/__internal__/flat-table-head.context";
import { useSortableRow } from "../__internal__/sortable";

export interface FlatTableRowProps extends TagProps {
  /** Overrides default cell color, provide design token, any color from palette or any valid css color value. */
  bgColor?: string;
  /** Array of FlatTableHeader or FlatTableCell. FlatTableRowHeader could also be passed. */
  children: React.ReactNode;
  /** Allows the row to be expanded, must be used with the `subRows` prop. */
  expandable?: boolean;
  /** Sets an expandable row to be expanded on start */
  expanded?: boolean;
  /** Area to click to open sub rows when expandable. Default is `wholeRow` */
  expandableArea?: "wholeRow" | "firstColumn";
  /** Allows developers to manually control highlighted state for the row. */
  highlighted?: boolean;
  /** Sets the color of the bottom border in the row */
  horizontalBorderColor?: string;
  /** Sets the weight of the bottom border in the row */
  horizontalBorderSize?: TableBorderSize;
  /** Function to handle click event. If provided the Component could be focused with tab key. */
  onClick?: (ev: React.MouseEvent<HTMLElement>) => void;
  /** Allows developers to manually control selected state for the row. */
  selected?: boolean;
  /** Sub rows to be shown when the row is expanded, must be used with the `expandable` prop. */
  subRows?: React.ReactNode;
  id?: string | number;
  /** @ignore @private Internal props, set by parent `FlatTableBodyDraggable`, for enabling drag and drop behaviour on the row. */
  draggableProps?: {
    index: number;
  };
}

export const FlatTableRow = React.forwardRef<
  HTMLTableRowElement,
  FlatTableRowProps
>(
  (
    {
      children,
      onClick,
      expandable,
      expandableArea = "wholeRow",
      expanded = false,
      highlighted,
      selected,
      subRows,
      bgColor,
      horizontalBorderColor,
      horizontalBorderSize = "small",
      id,
      draggableProps,
      "data-element": dataElement,
      "data-role": dataRole,
      ...rest
    }: FlatTableRowProps,
    ref,
  ) => {
    const generatedId = useIdPolyfill();
    // Capture the id once on first render so it stays stable for the life of the
    // row; recomputing it on every render would change the id (and lose styling)
    // when a row is first rendered without an `id` and later re-rendered with one.
    const internalIdRef = useRef(id ? String(id) : generatedId);
    const internalId = internalIdRef.current;
    const [isExpanded, setIsExpanded] = useState(expanded);
    const rowRef = useRef<HTMLTableRowElement | null>(null);
    const firstColumnExpandable = expandableArea === "firstColumn";
    const [leftPositions, setLeftPositions] = useState<Record<string, number>>(
      {},
    );
    const [rightPositions, setRightPositions] = useState<
      Record<string, number>
    >({});
    const [firstCellIndex, setFirstCellIndex] = useState(0);
    const [lhsRowHeaderIndex, setLhsRowHeaderIndex] = useState(-1);
    const [rhsRowHeaderIndex, setRhsRowHeaderIndex] = useState(-1);
    const [firstCellId, setFirstCellId] = useState<string | null>(null);
    const [cellsArray, setCellsArray] = useState<Element[]>([]);
    const [tabIndex, setTabIndex] = useState(-1);

    let interactiveRowProps = {};

    useLayoutEffect(() => {
      const checkForPositionUpdates = (
        updated: Record<string, number>,
        current: Record<string, number>,
      ) => {
        const updatedKeys = Object.keys(updated);
        const currentKeys = Object.keys(current);
        if (updatedKeys.length !== currentKeys.length) {
          return true;
        }

        return updatedKeys.some((key) => updated[key] !== current[key]);
      };

      const cells = rowRef.current?.querySelectorAll("th, td") as
        | NodeListOf<HTMLTableCellElement>
        | undefined;

      const cellArray = Array.from(cells || /*istanbul ignore next */ []);
      setCellsArray(cellArray);

      const firstIndex = cellArray.findIndex(
        (cell) => cell.getAttribute("data-component") !== "flat-table-checkbox",
      );
      const lhsIndex = cellArray.findIndex(
        (cell) => cell.getAttribute("data-sticky-align") === "left",
      );
      const rhsIndex = cellArray.findIndex(
        (cell) => cell.getAttribute("data-sticky-align") === "right",
      );

      setLhsRowHeaderIndex(lhsIndex);
      setRhsRowHeaderIndex(rhsIndex);

      if (firstIndex !== -1) {
        setFirstCellIndex(firstIndex);
        setFirstCellId(cellArray[firstIndex].getAttribute("id"));
      } else {
        setFirstCellIndex(0);
      }
      if (lhsIndex !== -1) {
        const updatedLeftPositions = buildPositionMap(
          cellArray.slice(0, lhsRowHeaderIndex + 1),
          "offsetWidth",
        );

        if (checkForPositionUpdates(updatedLeftPositions, leftPositions)) {
          setLeftPositions(updatedLeftPositions);
        }
      }
      if (rhsIndex !== -1) {
        const updatedRightPositions = buildPositionMap(
          cellArray.slice(rhsRowHeaderIndex, cellArray.length).reverse(),
          "offsetWidth",
        );

        if (checkForPositionUpdates(updatedRightPositions, rightPositions)) {
          setRightPositions(updatedRightPositions);
        }
      }
    }, [
      children,
      leftPositions,
      lhsRowHeaderIndex,
      rhsRowHeaderIndex,
      rightPositions,
    ]);

    const noStickyColumnsOverlap = useMemo(() => {
      const hasLhsColumn = lhsRowHeaderIndex !== -1;
      const hasRhsColumn = rhsRowHeaderIndex !== -1;
      if (!hasLhsColumn || !hasRhsColumn) return true;

      return lhsRowHeaderIndex < rhsRowHeaderIndex;
    }, [lhsRowHeaderIndex, rhsRowHeaderIndex]);

    invariant(
      noStickyColumnsOverlap,
      `Do not render a right hand side \`${FlatTableRowHeader.displayName}\` before left hand side \`${FlatTableRowHeader.displayName}\``,
    );

    const { colorTheme, size, getTabStopElementId } =
      useStrictFlatTableContext();
    const { isInSidebar } = useContext(DrawerSidebarContext);
    const { stickyOffsets } = useContext(FlatTableHeadContext);

    const onKeyDown = useCallback(
      (
        ev: React.KeyboardEvent<HTMLElement> | React.MouseEvent<HTMLElement>,
      ) => {
        if (ev.target !== ev.currentTarget) return;

        const isEnterOrSpaceKey =
          Event.isEnterKey(ev as React.KeyboardEvent<HTMLElement>) ||
          Event.isSpaceKey(ev as React.KeyboardEvent<HTMLElement>);

        if (
          expandable &&
          !firstColumnExpandable &&
          document.activeElement === rowRef.current &&
          isEnterOrSpaceKey
        ) {
          ev.preventDefault();
          setIsExpanded((prev) => !prev);
        }

        if (isEnterOrSpaceKey && onClick) {
          onClick(ev as React.MouseEvent<HTMLElement>);
        }
      },
      [expandable, firstColumnExpandable, onClick],
    );

    const handleClick = useCallback(
      (ev: React.MouseEvent<HTMLElement>) => {
        const { target } = ev;

        const control =
          target instanceof Element
            ? target.closest(
                "button, a[href], input, select, textarea, " +
                  '[role="button"], [role="link"], [role="checkbox"]',
              )
            : /* istanbul ignore next */ null;

        if (
          control &&
          control !== ev.currentTarget &&
          ev.currentTarget.contains(control)
        ) {
          return;
        }

        if (onClick) {
          onClick(ev);
        }
        if (expandable && !firstColumnExpandable) {
          setIsExpanded((prev) => !prev);
        }
      },
      [onClick, expandable, firstColumnExpandable],
    );

    if (onClick || expandable) {
      interactiveRowProps = {
        isRowInteractive: !firstColumnExpandable,
        tabIndex: firstColumnExpandable ? undefined : tabIndex,
        onKeyDown,
        isFirstColumnInteractive: firstColumnExpandable,
        isExpanded,
      };
    }

    const handleCellKeyDown = (ev: React.KeyboardEvent<HTMLElement>) => {
      const isEnterOrSpaceKey = Event.isEnterKey(ev) || Event.isSpaceKey(ev);

      /* istanbul ignore else */
      if (isEnterOrSpaceKey) {
        ev.preventDefault();
        setIsExpanded((prev) => !prev);
      }
    };

    useEffect(() => {
      setIsExpanded(expanded);
    }, [expanded]);

    useEffect(() => {
      setTabIndex(getTabStopElementId() === internalId ? 0 : -1);
    }, [getTabStopElementId, internalId]);

    const { isSubRow, firstRowId, addRow, removeRow } =
      useContext(SubRowContext);

    useEffect(() => {
      const rowId = internalId;
      addRow(rowId);

      return () => {
        removeRow(rowId);
      };
    }, [addRow, removeRow, internalId]);

    const isFirstSubRow = firstRowId === internalId;

    const getDataElement = useCallback(() => {
      if (dataElement) return dataElement;

      return isSubRow ? "flat-table-sub-row" : "flat-table-row";
    }, [dataElement, isSubRow]);

    const { isDragging } = useSortableRow({
      id: internalId,
      index: draggableProps?.index as number,
      ref: !!draggableProps ? rowRef : null,
    });

    const assignRefs = (node: HTMLTableRowElement | null) => {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }

      rowRef.current = node;
    };

    return (
      <>
        <StyledFlatTableRow
          isInSidebar={isInSidebar}
          expandable={expandable}
          isSubRow={isSubRow}
          isFirstSubRow={isFirstSubRow}
          data-element={getDataElement()}
          data-role={dataRole}
          highlighted={highlighted}
          selected={selected}
          onClick={handleClick}
          firstCellIndex={firstCellIndex}
          ref={assignRefs}
          lhsRowHeaderIndex={lhsRowHeaderIndex}
          rhsRowHeaderIndex={rhsRowHeaderIndex}
          colorTheme={colorTheme}
          size={size}
          stickyOffset={stickyOffsets[internalId]}
          bgColor={bgColor}
          horizontalBorderColor={horizontalBorderColor}
          horizontalBorderSize={horizontalBorderSize}
          draggable={!!draggableProps}
          isDragging={isDragging}
          totalChildren={cellsArray.length}
          id={internalId}
          data-selected={selected && expandableArea === "wholeRow"}
          data-highlighted={highlighted && expandableArea === "wholeRow"}
          rowHeight={rowRef?.current?.offsetHeight}
          {...interactiveRowProps}
          {...rest}
          data-component="flat-table-row"
        >
          <FlatTableRowContext.Provider
            value={{
              firstCellId,
              expandable,
              leftPositions,
              rightPositions,
              firstColumnExpandable,
              onKeyDown: handleCellKeyDown,
              onClick: () => setIsExpanded((prev) => !prev),
              highlighted,
              selected,
            }}
          >
            {children}
          </FlatTableRowContext.Provider>
        </StyledFlatTableRow>
        {isExpanded && subRows && <SubRowProvider>{subRows}</SubRowProvider>}
      </>
    );
  },
);

FlatTableRow.displayName = "FlatTableRow";

export default FlatTableRow;
