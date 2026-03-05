# Collaborative Spreadsheet Editor

A real-time collaborative spreadsheet-like rich text editor built with **Tiptap**, **Yjs**, and **Hocuspocus**. Multiple users can edit the same sheet at once with live cursor presence, spreadsheet-style column letters and row numbers, a cell reference (Name Box), and table toolbar actions.

## Tech Stack

| Layer   | Stack |
|--------|--------|
| Backend | Node.js (LTS), [Hocuspocus](https://github.com/ueberdosis/hocuspocus) (Yjs over WebSocket), Express |
| Frontend | React 18, TypeScript, Vite, [Tiptap](https://tiptap.dev/) (Table, Collaboration, CollaborationCaret), [Yjs](https://yjs.dev/), [Hocuspocus Provider](https://github.com/ueberdosis/hocuspocus) |

## Features

- **Real-time collaboration** – Edits and cursor positions sync across all connected clients.
- **Spreadsheet visuals** – Column letters (A, B, C, …) and row numbers (1, 2, 3, …) via CSS.
- **Cell reference (Name Box)** – Shows the current cell (e.g. `B3`) when the selection is in a table cell.
- **Table toolbar** – Insert table; add/delete rows and columns; optional Bold/Italic.
- **Presence** – Connection status, “Change name”, and list of other users online.

**Out of scope for this version:** version history, cell change tracking, persistence to a database, formulas.

## Prerequisites

- **Node.js** 20+ (LTS)
- **npm** (or yarn/pnpm)

## Quick Start

### 1. Backend (Hocuspocus + Express)

```bash
cd collaborative-spreadsheet-editor/backend
npm install
npm run dev
```

- WebSocket server: `ws://localhost:1234`
- HTTP API (e.g. health): `http://localhost:3001`  
- Health check: `curl http://localhost:3001/health`

### 2. Frontend (React + Vite)

In a **second terminal**:

```bash
cd collaborative-spreadsheet-editor/frontend
npm install
npm run dev
```

- Open the URL shown (e.g. `http://localhost:5173`).
- Use `/` or `/sheet` (or `/sheet/:documentId`) to open the editor.

### 3. Try collaboration

- Open the same URL in two browser tabs (or two browsers).
- Type in one tab; changes and cursors appear in the other.

## Scripts

### Backend (`backend/`)

| Command     | Description              |
|------------|--------------------------|
| `npm start` | Run server (production)  |
| `npm run dev` | Run with nodemon (restart on change) |

### Frontend (`frontend/`)

| Command        | Description           |
|----------------|-----------------------|
| `npm run dev`  | Start Vite dev server |
| `npm run build`| TypeScript + production build |
| `npm run preview` | Serve production build locally |
| `npm run type-check` | Type-check only (no build) |

## Configuration

- **Backend**
  - `HOCUSPOCUS_PORT` – WebSocket port (default: `1234`)
  - `API_PORT` – Express port (default: `3001`)
- **Frontend**
  - WebSocket URL is set in `frontend/src/utils/constants.ts` (`COLLAB_WS_URL`, default: `ws://localhost:1234`). Change it if the backend runs elsewhere.

## Project Structure

```
collaborative-spreadsheet-editor/
├── backend/
│   ├── src/
│   │   └── server.js    # Hocuspocus + Express
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Editor, DocumentEditor, Toolbar, etc.
│   │   ├── extensions/   # CellReferenceExtension
│   │   ├── hooks/        # useEditor (provider, user, online users)
│   │   ├── utils/        # cellReference, cursor, constants
│   │   └── types/
│   └── package.json
├── aidlc-docs/          # AI-DLC workflow docs (requirements, plans)
└── README.md
```

## License

Use and modify as needed for your project.
