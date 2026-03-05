# Code Generation Plan – Collaborative Spreadsheet-Like Rich Text Editor

## Stepwise Implementation

**Policy**: Implement **one step at a time**. After each step:
1. **Verify** the checklist for that step (run commands, open in browser if applicable).
2. **Confirm** with the user (or self-check) that everything up to that step works.
3. Only then proceed to the next step.

Each step includes a **Verify** subsection describing how to test that step before moving on.

---

## Unit Context

- **Unit Name**: Collaborative spreadsheet editor (backend + frontend)
- **Stories / Behaviors Covered**:
  - Real-time collaborative editing with cursor presence (Yjs + Hocuspocus + CollaborationCaret).
  - Spreadsheet visuals: column letters (A, B, C…), row numbers (1, 2, 3…) via CSS.
  - Cell reference display (Name Box) showing current cell e.g. "B3".
  - Table toolbar: insert table, add/delete rows and columns.
- **Reference Implementation**: `multiversity-ronit/` in this workspace (working baseline). Reuse patterns; omit version history, document list, and persistence.
- **Dependencies**: Backend (Hocuspocus, optional Express); Frontend (React, Vite, Tiptap, Yjs, HocuspocusProvider).

---

## Step 1: Backend – Project and Hocuspocus Server

- [x] Create `backend/` at project root with `package.json` (Node 20+, `"type": "module"`).
- [x] Add dependencies: `@hocuspocus/server`, `yjs`, `express`, `cors`.
- [x] Implement `backend/src/server.js`: configure Hocuspocus with `onAuthenticate` returning a simple user (e.g. random id/name). Do **not** add `onStateless`, `documentSaver`, or `onLoadDocument` persistence. Optionally start Express in the same process (e.g. port 3001) with CORS and `GET /health`. Align with `multiversity-ronit/backend/src/server.js` and `app.js`, minus version/save logic.
- [x] Add npm scripts: `start`, `dev` (nodemon). Ensure one process runs both Hocuspocus (e.g. port 1234) and Express (e.g. 3001) if Express is used.

**Verify (Step 1)**  
- From project root: `cd collaborative-spreadsheet-editor/backend && npm install && npm run dev` (or `npm start`).  
- Backend should start without errors; console should show Hocuspocus WebSocket server (e.g. `ws://localhost:1234`) and optionally Express (e.g. `http://localhost:3001`).  
- Optional: `curl http://localhost:3001/health` returns 200 if Express is used.

---

## Step 2: Frontend – Scaffold (Vite + React + TypeScript)

- [x] Create `frontend/` with Vite + React + TypeScript. Use `package.json` and configs aligned with `multiversity-ronit/frontend` (vite.config.ts, tsconfig, path alias e.g. `@/`).
- [x] Add dependencies: `react`, `react-dom`, `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-table`, `@tiptap/extension-table-cell`, `@tiptap/extension-table-header`, `@tiptap/extension-table-row`, `@tiptap/extension-collaboration`, `@tiptap/extension-collaboration-caret`, `@hocuspocus/provider`, `yjs`, `react-router-dom`, `lucide-react` (or similar). DevDependencies: TypeScript, Vite, React types, ESLint/Prettier as in reference.
- [x] Entry: `index.html` → `src/main.tsx`. `main.tsx` renders React app into root; `App.tsx` defines a single route (e.g. `/` or `/sheet/:id`) that renders the sheet editor. No document list.

**Verify (Step 2)**  
- `cd frontend && npm install && npm run dev`. Dev server starts; opening the app in browser shows the single route (e.g. placeholder or “Connecting…”). `npm run build` succeeds.

---

## Step 3: Frontend – Editor Page and Yjs Provider

- [x] Implement a **DocumentEditor** (or **SheetEditor**) component: get room id from route (e.g. `useParams`) or use fixed room name (e.g. `"sheet"`). Create `Y.Doc()` in state; in `useEffect`, instantiate `HocuspocusProvider` with backend WebSocket URL (e.g. `ws://localhost:1234`), room name, and `document: ydoc`. Cleanup provider on unmount. While provider is null, show “Connecting…”.
- [x] When provider and ydoc are ready, render the main Tiptap editor component and pass `ydoc`, `provider`, and `room`. Match pattern from `multiversity-ronit/frontend/src/components/DocumentEditor.tsx`.

**Verify (Step 3)**  
- Backend running. Open frontend; “Connecting…” should be replaced by the editor once provider connects. Browser console has no WebSocket errors. (Editor may be minimal until Step 4.)

---

## Step 4: Frontend – Tiptap Editor and Extensions

- [x] Implement main **Editor** component (e.g. `Tiptap.tsx`): receives `ydoc`, `provider`, `room`. Use `useEditor` with extensions: StarterKit (undoRedo: false), Table (resizable), TableRow, TableHeader, TableCell, Collaboration (document: ydoc), CollaborationCaret (provider, user, custom cursor render), **CellReferenceExtension**. No VersionPreview, VersionSidebar, or version-related hooks.
- [x] On provider `synced`, if editor is empty, set default content (e.g. minimal table or placeholder) from a constant. Use `defaultContent` in `utils/constants.ts` (e.g. one small table with header row).
- [x] Add **CellReferenceExtension** (Tiptap extension): add global attribute `cellRef` for `tableCell` / `tableHeader`; can be minimal (no decoration). Copy pattern from `multiversity-ronit/frontend/src/extensions/CellReferenceExtension.ts`.

**Verify (Step 4)**  
- Editor renders with a table (or placeholder). Typing in one tab syncs to a second tab (same room). No console errors. (Name Box and toolbar can be minimal until later steps.)

---

## Step 5: Frontend – Hooks (User and Presence Only)

- [x] Implement **useEditor** hooks: `useProviderStatus`, `useCurrentUser`, `useOnlineUsers`. Omit any version/save/API logic. Current user: random name/color (or from localStorage); `setName` to update and sync to CollaborationCaret. Online users derived from `editor.storage.collaborationCaret?.users`. Align with `multiversity-ronit/frontend/src/hooks/useEditor.ts` without `useVersionManagement`.
- [ ] Ensure editor’s CollaborationCaret user is updated when `currentUser` changes (`editor.chain().focus().updateUser(currentUser).run()`).  
- [x] Ensure editor’s CollaborationCaret user is updated when `currentUser` changes (implemented in Editor via useEffect).

**Verify (Step 5)**  
- In two tabs: each shows a user name/color; second tab shows the first tab’s cursor. “Change name” updates the label; connection status is visible.

---

## Step 6: Frontend – Cell Reference and Name Box

- [x] Add **cellReference** utils: `columnIndexToLetter`, `letterToColumnIndex`, `parseCellReference`, `getCurrentCellReference(state)`. Reuse logic from `multiversity-ronit/frontend/src/utils/cellReference.ts`.
- [x] Add **CellReferenceDisplay** component: subscribe to editor `selectionUpdate` and `transaction`; display `getCurrentCellReference(editor.state)` (e.g. "B3") in a small Name Box style div. Hide when no cell selected. Align with `multiversity-ronit/frontend/src/components/CellReferenceDisplay.tsx`.

**Verify (Step 6)**  
- Click into different table cells; Name Box updates (e.g. A1, B2, C3). Clicking outside table hides or clears the display as designed.

---

## Step 7: Frontend – Table Toolbar and Spreadsheet Styling

- [x] Implement **EditorToolbar**: Table controls – Insert table, Add column before/after, Delete column, Add row before/after, Delete row. Optional: Bold/Italic. Include **CellReferenceDisplay** and a “Change name” button for presence. **Do not** add Version History or Save buttons. Use Tiptap commands: `insertTable`, `addColumnBefore`, `addColumnAfter`, `deleteColumn`, `addRowBefore`, `addRowAfter`, `deleteRow`. Align with `multiversity-ronit/frontend/src/components/EditorToolbar.tsx` minus version/save.
- [x] Implement **DynamicTableStyles** component: inject a `<style>` tag with CSS for spreadsheet look – ProseMirror padding for row/column headers, row numbers (e.g. `counter-increment`) on the left, column letters (A, B, C…) above first row only, borders, selected cell style. Support a `maxColumns` prop. Align with `multiversity-ronit/frontend/src/components/DynamicTableStyles.tsx` (column letters can use same nth-child pattern; ensure first row shows letters, content rows do not).

**Verify (Step 7)**  
- Toolbar buttons insert/delete rows and columns; changes sync to other tab. Spreadsheet visuals: column letters (A, B, C…) and row numbers (1, 2, 3…) visible; selected cell highlighted.

---

## Step 8: Frontend – Presence and Cursor

- [ ] Add **OnlineUsers** component: show connection status and list of other users (from `useOnlineUsers`). Align with `multiversity-ronit/frontend/src/components/OnlineUsers.tsx`.
- [ ] Add **createCollaborationCursor** in `utils/cursor.ts`: given `User` (name, color), return a DOM element for the caret and label. Use in CollaborationCaret `render` option. Align with `multiversity-ronit/frontend/src/utils/cursor.ts`.

**Verify (Step 8)**  
- Online users list and connection status display correctly. Remote cursors show name label and color. (May be covered by Step 5; confirm both tabs show each other.)

---

## Step 9: Frontend – Types and Constants

- [ ] Define **types**: `User` (name, color), `EditorProps` (ydoc, provider, room). Omit Version/VersionDiff/CellInfo/CellChange if not needed. Align with `multiversity-ronit/frontend/src/types/editor.ts` subset.
- [ ] Add **constants**: default editor content (e.g. one table or placeholder), optional user colors/names for random assignation. Align with `multiversity-ronit/frontend/src/utils/constants.ts` (no version-specific content).

**Verify (Step 9)**  
- TypeScript compiles without type errors. (Usually done as part of earlier steps; re-run `npm run build`.)

---

## Step 10: Integration and Default Content

- [ ] Wire App route to DocumentEditor; ensure backend URL (and optional API URL) are configurable (env or constant). Default: WebSocket `ws://localhost:1234`, room from path or `"sheet"`.
- [ ] Set **defaultContent** so that when the document is empty after sync, the editor shows a small table (e.g. 3×3 with header row) or clear placeholder. No version restore.

**Verify (Step 10)**  
- New room (or first load) shows default table. URL/room change connects to correct document. Config (WS URL) is easy to change.

---

## Step 11: README and Scripts

- [ ] Add **README.md** at project root: describe backend (Hocuspocus + optional Express) and frontend (React + Vite + Tiptap). How to run: `backend`: `npm install` + `npm run dev` (or `start`); `frontend`: `npm install` + `npm run dev`. Optional: single-command to run both (e.g. `concurrently` or manual two terminals). No version history or persistence described.
- [ ] Ensure backend and frontend each have correct `.gitignore` (node_modules, dist, env files as needed).

**Verify (Step 11)**  
- New developer can follow README to install and run backend and frontend. `.gitignore` excludes build artifacts and dependencies.

---

## Step 12: Manual Verification and Tests (Post–Code Generation)

- [ ] **Build**: Backend starts without errors; frontend `npm run build` succeeds.
- [ ] **Collaboration**: Open app in two browser tabs (same room). Type in one; confirm the other updates in real time. Confirm remote cursor and name appear.
- [ ] **Name Box**: Click into different cells; confirm CellReferenceDisplay shows correct cell reference (e.g. A1, B3).
- [ ] **Toolbar**: Use insert table, add/delete row, add/delete column; confirm table updates and syncs to the other tab.
- [ ] **Spreadsheet visuals**: Confirm column letters and row numbers are visible and match the grid.
- [ ] Optional: Add a minimal unit test for `cellReference` utils (e.g. `columnIndexToLetter`, `getCurrentCellReference` with a mock state) in `frontend/src/utils/` or `frontend/src/test/`.

---

## Traceability

- Application design: `aidlc-docs/inception/application-design/application-design.md`.
- Requirements: `aidlc-docs/inception/requirements/requirements.md`.
- After code generation, mark each step checkbox `[x]` for completed steps and run Build and Test stage to produce build/test instructions.
