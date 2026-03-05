import React, { useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";

import { getCurrentCellReference } from "@/utils/cellReference";

interface CellReferenceDisplayProps {
  editor: Editor | null;
}

const CellReferenceDisplay: React.FC<CellReferenceDisplayProps> = ({ editor }) => {
  const [currentCellRef, setCurrentCellRef] = useState<string | null>(null);

  useEffect(() => {
    if (!editor) return;

    const updateCellRef = () => {
      const cellRef = getCurrentCellReference(editor.state);
      setCurrentCellRef(cellRef);
    };

    editor.on("selectionUpdate", updateCellRef);
    editor.on("transaction", updateCellRef);
    updateCellRef();

    return () => {
      editor.off("selectionUpdate", updateCellRef);
      editor.off("transaction", updateCellRef);
    };
  }, [editor]);

  if (!currentCellRef) {
    return (
      <span className="rounded border border-gray-200 bg-gray-100 px-2 py-1 font-mono text-xs text-gray-400">
        —
      </span>
    );
  }

  return (
    <span
      className="cell-reference-display rounded border border-gray-300 bg-gray-50 px-2 py-1 font-mono text-sm font-semibold text-gray-700"
      title="Current cell"
    >
      {currentCellRef}
    </span>
  );
};

export default CellReferenceDisplay;
