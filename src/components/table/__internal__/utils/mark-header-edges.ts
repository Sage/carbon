const markHeaderEdges = (header: HTMLTableSectionElement) => {
  const rows = Array.from(header.rows);
  const grid: HTMLTableCellElement[][] = rows.map(() => []);
  const cells = new Set<HTMLTableCellElement>();

  rows.forEach((row, rowIndex) => {
    let column = 0;
    Array.from(row.cells).forEach((cell) => {
      while (grid[rowIndex][column]) column += 1;
      const rowEnd = cell.rowSpan === 0 ? rows.length : rowIndex + cell.rowSpan;
      for (let r = rowIndex; r < Math.min(rowEnd, rows.length); r += 1) {
        for (let c = column; c < column + cell.colSpan; c += 1) {
          grid[r][c] = cell;
        }
      }
      cells.add(cell);
      column += cell.colSpan;
    });
  });

  cells.forEach((cell) => {
    cell.removeAttribute("data-table-header-edge-start");
    cell.removeAttribute("data-table-header-edge-end");
  });
  grid.forEach((row) => {
    row[0]?.setAttribute("data-table-header-edge-start", "");
    row[row.length - 1]?.setAttribute("data-table-header-edge-end", "");
  });
};

export default markHeaderEdges;
