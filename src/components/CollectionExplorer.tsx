"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Filter, 
  Type,
  Hash,
  Braces,
  Database,
  X,
  Plus,
  Trash2
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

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
}) => {
  return (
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
};

// ─── Types ───────────────────────────────────────────────────────────────────
interface CollectionExplorerProps {
  collectionId: string;
}

const columnHelper = createColumnHelper<any>();

// ─── Editable Cell ────────────────────────────────────────────────────────────
const EditableCell = ({
  value: initialValue,
  row,
  column,
  collectionId,
  onUpdate,
  onViewComplex,
}: {
  value: any;
  row: any;
  column: any;
  collectionId: string;
  onUpdate: (val: any) => void;
  onViewComplex: (val: any, label: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const onBlur = async () => {
    setIsEditing(false);
    if (value === initialValue) return;
    setIsSaving(true);
    try {
      const field = column.id;
      const res = await fetch(
        `/api/documents/${collectionId}/${row.original.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: value }),
        }
      );
      if (!res.ok) throw new Error("Update failed");
      onUpdate(value);
    } catch (err) {
      console.error(err);
      setValue(initialValue);
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing) {
    return (
      <input
        autoFocus
        value={value ?? ""}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
        onKeyDown={(e) => e.key === "Enter" && onBlur()}
        style={{
          width: "100%",
          height: 36,
          padding: "0 12px",
          border: "2px solid #007AFF",
          borderRadius: 8,
          fontSize: 14,
          outline: "none",
          backgroundColor: "#fff",
          boxShadow: "0 0 0 3px rgba(0,122,255,0.15)",
        }}
      />
    );
  }

  const isComplex = typeof value === "object" && value !== null;

  return (
    <div
      onDoubleClick={() => !isComplex && setIsEditing(true)}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        cursor: isComplex ? "default" : "text",
        opacity: isSaving ? 0.4 : 1,
        transition: "opacity 0.2s",
      }}
    >
      {value === null || value === undefined ? (
        <span style={{ color: "#ccc", fontStyle: "italic", fontSize: 13 }}>null</span>
      ) : typeof value === "boolean" ? (
        <span
          onClick={() => {
            const newVal = !value;
            setValue(newVal);
            onUpdate(newVal);
            fetch(`/api/documents/${collectionId}/${row.original.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ [column.id]: newVal }),
            });
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "4px 14px",
            minWidth: 64,
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            cursor: "pointer",
            userSelect: "none",
            transition: "all 0.15s",
            ...(value
              ? {
                  backgroundColor: "#ecfdf5",
                  color: "#059669",
                  boxShadow: "inset 0 0 0 1px rgba(5,150,105,0.2)",
                }
              : {
                  backgroundColor: "#f5f5f5",
                  color: "#777",
                  boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08)",
                }),
          }}
        >
          {value ? "True" : "False"}
        </span>
      ) : isComplex ? (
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
          }}
        >
          <Braces size={13} />
          <span>View Map</span>
        </button>
      ) : (
        <span
          style={{
            fontSize: 14,
            color: "#1d1d1f",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: 280,
            display: "block",
          }}
        >
          {String(value)}
        </span>
      )}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CollectionExplorer({ collectionId }: CollectionExplorerProps) {
  const [data, setData] = useState<any[]>([]);
  const [schema, setSchema] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeJson, setActiveJson] = useState<{ data: any; label: string } | null>(null);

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

  const updateData = (rowIndex: number, columnId: string, value: any) => {
    setData((old) =>
      old.map((row, index) =>
        index === rowIndex ? { ...old[rowIndex]!, [columnId]: value } : row
      )
    );
  };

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
      }),
    ];

    const dynamicColumns = schema
      .filter((k) => k !== "id")
      .map((key) =>
        columnHelper.accessor(key, {
          header: () => (
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Type size={12} />
              <span>{key}</span>
            </span>
          ),
          cell: (info) => (
            <EditableCell
              value={info.getValue()}
              row={info.row}
              column={info.column}
              collectionId={collectionId}
              onUpdate={(val) => updateData(info.row.index, info.column.id, val)}
              onViewComplex={(val, label) => setActiveJson({ data: val, label })}
            />
          ),
        })
      );

    const actionColumn = [
      columnHelper.display({
        id: "actions",
        header: () => <span>Actions</span>,
        cell: (info) => (
          <button
            onClick={() => handleDeleteDocument(info.row.original.id)}
            className="group-row-action"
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
      }),
    ];

    return [...baseColumns, ...dynamicColumns, ...actionColumn];
  }, [schema, collectionId]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // ── Loading ──
  if (loading) {
    return (
      // Use flex: 1 so the loader fills the parent shell, not the full viewport
      <div
        style={{
          display: "flex",
          flex: 1,
          minHeight: 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: "var(--accent)",
            animation: "ping 1.2s ease-in-out infinite",
          }}
        />
      </div>
    );
  }

  // ── Main Layout ──
  return (
    <>
      {/* Outer chrome: fills the flex parent shell, does NOT own viewport height */}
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
        {/* White card that floats inside the chrome */}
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
              padding: "0 28px",
              borderBottom: "1px solid #ebebeb",
              backgroundColor: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(20px)",
              flexShrink: 0,
              position: "sticky",
              top: 0,
              zIndex: 20,
              gap: 16,
            }}
          >
            {/* Left: back + title */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <Link
                href="/dashboard"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 36,
                  height: 36,
                  borderRadius: 9,
                  backgroundColor: "#f5f5f5",
                  color: "#555",
                  textDecoration: "none",
                  flexShrink: 0,
                }}
              >
                <ArrowLeft size={18} />
              </Link>
              <h1
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#1d1d1f",
                  margin: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                <Database size={17} style={{ color: "#007AFF", flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{collectionId}</span>
              </h1>
            </div>

            {/* Right: actions */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
              {/* Search */}
              <div style={{ position: "relative" }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#aaa",
                    pointerEvents: "none",
                  }}
                />
                <input
                  type="text"
                  placeholder="Search..."
                  style={{
                    paddingLeft: 32,
                    paddingRight: 12,
                    height: 36,
                    width: 200,
                    backgroundColor: "#f5f5f5",
                    border: "1px solid #e8e8e8",
                    borderRadius: 10,
                    fontSize: 14,
                    color: "#1d1d1f",
                    outline: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>
              {/* Filter */}
              <button
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 36,
                  height: 36,
                  borderRadius: 9,
                  border: "1px solid #e8e8e8",
                  backgroundColor: "#f5f5f5",
                  color: "#666",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <Filter size={16} />
              </button>
              {/* Add Document */}
              <button
                disabled={isCreating}
                onClick={handleAddDocument}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  paddingLeft: 16,
                  paddingRight: 16,
                  height: 36,
                  backgroundColor: "#1d1d1f",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: isCreating ? "not-allowed" : "pointer",
                  opacity: isCreating ? 0.55 : 1,
                  flexShrink: 0,
                  fontFamily: "inherit",
                }}
              >
                <Plus size={15} />
                <span>Add Document</span>
              </button>
            </div>
          </header>

          {/* ── Table scroll area ── */}
          <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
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
                          color: "#999",
                          borderBottom: "1px solid #ebebeb",
                          borderRight: "1px solid #f0f0f0",
                          backgroundColor: "#fafafa",
                          whiteSpace: "nowrap",
                          zIndex: 10,
                        }}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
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
                      (e.currentTarget.style.backgroundColor =
                        rowIndex % 2 === 0 ? "#fff" : "#fdfcfc")
                    }
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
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
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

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
          </div>

          {/* ── Footer ── */}
          <footer
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 44,
              padding: "0 28px",
              borderTop: "1px solid #ebebeb",
              backgroundColor: "#fafafa",
              fontSize: 12,
              color: "#aaa",
              flexShrink: 0,
            }}
          >
            <span>Showing {data.length} documents</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span>Page 1 of 1</span>
              <button
                style={{
                  display: "flex",
                  padding: 4,
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  color: "#bbb",
                  borderRadius: 4,
                }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                style={{
                  display: "flex",
                  padding: 4,
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  color: "#bbb",
                  borderRadius: 4,
                }}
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
