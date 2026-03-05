import React, { useEffect, useRef } from "react";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCaret from "@tiptap/extension-collaboration-caret";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";

import { CellReferenceExtension } from "@/extensions/CellReferenceExtension";
import { useCurrentUser, useOnlineUsers, useProviderStatus } from "@/hooks/useEditor";
import type { EditorProps } from "@/types/editor";
import { defaultContent } from "@/utils/constants";
import { createCollaborationCursor } from "@/utils/cursor";

import DynamicTableStyles from "./DynamicTableStyles";
import EditorToolbar from "./EditorToolbar";

const PLACEHOLDER_USER = { name: "…", color: "#94a3b8" };

const Editor: React.FC<EditorProps> = ({ ydoc, provider, room }) => {
  const status = useProviderStatus(provider);

  const hasSetDefaultContent = useRef(false);

  const editor = useEditor({
    onCreate: ({ editor: currentEditor }) => {
      provider.on("synced", () => {
        if (hasSetDefaultContent.current) return;
        const isEmpty = currentEditor.isEmpty;
        let hasTable = false;
        currentEditor.state.doc.descendants((node) => {
          if (node.type.name === "table") hasTable = true;
        });
        if (isEmpty && !hasTable) {
          currentEditor.commands.setContent(defaultContent);
          hasSetDefaultContent.current = true;
        } else if (hasTable || !isEmpty) {
          hasSetDefaultContent.current = true;
        }
      });
    },
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Collaboration.extend().configure({ document: ydoc }),
      CollaborationCaret.configure({
        provider,
        user: PLACEHOLDER_USER,
        render: createCollaborationCursor,
      }),
      CellReferenceExtension,
    ],
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[400px]",
      },
    },
  });

  const { currentUser, setName } = useCurrentUser(editor);
  const onlineUsers = useOnlineUsers(editor, currentUser);

  useEffect(() => {
    if (editor && currentUser) {
      editor.chain().focus().updateUser(currentUser).run();
    }
  }, [editor, currentUser]);

  if (!editor) {
    return null;
  }

  return (
    <div className="space-y-0 min-w-0 overflow-hidden">
      <DynamicTableStyles maxColumns={100} />

      {/* Status + online count */}
      <div className="flex flex-wrap items-center gap-3 rounded-t-lg border border-b-0 border-gray-200 bg-gray-50 px-3 py-2 text-sm">
        <span
          className={`font-medium ${
            status === "connected" ? "text-green-600" : status === "disconnected" ? "text-red-600" : "text-amber-600"
          }`}
        >
          {status === "connected" ? "● Connected" : status === "disconnected" ? "● Disconnected" : "● Connecting…"}
        </span>
        {onlineUsers.length > 0 && (
          <>
            <span className="text-gray-500">|</span>
            <span className="text-gray-600">
              {onlineUsers.length} other{onlineUsers.length !== 1 ? "s" : ""} online
            </span>
          </>
        )}
      </div>

      <EditorToolbar editor={editor} currentUser={currentUser} onChangeName={setName} />

      <div className="rounded-b-lg border border-gray-200 bg-white shadow-sm overflow-x-auto min-w-0 pt-14">
        <EditorContent
          editor={editor}
          className="[&_.ProseMirror]:min-h-[400px] [&_.ProseMirror]:p-4 [&_.ProseMirror]:outline-none [&_.ProseMirror_table]:border-collapse [&_.ProseMirror_table]:w-full [&_.ProseMirror_td]:border [&_.ProseMirror_td]:border-gray-300 [&_.ProseMirror_td]:p-2 [&_.ProseMirror_th]:border [&_.ProseMirror_th]:border-gray-300 [&_.ProseMirror_th]:bg-gray-50 [&_.ProseMirror_th]:p-2 [&_.ProseMirror_th]:font-semibold [&_.ProseMirror_.selectedCell]:bg-blue-100"
        />
      </div>
    </div>
  );
};

export default Editor;
