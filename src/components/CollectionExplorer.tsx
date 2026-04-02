"use client";

import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
  type ColumnFiltersState,
  type ColumnSizingState,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Filter,
  Type,
  Hash,
  Braces,
  Database,
  X,
  Plus,
  Trash2,
  Download,
  Undo2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

// ─── Types ───────────────────────────────────────────────────────────────────

interface CollectionExplorerProps {
  collectionId: string;
}

interface UndoEntry {
  docId: string;
  field: string;
  previousValue: any;
  newValue: any;
}

const columnHelper = createColumnHelper<any>();

// ─── JSON Inspector Modal ────────────────────────────────────────────────────

const JsonModal = ({
  isOpen,
  onClose,
  data,
  title,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  title: string;
}) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.25)",
            backdropFilter: "blur(4px)",
            zIndex: 50,
          }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -16 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          style={{
            position: "fixed",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: "100%",
            maxWidth: 640,
            maxHeight: "80vh",
            backgroundColor: "#fff",
            borderRadius: 20,
            boxShadow: "0 24px 64px rgba(0,0,0,0.14)",
            zIndex: 51,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              padding: "20px 24px",
              borderBottom: "1px solid #e8e8e8",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  padding: 8,
                  borderRadius: 10,
                  backgroundColor: "rgba(0,122,255,0.1)",
                  color: "#007AFF",
                  display: "flex",
                }}
              >
                <Braces size={18} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h3>
            </div>
            <button
              onClick={onClose}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                color: "#999",
              }}
            >
              <X size={18} />
            </button>
          </div>
          <div style={{ padding: 24, overflow: "auto", backgroundColor: "#f8f8f8" }}>
            <pre
              style={{
                fontSize: 13,
                fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                color: "#444",
                lineHeight: 1.7,
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

// ─── Editable Cell ────────────────────────────────────────────────────────────

const EditableCell = ({
  value: initialValue,
  row,
  column,
  collectionId,
  onUpdate,
  onViewComplex,
  fieldType,
}: {
  value: any;
  row: any;
  column: any;
  collectionId: string;
  onUpdate: (val: any, previousValue: any) => void;
  onViewComplex: (val: any, label: string) => void;
  fieldType: "boolean" | "number" | "string" | "object" | "null";
}) => {
  const [value, setValue] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const commitEdit = async (newVal: any) => {
    setIsEditing(false);
    if (newVal === initialValue) return;
    // ── Optimistic update: set local state immediately ──
    const prev = initialValue;
    onUpdate(newVal, prev);
    setIsSaving(true);
    try {
      const res = await fetch(
        `/api/documents/${collectionId}/${row.original.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [column.id]: newVal }),
        }
      );
      if (!res.ok) throw new Error("Update failed");
    } catch (err) {
      console.error(err);
      // Revert on failure
      setValue(initialValue);
      onUpdate(prev, newVal);
    } finally {
      setIsSaving(false);
    }
  };

  const onBlur = () => commitEdit(value);

  // ── Boolean: click-to-toggle, no edit state needed ──
  if (fieldType === "boolean" || typeof value === "boolean") {
    const boolVal = Boolean(value);
    return (
      <button
        onClick={async () => {
          const newVal = !boolVal;
          const prev = boolVal;
          onUpdate(newVal, prev);
          await fetch(`/api/documents/${collectionId}/${row.original.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ [column.id]: newVal }),
          });
        }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 12px 4px 8px",
          borderRadius: 999,
          border: "none",
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "all 0.15s",
          ...(boolVal
            ? { backgroundColor: "#ecfdf5", color: "#059669", boxShadow: "inset 0 0 0 1px rgba(5,150,105,0.2)" }
            : { backgroundColor: "#f5f5f5", color: "#777", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)" }),
        }}
        title="Click to toggle"
      >
        {boolVal ? <ToggleRight size={14} /> : <ToggleLeft size={14} style={{ opacity: 0.5 }} />}
        {boolVal ? "True" : "False"}
      </button>
    );
  }

  // ── Complex object: show inspector button ──
  if (typeof value === "object" && value !== null) {
    return (
      <button
        onClick={() => onViewComplex(value, column.id)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px",
          borderRadius: 8,
          border: "1px solid #e8e8e8",
          backgroundColor: "#f8f8f8",
          color: "#888",
          fontSize: 12,
          fontWeight: 500,
          cursor: "pointer",
          transition: "all 0.15s",
          fontFamily: "inherit",
        }}
      >
        <Braces size={13} />
        <span>View Map</span>
      </button>
    );
  }

  // ── Null / undefined ──
  if (value === null || value === undefined) {
    return (
      <span
        onClick={() => setIsEditing(true)}
        style={{ color: "#ccc", fontStyle: "italic", fontSize: 13, cursor: "text" }}
      >
        null
      </span>
    );
  }

  // ── Editable (number or string) ──
  if (isEditing) {
    return (
      <input
        autoFocus
        type={fieldType === "number" ? "number" : "text"}
        value={value ?? ""}
        onChange={(e) =>
          setValue(fieldType === "number" ? parseFloat(e.target.value) : e.target.value)
        }
        onBlur={onBlur}
        onKeyDown={(e) => {
          const parentCell = e.currentTarget.closest("td") as HTMLElement;
          if (e.key === "Enter") {
            onBlur();
            setTimeout(() => parentCell?.focus(), 0);
          }
          if (e.key === "Escape") { 
            setValue(initialValue); 
            setIsEditing(false); 
            setTimeout(() => parentCell?.focus(), 0);
          }
        }}
        style={{
          width: "100%",
          height: 36,
          padding: fieldType === "number" ? "0 12px" : "0 12px",
          border: "2px solid #007AFF",
          borderRadius: 8,
          fontSize: 14,
          outline: "none",
          backgroundColor: "#fff",
          boxShadow: "0 0 0 3px rgba(0,122,255,0.15)",
          fontFamily: "inherit",
          textAlign: fieldType === "number" ? "right" : "left",
        }}
      />
    );
  }

  return (
    <div
      onDoubleClick={() => setIsEditing(true)}
      data-edit-trigger="true"
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        cursor: "text",
        opacity: isSaving ? 0.4 : 1,
        transition: "opacity 0.2s",
        justifyContent: fieldType === "number" ? "flex-end" : "flex-start",
      }}
    >
      <span
        style={{
          fontSize: 14,
          color: fieldType === "number" ? "#374151" : "#1d1d1f",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          maxWidth: 280,
          display: "block",
          fontVariantNumeric: fieldType === "number" ? "tabular-nums" : undefined,
        }}
      >
        {String(value)}
      </span>
    </div>
  );
};

// ─── Infer field type from schema data ────────────────────────────────────────
function inferFieldType(data: any[], field: string): "boolean" | "number" | "string" | "object" | "null" {
  for (const row of data) {
    const val = row[field];
    if (val === null || val === undefined) continue;
    if (typeof val === "boolean") return "boolean";
    if (typeof val === "number") return "number";
    if (typeof val === "object") return "object";
    return "string";
  }
  return "string";
}

// ─── Export helpers ───────────────────────────────────────────────────────────
function exportAsCSV(rows: any[], schema: string[], collectionId: string) {
  const headers = ["id", ...schema.filter((k) => k !== "id")];
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h];
          if (val === null || val === undefined) return "";
          if (typeof val === "object") return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
          const str = String(val);
          return str.includes(",") || str.includes('"') || str.includes("\n")
            ? `"${str.replace(/"/g, '""')}"`
            : str;
        })
        .join(",")
    ),
  ].join("\n");
  downloadFile(csv, `${collectionId}.csv`, "text/csv");
}

function exportAsJSON(rows: any[], collectionId: string) {
  const json = JSON.stringify(rows, null, 2);
  downloadFile(json, `${collectionId}.json`, "application/json");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CollectionExplorer({ collectionId }: CollectionExplorerProps) {
  const [data, setData] = useState<any[]>([]);
  const [schema, setSchema] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeJson, setActiveJson] = useState<{ data: any; label: string } | null>(null);

  // ── Sort, Filter, Undo, Column sizing ──
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(() => {
    try {
      const stored = localStorage.getItem(`col-sizing-${collectionId}`);
      return stored ? JSON.parse(stored) : {};
    } catch { return {}; }
  });

  // ── Export dropdown ──
  const [showExport, setShowExport] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  // Close export dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setShowExport(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/documents/${collectionId}`);
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      setData(result.documents || []);
      setSchema(result.schema || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [collectionId]);

  // ── Undo: Cmd+Z / Ctrl+Z ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "z" && undoStack.length > 0) {
        e.preventDefault();
        const last = undoStack[undoStack.length - 1];
        // Revert: set local state and call API with previous value
        setData((old) =>
          old.map((row) =>
            row.id === last.docId ? { ...row, [last.field]: last.previousValue } : row
          )
        );
        setUndoStack((s) => s.slice(0, -1));
        fetch(`/api/documents/${collectionId}/${last.docId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [last.field]: last.previousValue }),
        });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undoStack, collectionId]);

  const handleAddDocument = async () => {
    setIsCreating(true);
    try {
      const res = await fetch(`/api/documents/${collectionId}`, { method: "POST" });
      const result = await res.json();
      if (result.error) throw new Error(result.error);
      await fetchData();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/documents/${collectionId}/${docId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setData((prev) => prev.filter((d) => d.id !== docId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Optimistic update: called immediately before API call
  const updateData = useCallback(
    (rowIndex: number, columnId: string, newValue: any, previousValue: any) => {
      setData((old) =>
        old.map((row, i) => (i === rowIndex ? { ...old[rowIndex]!, [columnId]: newValue } : row))
      );
      // Push to undo stack (cap at 20)
      setUndoStack((s) => [
        ...s.slice(-19),
        { docId: data[rowIndex]?.id, field: columnId, previousValue, newValue },
      ]);
    },
    [data]
  );

  // Infer types from actual data
  const fieldTypes = useMemo(() => {
    const types: Record<string, "boolean" | "number" | "string" | "object" | "null"> = {};
    for (const key of schema) {
      types[key] = inferFieldType(data, key);
    }
    return types;
  }, [schema, data]);

  const columns = useMemo(() => {
    const baseColumns = [
      columnHelper.accessor("id", {
        header: () => (
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Hash size={12} />
            <span>ID</span>
          </span>
        ),
        cell: (info) => (
          <span
            style={{
              fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
              fontSize: 12,
              color: "#007AFF",
              fontWeight: 600,
            }}
          >
            {info.getValue()}
          </span>
        ),
        enableSorting: true,
      }),
    ];

    const dynamicColumns = schema
      .filter((k) => k !== "id")
      .map((key) =>
        columnHelper.accessor(key, {
          header: () => (
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {fieldTypes[key] === "number" ? (
                <Hash size={12} />
              ) : fieldTypes[key] === "boolean" ? (
                <ToggleRight size={12} />
              ) : fieldTypes[key] === "object" ? (
                <Braces size={12} />
              ) : (
                <Type size={12} />
              )}
              <span>{key}</span>
            </span>
          ),
          cell: (info) => (
            <EditableCell
              value={info.getValue()}
              row={info.row}
              column={info.column}
              collectionId={collectionId}
              fieldType={fieldTypes[key] ?? "string"}
              onUpdate={(val, prev) => updateData(info.row.index, info.column.id, val, prev)}
              onViewComplex={(val, label) => setActiveJson({ data: val, label })}
            />
          ),
          enableSorting: true,
          sortingFn: "alphanumeric",
        })
      );

    const actionColumn = [
      columnHelper.display({
        id: "actions",
        header: () => null,
        cell: (info) => (
          <button
            onClick={() => handleDeleteDocument(info.row.original.id)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: 8,
              border: "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              color: "#ccc",
              opacity: 0,
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#fef2f2";
              e.currentTarget.style.color = "#ef4444";
              e.currentTarget.style.opacity = "1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#ccc";
              e.currentTarget.style.opacity = "0";
            }}
          >
            <Trash2 size={15} />
          </button>
        ),
        enableSorting: false,
      }),
    ];

    return [...baseColumns, ...dynamicColumns, ...actionColumn];
  }, [schema, collectionId, fieldTypes, updateData]);

  const table = useReactTable({
    data,
    columns,
    columnResizeMode: "onChange",
    state: { sorting, globalFilter, columnSizing },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnSizingChange: (updater) => {
      setColumnSizing((old) => {
        const next = typeof updater === "function" ? updater(old) : updater;
        try { localStorage.setItem(`col-sizing-${collectionId}`, JSON.stringify(next)); } catch {}
        return next;
      });
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableSorting: true,
    enableColumnResizing: true,
    globalFilterFn: "includesString",
  });

  // Visible rows after filter & sort (for export)
  const visibleRows = table.getRowModel().rows.map((r) => r.original);

  // ── Loading ──
  if (loading) {
    return (
      <div style={{ display: "flex", flex: 1, minHeight: 0, alignItems: "center", justifyContent: "center" }}>
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: "var(--accent)",
          }}
        />
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div style={{ display: "flex", flex: 1, minHeight: 0, alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center" }}>
        <div>
          <p style={{ fontSize: 17, fontWeight: 700, color: "#1d1d1f", marginBottom: 8 }}>Failed to load collection</p>
          <p style={{ color: "#999", fontSize: 14 }}>{error}</p>
        </div>
      </div>
    );
  }

  // ── Main Layout ──
  return (
    <>
      {/* Outer chrome */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          backgroundColor: "var(--surface-secondary)",
          padding: 20,
          boxSizing: "border-box",
        }}
      >
        {/* White floating card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            backgroundColor: "#ffffff",
            borderRadius: 18,
            boxShadow: "0 2px 24px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)",
            overflow: "hidden",
            minHeight: 0,
          }}
        >
          {/* ── Header ── */}
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 64,
              padding: "0 20px",
              borderBottom: "1px solid #ebebeb",
              backgroundColor: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(20px)",
              flexShrink: 0,
              position: "sticky",
              top: 0,
              zIndex: 20,
              gap: 12,
            }}
          >
            {/* Left: back + title */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flexShrink: 1 }}>
              <Link
                href="/dashboard"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: "#f5f5f5",
                  color: "#555",
                  textDecoration: "none",
                  flexShrink: 0,
                }}
              >
                <ArrowLeft size={16} />
              </Link>
              <h1
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#1d1d1f",
                  margin: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <Database size={15} style={{ color: "#007AFF", flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{collectionId}</span>
              </h1>
            </div>

            {/* Right: controls */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              {/* Search */}
              <div style={{ position: "relative" }}>
                <Search
                  size={13}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#aaa",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="Search..."
                  value={globalFilter}
                  onChange={(e) => setGlobalFilter(e.target.value)}
                  style={{
                    paddingLeft: 30,
                    paddingRight: globalFilter ? 28 : 10,
                    height: 34,
                    width: 180,
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #e8e8e8",
                    borderRadius: 9,
                    fontSize: 13,
                    color: "#1d1d1f",
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#007AFF")}
                  onBlur={(e) => (e.target.style.borderColor = "#e8e8e8")}
                />
                {globalFilter && (
                  <button
                    onClick={() => setGlobalFilter("")}
                    style={{
                      position: "absolute",
                      right: 8,
                      top: "50%",
                      transform: "translateY(-50%)",
                      display: "flex",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      color: "#aaa",
                      padding: 0,
                    }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Undo */}
              {undoStack.length > 0 && (
                <button
                  title={`Undo last edit (Cmd+Z) — ${undoStack.length} in stack`}
                  onClick={() => {
                    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", metaKey: true }));
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    height: 34,
                    padding: "0 10px",
                    borderRadius: 9,
                    border: "1px solid #e8e8e8",
                    backgroundColor: "#f5f5f5",
                    color: "#555",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  <Undo2 size={13} />
                  <span>{undoStack.length}</span>
                </button>
              )}

              {/* Export */}
              <div style={{ position: "relative" }} ref={exportRef}>
                <button
                  onClick={() => setShowExport((v) => !v)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    height: 34,
                    padding: "0 12px",
                    borderRadius: 9,
                    border: "1px solid #e8e8e8",
                    backgroundColor: "#f5f5f5",
                    color: "#555",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  <Download size={14} />
                  <span>Export</span>
                </button>
                <AnimatePresence>
                  {showExport && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      style={{
                        position: "absolute",
                        top: "calc(100% + 6px)",
                        right: 0,
                        zIndex: 30,
                        backgroundColor: "#fff",
                        borderRadius: 12,
                        boxShadow: "0 8px 24px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.06)",
                        overflow: "hidden",
                        minWidth: 140,
                      }}
                    >
                      {[
                        { label: "Export as CSV", action: () => exportAsCSV(visibleRows, schema, collectionId) },
                        { label: "Export as JSON", action: () => exportAsJSON(visibleRows, collectionId) },
                      ].map(({ label, action }) => (
                        <button
                          key={label}
                          onClick={() => { action(); setShowExport(false); }}
                          style={{
                            display: "block",
                            width: "100%",
                            padding: "10px 16px",
                            textAlign: "left",
                            border: "none",
                            backgroundColor: "transparent",
                            fontSize: 13,
                            fontWeight: 500,
                            color: "#1d1d1f",
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f5f5f5")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                        >
                          {label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Add Document */}
              <button
                disabled={isCreating}
                onClick={handleAddDocument}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  paddingLeft: 14,
                  paddingRight: 14,
                  height: 34,
                  backgroundColor: "#1d1d1f",
                  color: "#fff",
                  border: "none",
                  borderRadius: 9,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: isCreating ? "not-allowed" : "pointer",
                  opacity: isCreating ? 0.55 : 1,
                  flexShrink: 0,
                  fontFamily: "inherit",
                }}
              >
                <Plus size={14} />
                <span>Add Document</span>
              </button>
            </div>
          </header>

          {/* ── Table scroll area ── */}
          <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
            <table style={{ 
              width: "100%", 
              borderCollapse: "separate", 
              borderSpacing: 0,
              tableLayout: "fixed" 
            }}>
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const sorted = header.column.getIsSorted();
                      const canSort = header.column.getCanSort();
                      return (
                        <th
                          key={header.id}
                          onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                          style={{
                            position: "sticky",
                            top: 0,
                            height: 44,
                            padding: "0 20px",
                            textAlign: "left",
                            fontSize: 11,
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                            color: sorted ? "#007AFF" : "#999",
                            borderBottom: "1px solid #ebebeb",
                            borderRight: "1px solid #f0f0f0",
                            backgroundColor: "#fafafa",
                            whiteSpace: "nowrap",
                            zIndex: 10,
                            cursor: canSort ? "pointer" : "default",
                            userSelect: "none",
                            transition: "color 0.15s",
                            width: header.getSize(),
                            minWidth: 80,
                            boxSizing: "border-box",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {canSort && (
                              <span style={{ display: "flex", opacity: sorted ? 1 : 0.3 }}>
                                {sorted === "asc" ? (
                                  <ChevronUp size={12} />
                                ) : sorted === "desc" ? (
                                  <ChevronDown size={12} />
                                ) : (
                                  <ChevronsUpDown size={12} />
                                )}
                              </span>
                            )}
                          </div>
                          {/* Column resize handle */}
                          {header.column.getCanResize() && (
                            <div
                              onMouseDown={header.getResizeHandler()}
                              onTouchStart={header.getResizeHandler()}
                              onClick={(e) => e.stopPropagation()}
                              style={{
                                position: "absolute",
                                right: 0,
                                top: 0,
                                height: "100%",
                                width: 6,
                                cursor: "col-resize",
                                userSelect: "none",
                                touchAction: "none",
                                zIndex: 20,
                                backgroundColor: header.column.getIsResizing()
                                  ? "rgba(0,122,255,0.5)"
                                  : "transparent",
                                transition: "background-color 0.1s",
                              }}
                              onMouseEnter={(e) =>
                                (e.currentTarget.style.backgroundColor = "rgba(0,122,255,0.3)")
                              }
                              onMouseLeave={(e) => {
                                if (!header.column.getIsResizing())
                                  e.currentTarget.style.backgroundColor = "transparent";
                              }}
                            />
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row, rowIndex) => (
                  <tr
                    key={row.id}
                    style={{ backgroundColor: rowIndex % 2 === 0 ? "#fff" : "#fdfcfc" }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f5f9ff")}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? "#fff" : "#fdfcfc")
                    }
                  >
                    {row.getVisibleCells().map((cell, cellIndex) => (
                      <td
                        key={cell.id}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          const targetTag = (e.target as HTMLElement).tagName.toLowerCase();
                          if (["input", "textarea", "select"].includes(targetTag)) {
                            return; // Do not process cell navigation if interacting with an input
                          }
                          
                          const allRows = table.getRowModel().rows;
                          const allCells = row.getVisibleCells();
                          if (e.key === "Enter" || e.key === "F2") {
                            // Trigger edit mode: simulate double click on the cell trigger
                            const trigger = e.currentTarget.querySelector<HTMLElement>("[data-edit-trigger='true']");
                            if (trigger) {
                              const evt = new MouseEvent("dblclick", { bubbles: true, cancelable: true });
                              trigger.dispatchEvent(evt);
                            } else {
                              // Fallback if EditableCell isn't using the trigger (e.g., boolean toggle)
                              const interactive = e.currentTarget.querySelector<HTMLElement>("button, input");
                              interactive?.focus();
                              interactive?.click();
                            }
                          } else if (e.key === "ArrowDown" && rowIndex < allRows.length - 1) {
                            e.preventDefault();
                            const nextRow = e.currentTarget.parentElement?.nextElementSibling;
                            const nextCells = nextRow?.querySelectorAll("td");
                            nextCells?.[cellIndex]?.focus();
                          } else if (e.key === "ArrowUp" && rowIndex > 0) {
                            e.preventDefault();
                            const prevRow = e.currentTarget.parentElement?.previousElementSibling;
                            const prevCells = prevRow?.querySelectorAll("td");
                            prevCells?.[cellIndex]?.focus();
                          } else if (e.key === "ArrowRight" && cellIndex < allCells.length - 1) {
                            e.preventDefault();
                            const next = e.currentTarget.nextElementSibling as HTMLElement;
                            next?.focus();
                          } else if (e.key === "ArrowLeft" && cellIndex > 0) {
                            e.preventDefault();
                            const prev = e.currentTarget.previousElementSibling as HTMLElement;
                            prev?.focus();
                          }
                        }}
                        style={{
                          padding: "0 20px",
                          height: 52,
                          borderBottom: "1px solid #f0f0f0",
                          borderRight: "1px solid #f0f0f0",
                          fontSize: 14,
                          color: "#1d1d1f",
                          verticalAlign: "middle",
                          maxWidth: 320,
                          overflow: "hidden",
                          outline: "none",
                        }}
                        onFocus={(e) => (e.currentTarget.style.boxShadow = "inset 0 0 0 2px rgba(0,122,255,0.4)")}
                        onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Empty state */}
            {data.length === 0 && !loading && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "60vh",
                  gap: 20,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #e8e8e8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ccc",
                  }}
                >
                  <Database size={36} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1d1d1f", margin: "0 0 8px" }}>
                    No documents
                  </h3>
                  <p style={{ fontSize: 14, color: "#999", margin: 0, maxWidth: 320 }}>
                    This collection is empty. Add a document to get started.
                  </p>
                </div>
              </motion.div>
            )}

            {/* No results from filter */}
            {data.length > 0 && table.getRowModel().rows.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "40vh",
                  gap: 12,
                  textAlign: "center",
                }}
              >
                <Search size={36} strokeWidth={1.5} style={{ color: "#ccc" }} />
                <div>
                  <p style={{ fontSize: 16, fontWeight: 600, color: "#1d1d1f", margin: "0 0 4px" }}>
                    No results for "{globalFilter}"
                  </p>
                  <button
                    onClick={() => setGlobalFilter("")}
                    style={{
                      fontSize: 13,
                      color: "#007AFF",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "inherit",
                    }}
                  >
                    Clear search
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* ── Footer ── */}
          <footer
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 44,
              padding: "0 24px",
              borderTop: "1px solid #ebebeb",
              backgroundColor: "#fafafa",
              fontSize: 12,
              color: "#aaa",
              flexShrink: 0,
            }}
          >
            <span>
              {globalFilter
                ? `${table.getRowModel().rows.length} of ${data.length} documents`
                : `${data.length} documents`}
              {sorting.length > 0 && (
                <span style={{ marginLeft: 8, color: "#007AFF" }}>
                  · sorted by {sorting[0].id} ({sorting[0].desc ? "Z→A" : "A→Z"})
                </span>
              )}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span>Page 1 of 1</span>
              <button
                style={{ display: "flex", padding: 4, border: "none", backgroundColor: "transparent", cursor: "pointer", color: "#bbb", borderRadius: 4 }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                style={{ display: "flex", padding: 4, border: "none", backgroundColor: "transparent", cursor: "pointer", color: "#bbb", borderRadius: 4 }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </footer>
        </div>
      </div>

      {/* ── JSON Inspector Modal ── */}
      <JsonModal
        isOpen={!!activeJson}
        onClose={() => setActiveJson(null)}
        data={activeJson?.data}
        title={activeJson?.label || "Data Inspector"}
      />
    </>
  );
}
