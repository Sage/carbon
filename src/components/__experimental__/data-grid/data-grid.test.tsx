import React, { createRef } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import I18nProvider from "../../i18n-provider";
import { useVirtualizer } from "@tanstack/react-virtual";

import { ActionPopover } from "../../action-popover";
import ActionPopoverItem from "../../action-popover/action-popover-item/action-popover-item.component";
import {
  DataGrid,
  DataGridCellError,
  DataGridCellParams,
  DataGridColumn,
  DataGridHandle,
} from "./";

jest.mock("@tanstack/react-virtual", () => ({
  useVirtualizer: jest.fn(
    ({
      count = 0,
      enabled,
      getItemKey,
    }: {
      count?: number;
      enabled?: boolean;
      getItemKey?: (index: number) => unknown;
    }) => {
      const isGridVirtualizer = typeof enabled === "boolean";

      if (enabled) getItemKey?.(0);

      return {
        getVirtualItems: () => {
          if (isGridVirtualizer) {
            return enabled ? [{ index: 0, start: 80, end: 120 }] : [];
          }

          return Array.from({ length: count }, (_, index) => ({
            end: (index + 1) * 40,
            index,
            key: index,
            lane: 0,
            size: 40,
            start: index * 40,
          }));
        },
        getTotalSize: () => (isGridVirtualizer ? 200 : count * 40),
        measureElement: jest.fn(),
        scrollToIndex: jest.fn(),
      };
    },
  ),
}));

interface Row {
  id: number;
  name: string;
  type: string;
  selected: boolean;
}

const rows: Row[] = [
  { id: 1, name: "One", type: "A", selected: false },
  { id: 2, name: "Two", type: "B", selected: true },
];

test("constrains column editors to compatible row field values", () => {
  interface TypedRow {
    id: number;
    name?: string | null;
    selected?: boolean;
    category: "A" | "B";
    fixed: true;
  }
  const acceptsColumn = (column: DataGridColumn<TypedRow>) => column;

  expect(acceptsColumn({ field: "name", headerName: "Name" }).field).toBe(
    "name",
  );
  acceptsColumn({ field: "id", headerName: "ID", readOnly: true });
  acceptsColumn({
    field: "selected",
    headerName: "Selected",
    type: "checkbox",
  });
  acceptsColumn({
    field: "id",
    headerName: "ID",
    type: "dropdown",
    options: [{ label: "One", value: 1 }],
  });
  acceptsColumn({
    field: "category",
    headerName: "Category",
    type: "dropdown",
    options: [{ label: "A", value: "A" }],
  });
  acceptsColumn({
    field: "actions",
    headerName: "Actions",
    type: "action",
    renderCell: () => null,
  });

  // @ts-expect-error Text editors cannot commit strings to numeric fields.
  acceptsColumn({ field: "id", headerName: "ID" });
  // @ts-expect-error Conditional read-only state cannot protect a numeric text field.
  acceptsColumn({ field: "id", headerName: "ID", readOnly: () => true });
  // @ts-expect-error Text editors cannot preserve a string literal union.
  acceptsColumn({ field: "category", headerName: "Category" });
  // @ts-expect-error Checkbox editors must target boolean fields.
  acceptsColumn({ field: "name", headerName: "Name", type: "checkbox" });
  // @ts-expect-error Checkbox editors must be able to commit both boolean values.
  acceptsColumn({ field: "fixed", headerName: "Fixed", type: "checkbox" });
  // @ts-expect-error Numeric dropdown fields cannot accept string option values.
  acceptsColumn({
    field: "id",
    headerName: "ID",
    type: "dropdown",
    options: [{ label: "One", value: "1" }],
  });
  // @ts-expect-error Dropdown options must belong to the field's literal union.
  acceptsColumn({
    field: "category",
    headerName: "Category",
    type: "dropdown",
    options: [{ label: "C", value: "C" }],
  });
});

const columns: DataGridColumn<Row>[] = [
  { field: "name", headerName: "Name" },
  {
    field: "type",
    headerName: "Type",
    type: "dropdown",
    options: [
      { label: "A", value: "A" },
      { label: "B", value: "B" },
    ],
  },
  {
    field: "selected",
    headerName: "Selected",
    type: "checkbox",
    selectsRow: true,
  },
];

test.each([false, true])(
  "child layout effects use committed rows and callbacks (strict=%s)",
  (strict) => {
    const previousHandler = jest.fn();
    const currentHandler = jest.fn();
    const previousInterceptor = jest.fn();
    const currentInterceptor = jest.fn(
      ({ proposedRows }: { proposedRows: Row[] }) =>
        proposedRows.map((row) => ({ ...row, name: `${row.name}!` })),
    );
    const Child = ({
      api,
      enabled,
    }: {
      api: DataGridCellParams<Row>["api"];
      enabled: boolean;
    }) => {
      React.useLayoutEffect(() => {
        if (enabled) api.deleteRow(1);
      }, [api, enabled]);
      return null;
    };
    const Wrapper = strict ? React.StrictMode : React.Fragment;
    const Harness = ({ enabled }: { enabled: boolean }) => (
      <Wrapper>
        <DataGrid
          aria-label="Invoice lines"
          rows={enabled ? rows : [rows[0]]}
          columns={[
            {
              field: "name",
              headerName: "Name",
              renderCell: ({ api, row }) =>
                row.id === 1 ? <Child api={api} enabled={enabled} /> : row.name,
            },
          ]}
          onRowsChange={enabled ? currentHandler : previousHandler}
          onBeforeRowChange={enabled ? currentInterceptor : previousInterceptor}
        />
      </Wrapper>
    );
    const { rerender } = render(<Harness enabled={false} />);
    rerender(<Harness enabled />);
    expect(previousHandler).not.toHaveBeenCalled();
    expect(previousInterceptor).not.toHaveBeenCalled();
    expect(currentInterceptor).toHaveBeenCalledWith(
      expect.objectContaining({ previousRows: rows }),
    );
    expect(currentHandler).toHaveBeenCalledTimes(1);
    expect(currentHandler).toHaveBeenCalledWith(
      [{ ...rows[1], name: "Two!" }],
      expect.objectContaining({ type: "row-delete" }),
    );
  },
);

test("renders transformed ref operations only after parent acceptance and preserves original metadata", () => {
  const ref = createRef<DataGridHandle<Row>>();
  const onRowsChange = jest.fn();
  const Parent = () => {
    const [controlledRows, setControlledRows] = React.useState(rows);
    const [acceptedRows, setAcceptedRows] = React.useState(rows);
    return (
      <>
        <DataGrid
          ref={ref}
          rows={controlledRows}
          columns={columns}
          onBeforeRowChange={({ proposedRows, change }) =>
            change.type === "row-delete"
              ? false
              : proposedRows.map((row) => ({
                  ...row,
                  name: row.name.toUpperCase(),
                }))
          }
          onRowsChange={(nextRows, change) => {
            setAcceptedRows(nextRows);
            onRowsChange(nextRows, change);
          }}
        />
        <button type="button" onClick={() => setControlledRows(acceptedRows)}>
          Render accepted rows
        </button>
      </>
    );
  };
  render(<Parent />);
  act(() => {
    ref.current?.addRow({ ...rows[0], id: 3, name: "Three" });
    ref.current?.deleteRow(1);
  });
  expect(onRowsChange).toHaveBeenCalledTimes(1);
  expect(onRowsChange.mock.calls[0][1].row.name).toBe("Three");
  expect(
    screen.queryByRole("gridcell", { name: "THREE" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Render accepted rows" }));
  expect(screen.getByRole("gridcell", { name: "THREE" })).toHaveFocus();
  expect(screen.getByRole("gridcell", { name: "ONE" })).toBeVisible();
});

test.each(["rejected", "unrelated", "accepted", "missing-column"])(
  "only restores row-operation focus for accepted rows (%s)",
  (outcome) => {
    const ref = createRef<DataGridHandle<Row>>();
    const onRowsChange = jest.fn();
    const { rerender } = render(
      <>
        <button type="button">Outside</button>
        <DataGrid
          ref={ref}
          rows={rows}
          columns={columns}
          onRowsChange={onRowsChange}
        />
      </>,
    );
    const outside = screen.getByRole("button", { name: "Outside" });
    outside.focus();
    act(() => ref.current?.deleteRow(rows[0].id));
    let nextRows: Row[];
    if (outcome === "accepted" || outcome === "missing-column") {
      nextRows = onRowsChange.mock.calls[0][0].map((row: Row) => ({ ...row }));
    } else if (outcome === "unrelated") {
      nextRows = [{ ...rows[1], id: 99 }, rows[1]];
    } else {
      nextRows = rows.map((row) => ({ ...row }));
    }
    rerender(
      <>
        <button type="button">Outside</button>
        <DataGrid
          ref={ref}
          rows={nextRows}
          columns={
            outcome === "missing-column"
              ? columns.filter((column) => column.field !== "name")
              : columns
          }
          onRowsChange={onRowsChange}
        />
      </>,
    );
    const expectedFocus =
      outcome === "accepted"
        ? screen.getByRole("gridcell", { name: "Two" })
        : outside;
    expect(expectedFocus).toHaveFocus();
    const acceptedRows = onRowsChange.mock.calls[0][0].map((row: Row) => ({
      ...row,
    }));
    rerender(
      <>
        <button type="button">Outside</button>
        <DataGrid
          ref={ref}
          rows={acceptedRows}
          columns={columns}
          onRowsChange={onRowsChange}
        />
      </>,
    );
    const eventualFocus =
      outcome === "unrelated" || outcome === "missing-column"
        ? outside
        : screen.getByRole("gridcell", { name: "Two" });
    expect(eventualFocus).toHaveFocus();
  },
);

test("renders transformed cell values through the public interception hook", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const Parent = () => {
    const [controlledRows, setRows] = React.useState(rows);
    return (
      <DataGrid
        rows={controlledRows}
        columns={columns}
        onBeforeRowChange={({ previousRows, proposedRows }) => {
          expect(previousRows[0].name).toBe("One");
          return proposedRows.map((row) => ({
            ...row,
            name: row.name.trim().toUpperCase(),
          }));
        }}
        onRowsChange={(nextRows, change) => {
          setRows(nextRows);
          onRowsChange(nextRows, change);
        }}
      />
    );
  };
  render(<Parent />);
  await user.click(screen.getByRole("gridcell", { name: "One" }));
  await user.clear(screen.getByRole("textbox"));
  await user.type(screen.getByRole("textbox"), " updated {Enter}");
  expect(screen.getByRole("gridcell", { name: "UPDATED" })).toHaveFocus();
  expect(onRowsChange.mock.calls[0][1]).toEqual(
    expect.objectContaining({ previousValue: "One", value: " updated " }),
  );
});

test.each(["Enter", "Tab", "blur"] as const)(
  "discards a text edit without changing %s completion behaviour",
  async (completion) => {
    const user = userEvent.setup();
    const onRowsChange = jest.fn();
    const onBeforeRowChange = jest.fn(() => false as const);
    render(
      <>
        <DataGrid
          rows={rows}
          columns={columns}
          enableTabNavigation
          onBeforeRowChange={onBeforeRowChange}
          onRowsChange={onRowsChange}
        />
        <button type="button">Outside</button>
      </>,
    );
    const firstCell = screen.getByRole("gridcell", { name: "One" });
    await user.click(firstCell);
    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "Discarded");
    if (completion === "blur")
      await user.click(screen.getByRole("button", { name: "Outside" }));
    else await user.keyboard(`{${completion}}`);
    expect(onBeforeRowChange).toHaveBeenCalledTimes(1);
    expect(onRowsChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(firstCell).toHaveTextContent("One");
    const focusTargets = {
      Enter: firstCell,
      Tab: screen.getAllByRole("gridcell")[1],
      blur: screen.getByRole("button", { name: "Outside" }),
    };
    expect(focusTargets[completion]).toHaveFocus();
  },
);

test("discards dropdown and checkbox changes without updating their values", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const onBeforeRowChange = jest.fn(() => false as const);
  render(
    <DataGrid
      rows={rows}
      columns={columns}
      onBeforeRowChange={onBeforeRowChange}
      onRowsChange={onRowsChange}
    />,
  );
  const dropdownCell = screen.getAllByRole("gridcell")[1];
  await user.click(dropdownCell);
  await screen.findByRole("option", { name: "B" });
  await user.keyboard("{ArrowDown}{Enter}");
  expect(dropdownCell).toHaveTextContent("A");
  expect(dropdownCell).toHaveFocus();
  await user.click(screen.getAllByRole("checkbox")[0]);
  expect(screen.getAllByRole("checkbox")[0]).not.toBeChecked();
  expect(onBeforeRowChange.mock.calls).toHaveLength(2);
  expect(onRowsChange).not.toHaveBeenCalled();
});

test("renders all asynchronously accepted additions when a stateful parent delays supplying rows", async () => {
  const ref = createRef<DataGridHandle<Row>>();
  const Parent = () => {
    const [controlledRows, setControlledRows] = React.useState(rows);
    const [acceptedRows, setAcceptedRows] = React.useState(rows);
    return (
      <>
        <DataGrid
          ref={ref}
          rows={controlledRows}
          columns={columns}
          onRowsChange={async (nextRows) => {
            await Promise.resolve();
            setAcceptedRows(nextRows);
          }}
        />
        <button type="button" onClick={() => setControlledRows(acceptedRows)}>
          Render accepted rows
        </button>
      </>
    );
  };
  render(<Parent />);

  await act(async () => {
    ref.current?.addRow({ ...rows[0], id: 3, name: "Three" });
    await Promise.resolve();
    ref.current?.addRow({ ...rows[0], id: 4, name: "Four" });
  });
  expect(
    screen.queryByRole("gridcell", { name: "Three" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Render accepted rows" }));

  expect(screen.getByRole("gridcell", { name: "Three" })).toBeVisible();
  expect(screen.getByRole("gridcell", { name: "Four" })).toHaveFocus();
});

test("updates consumer-owned cell errors without changing column definitions", () => {
  const { rerender } = render(
    <DataGrid
      rows={rows}
      columns={columns}
      errors={[
        { rowId: 1, field: "name", message: "Enter a name", code: "required" },
        { rowId: 1, field: "name", message: "Use a unique name" },
        { rowId: 2, field: "type" },
      ]}
    />,
  );
  expect(screen.getAllByRole("gridcell")[0]).toHaveAccessibleDescription(
    "Enter a name\nUse a unique name",
  );
  expect(screen.getAllByRole("gridcell")[4]).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  rerender(<DataGrid rows={rows} columns={columns} errors={[]} />);
  screen.getAllByRole("gridcell").forEach((cell) => {
    expect(cell).not.toHaveAttribute("aria-invalid");
  });
});

test("keeps errors attached to custom row identities after reordering", () => {
  const customRows = [
    { key: 1, name: "Numeric" },
    { key: "1", name: "String" },
  ];
  const errors: readonly DataGridCellError[] = [
    { rowId: "1", field: "name", message: "Fix the string row" },
  ];
  const props = {
    columns: [{ field: "name", headerName: "Name" }] as DataGridColumn<
      (typeof customRows)[number]
    >[],
    getRowId: (row: (typeof customRows)[number]) => row.key,
    errors,
  };
  const { rerender } = render(<DataGrid {...props} rows={customRows} />);
  expect(screen.getAllByRole("gridcell")[0]).not.toHaveAttribute(
    "aria-invalid",
  );
  expect(screen.getAllByRole("gridcell")[1]).toHaveAccessibleDescription(
    "Fix the string row",
  );
  rerender(<DataGrid {...props} rows={[customRows[1], customRows[0]]} />);
  expect(screen.getAllByRole("gridcell")[0]).toHaveAccessibleDescription(
    "Fix the string row",
  );
  expect(screen.getAllByRole("gridcell")[1]).not.toHaveAttribute(
    "aria-invalid",
  );
  rerender(<DataGrid {...props} rows={[customRows[0]]} />);
  expect(screen.getByRole("gridcell")).not.toHaveAttribute("aria-invalid");
});

test("ignores errors for missing cells and unsupported cell types", () => {
  render(
    <DataGrid
      rows={rows}
      columns={[
        ...columns,
        {
          field: "actions",
          headerName: "Actions",
          type: "action",
          renderCell: () => <button>More</button>,
        },
      ]}
      errors={[
        { rowId: 99, field: "name", message: "Missing row" },
        { rowId: 1, field: "missing", message: "Missing field" },
        { rowId: 1, field: "selected", message: "Checkbox" },
        { rowId: 1, field: "actions", message: "Action" },
      ]}
    />,
  );
  screen.getAllByRole("gridcell").forEach((cell) => {
    expect(cell).not.toHaveAttribute("aria-invalid");
  });
});

test("does not block local edits or navigation or clear consumer-owned errors", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
      errors={[{ rowId: 1, field: "name", message: "Check this name" }]}
    />,
  );
  await user.click(screen.getAllByRole("gridcell")[0]);
  await user.clear(screen.getByRole("textbox"));
  await user.type(screen.getByRole("textbox"), "Updated{Enter}");
  expect(onRowsChange).toHaveBeenCalledWith(
    [{ ...rows[0], name: "Updated" }, rows[1]],
    expect.objectContaining({ rowId: 1, field: "name", value: "Updated" }),
  );
  expect(screen.getAllByRole("gridcell")[0]).toHaveAccessibleDescription(
    "Check this name",
  );
  await user.keyboard("{ArrowDown}");
  expect(screen.getAllByRole("gridcell")[3]).toHaveFocus();
});

test("renders object rows with accessible grid semantics", () => {
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);

  expect(screen.getByRole("grid", { name: "Items" })).toHaveAttribute(
    "aria-rowcount",
    "3",
  );
  expect(screen.getAllByRole("columnheader")).toHaveLength(3);
  expect(screen.getAllByRole("gridcell")).toHaveLength(6);
  expect(screen.getByText("One")).toBeVisible();
  expect(screen.getAllByRole("row")[1]).toHaveAttribute(
    "aria-selected",
    "false",
  );
  expect(screen.getAllByRole("row")[2]).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("Boolean checkbox columns do not select rows without an explicit opt-in", () => {
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={[
        columns[0],
        { field: "selected", headerName: "Enabled", type: "checkbox" },
      ]}
    />,
  );

  expect(screen.getByRole("grid")).not.toHaveAttribute("aria-multiselectable");
  screen.getAllByRole("row").forEach((row) => {
    expect(row).not.toHaveAttribute("aria-selected");
  });
  expect(screen.getAllByRole("checkbox")[1]).toBeChecked();
});

test("gives an intentionally empty action header discernible text", () => {
  const actionColumns: DataGridColumn<Row>[] = [
    {
      field: "actions",
      headerName: "",
      headerAriaLabel: "Row actions",
      type: "action",
      renderCell: () => <button>Open actions</button>,
    },
  ];

  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={actionColumns}
    />,
  );

  expect(
    screen.getByRole("columnheader", { name: "Row actions" }),
  ).toBeVisible();
});

test("can be named and described by external content", () => {
  render(
    <>
      <h2 id="grid-heading">Invoice lines</h2>
      <p id="grid-help">Use arrow keys to move between cells.</p>
      <DataGrid
        aria-labelledby="grid-heading"
        aria-describedby="grid-help"
        rows={rows}
        columns={columns}
      />
    </>,
  );

  expect(screen.getByRole("grid", { name: "Invoice lines" })).toHaveAttribute(
    "aria-describedby",
    "grid-help",
  );
});

test("uses input tokens for editable cell borders, text and hover", () => {
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={[{ field: "name", headerName: "Name" }]}
    />,
  );

  const cell = screen.getByRole("gridcell");
  expect(cell).toHaveStyleRule("color", "var(--input-typical-txt-default)");
  expect(cell).toHaveStyleRule(
    "border-block-end",
    "var(--global-borderwidth-xs) solid var(--input-typical-border-default)",
  );
  expect(cell).toHaveStyleRule(
    "border-inline-end",
    "var(--global-borderwidth-xs) solid var(--input-typical-border-default)",
  );
  expect(cell).toHaveStyleRule(
    "border-inline-start",
    "var(--global-borderwidth-xs) solid var(--input-typical-border-default)",
    { modifier: ":first-child" },
  );
  expect(cell).toHaveStyleRule(
    "background-color",
    "var(--input-typical-bg-hover)",
    { modifier: ":hover" },
  );
  expect(cell).toHaveStyleRule("color", "var(--input-typical-txt-hover)", {
    modifier: ":hover",
  });
});

test("exposes error and read-only cell state accessibly", () => {
  const stateColumns: DataGridColumn<Row>[] = [
    {
      field: "name",
      headerName: "Name",
      readOnly: true,
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={stateColumns}
      errors={[{ rowId: 1, field: "name", message: "Enter a name" }]}
    />,
  );

  const cell = screen.getByRole("gridcell");
  expect(cell).toHaveAttribute("aria-invalid", "true");
  expect(cell).toHaveAttribute("aria-readonly", "true");
  expect(cell).toHaveAccessibleDescription("Enter a name");
  expect(cell).toHaveStyleRule(
    "background-color",
    "var(--input-typical-bg-default)",
  );
  expect(cell).toHaveStyleRule(
    "background-image",
    "linear-gradient(var(--input-typical-bg-read-only),var(--input-typical-bg-read-only))",
  );
  expect(cell).toHaveStyleRule("color", "var(--input-typical-txt-read-only)");
  expect(cell).toHaveStyleRule("color", "var(--input-typical-txt-read-only)", {
    modifier: ":hover",
  });
  expect(cell).toHaveStyleRule(
    "border-block-end",
    "var(--global-borderwidth-xs) solid var(--input-typical-border-default)",
  );
  expect(cell).toHaveStyleRule("cursor", "default");
});

test("keeps the error description on the focused cell editor", async () => {
  const user = userEvent.setup();
  const stateColumns: DataGridColumn<Row>[] = [
    {
      field: "name",
      headerName: "Name",
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={stateColumns}
      errors={[{ rowId: 1, field: "name", message: "Enter a name" }]}
    />,
  );

  await user.dblClick(screen.getByRole("gridcell"));

  const editor = screen.getByRole("textbox", { name: "Name, row 1" });
  expect(editor).toHaveAttribute("aria-invalid", "true");
  expect(editor).toHaveAccessibleDescription("Enter a name");
});

test("combines supplied errors with read-only state derived from cell context", () => {
  const readOnly = jest.fn(
    ({ row }: DataGridCellParams<Row>) => row.type === "A",
  );
  const stateColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", readOnly },
  ];

  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={stateColumns}
      errors={[{ rowId: 2, field: "name", message: "Fix row two" }]}
    />,
  );

  const cells = screen.getAllByRole("gridcell");
  expect(cells[0]).toHaveAttribute("aria-readonly", "true");
  expect(cells[0]).not.toHaveAttribute("aria-invalid");
  expect(cells[1]).toHaveAttribute("aria-invalid", "true");
  expect(cells[1]).toHaveAccessibleDescription("Fix row two");
  expect(readOnly).toHaveBeenCalledWith(
    expect.objectContaining({ row: rows[1], rowId: 2, field: "name" }),
  );
});

test("uses a custom row id for cell changes and the imperative handle", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const customRows = [
    { key: "line-a", name: "One" },
    { key: "line-b", name: "Two" },
  ];
  const ref = createRef<DataGridHandle<(typeof customRows)[number]>>();
  const customColumns: DataGridColumn<(typeof customRows)[number]>[] = [
    { field: "name", headerName: "Name" },
  ];

  render(
    <DataGrid
      ref={ref}
      aria-label="Items"
      rows={customRows}
      columns={customColumns}
      getRowId={({ key }) => key}
      onRowsChange={onRowsChange}
    />,
  );

  act(() => ref.current?.editCell("line-b", "name"));
  const editor = screen.getByRole("textbox", { name: "Name, row 2" });
  await user.type(editor, " updated{Enter}");

  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "cell-edit",
      rowId: "line-b",
      field: "name",
      value: "Two updated",
    }),
  );
});

test("emits the complete immutable row collection when a cell changes", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );

  await user.click(screen.getAllByRole("gridcell")[0]);
  await user.type(screen.getByRole("textbox"), " updated{Enter}");

  const [nextRows, change] = onRowsChange.mock.calls[0];
  expect(nextRows).toEqual([{ ...rows[0], name: "One updated" }, rows[1]]);
  expect(nextRows).not.toBe(rows);
  expect(nextRows[1]).toBe(rows[1]);
  expect(change).toEqual({
    type: "cell-edit",
    rowId: 1,
    field: "name",
    previousValue: "One",
    value: "One updated",
    previousRow: rows[0],
    row: { ...rows[0], name: "One updated" },
  });
});

test("keeps navigation attached to the stable row id after rows reorder", () => {
  const { rerender } = render(
    <DataGrid aria-label="Items" rows={rows} columns={columns} />,
  );

  act(() => screen.getAllByRole("gridcell")[0].focus());
  rerender(
    <DataGrid aria-label="Items" rows={[rows[1], rows[0]]} columns={columns} />,
  );

  const reorderedCells = screen.getAllByRole("gridcell");
  expect(reorderedCells[3]).toHaveAttribute("tabindex", "0");
  expect(reorderedCells[0]).toHaveAttribute("tabindex", "-1");
});

test("returns navigation to the first cell when the active row is removed", () => {
  const { rerender } = render(
    <DataGrid aria-label="Items" rows={rows} columns={columns} />,
  );

  act(() => screen.getAllByRole("gridcell")[3].focus());
  rerender(
    <DataGrid aria-label="Items" rows={rows.slice(0, 1)} columns={columns} />,
  );

  expect(screen.getAllByRole("gridcell")[0]).toHaveAttribute("tabindex", "0");
});

test("keeps an editor attached to the stable row id after rows reorder", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const { rerender } = render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );

  await user.click(screen.getAllByRole("gridcell")[0]);
  rerender(
    <DataGrid
      aria-label="Items"
      rows={[rows[1], rows[0]]}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );

  const editor = screen.getByRole("textbox", { name: "Name, row 2" });
  expect(editor).toHaveValue("One");
  await user.type(editor, " updated{Enter}");
  expect(onRowsChange).toHaveBeenCalledWith(
    [rows[1], { ...rows[0], name: "One updated" }],
    expect.objectContaining({ rowId: 1, value: "One updated" }),
  );
});

test("exposes row transactions to custom action cells", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const actionColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
    {
      field: "actions",
      headerName: "",
      headerAriaLabel: "Actions",
      type: "action",
      renderCell: ({ api, rowId }) => (
        <button onClick={() => api.deleteRow(rowId)}>Delete row</button>
      ),
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={actionColumns}
      onRowsChange={onRowsChange}
    />,
  );

  await user.click(screen.getAllByRole("button", { name: "Delete row" })[0]);

  expect(onRowsChange).toHaveBeenCalledWith([rows[1]], {
    type: "row-delete",
    rowId: 1,
    row: rows[0],
    index: 0,
  });
});

test("restores focus after duplicate and delete row operations", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const gridRef = createRef<DataGridHandle<Row>>();
  const actionColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      renderCell: ({ api, row, rowId }) => (
        <>
          <button onClick={() => api.duplicateRow(rowId, { ...row, id: 3 })}>
            Duplicate {rowId}
          </button>
          <button onClick={() => api.deleteRow(rowId)}>Delete {rowId}</button>
        </>
      ),
    },
  ];
  const renderGrid = (currentRows: Row[]) => (
    <>
      <button
        onClick={() =>
          gridRef.current?.addRow({
            id: 4,
            name: "Four",
            type: "A",
            selected: false,
          })
        }
      >
        Add row
      </button>
      <button
        onClick={() =>
          gridRef.current?.insertRow(
            {
              id: 5,
              name: "Five",
              type: "A",
              selected: false,
            },
            { afterRowId: 1 },
          )
        }
      >
        Insert row
      </button>
      <DataGrid
        ref={gridRef}
        aria-label="Items"
        rows={currentRows}
        columns={actionColumns}
        onRowsChange={onRowsChange}
      />
    </>
  );
  const view = render(renderGrid(rows));

  await user.click(screen.getByRole("button", { name: "Duplicate 1" }));
  const duplicatedRows = onRowsChange.mock.calls[0][0] as Row[];
  view.rerender(renderGrid(duplicatedRows));

  await waitFor(() => expect(screen.getAllByRole("gridcell")[2]).toHaveFocus());

  await user.click(screen.getByRole("button", { name: "Delete 3" }));
  const rowsAfterDelete = onRowsChange.mock.calls[1][0] as Row[];
  view.rerender(renderGrid(rowsAfterDelete));

  await waitFor(() => expect(screen.getAllByRole("gridcell")[2]).toHaveFocus());

  await user.click(screen.getByRole("button", { name: "Add row" }));
  const rowsAfterAdd = onRowsChange.mock.calls[2][0] as Row[];
  view.rerender(renderGrid(rowsAfterDelete.map((row) => ({ ...row }))));
  expect(screen.getByRole("button", { name: "Add row" })).toHaveFocus();
  view.rerender(renderGrid(rowsAfterAdd));

  await waitFor(() => expect(screen.getAllByRole("gridcell")[4]).toHaveFocus());

  await user.click(screen.getByRole("button", { name: "Insert row" }));
  const rowsAfterInsert = onRowsChange.mock.calls[3][0] as Row[];
  view.rerender(renderGrid(rowsAfterInsert));

  await waitFor(() => expect(screen.getAllByRole("gridcell")[2]).toHaveFocus());
});

test("uses opaque cells and only makes non-sticky headers transparent", () => {
  const stackingColumns: DataGridColumn<Row>[] = [
    {
      field: "name",
      headerName: "Name",
      pinned: "left",
      readOnly: true,
    },
    { field: "type", headerName: "Type" },
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      pinned: "right",
      renderCell: () => <button>Actions</button>,
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={stackingColumns}
    />,
  );

  const [pinnedCell, scrollingCell, actionCell] =
    screen.getAllByRole("gridcell");
  const [headerGroup] = screen.getAllByRole("rowgroup");
  const [stickyHeader, scrollingHeader] = screen.getAllByRole("columnheader");
  expect(headerGroup).toHaveStyleRule("position", "relative");
  expect(headerGroup).toHaveStyleRule("inset-block-start", "auto");
  expect(headerGroup).toHaveStyleRule("z-index", "auto");
  expect(stickyHeader).toHaveStyleRule("position", "sticky");
  expect(stickyHeader).toHaveStyleRule(
    "background-color",
    "var(--table-row-bg-default)",
  );
  expect(scrollingHeader).toHaveStyleRule("position", "relative");
  expect(scrollingHeader).toHaveStyleRule(
    "background-color",
    "var(--table-header-subtle-bg-default)",
  );
  expect(pinnedCell).toHaveStyleRule(
    "background-color",
    "var(--input-typical-bg-default)",
  );
  expect(pinnedCell).toHaveStyleRule(
    "background-image",
    "linear-gradient(var(--input-typical-bg-read-only),var(--input-typical-bg-read-only))",
  );
  expect(pinnedCell).toHaveStyleRule("border-inline-end", "none");
  expect(scrollingCell).toHaveStyleRule("border-inline-end", "none");
  expect(scrollingCell).toHaveStyleRule(
    "background-color",
    "var(--input-typical-bg-default)",
  );
  expect(scrollingCell).toHaveStyleRule(
    "box-shadow",
    "inset 0 0 0 var(--global-borderwidth-s) var(--focus-borderalt)",
    { modifier: ":focus::before" },
  );
  expect(scrollingCell).toHaveStyleRule("z-index", "1", {
    modifier: ":focus",
  });
  expect(actionCell).toHaveStyleRule("z-index", "3", {
    modifier: ":focus-within",
  });
  expect(actionCell).toHaveStyleRule("z-index", "5", {
    modifier:
      ':has([data-element="action-popover-button"][aria-expanded="true"])',
  });
});

test("uses an opaque surface for every vertically sticky header", () => {
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={columns}
      stickyHeader
    />,
  );

  screen.getAllByRole("columnheader").forEach((header) => {
    expect(header).toHaveStyleRule(
      "background-color",
      "var(--table-row-bg-default)",
    );
  });
});

test("applies regular and medium content weights to resting cells", () => {
  const weightedColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", weight: "regular" },
    { field: "type", headerName: "Type", weight: "medium" },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={weightedColumns}
    />,
  );

  const [regularCell, mediumCell] = screen.getAllByRole("gridcell");
  expect(regularCell).toHaveStyleRule(
    "font",
    "var(--global-font-static-comp-regular-m)",
  );
  expect(mediumCell).toHaveStyleRule(
    "font",
    "var(--global-font-static-comp-medium-m)",
  );
});

test("supports right-aligned headers and content", () => {
  const alignedColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", align: "right" },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={alignedColumns}
      maxWidth={500}
      maxHeight="20rem"
    />,
  );

  expect(screen.getByRole("columnheader")).toHaveStyleRule(
    "justify-content",
    "flex-end",
  );
  expect(screen.getByText("One")).toHaveStyleRule(
    "justify-content",
    "flex-end",
  );
  expect(screen.getByRole("grid")).toHaveStyleRule("max-width", "500px");
  expect(screen.getByRole("grid")).toHaveStyleRule("max-height", "20rem");
});

test("raises a pinned cell while it is being edited", async () => {
  const user = userEvent.setup();
  const pinnedColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", pinned: "left" },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={pinnedColumns}
    />,
  );

  const cell = screen.getByRole("gridcell");
  await user.dblClick(cell);

  expect(cell).toHaveStyleRule("z-index", "3", {
    modifier: ":focus-within",
  });
});

test("virtualizes constrained grids and renders both spacer rows", () => {
  const manyRows = Array.from({ length: 21 }, (_, index) => ({
    id: index,
    name: `Row ${index}`,
    type: "A",
    selected: false,
  }));
  render(
    <DataGrid
      aria-label="Items"
      rows={manyRows}
      columns={columns}
      maxHeight={120}
    />,
  );

  expect(screen.getAllByRole("presentation")).toHaveLength(2);
  expect(screen.getAllByRole("presentation")[0]).toHaveStyleRule(
    "height",
    "40px",
  );
  expect(screen.getAllByRole("presentation")[1]).toHaveStyleRule(
    "height",
    "80px",
  );
  expect(screen.getAllByRole("gridcell")).toHaveLength(columns.length);
});

test("uses regular weight while editing a medium-weight cell", async () => {
  const user = userEvent.setup();
  const weightedColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", weight: "medium" },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={weightedColumns}
    />,
  );

  const cell = screen.getByRole("gridcell");
  await user.click(cell);

  expect(cell).toHaveStyleRule(
    "font",
    "var(--global-font-static-comp-regular-m)",
  );
  expect(cell).toHaveStyleRule("cursor", "text");
});

test("opens a text editor with one mouse click", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const cells = screen.getAllByRole("gridcell");

  await user.click(cells[3]);

  expect(screen.getByRole("textbox", { name: "Name, row 2" })).toHaveFocus();
  expect(cells[3]).toHaveAttribute("tabindex", "-1");
  expect(cells[0]).toHaveAttribute("tabindex", "-1");
  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
});

test("opens a text editor on a touch tap, but not on touch down", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const cell = screen.getAllByRole("gridcell")[0];

  await user.pointer({ keys: "[TouchA>]", target: cell });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

  await user.pointer({ keys: "[/TouchA]", target: cell });
  expect(screen.getByRole("textbox", { name: "Name, row 1" })).toHaveFocus();
});

test("opens a text editor on zero-detail click activation", () => {
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);

  fireEvent.click(screen.getAllByRole("gridcell")[0], { detail: 0 });

  expect(screen.getByRole("textbox", { name: "Name, row 1" })).toHaveFocus();
});

test("does not open a text editor on a cancelled touch without a click", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const cell = screen.getAllByRole("gridcell")[0];

  await user.pointer({ keys: "[TouchA>]", target: cell });
  fireEvent.pointerCancel(cell);

  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

test("preserves text editor interaction after touch activation", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const cell = screen.getAllByRole("gridcell")[0];
  await user.pointer([
    { keys: "[TouchA>]", target: cell },
    { keys: "[/TouchA]", target: cell },
  ]);
  const editor = screen.getByRole("textbox", { name: "Name, row 1" });

  fireEvent.click(editor, { detail: 0 });
  await user.type(editor, " updated{Enter}");

  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "cell-edit",
      rowId: 1,
      field: "name",
      value: "One updated",
    }),
  );
});

test("does not edit read-only text cells on touch or zero-detail activation", async () => {
  const user = userEvent.setup();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={[{ field: "name", headerName: "Name", readOnly: true }]}
    />,
  );
  const cell = screen.getAllByRole("gridcell")[0];

  await user.pointer([
    { keys: "[TouchA>]", target: cell },
    { keys: "[/TouchA]", target: cell },
  ]);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();

  fireEvent.click(cell, { detail: 0 });
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

test("leaves touch and zero-detail activation with nested text-cell controls", async () => {
  const user = userEvent.setup();
  const onClick = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={[
        {
          field: "name",
          headerName: "Name",
          renderCell: () => <button onClick={onClick}>Nested control</button>,
        },
      ]}
    />,
  );
  const control = screen.getByRole("button", { name: "Nested control" });

  await user.pointer([
    { keys: "[TouchA>]", target: control },
    { keys: "[/TouchA]", target: control },
  ]);
  fireEvent.click(control, { detail: 0 });

  expect(onClick).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

test("opens a dropdown editor with one click", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);

  await user.click(screen.getAllByRole("gridcell")[1]);

  expect(screen.getByRole("combobox", { name: "Type, row 1" })).toHaveFocus();
  expect(await screen.findByRole("option", { name: "B" })).toBeVisible();
});

test("uses arrow keys to navigate cells", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const cells = screen.getAllByRole("gridcell");

  act(() => cells[0].focus());
  await user.keyboard("{ArrowRight}");
  expect(cells[1]).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(cells[4]).toHaveFocus();
});

test("uses Home and End to navigate to row and grid edges", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const cells = screen.getAllByRole("gridcell");

  act(() => cells[3].focus());
  await user.keyboard("{ArrowRight}");
  await user.keyboard("{Home}");
  expect(cells[3]).toHaveFocus();
  await user.keyboard("{End}");
  expect(cells[5]).toHaveFocus();
  await user.keyboard("{Control>}{Home}{/Control}");
  expect(cells[0]).toHaveFocus();
  await user.keyboard("{Control>}{End}{/Control}");
  expect(cells.at(-1)).toHaveFocus();
});

test("leaves keyboard handling with nested controls in non-action cells", async () => {
  const user = userEvent.setup();
  const interactiveColumns: DataGridColumn<Row>[] = [
    {
      field: "name",
      headerName: "Name",
      renderCell: () => <button type="button">Nested control</button>,
    },
    { field: "type", headerName: "Type" },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={interactiveColumns}
    />,
  );
  const nestedControl = screen.getByRole("button", {
    name: "Nested control",
  });

  act(() => nestedControl.focus());
  await user.keyboard("{ArrowRight}");

  expect(nestedControl).toHaveFocus();
  expect(screen.getAllByRole("gridcell")[1]).not.toHaveFocus();
});

test("keeps resting action controls out of sequential tab order after rerenders", async () => {
  const user = userEvent.setup();
  const actionColumns: DataGridColumn<Row>[] = [
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      renderCell: () => (
        <button type="button" tabIndex={0}>
          Action
        </button>
      ),
    },
  ];
  render(
    <>
      <DataGrid aria-label="Items" rows={rows} columns={actionColumns} />
      <button type="button">After</button>
    </>,
  );
  const buttons = screen.getAllByRole("button", { name: "Action" });
  buttons.forEach((button) => expect(button).toHaveAttribute("tabindex", "-1"));
  act(() => screen.getAllByRole("gridcell")[0].focus());
  await user.tab();
  expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  act(() => buttons[0].setAttribute("tabindex", "0"));
  await waitFor(() => expect(buttons[0]).toHaveAttribute("tabindex", "-1"));
  act(() => screen.getAllByRole("gridcell")[0].focus());
  await user.keyboard("{Enter}");
  expect(buttons[0]).toHaveFocus();
});

test("leaves keyboard handling with secondary controls in action cells", async () => {
  const user = userEvent.setup();
  const interactiveColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      renderCell: () => (
        <>
          <ActionPopover aria-label="More actions" size="small">
            <ActionPopoverItem>Duplicate</ActionPopoverItem>
          </ActionPopover>
          <button type="button">Secondary action</button>
        </>
      ),
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={interactiveColumns}
    />,
  );
  const secondaryAction = screen.getByRole("button", {
    name: "Secondary action",
  });

  act(() => secondaryAction.focus());
  await user.keyboard("{ArrowLeft}");

  expect(secondaryAction).toHaveFocus();
  expect(screen.getAllByRole("gridcell")[0]).not.toHaveFocus();
});

test("scrolls horizontally to reveal the cell reached with arrow keys", async () => {
  const user = userEvent.setup();
  const wideColumns: DataGridColumn<Row>[] = columns.map((column) => ({
    ...column,
    width: 200,
  }));
  render(<DataGrid aria-label="Items" rows={rows} columns={wideColumns} />);
  const wrapper = screen.getByRole("grid");
  Object.defineProperty(wrapper, "clientWidth", {
    configurable: true,
    value: 300,
  });

  act(() => screen.getAllByRole("gridcell")[0].focus());
  await user.keyboard("{ArrowRight}");

  expect(wrapper.scrollLeft).toBe(100);
});

test("accounts for pinned edge columns when revealing a navigated cell", async () => {
  const user = userEvent.setup();
  const pinnedColumns: DataGridColumn<Row>[] = [
    { ...columns[0], width: 100, pinned: "left" },
    { ...columns[1], width: 200 },
    { ...columns[2], width: 100, pinned: "right" },
  ];
  render(<DataGrid aria-label="Items" rows={rows} columns={pinnedColumns} />);
  const wrapper = screen.getByRole("grid");
  Object.defineProperty(wrapper, "clientWidth", {
    configurable: true,
    value: 300,
  });

  act(() => screen.getAllByRole("gridcell")[0].focus());
  await user.keyboard("{ArrowRight}");

  expect(wrapper.scrollLeft).toBe(100);
});

test("scrolls vertically to keep the navigated cell below the sticky header", async () => {
  const user = userEvent.setup();
  const fourRows = [
    ...rows,
    { id: 3, name: "Three", type: "A", selected: false },
    { id: 4, name: "Four", type: "B", selected: false },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={fourRows}
      columns={columns}
      stickyHeader
    />,
  );
  const wrapper = screen.getByRole("grid");
  const [headerGroup] = screen.getAllByRole("rowgroup");
  expect(headerGroup).toHaveStyleRule("position", "sticky");
  expect(headerGroup).toHaveStyleRule("inset-block-start", "0");
  expect(headerGroup).toHaveStyleRule("z-index", "4");
  Object.defineProperty(wrapper, "clientHeight", {
    configurable: true,
    value: 120,
  });
  wrapper.scrollTop = 80;

  const thirdRowFirstCell = screen.getAllByRole("gridcell")[6];
  act(() => thirdRowFirstCell.focus());
  await user.keyboard("{ArrowUp}");

  expect(screen.getAllByRole("gridcell")[3]).toHaveFocus();
  expect(wrapper.scrollTop).toBe(40);
});

test("does not reserve header space while vertically navigating by default", async () => {
  const user = userEvent.setup();
  const fourRows = [
    ...rows,
    { id: 3, name: "Three", type: "A", selected: false },
    { id: 4, name: "Four", type: "B", selected: false },
  ];
  render(<DataGrid aria-label="Items" rows={fourRows} columns={columns} />);
  const wrapper = screen.getByRole("grid");
  Object.defineProperty(wrapper, "clientHeight", {
    configurable: true,
    value: 120,
  });
  wrapper.scrollTop = 80;

  const thirdRowFirstCell = screen.getAllByRole("gridcell")[6];
  act(() => thirdRowFirstCell.focus());
  await user.keyboard("{ArrowUp}");

  expect(screen.getAllByRole("gridcell")[3]).toHaveFocus();
  expect(wrapper.scrollTop).toBe(80);
});

test("reveals the non-sticky header when navigating to the first row", async () => {
  const user = userEvent.setup();
  const fourRows = [
    ...rows,
    { id: 3, name: "Three", type: "A", selected: false },
    { id: 4, name: "Four", type: "B", selected: false },
  ];
  render(<DataGrid aria-label="Items" rows={fourRows} columns={columns} />);
  const wrapper = screen.getByRole("grid");
  Object.defineProperty(wrapper, "clientHeight", {
    configurable: true,
    value: 120,
  });
  wrapper.scrollTop = 80;

  act(() => screen.getAllByRole("gridcell")[3].focus());
  await user.keyboard("{ArrowUp}");

  expect(screen.getAllByRole("gridcell")[0]).toHaveFocus();
  expect(wrapper.scrollTop).toBe(0);
});

test("Enter enters edit mode, commits a value, and returns focus to the cell", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const cell = screen.getAllByRole("gridcell")[0];

  act(() => cell.focus());
  await user.keyboard("{Enter}");
  const input = screen.getByRole("textbox", { name: "Name, row 1" });
  await user.clear(input);
  await user.type(input, "Changed{Enter}");

  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "cell-edit",
      rowId: 1,
      field: "name",
      value: "Changed",
    }),
  );
  expect(cell).toHaveFocus();
});

test("typing does not rerender unrelated rows", async () => {
  const user = userEvent.setup();
  const renderValue = jest.fn(({ value }: DataGridCellParams<Row>) =>
    String(value),
  );
  const renderColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
    { field: "type", headerName: "Type", renderCell: renderValue },
  ];
  render(<DataGrid aria-label="Items" rows={rows} columns={renderColumns} />);
  await user.click(screen.getAllByRole("gridcell")[0]);
  renderValue.mockClear();
  await user.keyboard(" updated");
  expect(screen.getByRole("textbox")).toHaveValue("One updated");
  expect(renderValue).toHaveBeenCalled();
  expect(renderValue).not.toHaveBeenCalledWith(
    expect.objectContaining({ rowId: 2 }),
  );
});

test("enter focuses the dropdown editor", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const dropdownCell = screen.getAllByRole("gridcell")[1];

  act(() => dropdownCell.focus());
  await user.keyboard("{Enter}");

  expect(screen.getByRole("combobox", { name: "Type, row 1" })).toHaveFocus();
});

test("space focuses the dropdown editor without scrolling the grid", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const grid = screen.getByRole("grid");
  Object.defineProperty(grid, "clientHeight", {
    configurable: true,
    value: 120,
  });
  grid.scrollTop = 40;

  // Use a later row here so this remains focused on Space opening the editor.
  // Navigating to the first row intentionally reveals a non-sticky header.
  act(() => screen.getAllByRole("gridcell")[4].focus());
  await user.keyboard(" ");

  expect(screen.getByRole("combobox", { name: "Type, row 2" })).toHaveFocus();
  expect(grid.scrollTop).toBe(40);
});

test.each(["Enter", "Escape", "Tab"])(
  "does not finish an edit on %s during IME composition",
  async (key) => {
    const user = userEvent.setup();
    const onRowsChange = jest.fn();
    render(
      <DataGrid
        aria-label="Items"
        rows={rows}
        columns={columns}
        onRowsChange={onRowsChange}
        enableTabNavigation
      />,
    );
    await user.click(screen.getAllByRole("gridcell")[0]);
    await user.keyboard(" updated");
    const editor = screen.getByRole("textbox");
    fireEvent.keyDown(editor, { key, isComposing: true });
    fireEvent.compositionStart(editor);
    fireEvent.keyDown(editor, { key });
    expect(editor).toHaveFocus();
    expect(onRowsChange).not.toHaveBeenCalled();
    fireEvent.compositionEnd(editor);
    await user.keyboard("{Enter}");
    expect(onRowsChange).toHaveBeenCalledTimes(1);
  },
);

test("uses localized header labels for editors and checkboxes", async () => {
  const user = userEvent.setup();
  const labelColumns = columns.map((column) => ({
    ...column,
    headerName: "",
    headerAriaLabel: String(column.field),
  }));
  render(
    <I18nProvider
      locale={{
        dataGrid: {
          cellLabel: (header, rowNumber) => `${header}, ligne ${rowNumber}`,
        },
      }}
    >
      <DataGrid aria-label="Items" rows={rows} columns={labelColumns} />
    </I18nProvider>,
  );
  expect(
    screen.getByRole("checkbox", { name: "selected, ligne 1" }),
  ).toBeVisible();
  await user.click(screen.getAllByRole("gridcell")[0]);
  expect(screen.getByRole("textbox", { name: "name, ligne 1" })).toHaveFocus();
  await user.keyboard("{Escape}");
  await user.click(screen.getAllByRole("gridcell")[1]);
  expect(screen.getByRole("combobox", { name: "type, ligne 1" })).toHaveFocus();
});

test("keeps validation descriptions unique across grids and stable while editing", async () => {
  const user = userEvent.setup();
  const errorColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
  ];
  render(
    <>
      <DataGrid
        aria-label="First"
        rows={rows.slice(0, 1)}
        columns={errorColumns}
        errors={[{ rowId: 1, field: "name", message: "First grid error" }]}
      />
      <DataGrid
        aria-label="Second"
        rows={rows.slice(0, 1)}
        columns={[{ field: "name", headerName: "Name" }]}
        errors={[{ rowId: 1, field: "name", message: "Second grid error" }]}
      />
    </>,
  );
  const cells = screen.getAllByRole("gridcell");
  const firstId = cells[0].getAttribute("aria-describedby");
  expect(firstId).not.toBe(cells[1].getAttribute("aria-describedby"));
  expect(cells[0]).toHaveAccessibleDescription("First grid error");
  expect(cells[1]).toHaveAccessibleDescription("Second grid error");
  await user.click(cells[0]);
  expect(screen.getByRole("textbox")).toHaveAttribute(
    "aria-describedby",
    firstId,
  );
  expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
    "First grid error",
  );
});

test.each([false, true])(
  "restores a suspended editor without stealing external focus (%s)",
  async (externalFocus) => {
    const user = userEvent.setup();
    const outside = document.createElement("button");
    document.body.append(outside);
    const virtualizer = jest.mocked(useVirtualizer);
    const original =
      virtualizer.getMockImplementation() as typeof useVirtualizer;
    let indexes = [0, 1];
    virtualizer.mockImplementation((options) => {
      const instance = original(options);
      instance.getVirtualItems = Object.assign(
        () =>
          indexes.map((index) => ({
            index,
            key: index,
            start: index * 40 + 40,
            end: index * 40 + 80,
            size: 40,
            lane: 0,
          })),
        { updateDeps: jest.fn() },
      );
      return instance;
    });
    try {
      const manyRows = Array.from({ length: 100 }, (_, index) => ({
        ...rows[0],
        id: index,
      }));
      const grid = (
        <DataGrid
          aria-label="Items"
          rows={manyRows}
          columns={[columns[0]]}
          maxHeight={240}
        />
      );
      const { rerender } = render(grid);
      await user.click(screen.getAllByRole("gridcell")[0]);
      await user.keyboard(" draft");
      indexes = [50, 51];
      rerender(React.cloneElement(grid));
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      if (externalFocus) outside.focus();
      indexes = Array.from({ length: 52 }, (_, index) => index);
      rerender(React.cloneElement(grid));
      const editor = screen.getByRole("textbox");
      expect(editor).toHaveValue("One draft");
      expect(editor).toHaveAttribute("tabindex", externalFocus ? "-1" : "0");
      expect(externalFocus ? outside : editor).toHaveFocus();
    } finally {
      virtualizer.mockImplementation(original);
      outside.remove();
    }
  },
);

test.each([false, true])(
  "exposes multi-selection only with checkbox columns (%s)",
  (hasCheckbox) => {
    render(
      <DataGrid
        aria-label="Items"
        rows={rows}
        columns={hasCheckbox ? columns : [columns[0]]}
      />,
    );
    expect(screen.getByRole("grid").getAttribute("aria-multiselectable")).toBe(
      hasCheckbox ? "true" : null,
    );
  },
);

test("preserves distinct numeric and string row identities when reordering and removing rows", () => {
  const mixedRows = [
    { id: 1, name: "Numeric" },
    { id: "1", name: "String" },
  ];
  const mixedColumns = [{ field: "name" as const, headerName: "Name" }];
  const { rerender } = render(
    <DataGrid aria-label="Items" rows={mixedRows} columns={mixedColumns} />,
  );
  const numericRow = screen.getByRole("row", { name: "Numeric" });
  const stringRow = screen.getByRole("row", { name: "String" });
  rerender(
    <DataGrid
      aria-label="Items"
      rows={[mixedRows[1], mixedRows[0]]}
      columns={mixedColumns}
    />,
  );
  expect(screen.getByRole("row", { name: "Numeric" })).toBe(numericRow);
  expect(screen.getByRole("row", { name: "String" })).toBe(stringRow);
  rerender(
    <DataGrid
      aria-label="Items"
      rows={[mixedRows[1]]}
      columns={mixedColumns}
    />,
  );
  expect(screen.getByRole("row", { name: "String" })).toBe(stringRow);
  expect(
    screen.queryByRole("row", { name: "Numeric" }),
  ).not.toBeInTheDocument();
});

test("preserves editor selection across grid rerenders", async () => {
  const user = userEvent.setup();
  const { rerender } = render(
    <DataGrid aria-label="Items" rows={rows} columns={columns} />,
  );
  await user.click(screen.getAllByRole("gridcell")[0]);
  const editor = screen.getByRole("textbox") as HTMLInputElement;
  editor.setSelectionRange(0, 2);
  rerender(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  expect(editor).toHaveFocus();
  expect(editor.selectionStart).toBe(0);
  expect(editor.selectionEnd).toBe(2);
});

test("tab commits once and moves to the next cell when enabled", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      enableTabNavigation
      onRowsChange={onRowsChange}
    />,
  );
  const cells = screen.getAllByRole("gridcell");

  await user.click(cells[0]);
  await user.type(screen.getByRole("textbox"), " updated");
  await user.keyboard("{Tab}");

  expect(onRowsChange).toHaveBeenCalledTimes(1);
  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "cell-edit",
      field: "name",
      value: "One updated",
    }),
  );
  expect(cells[1]).toHaveFocus();
});

test("Tab and Shift+Tab navigate linearly across row boundaries", async () => {
  const user = userEvent.setup();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      enableTabNavigation
    />,
  );
  const cells = screen.getAllByRole("gridcell");

  await user.click(cells[2]);
  await user.keyboard("{Tab}");
  expect(cells[3]).toHaveFocus();

  await user.keyboard("{Shift>}{Tab}{/Shift}");
  expect(cells[2]).toHaveFocus();
});

test.each([false, true])(
  "Tab leaves the grid at a boundary (backwards: %s)",
  async (backwards) => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <DataGrid
          aria-label="Items"
          rows={rows}
          columns={columns}
          enableTabNavigation
        />
        <button type="button">After</button>
      </>,
    );
    const cells = screen.getAllByRole("gridcell");
    act(() => cells[backwards ? 0 : cells.length - 1].focus());
    await user.tab({ shift: backwards });
    expect(
      screen.getByRole("button", { name: backwards ? "Before" : "After" }),
    ).toHaveFocus();
  },
);

test.each([false, true])(
  "Tab commits an editor when leaving the grid (backwards: %s)",
  async (backwards) => {
    const user = userEvent.setup();
    const onRowsChange = jest.fn();
    render(
      <>
        <button type="button">Before</button>
        <DataGrid
          aria-label="Items"
          rows={rows}
          columns={[columns[0]]}
          enableTabNavigation
          onRowsChange={onRowsChange}
        />
        <button type="button">After</button>
      </>,
    );
    const cells = screen.getAllByRole("gridcell");
    await user.click(cells[backwards ? 0 : cells.length - 1]);
    await user.keyboard(" updated");
    await user.tab({ shift: backwards });
    expect(
      screen.getByRole("button", { name: backwards ? "Before" : "After" }),
    ).toHaveFocus();
    expect(onRowsChange).toHaveBeenCalledTimes(1);
    expect(onRowsChange).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({
        value: backwards ? "One updated" : "Two updated",
      }),
    );
  },
);

test("commits a dropdown selection and restores focus", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const dropdownCell = screen.getAllByRole("gridcell")[1];

  await user.click(dropdownCell);
  await screen.findByRole("option", { name: "B" });
  await user.keyboard("{ArrowDown}{Enter}");

  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "dropdown-select",
      rowId: 1,
      field: "type",
      value: "B",
    }),
  );
  expect(dropdownCell).toHaveFocus();
});

test("filters and commits options with a FilterableSelect editor", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const filterableColumns: DataGridColumn<Row>[] = [
    {
      field: "type",
      filterable: true,
      headerName: "Type",
      options: [
        { label: "Service", value: "service" },
        { label: "Product", value: "product" },
      ],
      type: "dropdown",
    },
  ];

  render(
    <DataGrid
      aria-label="Items"
      columns={filterableColumns}
      onRowsChange={onRowsChange}
      rows={rows.slice(0, 1)}
    />,
  );

  const cell = screen.getByRole("gridcell");
  await user.click(cell);
  const editor = screen.getByRole("combobox", { name: "Type, row 1" });
  await user.clear(editor);
  await user.type(editor, "Prod");
  await user.click(await screen.findByRole("option", { name: "Product" }));

  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      field: "type",
      rowId: 1,
      type: "dropdown-select",
      value: "product",
    }),
  );
  expect(cell).toHaveFocus();
});

test("preserves non-string dropdown values when committing a selection", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const numericRows = [{ id: 1, rate: 0 }];
  const numericColumns: DataGridColumn<(typeof numericRows)[number]>[] = [
    {
      field: "rate",
      headerName: "Rate",
      options: [
        { id: "zero-rate", label: "Zero", value: 0 },
        { label: "Twenty", value: 20 },
      ],
      type: "dropdown",
    },
  ];

  render(
    <DataGrid
      aria-label="Rates"
      columns={numericColumns}
      onRowsChange={onRowsChange}
      rows={numericRows}
    />,
  );

  await user.click(screen.getByRole("gridcell"));
  await user.click(await screen.findByRole("option", { name: "Twenty" }));

  expect(onRowsChange).toHaveBeenCalledWith(
    [{ id: 1, rate: 20 }],
    expect.objectContaining({ value: 20 }),
  );
});

test("restores cell focus when a Carbon dropdown blurs to the document", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  const dropdownCell = screen.getAllByRole("gridcell")[1];

  await user.click(dropdownCell);

  const dropdown = screen.getByRole("combobox", { name: "Type, row 1" });
  await act(async () => dropdown.blur());

  await waitFor(() => expect(dropdownCell).toHaveFocus());
});

test("commits a dropdown before moving to the next cell", async () => {
  const user = userEvent.setup();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      enableTabNavigation
    />,
  );
  const cells = screen.getAllByRole("gridcell");

  await user.click(cells[1]);
  await user.click(await screen.findByRole("option", { name: "B" }));
  await user.keyboard("{Tab}");

  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  expect(cells[2]).toHaveFocus();
});

test("closes an unchanged dropdown and moves when Tab leaves the open editor", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      enableTabNavigation
      onRowsChange={onRowsChange}
    />,
  );
  const cells = screen.getAllByRole("gridcell");

  await user.click(cells[1]);
  expect(screen.getByRole("combobox", { name: "Type, row 1" })).toHaveFocus();

  await user.keyboard("{Tab}");

  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  expect(cells[2]).toHaveFocus();
  expect(onRowsChange).not.toHaveBeenCalled();
});

test.each([false, true])(
  "cancels dropdown editing with one Escape press (filterable=%s)",
  async (filterable) => {
    const user = userEvent.setup();
    const onRowsChange = jest.fn();
    const dropdownColumns: DataGridColumn<Row>[] = [
      {
        field: "type",
        filterable,
        headerName: "Type",
        options: [
          { label: "A", value: "A" },
          { label: "B", value: "B" },
        ],
        type: "dropdown",
      },
    ];

    render(
      <DataGrid
        aria-label="Items"
        columns={dropdownColumns}
        onRowsChange={onRowsChange}
        rows={rows.slice(0, 1)}
      />,
    );

    const cell = screen.getByRole("gridcell");
    await user.click(cell);
    expect(await screen.findByRole("option", { name: "B" })).toBeVisible();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(cell).toHaveFocus();
    expect(onRowsChange).not.toHaveBeenCalled();
  },
);

test("keeps grid navigation inside an open action popover", async () => {
  const user = userEvent.setup();
  const actionColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name" },
    {
      field: "actions",
      headerName: "",
      headerAriaLabel: "Actions",
      type: "action",
      renderCell: () => (
        <ActionPopover aria-label="Row actions" size="small">
          <ActionPopoverItem>Duplicate</ActionPopoverItem>
          <ActionPopoverItem>Delete</ActionPopoverItem>
        </ActionPopover>
      ),
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={actionColumns}
      enableTabNavigation
    />,
  );
  const [nameCell, actionCell, nextRowNameCell, nextRowActionCell] =
    screen.getAllByRole("gridcell");

  act(() => actionCell.focus());
  await user.keyboard("{Enter}");
  const duplicate = await screen.findByRole("button", { name: "Duplicate" });
  duplicate.focus();
  await user.keyboard("{ArrowLeft}");

  expect(duplicate).toHaveFocus();
  expect(screen.getByRole("list")).toBeVisible();
  expect(screen.getByRole("grid")).not.toContainElement(
    screen.getByRole("list"),
  );

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  expect(
    screen.getAllByRole("button", { name: "Row actions" })[0],
  ).toHaveFocus();

  await user.keyboard("{ArrowDown}");
  expect(nextRowActionCell).toHaveFocus();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();

  await user.keyboard("{ArrowUp}");
  expect(actionCell).toHaveFocus();

  await user.keyboard("{ArrowLeft}");
  expect(nameCell).toHaveFocus();

  await user.keyboard("{ArrowRight}{Enter}");
  expect(
    await screen.findByRole("button", { name: "Duplicate" }),
  ).toHaveFocus();
  await user.keyboard("{Tab}");

  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  expect(nextRowNameCell).toHaveFocus();
});

test("read-only cells do not enter edit mode", async () => {
  const user = userEvent.setup();
  const readOnlyColumns: DataGridColumn<Row>[] = [
    { field: "name", headerName: "Name", readOnly: true },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={readOnlyColumns}
    />,
  );

  await user.click(screen.getByRole("gridcell"));
  await user.keyboard("{Enter}");

  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(screen.getByRole("gridcell")).toHaveFocus();
});

test("read-only checkbox cells do not toggle", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  const readOnlyColumns: DataGridColumn<Row>[] = [
    {
      field: "selected",
      headerName: "Selected",
      type: "checkbox",
      readOnly: true,
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={readOnlyColumns}
      onRowsChange={onRowsChange}
    />,
  );

  await user.click(screen.getByRole("gridcell"));
  await user.keyboard(" ");

  expect(onRowsChange).not.toHaveBeenCalled();
  expect(screen.getByRole("checkbox")).not.toBeChecked();
  expect(screen.getByRole("checkbox")).toHaveAttribute("aria-readonly", "true");
});

test("read-only dropdown cells render as non-editable text", async () => {
  const user = userEvent.setup();
  const readOnlyColumns: DataGridColumn<Row>[] = [
    {
      field: "type",
      headerName: "Type",
      type: "dropdown",
      options: [
        { label: "A", value: "A" },
        { label: "B", value: "B" },
      ],
      readOnly: true,
    },
  ];

  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={readOnlyColumns}
    />,
  );

  const cell = screen.getByRole("gridcell");
  expect(cell).toHaveTextContent("A");

  await user.click(cell);
  await user.keyboard("{Enter}");

  expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
});

test("renders and edits empty text and dropdown values", async () => {
  const user = userEvent.setup();
  const emptyRows: { id: number; name?: string; type?: string }[] = [
    { id: 1, name: undefined, type: undefined },
  ];
  const emptyColumns: DataGridColumn<(typeof emptyRows)[number]>[] = [
    { field: "name", headerName: "Name" },
    {
      field: "type",
      headerName: "Type",
      type: "dropdown",
      options: [
        { label: "Choose", value: "" },
        { label: "A", value: "A" },
      ],
    },
  ];
  render(
    <DataGrid
      aria-label="Empty items"
      rows={emptyRows}
      columns={emptyColumns}
    />,
  );
  const cells = screen.getAllByRole("gridcell");

  expect(cells[0]).toHaveTextContent("");
  expect(cells[1]).toHaveTextContent("");

  await user.dblClick(cells[0]);
  expect(screen.getByRole("textbox")).toHaveValue("");
  await user.keyboard("{Escape}");

  await user.click(cells[1]);
  expect(screen.getByRole("combobox")).toHaveValue("Choose");
});

test("read-only action cells retain their contextual actions", async () => {
  const user = userEvent.setup();
  const onOpen = jest.fn();
  const readOnlyColumns: DataGridColumn<Row>[] = [
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      readOnly: true,
      renderCell: () => <button onClick={onOpen}>Open actions</button>,
    },
  ];

  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={readOnlyColumns}
    />,
  );

  const cell = screen.getByRole("gridcell");
  expect(cell).toHaveAttribute("aria-readonly", "true");

  await user.click(screen.getByRole("button", { name: "Open actions" }));

  expect(onOpen).toHaveBeenCalledTimes(1);
});

test.each([false, true])(
  "touch activation opens action cell content once (readOnly=%s)",
  async (readOnly) => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <DataGrid
        aria-label="Items"
        rows={rows.slice(0, 1)}
        columns={[
          {
            field: "actions",
            headerName: "Actions",
            type: "action",
            readOnly,
            renderCell: () => <button onClick={onOpen}>Open actions</button>,
          },
        ]}
      />,
    );
    const cell = screen.getByRole("gridcell");

    await user.pointer([
      { keys: "[TouchA>]", target: cell },
      { keys: "[/TouchA]", target: cell },
    ]);

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Open actions" })).toHaveFocus();
  },
);

test.each([0, 1])(
  "cell activation opens an action popover once without pointer events (detail=%s)",
  async (detail) => {
    const onOpen = jest.fn();
    render(
      <DataGrid
        aria-label="Items"
        rows={rows.slice(0, 1)}
        columns={[
          {
            field: "actions",
            headerName: "Actions",
            type: "action",
            renderCell: () => (
              <ActionPopover aria-label="Row actions" onOpen={onOpen}>
                <ActionPopoverItem>Duplicate</ActionPopoverItem>
              </ActionPopover>
            ),
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("gridcell"), { detail });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Duplicate" })).toHaveFocus();
    });
    expect(screen.getByRole("button", { name: "Row actions" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(onOpen).toHaveBeenCalledTimes(1);
  },
);

test("enter focuses and opens action cell content", async () => {
  const user = userEvent.setup();
  const onOpen = jest.fn();
  const actionColumns: DataGridColumn<Row>[] = [
    {
      field: "actions",
      headerName: "Actions",
      type: "action",
      renderCell: () => <button onClick={onOpen}>Open actions</button>,
    },
  ];
  render(
    <DataGrid
      aria-label="Items"
      rows={rows.slice(0, 1)}
      columns={actionColumns}
    />,
  );

  act(() => screen.getByRole("gridcell").focus());
  await user.keyboard("{Enter}");

  expect(screen.getByRole("button", { name: "Open actions" })).toHaveFocus();
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("typing while navigating preserves the cell value and appends text", async () => {
  const user = userEvent.setup();
  render(<DataGrid aria-label="Items" rows={rows} columns={columns} />);
  act(() => screen.getAllByRole("gridcell")[0].focus());

  await user.keyboard("X");
  expect(screen.getByRole("textbox")).toHaveValue("OneX");
});

test("space toggles a checkbox cell", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  act(() => screen.getAllByRole("gridcell")[0].focus());
  await user.keyboard("{ArrowRight}{ArrowRight}");

  await user.keyboard(" ");
  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "checkbox-toggle",
      field: "selected",
      value: true,
    }),
  );
});

test("a single click toggles a checkbox cell", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const checkboxCell = screen.getAllByRole("gridcell")[2];

  await user.click(checkboxCell);

  expect(checkboxCell).toHaveFocus();
  expect(onRowsChange).toHaveBeenCalledTimes(1);
  expect(onRowsChange).toHaveBeenCalledWith(
    expect.any(Array),
    expect.objectContaining({
      type: "checkbox-toggle",
      field: "selected",
      value: true,
    }),
  );
});

test("keeps the nested checkbox visual non-interactive", () => {
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );

  const checkbox = screen.getAllByRole("checkbox")[0];
  fireEvent.change(within(checkbox).getByRole("checkbox", { hidden: true }), {
    target: { checked: true },
  });

  expect(onRowsChange).not.toHaveBeenCalled();
});

test("does not discard a counted touch click on a checkbox cell", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const cell = screen.getAllByRole("gridcell")[2];

  await user.pointer({ keys: "[TouchA>]", target: cell });
  fireEvent.click(cell, { detail: 2 });

  expect(onRowsChange).toHaveBeenCalledTimes(1);
});

test("a double click only toggles a checkbox cell once", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );

  await user.dblClick(screen.getAllByRole("gridcell")[2]);

  expect(onRowsChange).toHaveBeenCalledTimes(1);
});

test("the imperative handle focuses and edits a cell", () => {
  const ref = createRef<DataGridHandle<Row>>();
  render(
    <DataGrid ref={ref} aria-label="Items" rows={rows} columns={columns} />,
  );

  act(() => ref.current?.focusCell(2, "name"));
  expect(screen.getAllByRole("gridcell")[3]).toHaveFocus();

  act(() => ref.current?.editCell(2, "name"));
  expect(screen.getByRole("textbox", { name: "Name, row 2" })).toHaveFocus();
});

test("the imperative handle ignores unknown rows and fields", () => {
  const ref = createRef<DataGridHandle<Row>>();
  render(
    <DataGrid ref={ref} aria-label="Items" rows={rows} columns={columns} />,
  );

  expect(() => {
    act(() => {
      ref.current?.focusCell("missing", "name");
      ref.current?.editCell(1, "missing");
    });
  }).not.toThrow();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

test("escape cancels editing", async () => {
  const user = userEvent.setup();
  const onRowsChange = jest.fn();
  render(
    <DataGrid
      aria-label="Items"
      rows={rows}
      columns={columns}
      onRowsChange={onRowsChange}
    />,
  );
  const cell = screen.getAllByRole("gridcell")[0];
  await user.click(cell);
  fireEvent.keyDown(cell, { key: "Enter" });
  await user.type(screen.getByRole("textbox"), " changed");
  fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });

  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  expect(cell).toHaveFocus();
  expect(onRowsChange).not.toHaveBeenCalled();
});
