---
name: carbon-component-data-grid
description: Carbon DataGrid component props and usage examples.
---

# DataGrid

An accessible, editable grid for navigating and updating structured tabular data.

## When to use

- Users need to edit structured data across multiple related rows and columns.
- Users need spreadsheet-style keyboard navigation between editable cells.
- A large editable data set benefits from row virtualization, pinned columns or a sticky header.

## When not to use

- Users only need to read or compare tabular data without editing it.
- The data-entry workflow is better represented as a short conventional form.

## Choose instead

- **Table:** Users primarily need to read and compare tabular data rather than edit it.

## Pitfalls

- Treat rows as controlled data and pass the collection received by onRowsChange back to DataGrid.
- Provide stable row identifiers through each row's id property or getRowId.
- Give the grid an accessible name with aria-label or aria-labelledby.
- Set `pinned: "left"` on the first column, `pinned: "right"` on the last column, or both.
- Give custom controls rendered in action cells accessible names and appropriate keyboard behaviour.
- Keep application-level calculations, error-summary layout and row-operation business rules outside DataGrid.

## Playground

Documented component controls: `enableTabNavigation`, `stickyHeader`, `maxHeight`, `maxWidth`, `disableVirtualization`, `rowOverscan`.

- Edit invoice lines and keep the row data in application state.
- Supply cell errors and use onBeforeRowChange to calculate read-only VAT and net totals.
- Combine a sticky header with a pinned first or last column and a constrained viewport.

## Import
`import { DataGrid } from "carbon-react/lib/components/__experimental__/data-grid";`

## Source
- Export: `./components/__experimental__/data-grid`
- Props interface: `DataGridProps`

## Props
| Name | Type | Required | Literals | Description | Default |
| --- | --- | --- | --- | --- | --- |
| columns | DataGridColumn<T>[] | Yes |  | Column definitions controlling display order, headers, cell types, and editing behaviour. |  |
| rows | T[] | Yes |  | Rows to display. Data Grid does not change this array; pass a new array when updating rows. |  |
| disableVirtualization | boolean \| undefined | No |  | Disables automatic row virtualisation in a height-constrained grid. |  |
| enableTabNavigation | boolean \| undefined | No |  | Enables Tab and Shift+Tab cell navigation. |  |
| errors | readonly DataGridCellError[] \| undefined | No |  | Consumer-owned cell errors. These do not prevent editing or navigation. |  |
| getRowId | ((row: T) => DataGridRowId) \| undefined | No |  | Reads a stable row id. Defaults to the row's `id` property. |  |
| maxHeight | string \| number \| undefined | No |  | Maximum viewport height. Enables row virtualisation when constrained. |  |
| maxWidth | string \| number \| undefined | No |  | Maximum viewport width. Enables horizontal scrolling when constrained. |  |
| onBeforeRowChange | ((params: DataGridBeforeRowChangeParams<T>) => DataGridBeforeRowChangeResult<T>) \| undefined | No |  | Synchronously approve with no return, discard with false, or return transformed rows preserving the proposed row IDs and order. |  |
| onRowsChange | ((rows: T[], change: DataGridRowChange<T>) => void) \| undefined | No |  | Called with updated rows and change details. Pass these rows back through `rows` to keep the changes. |  |
| rowOverscan | number \| undefined | No |  | Number of additional rows mounted above and below the viewport. |  |
| stickyHeader | boolean \| undefined | No |  | Keeps the header visible while the grid scrolls vertically. |  |
| aria-describedby | string \| undefined | No |  | ID of an element that provides additional grid guidance. |  |
| aria-label | string \| undefined | No |  | Accessible name for the grid. |  |
| aria-labelledby | string \| undefined | No |  | ID of an element that provides the grid's accessible name. |  |

## Related API types

```ts
export type DataGridCellWeight = "regular" | "medium";

export type DataGridRowId = string | number;

export type DataGridRowInsertion =
  | { index: number }
  | { beforeRowId: DataGridRowId }
  | { afterRowId: DataGridRowId };

export interface DataGridApi<T extends object> {
  /** Appends a consumer-created row. */
  addRow: (row: T) => void;
  /** Inserts a consumer-created row at an index or relative to a stable row id. */
  insertRow: (row: T, insertion: DataGridRowInsertion) => void;
  /** Inserts a consumer-created duplicate before or after its source row. */
  duplicateRow: (
    sourceRowId: DataGridRowId,
    row: T,
    position?: "before" | "after",
  ) => void;
  /** Removes the row with the supplied stable id. */
  deleteRow: (rowId: DataGridRowId) => void;
  /** Moves a row to its final zero-based index. */
  moveRow: (rowId: DataGridRowId, toIndex: number) => void;
}

export interface DataGridCellParams<T extends object> {
  api: DataGridApi<T>;
  column: DataGridColumn<T>;
  field: string;
  row: T;
  rowId: DataGridRowId;
  value: unknown;
}

interface DataGridColumnBase<
  T extends object,
  TField extends string = Extract<keyof T, string>,
> {
  /** Property on each row used as the cell value. */
  field: TField;
  /** Visible column heading. */
  headerName: string;
  /** Accessible name when the visible heading is intentionally empty. */
  headerAriaLabel?: string;
  /** Fixed width in pixels. Action columns default to 52px. */
  width?: number;
  /** Minimum width when the column is flexible. */
  minWidth?: number;
  /** Relative width for flexible columns. */
  flex?: number;
  /** Pins the column to an edge of the scrolling grid. */
  pinned?: "left" | "right";
  /** Horizontal alignment for header and cell content. */
  align?: "left" | "center" | "right";
  /** Font weight used while the cell is not being edited. */
  weight?: DataGridCellWeight;
  /** Controls whether the column's values are read-only. */
  readOnly?: boolean | ((params: DataGridCellParams<T>) => boolean);
  /** Custom content, primarily intended for action popovers. */
  renderCell?: (params: DataGridCellParams<T>) => React.ReactNode;
}

/** Field keys that accept every editor value and contain only that type, null or undefined. */
type EditableFieldKeys<T extends object, TValue> = {
  [TField in Extract<keyof T, string>]-?: [TValue] extends [T[TField]]
    ? NonNullable<T[TField]> extends TValue
      ? TField
      : never
    : never;
}[Extract<keyof T, string>];

export type DataGridTextColumn<T extends object> = (
  | DataGridColumnBase<T, EditableFieldKeys<T, string>>
  | (DataGridColumnBase<T> & { readOnly: true })
) & {
  /** Text cells are the default variation. */
  type?: "text";
  options?: never;
};

export interface DataGridOption {
  /** Stable option identity. Recommended when options can be reordered. */
  id?: string;
  label: string;
  value: string | number;
}

export type DataGridDropdownColumn<T extends object> = {
  [TField in Extract<keyof T, string>]-?: NonNullable<T[TField]> extends
    | string
    | number
    ? DataGridColumnBase<T, TField> & {
        type: "dropdown";
        /** Options displayed by the dropdown editor. Values must match the row field type. */
        options: (Omit<DataGridOption, "value"> & {
          value: Extract<T[TField], string | number>;
        })[];
      }
    : never;
}[Extract<keyof T, string>];

export interface DataGridCheckboxColumn<T extends object>
  extends DataGridColumnBase<T, EditableFieldKeys<T, boolean>> {
  type: "checkbox";
  selectsRow?: boolean;
  options?: never;
}

export interface DataGridActionColumn<T extends object>
  extends DataGridColumnBase<T, string> {
  type: "action";
  options?: never;
  /** Action content is required because action cells have no built-in UI. */
  renderCell: (params: DataGridCellParams<T>) => React.ReactNode;
}

/** A column definition narrowed by its cell variation. */
export type DataGridColumn<T extends object> =
  | DataGridTextColumn<T>
  | DataGridDropdownColumn<T>
  | DataGridCheckboxColumn<T>
  | DataGridActionColumn<T>;

export type DataGridCellType = "text" | "dropdown" | "checkbox" | "action";

interface DataGridCellRowChange<T extends object> {
  type: "cell-edit" | "dropdown-select" | "checkbox-toggle";
  rowId: DataGridRowId;
  field: string;
  previousValue: unknown;
  value: unknown;
  previousRow: T;
  row: T;
}

export type DataGridRowChange<T extends object> =
  | DataGridCellRowChange<T>
  | { type: "row-add"; row: T; index: number }
  | { type: "row-insert"; row: T; index: number }
  | {
      type: "row-duplicate";
      sourceRowId: DataGridRowId;
      row: T;
      index: number;
    }
  | { type: "row-delete"; rowId: DataGridRowId; row: T; index: number }
  | {
      type: "row-move";
      rowId: DataGridRowId;
      row: T;
      fromIndex: number;
      toIndex: number;
    };

export interface DataGridHandle<T extends object> extends DataGridApi<T> {
  /** Moves focus to the cell without opening its editor. */
  focusCell: (rowId: DataGridRowId, field: string) => void;
  /**
   * Opens the editor and moves focus to it for an editable text or dropdown cell.
   * Use this from an error summary link when the user needs to correct the value.
   */
  editCell: (rowId: DataGridRowId, field: string) => void;
}

export interface DataGridCellError {
  /** Stable row identity, resolved using getRowId. */
  rowId: DataGridRowId;
  /** Field of the text or dropdown cell in error. */
  field: string;
  /** Accessible error message. Omit for an error indicator without a message. */
  message?: string;
  /** Optional application-defined identifier for the error. */
  code?: string;
}

export interface DataGridBeforeRowChangeParams<T extends object> {
  /** Latest rows, including earlier changes waiting for controlled rows to update. Treat as immutable. */
  previousRows: T[];
  /** Proposed rows. Treat these rows and their objects as immutable. */
  proposedRows: T[];
  /** Original requested operation, before any consumer transformation. */
  change: DataGridRowChange<T>;
}

export type DataGridBeforeRowChangeResult<T extends object> =
  | void
  | false
  | T[];
```

## Examples
Load only the example needed for the current task; playground stories are intentionally omitted.

- [Validation and error summary](../examples/data-grid/validation-and-error-summary.md) — Report consumer-owned cell errors and use summary links to focus the appropriate editor.