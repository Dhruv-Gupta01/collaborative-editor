import type { HocuspocusProvider } from "@hocuspocus/provider";
import type * as Y from "yjs";

export interface User {
  name: string;
  color: string;
}

export interface EditorProps {
  ydoc: Y.Doc;
  provider: HocuspocusProvider;
  room: string;
}
