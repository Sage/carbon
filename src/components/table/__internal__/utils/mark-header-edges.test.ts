import markHeaderEdges from "./mark-header-edges";

const start = "data-table-header-edge-start";
const end = "data-table-header-edge-end";

const createHeader = (contents: string) => {
  const documentWithTable = new DOMParser().parseFromString(
    `<table><thead>${contents}</thead></table>`,
    "text/html",
  );
  const parsedTable = documentWithTable.querySelector(
    "table",
  ) as HTMLTableElement;
  const table = document.importNode(parsedTable, true);
  return table.tHead as HTMLTableSectionElement;
};

describe("markHeaderEdges", () => {
  it("marks the first and last cells in each row, including a single cell", () => {
    const header = createHeader(`
      <tr><th>First</th><th>Middle</th><th>Last</th></tr>
      <tr><th colspan="3">Only</th></tr>
      <tr></tr>
    `);
    const [first, middle, last, only] = Array.from(
      header.querySelectorAll("th"),
    );

    markHeaderEdges(header);

    expect(first).toHaveAttribute(start);
    expect(first).not.toHaveAttribute(end);
    expect(middle).not.toHaveAttribute(start);
    expect(middle).not.toHaveAttribute(end);
    expect(last).toHaveAttribute(end);
    expect(last).not.toHaveAttribute(start);
    expect(only).toHaveAttribute(start);
    expect(only).toHaveAttribute(end);
  });

  it("follows row and column spans until they end", () => {
    const header = createHeader(`
      <tr><th rowspan="2">First</th><th colspan="2">Middle</th><th rowspan="0">Last</th></tr>
      <tr><th>Middle left</th><th>Middle right</th></tr>
      <tr><th>New first</th><th colspan="2">New middle</th></tr>
    `);
    const cells = Array.from(header.querySelectorAll("th"));

    markHeaderEdges(header);

    expect(cells[0]).toHaveAttribute(start);
    expect(cells[2]).toHaveAttribute(end);
    expect(cells[3]).not.toHaveAttribute(start);
    expect(cells[4]).not.toHaveAttribute(end);
    expect(cells[5]).toHaveAttribute(start);
    expect(cells[6]).not.toHaveAttribute(end);
  });

  it("removes stale edge markers when cells move", () => {
    const header = createHeader("<tr><th>First</th><th>Last</th></tr>");
    const [first, last] = Array.from(header.querySelectorAll("th"));

    markHeaderEdges(header);
    header.rows[0].insertBefore(last, first);
    markHeaderEdges(header);

    expect(last).toHaveAttribute(start);
    expect(last).not.toHaveAttribute(end);
    expect(first).toHaveAttribute(end);
    expect(first).not.toHaveAttribute(start);
  });
});
