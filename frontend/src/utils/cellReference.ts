/**
 * Convert column index to Excel-like letter (0 → A, 1 → B, …, 26 → AA, etc.)
 */
export function columnIndexToLetter(index: number): string {
  let result = "";
  let columnIndex = index;

  while (columnIndex >= 0) {
    result = String.fromCharCode(65 + (columnIndex % 26)) + result;
    columnIndex = Math.floor(columnIndex / 26) - 1;
  }

  return result;
}

/**
 * Convert Excel-like letter to column index (A → 0, B → 1, …, AA → 26, etc.)
 */
export function letterToColumnIndex(letter: string): number {
  let result = 0;
  for (let i = 0; i < letter.length; i++) {
    result = result * 26 + (letter.charCodeAt(i) - 64);
  }
  return result - 1;
}

/**
 * Parse cell reference like "A3" or "B12" to 0-based row and column indices.
 */
export function parseCellReference(cellRef: string): { row: number; col: number } | null {
  const match = cellRef.match(/^([A-Z]+)(\d+)$/i);
  if (!match) return null;

  const colLetter = match[1].toUpperCase();
  const rowNumber = parseInt(match[2], 10);

  return {
    col: letterToColumnIndex(colLetter),
    row: rowNumber - 1,
  };
}

/**
 * Get current cell reference (e.g. "B3") from editor state, or null if selection is not in a table cell.
 */
export function getCurrentCellReference(state: { selection: { $from: { depth: number; node: (d: number) => { type: { name: string }; childCount: number; child: (i: number) => unknown } } } }): string | null {
  const { selection } = state;
  const { $from } = selection;

  for (let d = $from.depth; d > 0; d--) {
    const node = $from.node(d);
    if (node.type.name === "tableCell" || node.type.name === "tableHeader") {
      const tableRow = $from.node(d - 1);
      if (tableRow && tableRow.type.name === "tableRow") {
        const tableNode = $from.node(d - 2);
        if (tableNode && tableNode.type.name === "table") {
          let rowIndex = 0;
          let colIndex = 0;

          for (let i = 0; i < tableNode.childCount; i++) {
            if (tableNode.child(i) === tableRow) {
              rowIndex = i;
              break;
            }
          }

          for (let i = 0; i < tableRow.childCount; i++) {
            if (tableRow.child(i) === node) {
              colIndex = i;
              break;
            }
          }

          return `${columnIndexToLetter(colIndex)}${rowIndex + 1}`;
        }
      }
    }
  }

  return null;
}

/**
 * Generate CSS for column header letters (used by DynamicTableStyles in Step 7).
 */
export function generateColumnHeaderCSS(maxColumns = 50): string {
  let css = "";
  for (let i = 0; i < maxColumns; i++) {
    const letter = columnIndexToLetter(i);
    const n = i + 1;
    css += `
.ProseMirror tr:first-child td:nth-child(${n})::before,
.ProseMirror tr:first-child th:nth-child(${n})::before { content: "${letter}"; }
`;
  }
  return css;
}
