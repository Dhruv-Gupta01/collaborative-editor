# Requirements – Collaborative Spreadsheet-Like Rich Text Editor

## Intent Analysis

- **User Request**: Build a **collaborative spreadsheet-like rich text editor** using:
  - **Backend**: Node.js, Hocuspocus server (Yjs), Express.
  - **Frontend**: React + TypeScript + Vite, Tiptap editor with Table extensions, Yjs collaboration, CollaborationCaret.
  - **Key Features**:
    1.  Real-time collaborative editing with visible cursor presence.
    2.  Spreadsheet visuals – column letters (A, B, C...) and row numbers via CSS.
    3.  Cell reference display (like Excel’s Name Box showing “B3”).
    4.  Table toolbar – insert/delete rows and columns.
  - **Constraints**: Greenfield project, **no version history** and **no cell change tracking** in this iteration.
- **Request Type**: New full-stack application (backend + frontend).
- **Scope Estimate**: Single collaborative document type with one primary editor screen.
- **Complexity Estimate**: Moderate – involves real-time collaboration (Yjs), WebSocket backend (Hocuspocus), and a custom spreadsheet-like UI on top of Tiptap.

## Functional Requirements

### 1. Document and Collaboration Scope

1.  The system provides a **single collaborative document type** (a “sheet”) that multiple users can open and edit simultaneously.
2.  For this phase, we assume **one primary sheet** or a small fixed set of sheet IDs, not a full multi-document management UI.
3.  There is **no version history UI** and **no per-cell change tracking** beyond what Yjs internally keeps for collaboration.

### 2. Real-Time Collaboration (Yjs + Hocuspocus)

4.  The backend exposes a **Hocuspocus (Yjs) collaboration server** over WebSockets.
5.  The frontend connects to this server using a **Yjs provider** (e.g., HocuspocusProvider) so that:
    - All connected clients see **real-time updates** to the shared Tiptap document.
    - Changes are propagated with low latency and conflict-free behavior (Yjs CRDT semantics).
6.  The editor shows **presence information**:
    - Remote cursors via **Tiptap’s CollaborationCursor/CollaborationCaret** extension.
    - Each remote user is given a distinct color and a simple label (e.g., “User 1”, “User 2”) without full authentication.

### 3. Spreadsheet-Like Table Structure

7.  The editor uses **Tiptap’s Table extensions** (table, tableRow, tableHeader, tableCell) as the basis for the spreadsheet grid.
8.  The core document content is a **single table** (or a small number of tables) that behaves like a grid of cells.
9.  The grid includes:
    - **Column headers** rendered visually with letters (A, B, C, ...) derived from the column index.
    - **Row headers** rendered with numbers (1, 2, 3, ...) derived from the row index.
10. Column and row headers are implemented via **CSS and layout** (e.g., overlay or wrapper elements) rather than as editable table content.

### 4. Cell Selection and Reference Display (“Name Box”)

11. When the user’s **current selection** is inside a table cell, the UI computes a **cell reference**:
    - Column letter (A, B, C, ...) from the column index.
    - Row number (1-based) from the row index.
12. A dedicated **Cell Reference / Name Box** area (e.g., top-left above the grid) displays the current reference (e.g., “B3”).
13. When the selection covers a **range of cells**, this version may:
    - Show the **top-left cell** reference only (e.g., “B3”), or
    - Show a simple range like “B3:D5” (optional; can be treated as a stretch goal).

### 5. Table Toolbar (Row/Column Operations)

14. The UI exposes a **table toolbar** with buttons for:
    - Insert row above / insert row below.
    - Insert column left / insert column right.
    - Delete current row.
    - Delete current column.
15. Toolbar actions operate on the **current selection** (e.g., the cell where the cursor is).
16. These operations are implemented using Tiptap’s **table commands** so that:
    - Changes are applied consistently across collaborators.
    - The Yjs document remains consistent across all clients.

### 6. Basic Cell Content and Formatting

17. Cell content supports **rich text** via Tiptap (at least plain text and line breaks).
18. It is acceptable for this phase to **not** implement full spreadsheet formulas, cell types, or data validation.
19. Optional, non-blocking enhancements:
    - Basic formatting (bold, italic, underline).
    - Undo/redo integrated with the collaborative document (via Yjs awareness).

### 7. Application Structure and Routing

20. The frontend is a **single-page app** built with **React + TypeScript + Vite**.
21. The main route (`/` or `/sheet/:id`) renders the collaborative sheet editor.
22. A minimal landing or status view is acceptable, but the primary focus is the editor experience.

### 8. Backend API (Express)

23. An **Express** server runs alongside the Hocuspocus server in the same Node process for this iteration.
24. For this phase, Express may expose:
    - A basic **health check** endpoint (e.g., `GET /health`).
    - A simple endpoint to return **static configuration** for the frontend (e.g., Hocuspocus URL, environment info), if needed.
25. No complex REST CRUD or authentication APIs are required yet.

## Non-Functional Requirements

### 1. Runtime and Compatibility

26. Target runtime is **modern LTS Node.js** (e.g., Node 20+).
27. The frontend targets **modern evergreen browsers** (Chrome, Edge, Firefox, Safari) with ES modules support.

### 2. Developer Experience

28. The project should use **TypeScript** end-to-end where practical:
    - TypeScript for the React frontend.
    - TypeScript or typed JavaScript for the Node/Hocuspocus/Express backend (TypeScript preferred).
29. Provide simple **npm scripts** to:
    - Start the backend (e.g., `npm run dev:server`).
    - Start the frontend dev server (e.g., `npm run dev:client`).
    - Optionally run both together with a single command (e.g., `npm run dev`).

### 3. Performance and Scale (Initial)

30. The system is optimized for **small groups of collaborators** (e.g., up to 5–10 users) on a single sheet.
31. No special sharding, horizontal scaling, or multi-region support is required in this iteration.

### 4. Security Extensions

32. For this iteration, treat the project as a **trusted internal/developer tool**:
    - No full authentication and authorization stack is required.
    - The service is not hardened for internet-facing production use.
33. Basic secure coding practices still apply:
    - Do not use `eval` or unsafe shell execution.
    - Validate and sanitize inputs where relevant.
    - Avoid leaking sensitive information in logs.

## Out of Scope (Explicitly Not Included for Now)

34. **Version history UI**, document timelines, or per-cell change inspection.
35. **Formula engine** and formula-aware recalculation.
36. Multi-sheet workbooks, cross-sheet references, or import/export to XLSX/CSV.
37. Production-grade authentication, authorization, and multi-tenant access control.
38. Advanced spreadsheet features (conditional formatting, charts, pivot tables, etc.).
