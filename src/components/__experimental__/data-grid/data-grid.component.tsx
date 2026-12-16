import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

import ActionPopoverFocusContext from "../../action-popover/__internal__/action-popover-focus.context";
import ActionPopoverPortalContext from "../../action-popover/__internal__/action-popover-portal.context";
import SelectPortalContext from "../../select/__internal__/select-portal.context";
import { createDataGridColumnModel } from "./__internal__/layout/data-grid-column-model";
import DataGridHeader from "./__internal__/data-grid-header";
import DataGridRow from "./__internal__/data-grid-row";
import {
  StyledDataGridViewport,
  StyledDataGridWrapper,
  StyledGrid,
  StyledSpacer,
} from "./__internal__/data-grid.style";
import useDataGridEditing from "./__internal__/hooks/use-data-grid-editing";
import useDataGridKeyboard from "./__internal__/hooks/use-data-grid-keyboard";
import useDataGridNavigation from "./__internal__/hooks/use-data-grid-navigation";
import useDataGridRows, {
  DataGridCommitOptions,
} from "./__internal__/hooks/use-data-grid-rows";
import useDataGridVirtualization from "./__internal__/hooks/use-data-grid-virtualization";
import { DataGridRowsChangeResult } from "./__internal__/rows/data-grid-row-operations";
import {
  DataGridCellIdentity,
  DataGridCellError,
  DataGridCellParams,
  DataGridCellPosition,
  DataGridHandle,
  DataGridProps,
  DataGridRowId,
} from "./data-grid.types";

export type {
  DataGridActionColumn,
  DataGridApi,
  DataGridBeforeRowChangeParams,
  DataGridBeforeRowChangeResult,
  DataGridCellError,
  DataGridCellParams,
  DataGridCellType,
  DataGridCellWeight,
  DataGridCheckboxColumn,
  DataGridColumn,
  DataGridDropdownColumn,
  DataGridHandle,
  DataGridOption,
  DataGridProps,
  DataGridRowChange,
  DataGridRowId,
  DataGridRowInsertion,
  DataGridTextColumn,
} from "./data-grid.types";

const dataGridActionPopoverFocusContext = {
  restoreFocusOnClickAway: false,
};

const dataGridActionPopoverPortalContext = {
  renderInPortal: true,
};

const DataGridActionPopoverProviders = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <ActionPopoverPortalContext.Provider
    value={dataGridActionPopoverPortalContext}
  >
    <ActionPopoverFocusContext.Provider
      value={dataGridActionPopoverFocusContext}
    >
      <SelectPortalContext.Provider value={dataGridActionPopoverPortalContext}>
        {children}
      </SelectPortalContext.Provider>
    </ActionPopoverFocusContext.Provider>
  </ActionPopoverPortalContext.Provider>
);

const DataGridInner = <T extends object>(
  {
    rows,
    columns,
    errors,
    "aria-label": ariaLabel,
    getRowId,
    onBeforeRowChange,
    onRowsChange,
    enableTabNavigation = false,
    stickyHeader = false,
    disableVirtualization = false,
    rowOverscan = 5,
    maxHeight,
    maxWidth,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  }: DataGridProps<T>,
  ref: React.ForwardedRef<DataGridHandle<T>>,
) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const errorsByCell = useMemo(() => {
    const result = new Map<string, DataGridCellError[]>();
    errors?.forEach((error) => {
      const key = JSON.stringify([error.rowId, error.field]);
      const cellErrors = result.get(key) ?? [];
      cellErrors.push(error);
      result.set(key, cellErrors);
    });
    return result;
  }, [errors]);
  const pendingRowOperationFocus = useRef<{
    target: DataGridCellIdentity;
    source: T[];
    rowIds: DataGridRowId[];
  } | null>(null);
  const rowId = useCallback(
    (row: T) =>
      getRowId?.(row) ??
      ((row as T & { id: DataGridRowId }).id as DataGridRowId),
    [getRowId],
  );
  const keyFor = useCallback(
    (position: DataGridCellPosition) =>
      JSON.stringify([
        typeof rowId(rows[position.row]),
        rowId(rows[position.row]),
        String(columns[position.column].field),
      ]),
    [columns, rowId, rows],
  );
  const identityFor = useCallback(
    (position: DataGridCellPosition): DataGridCellIdentity => ({
      rowId: rowId(rows[position.row]),
      field: String(columns[position.column].field),
    }),
    [columns, rowId, rows],
  );
  const positionForIdentity = useCallback(
    (identity: DataGridCellIdentity): DataGridCellPosition | null => {
      const position = {
        row: rows.findIndex((row) => rowId(row) === identity.rowId),
        column: columns.findIndex(
          (column) => String(column.field) === identity.field,
        ),
      };
      return position.row >= 0 && position.column >= 0 ? position : null;
    },
    [columns, rowId, rows],
  );
  const handleRowsChangeResult = useCallback(
    (result: DataGridRowsChangeResult<T>) => {
      if (!onRowsChange || !columns.length) return;

      const { change } = result;
      let targetRow: T | undefined;
      if (
        change.type === "row-add" ||
        change.type === "row-insert" ||
        change.type === "row-duplicate"
      ) {
        targetRow = change.row;
      } else if (change.type === "row-delete" && result.rows.length) {
        targetRow = result.rows[Math.min(change.index, result.rows.length - 1)];
      }

      pendingRowOperationFocus.current = targetRow
        ? {
            target: {
              rowId: rowId(targetRow),
              field: String(columns[0].field),
            },
            source: rows,
            rowIds: result.rows.map(rowId),
          }
        : null;
    },
    [columns, onRowsChange, rowId, rows],
  );
  const { api, commitCellChange, commitOptions } = useDataGridRows({
    rows,
    getRowId: rowId,
    onBeforeRowChange,
    onRowsChange,
    onRowsChangeResult: handleRowsChangeResult,
  });
  const getCellParams = useCallback(
    (position: DataGridCellPosition): DataGridCellParams<T> => {
      const row = rows[position.row];
      const column = columns[position.column];
      const field = String(column.field);
      return {
        api,
        column,
        field,
        row,
        rowId: rowId(row),
        value: (row as Record<string, unknown>)[field],
      };
    },
    [api, columns, rowId, rows],
  );
  const isCellReadOnly = useCallback((params: DataGridCellParams<T>) => {
    const { readOnly } = params.column;
    return typeof readOnly === "function" ? readOnly(params) : !!readOnly;
  }, []);

  const columnModel = useMemo(
    () => createDataGridColumnModel(columns),
    [columns],
  );
  const getVirtualRowKey = useCallback(
    (index: number) => rowId(rows[index]),
    [rowId, rows],
  );
  const virtualization = useDataGridVirtualization({
    rowCount: rows.length,
    getRowKey: getVirtualRowKey,
    scrollElementRef: viewportRef,
    height: maxHeight,
    disabled: disableVirtualization,
    overscan: rowOverscan,
  });
  const {
    active,
    activateCell,
    registerCell,
    ensureCellVisible,
    focusCell: focusCellElement,
    moveLinear,
    focusAction,
  } = useDataGridNavigation({
    rowCount: rows.length,
    renderedRowIndexes: virtualization.renderedRowIndexes,
    columns,
    columnModel,
    scrollElementRef: viewportRef,
    identityFor,
    positionForIdentity,
    keyFor,
    renderToken: virtualization.renderToken,
    stickyHeader,
  });
  const {
    editing,
    draftValue,
    editorRef,
    setDraftValue,
    beginEdit,
    commitEdit,
    commitEditOnBlur,
    cancelEdit,
  } = useDataGridEditing({
    getCellParams,
    isCellReadOnly,
    onCellCommit: commitCellChange,
    identityFor,
    positionForIdentity,
    activateCell,
    ensureCellVisible,
    focusCell: focusCellElement,
    renderToken: virtualization.renderToken,
  });
  const focusCell = useCallback(
    (position: DataGridCellPosition) => {
      cancelEdit();
      focusCellElement(position);
    },
    [cancelEdit, focusCellElement],
  );
  const keyboard = useDataGridKeyboard({
    enableTabNavigation,
    rowCount: rows.length,
    columnCount: columns.length,
    getCellParams,
    focusCell,
    moveLinear,
    focusAction,
    beginEdit,
    commitEdit,
    cancelEdit,
  });

  useEffect(() => {
    const pending = pendingRowOperationFocus.current;
    if (!pending || rows === pending.source) return;
    if (
      rows.length !== pending.rowIds.length ||
      rows.some((row, index) => rowId(row) !== pending.rowIds[index])
    ) {
      if (
        rows.length !== pending.source.length ||
        rows.some((row, index) => rowId(row) !== rowId(pending.source[index]))
      ) {
        pendingRowOperationFocus.current = null;
      }
      return;
    }
    pendingRowOperationFocus.current = null;
    const position = positionForIdentity(pending.target);
    if (!position) return;
    focusCell(position);
  }, [focusCell, positionForIdentity, rowId, rows]);

  useImperativeHandle(
    ref,
    () => ({
      ...api,
      focusCell(targetRowId, field) {
        const position = {
          row: rows.findIndex((row) => rowId(row) === targetRowId),
          column: columns.findIndex((column) => column.field === field),
        };
        if (position.row >= 0 && position.column >= 0) focusCell(position);
      },
      editCell(targetRowId, field) {
        const position = {
          row: rows.findIndex((row) => rowId(row) === targetRowId),
          column: columns.findIndex((column) => column.field === field),
        };
        if (position.row >= 0 && position.column >= 0) {
          beginEdit(position);
        }
      },
    }),
    [api, beginEdit, columns, focusCell, rowId, rows],
  );

  return (
    <>
      {/* Keep this first so committed options reach the API before descendant layout effects run. */}
      <DataGridCommitOptions commit={commitOptions} />
      <DataGridActionPopoverProviders>
        <StyledDataGridWrapper
          data-component="data-grid-wrapper"
          data-role="data-grid-wrapper"
        >
          <StyledDataGridViewport
            ref={viewportRef}
            $maxHeight={maxHeight}
            $maxWidth={maxWidth}
            role="grid"
            onKeyDownCapture={keyboard.handleKeyDownCapture}
            onKeyUpCapture={keyboard.handleKeyUp}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-rowcount={rows.length + 1}
            aria-colcount={columns.length}
            aria-multiselectable={
              columns.some(
                (column) => column.type === "checkbox" && column.selectsRow,
              ) || undefined
            }
            data-component="data-grid"
            data-role="data-grid"
            data-element="data-grid-scroll-container"
          >
            <StyledGrid $contentWidth={columnModel.contentWidth}>
              <DataGridHeader
                columns={columns}
                pinnedOffsets={columnModel.pinnedOffsets}
                gridTemplateColumns={columnModel.gridTemplateColumns}
                stickyHeader={stickyHeader}
              />
              <div role="rowgroup" data-component="data-grid-body">
                {virtualization.topPadding > 0 && (
                  <StyledSpacer
                    role="presentation"
                    $height={virtualization.topPadding}
                  />
                )}
                {virtualization.renderedRowIndexes.map((rowIndex) => (
                  <DataGridRow
                    key={JSON.stringify([
                      typeof rowId(rows[rowIndex]),
                      rowId(rows[rowIndex]),
                    ])}
                    rowIndex={rowIndex}
                    columns={columns}
                    errorsByCell={errorsByCell}
                    activeColumn={active.row === rowIndex ? active.column : -1}
                    editingColumn={
                      editing?.row === rowIndex ? editing.column : -1
                    }
                    draftValue={
                      editing?.row === rowIndex ? draftValue : undefined
                    }
                    pinnedOffsets={columnModel.pinnedOffsets}
                    gridTemplateColumns={columnModel.gridTemplateColumns}
                    editorRef={editorRef}
                    getParams={getCellParams}
                    isReadOnly={isCellReadOnly}
                    registerCell={registerCell}
                    onActivate={activateCell}
                    onFocusPosition={focusCell}
                    onBeginEdit={beginEdit}
                    onFocusAction={focusAction}
                    onDraftChange={setDraftValue}
                    onCommitEdit={commitEdit}
                    onBlurEdit={commitEditOnBlur}
                    onCellKeyDown={keyboard.handleCellKeyDown}
                    onEditorKeyDown={keyboard.handleEditorKeyDown}
                  />
                ))}
                {virtualization.bottomPadding > 0 && (
                  <StyledSpacer
                    role="presentation"
                    $height={virtualization.bottomPadding}
                  />
                )}
              </div>
            </StyledGrid>
          </StyledDataGridViewport>
        </StyledDataGridWrapper>
      </DataGridActionPopoverProviders>
    </>
  );
};

const ForwardedDataGrid = forwardRef(DataGridInner);
ForwardedDataGrid.displayName = "DataGrid";

export const DataGrid = ForwardedDataGrid as <T extends object>(
  props: DataGridProps<T> & { ref?: React.ForwardedRef<DataGridHandle<T>> },
) => React.ReactElement;

export default DataGrid;
