import { useEffect } from "react";

import { columnIndexToLetter } from "@/utils/cellReference";

interface DynamicTableStylesProps {
  maxColumns?: number;
}

const DynamicTableStyles: React.FC<DynamicTableStylesProps> = ({
  maxColumns = 50,
}) => {
  useEffect(() => {
    let styleEl = document.getElementById("dynamic-table-styles");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "dynamic-table-styles";
      document.head.appendChild(styleEl);
    }

    const columnLettersCSS = Array.from({ length: maxColumns }, (_, i) => {
      const letter = columnIndexToLetter(i);
      const n = i + 1;
      return `
.ProseMirror table tr:first-child td:nth-child(${n})::before,
.ProseMirror table tr:first-child th:nth-child(${n})::before {
  content: "${letter}" !important;
  display: flex !important;
  position: absolute !important;
  top: -45px !important;
  left: -1px !important;
  right: -1px !important;
  height: 40px !important;
  background: #f8fafc !important;
  border-left: 1px solid #d1d5db !important;
  border-right: 1px solid #d1d5db !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  color: #64748b !important;
  z-index: 15 !important;
  pointer-events: none !important;
}`;
    }).join("");

    const css = `
      .ProseMirror {
        position: relative;
        padding-top: 45px;
      }

      /* Each table gets same left margin so row numbers and columns align when there are multiple tables */
      .ProseMirror table {
        border-collapse: separate;
        border-spacing: 0;
        border: 2px solid #d1d5db;
        margin: 0 0 1.5rem 50px;
        position: relative;
        counter-reset: row-counter;
      }

      .ProseMirror tr {
        position: relative;
        counter-increment: row-counter;
      }

      /* Row numbers: 50px left of each table (table has margin-left 50px, so this aligns at 0) */
      .ProseMirror tr::before {
        content: counter(row-counter);
        position: absolute;
        left: -50px;
        top: 0;
        width: 45px;
        height: 100%;
        background: #f8fafc;
        border: 1px solid #d1d5db;
        border-right: 2px solid #d1d5db;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 600;
        color: #64748b;
        z-index: 10;
      }

      .ProseMirror td,
      .ProseMirror th {
        position: relative;
        border: 1px solid #d1d5db;
        padding: 8px 12px;
        min-width: 80px;
        background: white;
        vertical-align: top;
      }

      .ProseMirror th {
        background: #f9fafb;
        font-weight: 600;
      }

      .ProseMirror .selectedCell {
        background: #dbeafe !important;
        outline: 2px solid #3b82f6;
        outline-offset: -2px;
      }

      /* Column header strip above each table */
      .ProseMirror table::before {
        content: "";
        position: absolute;
        top: -45px;
        left: -2px;
        right: -2px;
        height: 40px;
        background: #f8fafc;
        border: 2px solid #d1d5db;
        border-bottom: none;
        z-index: 5;
      }

      /* Column letters above first row of each table */
      .ProseMirror table tr:first-child td::before,
      .ProseMirror table tr:first-child th::before {
        position: absolute;
        top: -45px;
        left: -1px;
        right: -1px;
        height: 40px;
        background: #f8fafc;
        border-left: 1px solid #d1d5db;
        border-right: 1px solid #d1d5db;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 600;
        color: #64748b;
        z-index: 15;
        pointer-events: none;
      }

      /* Corner cell above first row of each table */
      .ProseMirror table tr:first-child::after {
        content: "";
        position: absolute;
        top: -45px;
        left: -50px;
        width: 45px;
        height: 40px;
        background: #f8fafc;
        border: 2px solid #d1d5db;
        z-index: 20;
      }

      ${columnLettersCSS}

      .ProseMirror tr:not(:first-child) td::before,
      .ProseMirror tr:not(:first-child) th::before,
      .ProseMirror tr:not(:first-child) td::after,
      .ProseMirror tr:not(:first-child) th::after {
        display: none !important;
        content: none !important;
      }

      .ProseMirror table tr:nth-child(n+2) td::before,
      .ProseMirror table tr:nth-child(n+2) th::before,
      .ProseMirror table tr:nth-child(n+2) td::after,
      .ProseMirror table tr:nth-child(n+2) th::after {
        content: none !important;
        display: none !important;
      }

      .ProseMirror table tr:first-child td::after,
      .ProseMirror table tr:first-child th::after {
        content: none !important;
        display: none !important;
      }
    `;

    styleEl.textContent = css;

    return () => {
      const el = document.getElementById("dynamic-table-styles");
      if (el) el.remove();
    };
  }, [maxColumns]);

  return null;
};

export default DynamicTableStyles;
