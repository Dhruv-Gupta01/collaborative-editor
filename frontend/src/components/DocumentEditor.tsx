import React, { useEffect, useState } from "react";
import { HocuspocusProvider } from "@hocuspocus/provider";
import { useParams } from "react-router-dom";
import * as Y from "yjs";

import Editor from "./Editor";
import { COLLAB_WS_URL } from "@/utils/constants";

const DocumentEditor: React.FC = () => {
  const { documentId } = useParams<{ documentId?: string }>();
  const room = documentId ?? "sheet";

  const [ydoc] = useState(() => new Y.Doc());
  const [provider, setProvider] = useState<HocuspocusProvider | null>(null);

  useEffect(() => {
    const hocuspocusProvider = new HocuspocusProvider({
      url: COLLAB_WS_URL,
      name: room,
      document: ydoc,
    });

    hocuspocusProvider.on("connect", () => {
      console.log("Hocuspocus connected");
    });
    hocuspocusProvider.on("disconnect", () => {
      console.log("Hocuspocus disconnected");
    });

    setProvider(hocuspocusProvider);

    return () => {
      hocuspocusProvider.destroy();
    };
  }, [ydoc, room]);

  if (!provider) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-lg text-gray-600">
          Connecting to collaboration server…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto w-full max-w-6xl px-4">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          Collaborative Spreadsheet Editor
        </h1>
        <Editor ydoc={ydoc} provider={provider} room={room} />
      </div>
    </div>
  );
};

export default DocumentEditor;
