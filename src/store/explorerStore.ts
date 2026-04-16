import { create } from "zustand";

export interface UndoEntry {
  docId: string;
  field: string;
  previousValue: any;
  newValue: any;
}

interface ExplorerState {
  collectionId: string | null;
  data: any[];
  schema: string[];
  
  // Undo/Redo tracking
  undoStack: UndoEntry[];

  // Selection
  selectedRows: Set<string>;
  lastSelectedIndex: number | null;

  // Actions
  initialize: (collectionId: string, initialData: any[], initialSchema: string[]) => void;
  appendData: (newData: any[], newSchemaFields?: string[]) => void;

  // Optimistic cell updates
  updateCellOptimistic: (docId: string, field: string, newValue: any, previousValue: any) => void;
  revertCellEdit: (docId: string, field: string, expectedCurrentValue: any, previousValue: any) => void;

  // Undo functionality
  popUndo: () => UndoEntry | null;

  // Deletion
  removeDocument: (docId: string) => void;
  removeMultipleDocuments: (docIds: string[]) => void;

  // Selection interactions
  toggleRowSelection: (docId: string, rowIndex: number, shiftKey: boolean) => void;
  toggleAllSelection: (allIds: string[]) => void;
  clearSelection: () => void;

  // Real-time synchronization
  upsertDocument: (docId: string, docData: any) => void;
}

export const useExplorerStore = create<ExplorerState>((set, get) => ({
  collectionId: null,
  data: [],
  schema: [],
  undoStack: [],
  selectedRows: new Set(),
  lastSelectedIndex: null,

  initialize: (collectionId, initialData, initialSchema) => {
    set({
      collectionId,
      data: initialData,
      schema: initialSchema,
      undoStack: [],
      selectedRows: new Set(),
      lastSelectedIndex: null,
    });
  },

  appendData: (newData, newSchemaFields = []) => {
    set((state) => {
      // Create a set of existing IDs for fast O(1) checking
      const existingIds = new Set(state.data.map(d => d.id));
      
      // Filter out any documents from newData that already exist in our state (prevents duplicates during streaming overlaps)
      const freshData = newData.filter(d => !existingIds.has(d.id));

      const mergedSchema = new Set([...state.schema, ...newSchemaFields]);
      
      return {
        data: [...state.data, ...freshData],
        schema: Array.from(mergedSchema),
      };
    });
  },

  updateCellOptimistic: (docId, field, newValue, previousValue) => {
    set((state) => {
      const newData = state.data.map((doc) => {
        if (doc.id === docId) {
          return { ...doc, [field]: newValue };
        }
        return doc;
      });

      // Keep only up to 20 undo entries
      const newUndoStack = [
        ...state.undoStack,
        { docId, field, newValue, previousValue },
      ].slice(-20);

      return { data: newData, undoStack: newUndoStack };
    });
  },

  revertCellEdit: (docId, field, expectedCurrentValue, previousValue) => {
    set((state) => {
      // Revert in data immediately
      const newData = state.data.map((doc) => {
        if (doc.id === docId) {
          return { ...doc, [field]: previousValue };
        }
        return doc;
      });

      // Remove from undo stack if it matches the last operation
      let newStack = [...state.undoStack];
      const lastOp = newStack[newStack.length - 1];
      if (
        lastOp &&
        lastOp.docId === docId &&
        lastOp.field === field &&
        lastOp.newValue === expectedCurrentValue
      ) {
        newStack.pop();
      }

      return { data: newData, undoStack: newStack };
    });
  },

  popUndo: () => {
    const { undoStack } = get();
    if (undoStack.length === 0) return null;
    const entry = undoStack[undoStack.length - 1];
    set((state) => ({ undoStack: state.undoStack.slice(0, -1) }));
    return entry;
  },

  removeDocument: (docId) => {
    set((state) => {
      const newSelected = new Set(state.selectedRows);
      newSelected.delete(docId);
      return {
        data: state.data.filter((doc) => doc.id !== docId),
        selectedRows: newSelected,
      };
    });
  },

  removeMultipleDocuments: (docIds) => {
    set((state) => {
      const idSet = new Set(docIds);
      const newSelected = new Set(state.selectedRows);
      docIds.forEach((id) => newSelected.delete(id));
      return {
        data: state.data.filter((doc) => !idSet.has(doc.id)),
        selectedRows: newSelected,
      };
    });
  },

  toggleRowSelection: (docId, rowIndex, shiftKey) => {
    set((state) => {
      const newSelected = new Set(state.selectedRows);
      
      if (shiftKey && state.lastSelectedIndex !== null) {
        // Shift range selection
        const { data, lastSelectedIndex } = state;
        const lo = Math.min(lastSelectedIndex, rowIndex);
        const hi = Math.max(lastSelectedIndex, rowIndex);
        for (let i = lo; i <= hi; i++) {
          if (data[i]) newSelected.add(data[i].id);
        }
      } else {
        // Standard toggle
        if (newSelected.has(docId)) {
          newSelected.delete(docId);
        } else {
          newSelected.add(docId);
        }
      }
      
      return { selectedRows: newSelected, lastSelectedIndex: rowIndex };
    });
  },

  toggleAllSelection: (allIds) => {
    set((state) => {
      const allSelected = allIds.length > 0 && allIds.every(id => state.selectedRows.has(id));
      if (allSelected) {
        return { selectedRows: new Set() };
      } else {
        return { selectedRows: new Set(allIds) };
      }
    });
  },

  clearSelection: () => {
    set({ selectedRows: new Set(), lastSelectedIndex: null });
  },

  upsertDocument: (docId, docData) => {
    set((state) => {
      const existingIndex = state.data.findIndex((doc) => doc.id === docId);
      const newData = [...state.data];
      
      const incomingDoc = { id: docId, ...docData };

      // Dynamic schema discovery from SSE payloads
      const newFields = Object.keys(docData);
      const mergedSchema = new Set([...state.schema, ...newFields]);

      if (existingIndex > -1) {
        newData[existingIndex] = incomingDoc;
      } else {
        newData.unshift(incomingDoc); // Prepend new docs by default from streaming
      }

      return { data: newData, schema: Array.from(mergedSchema) };
    });
  }
}));
