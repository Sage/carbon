import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";

import Table, { TableProps } from "./table.component";
import TableHead from "./table-head";
import TableBody from "./table-body";
import TableFoot from "./table-foot";
import TableCell, { TableCellProps } from "./table-cell";
import TableRow, { TableRowProps } from "./table-row";
import TableHeader, { TableHeaderProps } from "./table-header";
import userEvent from "@testing-library/user-event";
import borderThicknessStyles from "./__internal__/config";

const createRow = (
  id: string,
  label: string,
  props: Omit<Partial<TableRowProps>, "children" | "id"> = {},
  cellProps: Omit<Partial<TableCellProps>, "children"> = {},
) => (
  <TableRow key={id} id={id} {...props}>
    <TableCell id={`${id}-cell`} {...cellProps}>
      {label}
    </TableCell>
  </TableRow>
);

const createHeaderRow = (
  id: string,
  label: string,
  props: Omit<Partial<TableRowProps>, "children" | "id"> = {},
  headerCellProps: Omit<Partial<TableHeaderProps>, "children"> = {},
) => (
  <TableRow key={id} id={id} {...props}>
    <TableHeader id={`${id}-cell`} {...headerCellProps}>
      {label}
    </TableHeader>
  </TableRow>
);

const renderTable = ({
  rows,
  headerRows,
  footerRows,
  isDraggable,
  isZebraStriped,
  getOrder,
  tableProps,
}: {
  rows: React.ReactNode;
  headerRows?: React.ReactNode;
  footerRows?: React.ReactNode;
  isDraggable?: boolean;
  isZebraStriped?: boolean;
  getOrder?: (ids?: (string | number | undefined)[]) => void;
  tableProps?: Omit<Partial<TableProps>, "children">;
}) =>
  render(
    <Table
      {...tableProps}
      isDraggable={isDraggable}
      isZebraStriped={isZebraStriped}
    >
      {headerRows && <TableHead>{headerRows}</TableHead>}
      <TableBody getOrder={getOrder}>{rows}</TableBody>
      {footerRows && <TableFoot>{footerRows}</TableFoot>}
    </Table>,
  );

beforeAll(() => {
  Object.defineProperty(document, "elementsFromPoint", {
    configurable: true,
    value: jest.fn(),
  });
});

beforeEach(() => {
  jest.spyOn(document, "elementsFromPoint").mockReturnValue([]);

  jest.spyOn(window, "ResizeObserver").mockImplementation(
    () =>
      ({
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
      }) as unknown as ResizeObserver,
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("drag and drop", () => {
  afterEach(() => {
    fireEvent.dragEnd(window);
    fireEvent.pointerMove(window);
  });

  it("does not render the drag handle when isDraggable is falsy", () => {
    renderTable({
      rows: createRow("one", "Row one"),
    });

    expect(
      screen.queryByTestId("table-cell-drag-handle"),
    ).not.toBeInTheDocument();
  });

  it("uses the drag handle as the native drag source when isDraggable is true", () => {
    renderTable({
      isDraggable: true,
      rows: createRow("one", "Row one"),
    });

    expect(screen.getByTestId("table-cell-drag-handle")).toHaveAttribute(
      "draggable",
      "true",
    );
    expect(screen.getByRole("row", { name: "Row one" })).not.toHaveAttribute(
      "draggable",
    );
  });

  it("does not start dragging when the gesture begins outside the drag handle", () => {
    const getOrder = jest.fn();
    renderTable({
      isDraggable: true,
      getOrder,
      rows: [createRow("one", "Row one"), createRow("two", "Row two")],
    });

    const draggedRow = screen.getByRole("row", { name: "Row one" });
    const draggedCell = screen.getByRole("cell", { name: "Row one" });
    const dropTarget = screen.getByRole("row", { name: "Row two" });

    jest.mocked(document.elementsFromPoint).mockReturnValue([draggedCell]);

    fireEvent.dragStart(draggedRow);
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);
    fireEvent.drop(dropTarget);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row one",
      "Row two",
    ]);
    expect(getOrder).not.toHaveBeenCalled();
  });

  it("keeps the dragged row in place until drop, then reorders and reports the new order", () => {
    const getOrder = jest.fn();
    renderTable({
      isDraggable: true,
      getOrder,
      rows: [
        createRow("one", "Row one"),
        createRow("two", "Row two"),
        createRow("three", "Row three"),
      ],
    });

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[0];
    const dropTarget = screen.getByRole("row", { name: "Row three" });

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row one",
      "Row two",
      "Row three",
    ]);

    fireEvent.drop(dropTarget);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row two",
      "Row three",
      "Row one",
    ]);
    expect(getOrder).toHaveBeenCalledWith(["two", "three", "one"]);
  });

  it("renders the drop indicator below the target when dragging downwards", () => {
    renderTable({
      isDraggable: true,
      rows: [
        createRow("one", "Row one"),
        createRow("two", "Row two"),
        createRow("three", "Row three"),
      ],
    });

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[0];
    const dropTarget = screen.getByRole("row", { name: "Row three" });

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);

    expect(dropTarget).toHaveAttribute(
      "data-drop-indicator-position",
      "bottom",
    );

    fireEvent.drop(dropTarget);
  });

  it("renders the drop indicator above the target when dragging upwards", () => {
    renderTable({
      isDraggable: true,
      rows: [
        createRow("one", "Row one"),
        createRow("two", "Row two"),
        createRow("three", "Row three"),
      ],
    });

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[2];
    const dropTarget = screen.getByRole("row", { name: "Row one" });

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);

    expect(dropTarget).toHaveAttribute("data-drop-indicator-position", "top");

    fireEvent.drop(dropTarget);
  });

  it("does not reorder when dropped outside a row", () => {
    const getOrder = jest.fn();
    renderTable({
      isDraggable: true,
      getOrder,
      rows: [createRow("one", "Row one"), createRow("two", "Row two")],
    });

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[0];

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    fireEvent.drop(window);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row one",
      "Row two",
    ]);
    expect(getOrder).not.toHaveBeenCalled();
  });

  it("does not reorder when the dragged row changes during the drag", () => {
    const getOrder = jest.fn();
    const draggableTable = (draggedRowId: string) => (
      <Table isDraggable>
        <TableBody getOrder={getOrder}>
          <TableRow key="dragged-row" id={draggedRowId}>
            <TableCell id={`${draggedRowId}-cell`}>Row one</TableCell>
          </TableRow>
          {createRow("two", "Row two")}
        </TableBody>
      </Table>
    );
    const { rerender } = render(draggableTable("one"));

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[0];

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    rerender(draggableTable("renamed"));

    const dropTarget = screen.getByRole("row", { name: "Row two" });
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);
    fireEvent.drop(dropTarget);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row one",
      "Row two",
    ]);
    expect(getOrder).not.toHaveBeenCalled();
  });

  it("clears the drop target when the dragged row leaves it", () => {
    const getOrder = jest.fn();
    renderTable({
      isDraggable: true,
      getOrder,
      rows: [
        createRow("one", "Row one"),
        createRow("two", "Row two"),
        createRow("three", "Row three"),
      ],
    });

    const dragHandle = screen.getAllByTestId("table-cell-drag-handle")[0];
    const dropTarget = screen.getByRole("row", { name: "Row three" });

    jest.mocked(document.elementsFromPoint).mockReturnValue([dragHandle]);

    fireEvent.dragStart(dragHandle);
    fireEvent.dragEnter(dropTarget);
    fireEvent.dragOver(dropTarget);
    fireEvent.dragLeave(dropTarget);
    fireEvent.drop(window);

    expect(screen.getAllByRole("row").map((row) => row.textContent)).toEqual([
      "Row one",
      "Row two",
      "Row three",
    ]);
    expect(getOrder).not.toHaveBeenCalled();
  });
});

describe("expandable rows", () => {
  it("expands and collapses sub rows when the user clicks the first cell", async () => {
    const user = userEvent.setup();
    const onExpansionChange = jest.fn();
    const subRow = createRow("one-child", "Child row");
    renderTable({
      rows: createRow("one", "Parent row", {
        subRows: subRow,
        onExpansionChange,
      }),
    });

    expect(screen.getByTestId("table-cell-expand-icon")).toBeVisible();
    expect(
      screen.queryByRole("row", { name: "Child row" }),
    ).not.toBeInTheDocument();

    const expandableButton = screen.getByRole("button", { name: "Parent row" });
    expect(expandableButton).toHaveAttribute("aria-expanded", "false");
    expect(expandableButton).not.toHaveAttribute("aria-controls");

    await user.click(expandableButton);

    expect(screen.getByRole("row", { name: "Child row" })).toBeVisible();
    expect(expandableButton).toHaveAttribute("aria-expanded", "true");
    expect(expandableButton).toHaveAttribute("aria-controls", "one-child");
    expect(onExpansionChange).toHaveBeenLastCalledWith(true);

    await user.click(expandableButton);

    expect(
      screen.queryByRole("row", { name: "Child row" }),
    ).not.toBeInTheDocument();
    expect(onExpansionChange).toHaveBeenLastCalledWith(false);
  });

  it("keeps isExpanded authoritative and reports requested changes", async () => {
    const user = userEvent.setup();
    const onExpansionChange = jest.fn();
    renderTable({
      rows: createRow("one", "Parent row", {
        isExpanded: true,
        onExpansionChange,
        subRows: createRow("one-child", "Child row"),
      }),
    });

    const expandableButton = screen.getByRole("button", {
      name: "Parent row",
    });

    await user.click(expandableButton);

    expect(onExpansionChange).toHaveBeenCalledWith(false);
    expect(expandableButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("row", { name: "Child row" })).toBeVisible();
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
  ])(
    "expands and collapses sub rows when user presses %s and the first cell is focused",
    async (_keyName, key) => {
      const user = userEvent.setup();
      const subRow = createRow("one-child", "Child row");
      renderTable({
        rows: createRow("one", "Parent row", { subRows: subRow }),
      });

      expect(
        screen.queryByRole("row", { name: "Child row" }),
      ).not.toBeInTheDocument();

      const expandableCellButton = screen.getByRole("button", {
        name: "Parent row",
      });
      await user.tab();

      expect(expandableCellButton).toHaveFocus();

      await user.keyboard(key);

      expect(screen.getByRole("row", { name: "Child row" })).toBeVisible();

      await user.keyboard(key);

      expect(
        screen.queryByRole("row", { name: "Child row" }),
      ).not.toBeInTheDocument();
    },
  );

  it("renders sub rows initially when isExpanded is true", () => {
    renderTable({
      rows: createRow("one", "Parent row", {
        isExpanded: true,
        subRows: createRow("one-child", "Child row"),
      }),
    });

    expect(screen.getByRole("row", { name: "Child row" })).toBeVisible();
  });

  it("allows content to overflow when a sub row is fully expanded", () => {
    renderTable({
      rows: createRow("one", "Parent row", {
        isExpanded: true,
        subRows: createRow("one-child", "Child row"),
      }),
    });

    const subRow = screen.getByRole("row", { name: "Child row" });
    const subRowCell = within(subRow).getByRole("cell", { name: "Child row" });
    // eslint-disable-next-line testing-library/no-node-access
    const clipContainer = subRowCell.querySelector<HTMLElement>(
      '[data-element="table-cell-clip"]',
    );

    expect(subRowCell).toHaveStyle({ height: "auto" });
    expect(clipContainer).toHaveStyle({ overflow: "visible" });
  });
});

describe("zebra striping", () => {
  it("applies the alternate background to even non-sub rows when enabled", () => {
    renderTable({
      isZebraStriped: true,
      rows: [createRow("one", "Row one"), createRow("two", "Row two")],
    });

    ["td", "th"].forEach((cellSelector) => {
      expect(screen.getByRole("table")).toHaveStyleRule(
        "background-color",
        "var(--table-row-bg-alt)",
        {
          modifier: `tbody tr:nth-child(even of :not([data-component*="sub-row"])):not( [data-is-selected="true"] ) ${cellSelector}`,
        },
      );
    });
  });
});

describe("table props", () => {
  it("centre-aligns table header and table cell content", () => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { align: "center" },
      ),
      rows: createRow("one", "Row one", {}, { align: "center" }),
    });

    const headerContent = within(
      screen.getByRole("columnheader", { name: "Header row" }),
    ).getByText("Header row");
    const cellContentContainer = screen
      .getByRole("cell", { name: "Row one" })
      // eslint-disable-next-line testing-library/no-node-access
      .querySelector<HTMLElement>(
        '[data-element="table-cell-content-container"]',
      );

    expect(headerContent).toHaveStyle("justify-content: center");
    expect(cellContentContainer).toHaveStyle("text-align: center");
  });

  it("sets the maximum width and overflow styles on the scroll container", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { maxWidth: "480px" },
    });

    const wrapper = screen.getByTestId("table-inner-wrapper");

    expect(wrapper).toHaveStyleRule("max-width", "480px");
    expect(wrapper).toHaveStyleRule("overflow-x", "auto", {
      modifier: "> div[data-element='table-scroll-container']",
    });
    expect(wrapper).toHaveStyleRule("overflow-y", "hidden", {
      modifier: "> div[data-element='table-scroll-container']",
    });
  });

  it("enables scrolling without requiring a maximum width", () => {
    renderTable({
      rows: createRow("one", "Row one"),
    });

    const wrapper = screen.getByTestId("table-inner-wrapper");

    expect(wrapper).toHaveStyleRule("max-width", "100%");
    expect(wrapper).toHaveStyleRule("overflow-x", "auto", {
      modifier: "> div[data-element='table-scroll-container']",
    });
    expect(wrapper).toHaveStyleRule("overflow-y", "hidden", {
      modifier: "> div[data-element='table-scroll-container']",
    });
  });

  it("uses one container for horizontal and vertical scrolling", () => {
    const scrollHeightSpy = jest
      .spyOn(HTMLElement.prototype, "scrollHeight", "get")
      .mockReturnValue(322);
    const clientHeightSpy = jest
      .spyOn(HTMLElement.prototype, "clientHeight", "get")
      .mockReturnValue(320);

    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { maxHeight: "320px", maxWidth: "480px" },
    });

    const wrapper = screen.getByTestId("table-inner-wrapper");

    expect(wrapper).toHaveStyleRule("max-width", "480px");
    expect(wrapper).toHaveStyleRule("max-height", "320px", {
      modifier: "> div[data-element='table-scroll-container']",
    });
    expect(wrapper).toHaveStyleRule("overflow-x", "auto", {
      modifier: "> div[data-element='table-scroll-container']",
    });
    expect(wrapper).toHaveStyleRule("overflow-y", "auto", {
      modifier: "> div[data-element='table-scroll-container']",
    });

    scrollHeightSpy.mockRestore();
    clientHeightSpy.mockRestore();
  });

  it("updates the scroll container tab stop when its overflow changes", () => {
    let resizeCallback: ResizeObserverCallback;
    let scrollWidth = 482;
    const observe = jest.fn();
    const disconnect = jest.fn();
    const resizeObserver = {
      observe,
      unobserve: jest.fn(),
      disconnect,
    } as unknown as ResizeObserver;
    const resizeObserverSpy = jest
      .spyOn(window, "ResizeObserver")
      .mockImplementation((callback) => {
        resizeCallback = callback;
        return resizeObserver;
      });
    const scrollWidthSpy = jest
      .spyOn(HTMLElement.prototype, "scrollWidth", "get")
      .mockImplementation(() => scrollWidth);
    const clientWidthSpy = jest
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockReturnValue(480);

    const { unmount } = renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { maxWidth: "480px" },
    });
    const scrollContainer = screen
      .getByTestId("table-inner-wrapper")
      // eslint-disable-next-line testing-library/no-node-access
      .querySelector<HTMLElement>('[data-element="table-scroll-container"]');

    expect(scrollContainer).toHaveAttribute("tabindex", "0");
    expect(observe).toHaveBeenCalledWith(scrollContainer);
    expect(observe).toHaveBeenCalledWith(screen.getByRole("table"));

    scrollWidth = 480;
    act(() => resizeCallback([], resizeObserver));

    expect(scrollContainer).not.toHaveAttribute("tabindex");

    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);

    resizeObserverSpy.mockRestore();
    scrollWidthSpy.mockRestore();
    clientWidthSpy.mockRestore();
  });

  it("renders pagination node when prop is provided", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: {
        pagination: <nav aria-label="Table pagination">Pagination</nav>,
      },
    });

    const pagination = screen.getByRole("navigation", {
      name: "Table pagination",
    });

    expect(pagination).toBeVisible();
  });

  it.each([
    ["first", "true", "false"],
    ["last", "false", "true"],
    ["both", "true", "true"],
  ] as const)(
    "sets the sticky column attributes for %s",
    (stickyColumn, hasFirstColumn, hasLastColumn) => {
      renderTable({
        rows: createRow("one", "Row one"),
        tableProps: { stickyColumn },
      });

      expect(screen.getByRole("table")).toHaveAttribute(
        "data-has-first-column",
        hasFirstColumn,
      );
      expect(screen.getByRole("table")).toHaveAttribute(
        "data-has-last-column",
        hasLastColumn,
      );
    },
  );

  it.each([
    ["header", "true", "false"],
    ["footer", "false", "true"],
    ["both", "true", "true"],
  ] as const)(
    "sets the sticky row attributes for %s",
    (stickyRow, hasStickyHeader, hasStickyFooter) => {
      const resizeObserverSpy = jest
        .spyOn(window, "ResizeObserver")
        .mockImplementation(
          () =>
            ({
              observe: jest.fn(),
              unobserve: jest.fn(),
              disconnect: jest.fn(),
            }) as unknown as ResizeObserver,
        );

      renderTable({
        headerRows: createHeaderRow("header", "Header row"),
        rows: createRow("one", "Row one"),
        footerRows: createRow("footer", "Footer row"),
        tableProps: { stickyRow },
      });

      expect(screen.getByRole("table")).toHaveAttribute(
        "data-has-sticky-header",
        hasStickyHeader,
      );
      expect(screen.getByRole("table")).toHaveAttribute(
        "data-has-sticky-footer",
        hasStickyFooter,
      );

      resizeObserverSpy.mockRestore();
    },
  );

  it("uses the measured sticky header and footer heights as focus scroll margins", () => {
    let resizeCallback: ResizeObserverCallback;
    const heights = { header: 48, footer: 40 };
    const observe = jest.fn();
    const disconnect = jest.fn();
    const resizeObserver = {
      observe,
      unobserve: jest.fn(),
      disconnect,
    } as unknown as ResizeObserver;
    const resizeObserverSpy = jest
      .spyOn(window, "ResizeObserver")
      .mockImplementation((callback) => {
        resizeCallback = callback;
        return resizeObserver;
      });
    const offsetHeightSpy = jest
      .spyOn(HTMLElement.prototype, "offsetHeight", "get")
      .mockImplementation(function (this: HTMLElement) {
        if (this.tagName === "THEAD") return heights.header;
        if (this.tagName === "TFOOT") return heights.footer;
        return 0;
      });

    const { unmount } = renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      footerRows: createRow("footer", "Footer row"),
      tableProps: { stickyRow: "both" },
    });
    const table = screen.getByRole("table");
    const header = screen.getByTestId("table-head");
    const footer = screen.getByTestId("table-footer");

    expect(observe).toHaveBeenCalledWith(header);
    expect(observe).toHaveBeenCalledWith(footer);
    expect(table).toHaveStyle("--table-sticky-header-height: 48px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 40px");
    expect(table).toHaveStyleRule(
      "scroll-margin-block-start",
      "calc( var(--table-sticky-header-height) + var(--global-space-comp-xs) )",
      {
        modifier: '&[data-has-sticky-header="true"] tbody :focus',
      },
    );
    expect(table).toHaveStyleRule(
      "scroll-margin-block-end",
      "calc( var(--table-sticky-footer-height) + var(--global-space-comp-xs) )",
      {
        modifier: '&[data-has-sticky-footer="true"] tbody :focus',
      },
    );

    heights.header = 56;
    heights.footer = 44;
    act(() => resizeCallback([], resizeObserver));

    expect(table).toHaveStyle("--table-sticky-header-height: 56px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 44px");

    unmount();
    expect(disconnect).toHaveBeenCalledTimes(2);

    resizeObserverSpy.mockRestore();
    offsetHeightSpy.mockRestore();
  });

  it("observes new sticky rows when the table children change", () => {
    const observe = jest.fn();
    const disconnect = jest.fn();
    const resizeObserverSpy = jest
      .spyOn(window, "ResizeObserver")
      .mockImplementation(
        () =>
          ({
            observe,
            unobserve: jest.fn(),
            disconnect,
          }) as unknown as ResizeObserver,
      );
    const offsetHeightSpy = jest
      .spyOn(HTMLElement.prototype, "offsetHeight", "get")
      .mockImplementation(function (this: HTMLElement) {
        if (this.id === "first-header") return 48;
        if (this.id === "replacement-header") return 56;
        if (this.tagName === "TFOOT") return 40;
        return 0;
      });
    const testTable = (headerId?: string, includeFooter = false) => (
      <Table stickyRow="both">
        {headerId && (
          <TableHead key={headerId} id={headerId}>
            {createHeaderRow("header", "Header row")}
          </TableHead>
        )}
        <TableBody>{createRow("one", "Row one")}</TableBody>
        {includeFooter && (
          <TableFoot>{createRow("footer", "Footer row")}</TableFoot>
        )}
      </Table>
    );
    const { rerender } = render(testTable());
    const table = screen.getByRole("table");

    expect(table).toHaveStyle("--table-sticky-header-height: 0px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 0px");

    rerender(testTable("first-header", true));

    const firstHeader = screen.getByTestId("table-head");
    const footer = screen.getByTestId("table-footer");
    expect(observe).toHaveBeenCalledWith(firstHeader);
    expect(observe).toHaveBeenCalledWith(footer);
    expect(table).toHaveStyle("--table-sticky-header-height: 48px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 40px");

    rerender(testTable("replacement-header", true));

    const replacementHeader = screen.getByTestId("table-head");
    expect(replacementHeader).not.toBe(firstHeader);
    expect(observe).toHaveBeenCalledWith(replacementHeader);
    expect(table).toHaveStyle("--table-sticky-header-height: 56px");

    rerender(testTable());

    expect(table).toHaveStyle("--table-sticky-header-height: 0px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 0px");
    expect(disconnect).toHaveBeenCalledTimes(2);

    resizeObserverSpy.mockRestore();
    offsetHeightSpy.mockRestore();
  });

  it.each([
    ["header", 20, 36, "start"],
    ["footer", 150, 170, "end"],
    ["both", 80, 96, undefined],
  ] as const)(
    "scrolls a focused body control clear of sticky %s rows when needed",
    (stickyRow, controlTop, controlBottom, expectedBlock) => {
      const resizeObserverSpy = jest
        .spyOn(window, "ResizeObserver")
        .mockImplementation(
          () =>
            ({
              observe: jest.fn(),
              unobserve: jest.fn(),
              disconnect: jest.fn(),
            }) as unknown as ResizeObserver,
        );

      const { unmount } = renderTable({
        headerRows: createHeaderRow("header", "Header row"),
        rows: (
          <TableRow id="selectable-row">
            <TableCell id="selectable-cell">
              {stickyRow === "footer" ? (
                <button type="button">Focusable control</button>
              ) : (
                <input aria-label="Focusable control" />
              )}
            </TableCell>
          </TableRow>
        ),
        footerRows: createRow("footer", "Footer row"),
        tableProps: { stickyRow },
      });
      const control = screen.getByRole(
        stickyRow === "footer" ? "button" : "textbox",
        { name: "Focusable control" },
      );
      const header = screen.getByTestId("table-head");
      const footer = screen.getByTestId("table-footer");
      const scrollIntoView = jest.fn();
      const createBounds = (top: number, bottom: number) =>
        ({
          top,
          bottom,
          left: 0,
          right: 16,
          width: 16,
          height: bottom - top,
          x: 0,
          y: top,
          toJSON: jest.fn(),
        }) as DOMRect;

      control.scrollIntoView = scrollIntoView;
      jest
        .spyOn(control, "getBoundingClientRect")
        .mockReturnValue(createBounds(controlTop, controlBottom));
      jest
        .spyOn(header, "getBoundingClientRect")
        .mockReturnValue(createBounds(0, 40));
      jest
        .spyOn(footer, "getBoundingClientRect")
        .mockReturnValue(createBounds(160, 200));

      fireEvent.focus(control);

      expect(scrollIntoView.mock.calls).toEqual(
        expectedBlock ? [[{ block: expectedBlock, inline: "nearest" }]] : [],
      );

      unmount();
      resizeObserverSpy.mockRestore();
    },
  );

  it("resets measured sticky row heights when sticky rows are removed", () => {
    const resizeObserver = {
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    } as unknown as ResizeObserver;
    const resizeObserverSpy = jest
      .spyOn(window, "ResizeObserver")
      .mockImplementation(() => resizeObserver);
    const offsetHeightSpy = jest
      .spyOn(HTMLElement.prototype, "offsetHeight", "get")
      .mockImplementation(function (this: HTMLElement) {
        if (this.tagName === "THEAD") return 48;
        if (this.tagName === "TFOOT") return 40;
        return 0;
      });
    const testTable = (stickyRow?: TableProps["stickyRow"]) => (
      <Table stickyRow={stickyRow}>
        <TableHead>{createHeaderRow("header", "Header row")}</TableHead>
        <TableBody>{createRow("one", "Row one")}</TableBody>
        <TableFoot>{createRow("footer", "Footer row")}</TableFoot>
      </Table>
    );
    const { rerender, unmount } = render(testTable("both"));
    const table = screen.getByRole("table");

    expect(table).toHaveStyle("--table-sticky-header-height: 48px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 40px");

    rerender(testTable());

    expect(table).toHaveStyle("--table-sticky-header-height: 0px");
    expect(table).toHaveStyle("--table-sticky-footer-height: 0px");

    unmount();
    resizeObserverSpy.mockRestore();
    offsetHeightSpy.mockRestore();
  });

  it.each([
    ["prominent", "var(--table-header-harsh-border-default)"],
    ["subtle-white", "var(--table-header-subtle-border-default)"],
    ["subtle-grey", "var(--table-header-subtle-border-default)"],
  ] as const)("applies the %s variant", (variant, expectedBorderColor) => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { variant },
    });

    expect(screen.getByRole("table")).toHaveStyleRule(
      "--table-header-border-color",
      expectedBorderColor,
    );
  });

  it.each([
    ["extra-small", "var(--global-size-xs)"],
    ["small", "var(--global-size-s)"],
    ["medium", "var(--global-size-m)"],
    ["large", "var(--global-size-l)"],
    ["extra-large", "var(--global-size-xl)"],
  ] as const)(
    "applies the %s size to body cells",
    (size, expectedMinHeight) => {
      renderTable({
        rows: createRow("one", "Row one"),
        tableProps: { size },
      });

      const contentContainer = screen
        .getByRole("cell", { name: "Row one" })
        // eslint-disable-next-line testing-library/no-node-access
        .querySelector<HTMLElement>(
          '[data-element="table-cell-content-container"]',
        );

      expect(contentContainer).toHaveStyle(`min-height: ${expectedMinHeight}`);
    },
  );

  it("allows cell content to fill the height established by the table row", () => {
    renderTable({
      rows: createRow("one", "Parent row", {
        subRows: createRow("one-child", "Child row"),
      }),
    });

    const cell = screen.getByRole("cell", { name: "Parent row" });
    // eslint-disable-next-line testing-library/no-node-access
    const collapseContainer = cell.querySelector<HTMLElement>(
      '[data-element="table-cell-collapse"]',
    );
    // eslint-disable-next-line testing-library/no-node-access
    const clipContainer = cell.querySelector<HTMLElement>(
      '[data-element="table-cell-clip"]',
    );
    // eslint-disable-next-line testing-library/no-node-access
    const contentContainer = cell.querySelector<HTMLElement>(
      '[data-element="table-cell-content-container"]',
    );

    expect(cell).toHaveStyle({ position: "relative" });
    expect(collapseContainer).toHaveStyle({
      position: "absolute",
      inset: 0,
    });
    expect(clipContainer).toHaveStyle({ height: "100%" });
    expect(contentContainer).toHaveStyle({ height: "100%" });
  });

  it.each([
    ["extra-small", "var(--global-size-xs)"],
    ["small", "var(--global-size-s)"],
    ["medium", "var(--global-size-m)"],
    ["large", "var(--global-size-l)"],
    ["extra-large", "var(--global-size-xl)"],
  ] as const)("applies the %s size to header cells", (size, expectedHeight) => {
    renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      tableProps: { size, variant: "subtle-white" },
    });

    expect(
      screen.getByRole("columnheader", { name: "Header row" }),
    ).toHaveStyleRule("height", expectedHeight);
  });

  it.each([
    ["extra-small", "var(--global-font-static-comp-medium-s)"],
    ["small", "var(--global-font-static-comp-medium-s)"],
    ["medium", "var(--global-font-static-comp-medium-m)"],
    ["large", "var(--global-font-static-comp-medium-l)"],
    ["extra-large", "var(--global-font-static-comp-medium-l)"],
  ] as const)(
    "applies the expected font to footer cells when size is %s",
    (size, expectedFont) => {
      renderTable({
        rows: createRow("one", "Row one"),
        tableProps: { size },
        footerRows: createRow("footer", "Footer row"),
      });

      const contentContainer = screen
        .getByRole("cell", { name: "Footer row" })
        // eslint-disable-next-line testing-library/no-node-access
        .querySelector<HTMLElement>(
          '[data-element="table-cell-content-container"]',
        );

      expect(contentContainer).toHaveStyle(`font: ${expectedFont}`);
    },
  );

  it("renders outer borders by default", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { variant: "subtle-white" },
    });

    expect(screen.getByTestId("table-inner-wrapper")).toHaveStyleRule(
      "border-inline-start",
      "var(--global-borderwidth-xs) solid var(--table-row-border-default)",
      {
        modifier:
          ":has(> div > table > :is(thead,tfoot)) > div > table > :is(tbody,tfoot) > tr > td:first-child",
      },
    );
  });

  it("removes outer borders when requested on a subtle table", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { outerBorders: "none", variant: "subtle-white" },
    });

    expect(screen.getByTestId("table-inner-wrapper")).not.toHaveStyleRule(
      "border-inline-start",
      "var(--global-borderwidth-xs) solid var(--table-row-border-default)",
      {
        modifier:
          ":has(> div > table > :is(thead,tfoot)) > div > table > :is(tbody,tfoot) > tr > td:first-child",
      },
    );
  });

  it.each(["subtle-white", "subtle-grey"] as const)(
    "only borders the %s header when outer borders are enabled",
    (variant) => {
      const { rerender } = render(
        <Table variant={variant}>
          <TableHead>{createHeaderRow("header", "Header row")}</TableHead>
          <TableBody>{createRow("one", "Row one")}</TableBody>
        </Table>,
      );
      const wrapper = screen.getByTestId("table-inner-wrapper");
      const modifier =
        ":has(> div > table > :is(thead,tfoot)) > div > table > thead::after";

      expect(wrapper).toHaveStyleRule(
        "border",
        "var(--global-borderwidth-xs) solid var(--table-header-subtle-border-default)",
        { modifier },
      );

      rerender(
        <Table variant={variant} outerBorders="none">
          <TableHead>{createHeaderRow("header", "Header row")}</TableHead>
          <TableBody>{createRow("one", "Row one")}</TableBody>
        </Table>,
      );
      expect(wrapper).not.toHaveStyleRule("border", expect.anything(), {
        modifier,
      });
    },
  );

  it("updates header edge markers when the header changes after mounting", async () => {
    render(
      <Table variant="subtle-grey">
        <TableHead>
          <TableRow id="header">
            <TableHeader>First</TableHeader>
            <TableHeader>Last</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>{createRow("one", "Row one")}</TableBody>
      </Table>,
    );

    const first = screen.getByRole("columnheader", { name: "First" });
    const last = screen.getByRole("columnheader", { name: "Last" });
    expect(first).toHaveAttribute("data-table-header-edge-start");
    expect(last).toHaveAttribute("data-table-header-edge-end");

    act(() => {
      screen.getByRole("row", { name: "First Last" }).appendChild(first);
    });

    await waitFor(() => {
      expect(last).toHaveAttribute("data-table-header-edge-start");
    });
    expect(last).not.toHaveAttribute("data-table-header-edge-end");
    expect(first).toHaveAttribute("data-table-header-edge-end");
    expect(first).not.toHaveAttribute("data-table-header-edge-start");
  });

  it("marks headers added or replaced by a descendant after mounting", async () => {
    let setHeader: React.Dispatch<React.SetStateAction<string | null>>;
    const DynamicHeader = () => {
      const [name, setName] = React.useState<string | null>(null);
      setHeader = setName;
      return name ? (
        <TableHead key={name}>
          <TableRow id={name}>
            <TableHeader>{name}</TableHeader>
          </TableRow>
        </TableHead>
      ) : null;
    };

    render(
      <Table variant="subtle-grey" stickyColumn="both">
        <DynamicHeader />
        <TableBody>{createRow("one", "Row one")}</TableBody>
      </Table>,
    );

    for (const name of ["First header", "Replacement header"]) {
      act(() => setHeader(name));
      const cell = screen.getByRole("columnheader", { name });
      await waitFor(() => {
        expect(cell).toHaveAttribute("data-table-header-edge-start");
      });
      expect(cell).toHaveAttribute("data-table-header-edge-end");
    }

    act(() => setHeader(null));
    await waitFor(() => {
      expect(screen.queryByRole("columnheader")).not.toBeInTheDocument();
    });
    act(() => setHeader("Restored header"));
    await waitFor(() => {
      expect(
        screen.getByRole("columnheader", { name: "Restored header" }),
      ).toHaveAttribute("data-table-header-edge-start");
    });
  });

  it("retains the outer border on a prominent table", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { outerBorders: "none", variant: "prominent" },
    });

    expect(screen.getByTestId("table-inner-wrapper")).toHaveStyleRule(
      "border",
      "var(--global-borderwidth-xs) solid var(--table-row-border-default)",
    );
  });

  it("sets horizontal and vertical border thicknesses", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: {
        horizontalBorderThickness: "medium",
        verticalBorderThickness: "large",
      },
    });

    const table = screen.getByRole("table");
    expect(table).toHaveStyleRule(
      "--table-cell-border-horizontal-width",
      "var(--global-borderwidth-s)",
    );
    expect(table).toHaveStyleRule(
      "--table-cell-border-vertical-width",
      "var(--global-borderwidth-m)",
    );
  });

  it("renders the table footer when footer rows are provided", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      footerRows: createRow("footer", "Footer row"),
    });

    const footer = screen.getByTestId("table-footer");

    expect(footer).toBeVisible();
    expect(
      within(footer).getByRole("row", { name: "Footer row" }),
    ).toBeVisible();
  });
});

describe("selectable rows", () => {
  it("renders a checkbox in the first cell when onRowSelect is provided", () => {
    renderTable({
      rows: createRow("one", "Row one", { isSelected: true }),
    });

    const row = screen.getByRole("row", { name: "Row one" });

    expect(row).toHaveAttribute("data-is-selected", "true");
    expect(row).toHaveStyleRule(
      "background-color",
      "var(--table-row-bg-selected)",
      {
        modifier: "> td",
      },
    );
  });

  it("does not render a checkbox when onRowSelect is not provided", () => {
    renderTable({
      rows: createRow("one", "Row one"),
    });

    const cell = screen.getByRole("cell", { name: "Row one" });
    const checkbox = within(cell).queryByRole("checkbox");

    expect(checkbox).not.toBeInTheDocument();
    expect(screen.getByRole("row", { name: "Row one" })).toHaveAttribute(
      "data-is-selected",
      "false",
    );
  });
});

describe("with sortable columns", () => {
  it("right-aligns non-sortable header content and sortable header buttons", () => {
    renderTable({
      headerRows: [
        createHeaderRow(
          "non-sortable-header",
          "Non-sortable header",
          {},
          { align: "right" },
        ),
        createHeaderRow(
          "sortable-header",
          "Sortable header",
          {},
          { align: "right", onSort: jest.fn(), sortType: "unsorted" },
        ),
      ],
      rows: createRow("one", "Row one"),
    });

    const nonSortableHeader = screen.getByRole("columnheader", {
      name: "Non-sortable header",
    });
    const nonSortableContent = within(nonSortableHeader).getByText(
      "Non-sortable header",
    );
    const sortableHeader = screen.getByRole("columnheader", {
      name: "Sortable header",
    });
    const sortButton = within(sortableHeader).getByRole("button");

    expect(nonSortableContent).toHaveStyle("justify-content: flex-end");
    expect(sortButton).toHaveStyle({
      height: "100%",
      width: "100%",
      boxSizing: "border-box",
      justifyContent: "flex-end",
    });
  });

  it("renders a sort button in the header cell when onSort is provided", () => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { onSort: jest.fn(), sortType: "unsorted" },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });
    const sortButton = within(header).getByRole("button");

    expect(sortButton).toBeInTheDocument();
  });

  it("does not render a sort button when onSort is not provided", () => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { sortType: "unsorted" },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });
    const sortButton = within(header).queryByRole("button");

    expect(sortButton).not.toBeInTheDocument();
  });

  it("does not render a sort button when sortType is not provided", () => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { onSort: () => {} },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });
    const sortButton = within(header).queryByRole("button");

    expect(sortButton).not.toBeInTheDocument();
  });

  it("calls onSort when the sort button is clicked", async () => {
    const user = userEvent.setup();
    const onSort = jest.fn();
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { onSort, sortType: "unsorted" },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });
    const sortButton = within(header).getByRole("button");

    await user.click(sortButton);

    expect(onSort).toHaveBeenCalledTimes(1);
  });

  it.each<TableHeaderProps["sortType"]>([
    "ascending",
    "descending",
    "unsorted",
  ])("renders the expected sort icon when sortType is %s", (sortType) => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { onSort: jest.fn(), sortType },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });
    const sortIcon = within(header).getByTestId(
      `table-header-sort-${sortType}`,
    );

    expect(sortIcon).toBeInTheDocument();
  });

  it.each(["prominent", "subtle-white", "subtle-grey"] as const)(
    "applies the %s variant to the sort button",
    (variant) => {
      renderTable({
        headerRows: createHeaderRow(
          "header",
          "Header row",
          {},
          { onSort: jest.fn(), sortType: "unsorted" },
        ),
        rows: createRow("one", "Row one"),
        tableProps: { variant },
      });

      const header = screen.getByRole("columnheader", { name: "Header row" });
      const sortButton = within(header).getByRole("button");
      const color =
        variant === "prominent"
          ? "var(--table-header-harsh-label-default)"
          : "var(--table-header-subtle-label-default)";

      expect(sortButton).toHaveStyle(`color: ${color}`);
    },
  );
});

describe("table row", () => {
  it("does not override the border thickness when the prop is not provided", () => {
    renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      tableProps: { horizontalBorderThickness: "medium" },
    });

    const cell = screen.getByRole("cell", { name: "Row one" });

    expect(cell).toHaveStyleRule(
      `--table-cell-border-horizontal-width: ${borderThicknessStyles.medium}`,
    );
  });

  it.each(["small", "medium", "large"] as const)(
    "overrides the border thickness when the prop is provided",
    (borderThickness) => {
      renderTable({
        headerRows: createHeaderRow("header", "Header row"),
        rows: createRow("one", "Row one", { borderThickness }),
        tableProps: {
          horizontalBorderThickness:
            borderThickness === "medium" ? "small" : "medium",
        },
      });

      const cell = screen.getByRole("cell", { name: "Row one" });

      expect(cell).toHaveStyleRule(
        `--table-cell-border-horizontal-width: ${borderThicknessStyles[borderThickness]}`,
      );
    },
  );
});

describe("table cell", () => {
  it("does not override the border thickness when the prop is not provided", () => {
    renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      tableProps: { verticalBorderThickness: "medium" },
    });

    const header = screen.getByRole("cell", { name: "Row one" });

    expect(header).toHaveStyleRule(
      `--table-cell-border-vertical-width: ${borderThicknessStyles.medium}`,
    );
  });

  it.each(["small", "medium", "large"] as const)(
    "overrides the border thickness when the prop is provided",
    (borderThickness) => {
      renderTable({
        headerRows: createHeaderRow("header", "Header row"),
        rows: createRow("one", "Row one", {}, { borderThickness }),
        tableProps: {
          verticalBorderThickness:
            borderThickness === "medium" ? "small" : "medium",
        },
      });

      const header = screen.getByRole("cell", { name: "Row one" });

      expect(header).toHaveStyleRule(
        `--table-cell-border-vertical-width: ${borderThicknessStyles[borderThickness]}`,
      );
    },
  );
});

describe("table header", () => {
  it("does not override the border thickness when the prop is not provided", () => {
    renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      tableProps: { verticalBorderThickness: "medium" },
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });

    expect(header).toHaveStyleRule(
      `--table-cell-border-vertical-width: ${borderThicknessStyles.medium}`,
    );
  });

  it.each(["small", "medium", "large"] as const)(
    "overrides the border thickness when the prop is provided",
    (borderThickness) => {
      renderTable({
        headerRows: createHeaderRow(
          "header",
          "Header row",
          {},
          { borderThickness },
        ),
        rows: createRow("one", "Row one"),
        tableProps: {
          verticalBorderThickness:
            borderThickness === "medium" ? "small" : "medium",
        },
      });

      const header = screen.getByRole("columnheader", { name: "Header row" });

      expect(header).toHaveStyleRule(
        `--table-cell-border-vertical-width: ${borderThicknessStyles[borderThickness]}`,
      );
    },
  );

  it.each([
    ["extra-small", "xs"],
    ["small", "s"],
    ["medium", "m"],
    ["large", "l"],
    ["extra-large", "xl"],
  ] as const)("renders with the expected %s size", (size, token) => {
    renderTable({
      headerRows: createHeaderRow("header", "Header row"),
      rows: createRow("one", "Row one"),
      tableProps: { size },
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });

    expect(header).toHaveStyle(`height: var(--global-size-${token})`);
  });

  it("renders with the expected width when provided", () => {
    renderTable({
      headerRows: createHeaderRow(
        "header",
        "Header row",
        {},
        { width: "200px" },
      ),
      rows: createRow("one", "Row one"),
    });

    const header = screen.getByRole("columnheader", { name: "Header row" });

    expect(header).toHaveStyle(`width: 200px`);
    expect(header).toHaveStyle(`min-width: 200px`);
  });

  it.each([
    ["prominent", "default", "var(--table-header-harsh-bg-default)"],
    ["subtle-white", "default", "var(--page-bg-alt)"],
    ["subtle-grey", "default", "var(--page-bg-default)"],
    ["prominent", "alternate", "var(--table-header-harsh-bg-alt)"],
    ["subtle-white", "alternate", "var(--table-header-subtle-bg-alt)"],
    ["subtle-grey", "alternate", "var(--table-header-subtle-bg-alt)"],
  ] as const)(
    "renders with the expected variant and alternate background",
    (variant, variantType, backgroundColor) => {
      renderTable({
        headerRows: createHeaderRow(
          "header",
          "Header row",
          {},
          { variantType },
        ),
        rows: createRow("one", "Row one"),
        tableProps: { variant },
      });
      const header = screen.getByRole("columnheader", { name: "Header row" });
      const color =
        variant === "prominent"
          ? "var(--table-header-harsh-label-default)"
          : "var(--table-header-subtle-label-default)";

      expect(header).toHaveStyle(`background-color: ${backgroundColor}`);
      expect(header).toHaveStyle(`color: ${color}`);
    },
  );
});

describe("additional table behaviour", () => {
  it("forwards supported native table attributes", () => {
    renderTable({
      rows: createRow("one", "Row one"),
      tableProps: { summary: "A summary of the table contents" },
    });

    expect(screen.getByRole("table")).toHaveAttribute(
      "summary",
      "A summary of the table contents",
    );
  });
});
