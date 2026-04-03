"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Database, Hash, ToggleRight, Braces, Type, Pencil, Check, AlertTriangle } from "lucide-react";

interface SchemaField {
  name: string;
  type: "string" | "number" | "boolean" | "object" | string;
  populatedRate: number;
}

interface SchemaPanelProps {
  isOpen: boolean;
  onClose: () => void;
  collectionId: string;
  onFieldRenamed?: (oldName: string, newName: string) => void;
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
  string: <Type size={13} />,
  number: <Hash size={13} />,
  boolean: <ToggleRight size={13} />,
  object: <Braces size={13} />,
};

const TYPE_COLORS: Record<string, string> = {
  string: "#6366f1",
  number: "#f59e0b",
  boolean: "#10b981",
  object: "#8b5cf6",
};

export default function SchemaPanel({ isOpen, onClose, collectionId, onFieldRenamed }: SchemaPanelProps) {
  const [fields, setFields] = useState<SchemaField[]>([]);
  const [totalSampled, setTotalSampled] = useState(0);
  const [loading, setLoading] = useState(false);
  const [renamingField, setRenamingField] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [confirmRename, setConfirmRename] = useState<{ old: string; new: string } | null>(null);

  useEffect(() => {
    if (!isOpen || !collectionId) return;
    setLoading(true);
    fetch(`/api/schema/${collectionId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.fields) {
          setFields(data.fields);
          setTotalSampled(data.totalSampled);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isOpen, collectionId]);

  const startRename = (fieldName: string) => {
    setRenamingField(fieldName);
    setRenameValue(fieldName);
    setRenameError(null);
  };

  const submitRename = () => {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === renamingField) {
      setRenamingField(null);
      return;
    }
    if (fields.some((f) => f.name === trimmed)) {
      setRenameError("A field with this name already exists.");
      return;
    }
    setConfirmRename({ old: renamingField!, new: trimmed });
  };

  const executeRename = async () => {
    if (!confirmRename) return;
    setRenaming(true);
    try {
      const res = await fetch(`/api/schema/${collectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldField: confirmRename.old, newField: confirmRename.new }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setFields((f) =>
        f.map((fi) => (fi.name === confirmRename.old ? { ...fi, name: confirmRename.new } : fi))
      );
      onFieldRenamed?.(confirmRename.old, confirmRename.new);
    } catch (err: any) {
      setRenameError(err.message ?? "Rename failed");
    } finally {
      setRenaming(false);
      setConfirmRename(null);
      setRenamingField(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.2)", zIndex: 40 }}
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: 360,
              backgroundColor: "var(--surface-primary)",
              boxShadow: "-8px 0 40px rgba(0,0,0,0.12)",
              zIndex: 50,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid var(--border-default)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    backgroundColor: "rgba(0,122,255,0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--accent)",
                  }}
                >
                  <Database size={16} />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>
                    Field Manager
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    Sampled from {totalSampled} docs
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  border: "none",
                  backgroundColor: "var(--surface-tertiary)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-secondary)",
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Field list */}
            <div style={{ flex: 1, overflow: "auto", padding: "12px 16px", display: "flex", flexDirection: "column", gap: 2 }}>
              {loading ? (
                <div style={{ textAlign: "center", padding: 40, color: "var(--text-tertiary)", fontSize: 13 }}>
                  Loading schema…
                </div>
              ) : fields.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "var(--text-tertiary)", fontSize: 13 }}>
                  No fields found.
                </div>
              ) : (
                fields.map((field) => (
                  <div
                    key={field.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "10px 12px",
                      borderRadius: 10,
                      gap: 10,
                      backgroundColor: renamingField === field.name ? "var(--surface-secondary)" : "transparent",
                      transition: "background-color 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      if (renamingField !== field.name)
                        (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface-secondary)";
                    }}
                    onMouseLeave={(e) => {
                      if (renamingField !== field.name)
                        (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                    }}
                  >
                    {/* Type icon */}
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 7,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: `${TYPE_COLORS[field.type] ?? "#6366f1"}18`,
                        color: TYPE_COLORS[field.type] ?? "#6366f1",
                        flexShrink: 0,
                      }}
                    >
                      {TYPE_ICONS[field.type] ?? <Type size={13} />}
                    </div>

                    {/* Field name / rename input */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {renamingField === field.name ? (
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => { setRenameValue(e.target.value); setRenameError(null); }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") submitRename();
                            if (e.key === "Escape") setRenamingField(null);
                          }}
                          style={{
                            width: "100%",
                            height: 28,
                            fontSize: 13,
                            fontWeight: 600,
                            border: "1px solid var(--accent)",
                            borderRadius: 6,
                            padding: "0 8px",
                            backgroundColor: "var(--surface-primary)",
                            color: "var(--text-primary)",
                            outline: "none",
                            fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "var(--text-primary)",
                            fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {field.name}
                        </div>
                      )}
                      {renameError && renamingField === field.name && (
                        <div style={{ fontSize: 11, color: "#ef4444", marginTop: 2 }}>{renameError}</div>
                      )}
                    </div>

                    {/* Populated rate */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3, flexShrink: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: field.populatedRate === 100 ? "#10b981" : "var(--text-tertiary)" }}>
                        {field.populatedRate}%
                      </div>
                      <div
                        style={{
                          width: 52,
                          height: 3,
                          borderRadius: 99,
                          backgroundColor: "var(--surface-tertiary)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${field.populatedRate}%`,
                            borderRadius: 99,
                            backgroundColor: field.populatedRate === 100 ? "#10b981" : field.populatedRate >= 50 ? "var(--accent)" : "#f59e0b",
                            transition: "width 0.4s ease",
                          }}
                        />
                      </div>
                    </div>

                    {/* Action button */}
                    {renamingField === field.name ? (
                      <button
                        onClick={submitRename}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          border: "none",
                          backgroundColor: "var(--accent)",
                          color: "#fff",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Check size={13} />
                      </button>
                    ) : (
                      <button
                        onClick={() => startRename(field.name)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          border: "none",
                          backgroundColor: "transparent",
                          color: "var(--text-tertiary)",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          opacity: 0,
                          transition: "opacity 0.15s",
                        }}
                        className="rename-btn"
                        onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                        onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
                      >
                        <Pencil size={12} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Confirm Rename Modal */}
            <AnimatePresence>
              {confirmRename && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{
                    position: "absolute",
                    inset: 0,
                    backgroundColor: "rgba(0,0,0,0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 24,
                    zIndex: 10,
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    style={{
                      backgroundColor: "var(--surface-primary)",
                      borderRadius: 16,
                      padding: 24,
                      width: "100%",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                      <AlertTriangle size={18} color="#f59e0b" />
                      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>
                        Confirm Rename
                      </div>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 20 }}>
                      This will rename <code style={{ color: "var(--accent)", fontFamily: "monospace" }}>{confirmRename.old}</code> to{" "}
                      <code style={{ color: "#10b981", fontFamily: "monospace" }}>{confirmRename.new}</code> across all documents in{" "}
                      <strong>{collectionId}</strong>. This cannot be undone.
                    </p>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={() => setConfirmRename(null)}
                        disabled={renaming}
                        style={{
                          flex: 1, height: 36, borderRadius: 9, border: "1px solid var(--border-default)",
                          backgroundColor: "transparent", color: "var(--text-secondary)", fontSize: 13,
                          fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        onClick={executeRename}
                        disabled={renaming}
                        style={{
                          flex: 2, height: 36, borderRadius: 9, border: "none",
                          backgroundColor: "#f59e0b", color: "#fff", fontSize: 13,
                          fontWeight: 700, cursor: renaming ? "wait" : "pointer", fontFamily: "inherit",
                        }}
                      >
                        {renaming ? "Renaming…" : "Rename field"}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
