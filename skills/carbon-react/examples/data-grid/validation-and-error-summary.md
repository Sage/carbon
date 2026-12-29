# DataGrid: Validation and error summary

```tsx
import { useMemo, useRef, useState } from "react";
import { ActionPopover, ActionPopoverProps, ActionPopoverItem } from "carbon-react/lib/components/action-popover";
import Button from "carbon-react/lib/components/button/__next__";
import Box from "carbon-react/lib/components/box";
import Icon from "carbon-react/lib/components/icon";
import Link from "carbon-react/lib/components/link";
import Message from "carbon-react/lib/components/message";
import { DataGrid, DataGridCellError, DataGridColumn, DataGridHandle } from "carbon-react/lib/components/__experimental__/data-grid";

const renderSmallActionPopoverButton: NonNullable<
  ActionPopoverProps["renderButton"]
> = ({ "data-element": dataElement, ariaAttributes }) => (
  <Button
    data-element={dataElement}
    size="small"
    variant="default"
    variantType="subtle"
    {...ariaAttributes}
  >
    <Icon type="ellipsis_vertical" />
  </Button>
);

interface InvoiceLine {
  id: number;
  description: string;
  category: string;
  selected: boolean;
  actions: null;
}

type PlaygroundPinnedColumns = "none" | "left" | "right" | "both";

const getNextRowId = <T extends { id: number }>(rows: T[]) =>
  Math.max(0, ...rows.map(({ id }) => id)) + 1;

const initialRows: InvoiceLine[] = [
  {
    id: 1,
    description: "Consulting",
    category: "Services",
    selected: false,
    actions: null,
  },
  {
    id: 2,
    description: "Software licence",
    category: "Software",
    selected: false,
    actions: null,
  },
  {
    id: 3,
    description: "Travel",
    category: "Expenses",
    selected: false,
    actions: null,
  },
  {
    id: 4,
    description: "",
    category: "Services",
    selected: false,
    actions: null,
  },
  {
    id: 5,
    description: "Software licence",
    category: "Software",
    selected: false,
    actions: null,
  },
];

const getDescriptionErrors = (
  rows: { id: number; description: string }[],
): DataGridCellError[] =>
  rows
    .filter((row) => !row.description)
    .map((row) => ({
      rowId: row.id,
      field: "description",
      message: "Enter a description",
    }));

const createInvoiceColumns = (
  createDuplicateId: () => number,
): DataGridColumn<InvoiceLine>[] => [
  {
    field: "description",
    headerName: "Description",
    flex: 1,
    minWidth: 220,
  },
  {
    field: "category",
    headerName: "Category",
    type: "dropdown",
    flex: 1,
    minWidth: 220,
    weight: "regular",
    options: [
      { label: "Services", value: "Services" },
      { label: "Software", value: "Software" },
      { label: "Expenses", value: "Expenses" },
    ],
  },
  {
    field: "selected",
    headerName: "Included",
    type: "checkbox",
    width: 100,
  },
  {
    field: "actions",
    headerName: "",
    headerAriaLabel: "Actions",
    type: "action",
    width: 52,
    renderCell: ({ api, row, rowId }) => (
      <ActionPopover
        aria-label={`Actions for ${row.description || "empty line"}`}
        renderButton={renderSmallActionPopoverButton}
        size="medium"
      >
        <ActionPopoverItem
          onClick={() =>
            api.duplicateRow(rowId, { ...row, id: createDuplicateId() })
          }
        >
          Duplicate
        </ActionPopoverItem>
        <ActionPopoverItem onClick={() => api.deleteRow(rowId)}>
          Delete
        </ActionPopoverItem>
      </ActionPopover>
    ),
  },
];

const getPlaygroundColumns = <T extends object>(
  columns: DataGridColumn<T>[],
  pinnedColumns: PlaygroundPinnedColumns,
): DataGridColumn<T>[] =>
  columns.map((column, index) => ({
    ...column,
    pinned:
      column.pinned === "right"
        ? "right"
        : index === 0 && (pinnedColumns === "left" || pinnedColumns === "both")
          ? "left"
          : index === columns.length - 1 &&
              (pinnedColumns === "right" || pinnedColumns === "both")
            ? "right"
            : undefined,
  })) as DataGridColumn<T>[];

const useInvoiceColumns = (
  rows: InvoiceLine[],
  pinnedColumns: PlaygroundPinnedColumns = "none",
) =>
  useMemo(
    () =>
      getPlaygroundColumns(
        createInvoiceColumns(() => getNextRowId(rows)),
        pinnedColumns,
      ),
    [rows, pinnedColumns],
  );

export const DataGridValidationAndErrorSummaryExample = () => {
  const gridRef = useRef<DataGridHandle<InvoiceLine>>(null);
  const [rows, setRows] = useState(() =>
    initialRows.map((row) => ({
      ...row,
      description: row.id === 3 ? "" : row.description,
    })),
  );
  const storyColumns = useInvoiceColumns(rows);
  const errors = getDescriptionErrors(rows);

  return (
    <Box id="invoice-validation-grid" maxWidth="760px">
      {errors.length > 0 && (
        <Box mb={3} minWidth="min(400px, 100%)" width="fit-content">
          <Message
            id="invoice-errors"
            title="There is a problem"
            variant="error"
            width="100%"
          >
            <Box
              alignItems="flex-start"
              display="flex"
              flexDirection="column"
              gap={1}
            >
              {errors.map((error) => (
                <Link
                  href="#invoice-validation-grid"
                  key={error.rowId}
                  onClick={(event) => {
                    event.preventDefault();
                    gridRef.current?.editCell(error.rowId, error.field);
                  }}
                >
                  {error.message} on row {error.rowId}
                </Link>
              ))}
            </Box>
          </Message>
        </Box>
      )}
      <DataGrid
        ref={gridRef}
        aria-label="Invoice lines with validation"
        rows={rows}
        errors={errors}
        columns={storyColumns}
        maxWidth="100%"
        onRowsChange={(nextRows) => setRows(nextRows)}
      />
    </Box>
  );
};
```
