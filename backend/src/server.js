import { Server } from "@hocuspocus/server";
import express from "express";
import cors from "cors";

const HOCUSPOCUS_PORT = Number(process.env.HOCUSPOCUS_PORT) || 1234;
const API_PORT = Number(process.env.API_PORT) || 3001;

// -----------------------------------------------------------------------------
// Hocuspocus (Yjs collaboration over WebSocket)
// -----------------------------------------------------------------------------
const hocuspocusServer = Server.configure({
  port: HOCUSPOCUS_PORT,

  async onAuthenticate() {
    return {
      user: {
        id: Math.random().toString(36).slice(2, 11),
        name: `User ${Math.floor(Math.random() * 1000)}`,
      },
    };
  },

  async onLoadDocument() {
    return null; // in-memory only; no persistence
  },
});

// -----------------------------------------------------------------------------
// Express (health / optional config)
// -----------------------------------------------------------------------------
const app = express();
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "collaborative-spreadsheet-editor" });
});

// -----------------------------------------------------------------------------
// Start both in one process
// -----------------------------------------------------------------------------
hocuspocusServer.listen().then(() => {
  console.log(`🚀 Hocuspocus WebSocket server: ws://localhost:${HOCUSPOCUS_PORT}`);
});

app.listen(API_PORT, () => {
  console.log(`🚀 Express API server: http://localhost:${API_PORT} (e.g. GET /health)`);
});
