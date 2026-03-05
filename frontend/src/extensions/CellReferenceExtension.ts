import { Extension } from "@tiptap/core";

export const CellReferenceExtension = Extension.create({
  name: "cellReference",

  addGlobalAttributes() {
    return [
      {
        types: ["tableCell", "tableHeader"],
        attributes: {
          cellRef: {
            default: null,
            rendered: false,
          },
        },
      },
    ];
  },
});
