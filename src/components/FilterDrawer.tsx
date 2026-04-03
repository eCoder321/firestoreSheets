"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, SlidersHorizontal, Plus, Trash2 } from "lucide-react";

export type FilterCondition = "contains" | "equals" | "startsWith" | "greaterThan" | "lessThan" | "isEmpty";

export interface ActiveFilter {
  id: string;
  columnId: string;
  condition: FilterCondition;
  value: string;
}

const CONDITION_LABELS: Record<FilterCondition, string> = {
  contains: "contains",
  equals: "equals",
  startsWith: "starts with",
  greaterThan: "greater than",
  lessThan: "less than",
  isEmpty: "is empty",
};

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  columns: { id: string; label: string }[];
  filters: ActiveFilter[];
  onFiltersChange: (filters: ActiveFilter[]) => void;
}

export default function FilterDrawer({
  isOpen,
  onClose,
  columns,
  filters,
  onFiltersChange,
}: FilterDrawerProps) {
  const [localFilters, setLocalFilters] = useState<ActiveFilter[]>(filters);

  const addFilter = () => {
    const newFilter: ActiveFilter = {
      id: crypto.randomUUID(),
      columnId: columns[0]?.id ?? "",
      condition: "contains",
      value: "",
    };
    setLocalFilters((f) => [...f, newFilter]);
  };

  const updateFilter = (id: string, patch: Partial<ActiveFilter>) => {
    setLocalFilters((f) => f.map((fi) => (fi.id === id ? { ...fi, ...patch } : fi)));
  };

  const removeFilter = (id: string) => {
    setLocalFilters((f) => f.filter((fi) => fi.id !== id));
  };

  const applyFilters = () => {
    onFiltersChange(localFilters.filter((f) => f.condition === "isEmpty" || f.value.trim() !== ""));
    onClose();
  };

  const clearAll = () => {
    setLocalFilters([]);
    onFiltersChange([]);
  };

  // Sync local state when drawer reopens
  React.useEffect(() => {
    if (isOpen) setLocalFilters(filters);
  }, [isOpen, filters]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.2)",
              zIndex: 40,
            }}
          />

          {/* Drawer */}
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
              width: 380,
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
                  <SlidersHorizontal size={16} />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>
                    Filter Columns
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    All filters use AND logic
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

            {/* Filter list */}
            <div style={{ flex: 1, overflow: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
              <AnimatePresence initial={false}>
                {localFilters.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{
                      textAlign: "center",
                      padding: "40px 0",
                      color: "var(--text-tertiary)",
                      fontSize: 13,
                    }}
                  >
                    No filters yet. Click "Add filter" to start.
                  </motion.div>
                )}

                {localFilters.map((filter) => (
                  <motion.div
                    key={filter.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, padding: 0 }}
                    style={{
                      borderRadius: 12,
                      border: "1px solid var(--border-default)",
                      backgroundColor: "var(--surface-secondary)",
                      padding: 14,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {/* Row 1: column + condition */}
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <select
                        value={filter.columnId}
                        onChange={(e) => updateFilter(filter.id, { columnId: e.target.value })}
                        style={{
                          height: 34,
                          borderRadius: 8,
                          border: "1px solid var(--border-default)",
                          backgroundColor: "var(--surface-primary)",
                          color: "var(--text-primary)",
                          fontSize: 13,
                          padding: "0 10px",
                          fontFamily: "inherit",
                          cursor: "pointer",
                        }}
                      >
                        {columns.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={filter.condition}
                        onChange={(e) => updateFilter(filter.id, { condition: e.target.value as FilterCondition })}
                        style={{
                          height: 34,
                          borderRadius: 8,
                          border: "1px solid var(--border-default)",
                          backgroundColor: "var(--surface-primary)",
                          color: "var(--text-primary)",
                          fontSize: 13,
                          padding: "0 10px",
                          fontFamily: "inherit",
                          cursor: "pointer",
                        }}
                      >
                        {(Object.entries(CONDITION_LABELS) as [FilterCondition, string][]).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Row 2: value + delete */}
                    {filter.condition !== "isEmpty" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          type="text"
                          placeholder="Value…"
                          value={filter.value}
                          onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
                          style={{
                            flex: 1,
                            height: 34,
                            borderRadius: 8,
                            border: "1px solid var(--border-default)",
                            backgroundColor: "var(--surface-primary)",
                            color: "var(--text-primary)",
                            fontSize: 13,
                            padding: "0 12px",
                            fontFamily: "inherit",
                            outline: "none",
                          }}
                        />
                        <button
                          onClick={() => removeFilter(filter.id)}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            border: "1px solid var(--border-default)",
                            backgroundColor: "transparent",
                            color: "#ef4444",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                    {filter.condition === "isEmpty" && (
                      <button
                        onClick={() => removeFilter(filter.id)}
                        style={{
                          alignSelf: "flex-end",
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          border: "none",
                          backgroundColor: "transparent",
                          color: "#ef4444",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              <button
                onClick={addFilter}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0 14px",
                  height: 36,
                  borderRadius: 10,
                  border: "1px dashed var(--border-default)",
                  backgroundColor: "transparent",
                  color: "var(--text-secondary)",
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <Plus size={14} />
                Add filter
              </button>
            </div>

            {/* Footer */}
            <div
              style={{
                padding: "16px 24px",
                borderTop: "1px solid var(--border-default)",
                display: "flex",
                gap: 10,
                flexShrink: 0,
              }}
            >
              <button
                onClick={clearAll}
                style={{
                  flex: 1,
                  height: 38,
                  borderRadius: 10,
                  border: "1px solid var(--border-default)",
                  backgroundColor: "transparent",
                  color: "var(--text-secondary)",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Clear all
              </button>
              <button
                onClick={applyFilters}
                style={{
                  flex: 2,
                  height: 38,
                  borderRadius: 10,
                  border: "none",
                  backgroundColor: "var(--accent)",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Apply filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
