import React from "react";
import type { Editor } from "@tiptap/react";

import type { User } from "@/types/editor";

import CellReferenceDisplay from "./CellReferenceDisplay";

interface EditorToolbarProps {
  editor: Editor;
  currentUser: User;
  onChangeName: () => void;
}

const btn =
  "flex h-8 w-8 items-center justify-center rounded border border-gray-300 bg-white text-xs text-gray-700 transition-all hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed";
const btnActive = "border-blue-300 bg-blue-100 text-blue-700";

const EditorToolbar: React.FC<EditorToolbarProps> = ({
  editor,
  currentUser,
  onChangeName,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 p-3">
      <div className="flex flex-wrap items-center gap-1">
        {/* Optional: Bold / Italic */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`${btn} text-sm font-semibold ${editor.isActive("bold") ? btnActive : ""}`}
          title="Bold"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`${btn} text-sm font-semibold italic ${editor.isActive("italic") ? btnActive : ""}`}
          title="Italic"
        >
          I
        </button>

        <div className="mx-2 h-6 w-px bg-gray-300" aria-hidden />

        {/* Table controls */}
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          }
          className={btn}
          title="Insert Table"
        >
          ⊞
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addColumnBefore().run()}
          disabled={!editor.can().addColumnBefore()}
          className={btn}
          title="Add Column Before"
        >
          ⊏
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          disabled={!editor.can().addColumnAfter()}
          className={btn}
          title="Add Column After"
        >
          ⊐
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().deleteColumn().run()}
          disabled={!editor.can().deleteColumn()}
          className={btn}
          title="Delete Column"
        >
          ⊟
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addRowBefore().run()}
          disabled={!editor.can().addRowBefore()}
          className={btn}
          title="Add Row Before"
        >
          ⊤
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().addRowAfter().run()}
          disabled={!editor.can().addRowAfter()}
          className={btn}
          title="Add Row After"
        >
          ⊥
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().deleteRow().run()}
          disabled={!editor.can().deleteRow()}
          className={btn}
          title="Delete Row"
        >
          ⊝
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().deleteTable().run()}
          disabled={!editor.can().deleteTable()}
          className={`${btn} border-red-300 bg-red-50 text-red-700`}
          title="Delete Table"
        >
          🗑
        </button>
      </div>

      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5 text-gray-500">
          <span>Cell</span>
          <CellReferenceDisplay editor={editor} />
        </span>
        <button
          type="button"
          onClick={onChangeName}
          className="flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-1.5 text-sm hover:bg-gray-50"
          style={{ borderColor: currentUser.color }}
          title="Change display name"
        >
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: currentUser.color }}
            aria-hidden
          />
          Change name
        </button>
      </div>
    </div>
  );
};

export default EditorToolbar;
