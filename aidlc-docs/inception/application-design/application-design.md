# Application Design – Collaborative Spreadsheet-Like Rich Text Editor

This document defines the lightweight application structure for the collaborative spreadsheet editor, aligned with the working **multiversity-ronit** repo. It omits version history, document list, and persistence; it focuses on one sheet, real-time collaboration, spreadsheet visuals, Name Box, and table toolbar.

---

## 1. Reference Implementation

- **Sync reference**: `multiversity-ronit/` in this workspace is the working baseline.
- **Reuse patterns**: Backend (Hocuspocus + optional Express), frontend (React + Vite + Tiptap + Yjs + Table + CollaborationCaret), cell reference utils, spreadsheet-style CSS, table toolbar.
- **Out of scope here**: Version history, version sidebar/preview, document list, save-to-database, version API routes.

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Browser (Client 1)          Browser (Client 2)                   │
│  ┌─────────────────────┐    ┌─────────────────────┐             │
│  │ React + Vite        │    │ React + Vite        │             │
│  │ Tiptap + Table      │    │ Tiptap + Table      │             │
│  │ Yjs (ydoc)          │    │ Yjs (ydoc)          │             │
│  │ HocuspocusProvider  │    │ HocuspocusProvider  │             │
│  └─────────┬───────────┘    └─────────┬───────────┘             │
└────────────┼───────────────────────────┼──────────────────────────┘
             │ WebSocket (Yjs sync)      │
             ▼                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  Node.js (single process)                                        │
│  ┌──────────────────────────┐  ┌──────────────────────────────┐ │
│  │ Hocuspocus server        │  │ Express (optional)            │ │
│  │ (Yjs doc sync, port 1234) │  │ health / config (e.g. 3001) │ │
│  └──────────────────────────┘  └──────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

- **Backend**: One Node process. Hocuspocus for WebSocket collaboration; Express for health (and optional config) only.
- **Frontend**: Single-page app. One primary route (e.g. `/` or `/sheet/:id`) that mounts the editor. No document list required for first iteration.
- **Document model**: One shared Yjs document per “room” (e.g. room = `sheet` or fixed id). In-memory only; no persistence in this phase.

---

## 3. Backend Modules

| Module | Purpose | Reference |
|--------|---------|-----------|
| **Server entry** | Start Hocuspocus (and optionally Express). No document persistence. | `multiversity-ronit/backend/src/server.js` (simplified: no documentSaver, onLoadDocument returns null) |
| **Hocuspocus config** | `onAuthenticate` return a simple user (e.g. random id/name). No auth. | Same as multiversity-ronit |
| **Express app** (optional) | CORS for frontend origins, `GET /health`. No version or document CRUD. | `multiversity-ronit/backend/src/app.js` minus version routes |

**Simplifications vs multiversity-ronit**:
- Do not integrate `documentSaver`, `onStateless`, or version/snapshot logic.
- Do not add version routes or controllers.
- Express can run in the same process as Hocuspocus (e.g. two ports) or be omitted initially; if omitted, only Hocuspocus runs.

---

## 4. Frontend Modules

| Module | Purpose | Reference |
|--------|---------|-----------|
| **App / Router** | Single route to the sheet editor (e.g. `/` or `/sheet/:id`). No DocumentList. | `multiversity-ronit/frontend/src/App.tsx` simplified (one route, no list) |
| **DocumentEditor (or SheetEditor)** | Create `Y.Doc`, connect `HocuspocusProvider` to backend WebSocket URL and room name, render main Editor. | `multiversity-ronit/frontend/src/components/DocumentEditor.tsx` |
| **Tiptap (main Editor)** | Use Tiptap with StarterKit, Table (with TableRow, TableHeader, TableCell), Collaboration (ydoc), CollaborationCaret (provider + user), CellReferenceExtension. Default content can be a table or minimal placeholder. | `multiversity-ronit/frontend/src/components/Tiptap.tsx` without VersionPreview, VersionSidebar, version hooks |
| **useEditor hooks** | Provider status, current user (name/color), online users. No version/save-to-API logic. | `multiversity-ronit/frontend/src/hooks/useEditor.ts` without `useVersionManagement` |
| **Cell reference utils** | `columnIndexToLetter`, `letterToColumnIndex`, `parseCellReference`, `getCurrentCellReference`. Optional: `generateColumnHeaderCSS` if not using DynamicTableStyles. | `multiversity-ronit/frontend/src/utils/cellReference.ts` |
| **CellReferenceExtension** | Tiptap extension adding `cellRef` attribute to tableCell/tableHeader (for consistency). | `multiversity-ronit/frontend/src/extensions/CellReferenceExtension.ts` |
| **CellReferenceDisplay** | Name Box: shows current cell reference (e.g. "B3") from editor selection. | `multiversity-ronit/frontend/src/components/CellReferenceDisplay.tsx` |
| **EditorToolbar** | Table toolbar: insert table, add/delete row/column (before/after). Optional: bold/italic. Name Box in toolbar; “Change name” for CollaborationCaret. No Version History or Save buttons. | `multiversity-ronit/frontend/src/components/EditorToolbar.tsx` without version/save |
| **DynamicTableStyles** | Injected CSS for spreadsheet look: column letters (A, B, C…) above first row, row numbers (1, 2, 3…) to the left, padding, borders, selected cell style. | `multiversity-ronit/frontend/src/components/DynamicTableStyles.tsx` |
| **OnlineUsers** | Show connection status and list of other users (from CollaborationCaret). | `multiversity-ronit/frontend/src/components/OnlineUsers.tsx` |
| **Collaboration cursor** | Custom cursor render (e.g. `createCollaborationCursor`) and user colors/names. | `multiversity-ronit/frontend/src/utils/cursor.ts` |

**Default content**: Either a small initial table (e.g. 3×3 with header row) or minimal placeholder; no version restore.

---

## 5. Data Flow

- **Connection**: Frontend creates `Y.Doc`, `HocuspocusProvider(url, roomName, document: ydoc)`. Provider syncs ydoc with Hocuspocus server.
- **Editing**: Tiptap binds to the same ydoc via `Collaboration.configure({ document: ydoc })`. Edits update ydoc and sync to all clients.
- **Presence**: CollaborationCaret uses the same provider; cursor and user name/color sync via awareness.
- **Cell reference**: On selection/transaction, `getCurrentCellReference(editor.state)` returns e.g. "B3"; CellReferenceDisplay shows it in the Name Box.

---

## 6. Technology Stack Summary

| Layer | Choice |
|-------|--------|
| Backend runtime | Node.js (LTS, e.g. 20+) |
| Collaboration server | @hocuspocus/server, Yjs |
| HTTP API (optional) | Express, CORS, health only |
| Frontend | React 18+, TypeScript, Vite |
| Editor | @tiptap/react, StarterKit, Table extensions, @tiptap/extension-collaboration, @tiptap/extension-collaboration-caret |
| Sync | @hocuspocus/provider, yjs |

---

## 7. Directory Layout (Target)

```
collaborative-spreadsheet-editor/
├── aidlc-docs/                    # All AI-DLC docs (unchanged)
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── server.js (or index.ts)   # Hocuspocus (+ optional Express)
│   │   └── app.js (optional)         # Express app, health route
│   └── ...
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── index.html
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/
│       │   ├── DocumentEditor.tsx (or SheetEditor.tsx)
│       │   ├── Tiptap.tsx (main editor)
│       │   ├── EditorToolbar.tsx
│       │   ├── CellReferenceDisplay.tsx
│       │   ├── DynamicTableStyles.tsx
│       │   └── OnlineUsers.tsx
│       ├── extensions/
│       │   └── CellReferenceExtension.ts
│       ├── hooks/
│       │   └── useEditor.ts
│       ├── utils/
│       │   ├── cellReference.ts
│       │   ├── cursor.ts
│       │   └── constants.ts
│       └── types/
│           └── editor.ts
└── README.md
```

---

## 8. Success Criteria for This Design

- Backend runs Hocuspocus (and optionally Express) in one process; frontend connects and syncs.
- Two browser windows on the same room see real-time edits and cursor presence.
- Spreadsheet visuals: column letters and row numbers visible; Name Box shows current cell (e.g. B3).
- Table toolbar: insert table, add/delete rows and columns; no version history or save-to-server.
