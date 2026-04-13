"use client";

import React from "react";
import { flexRender } from "@tanstack/react-table";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";

export const DraggableHeader = ({ header }: { header: any }) => {
  const { attributes, isDragging, listeners, setNodeRef, transform } = useSortable({
    id: header.column.id,
  });

  const style: React.CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: "relative",
    transform: CSS.Translate.toString(transform),
    transition: "width transform 0.2s ease-in-out",
    zIndex: isDragging ? 100 : 10,
    backgroundColor: isDragging ? "#fefefe" : "inherit",
    boxShadow: isDragging ? "0 8px 24px rgba(0,0,0,0.12)" : "none",
  };

  const sorted = header.column.getIsSorted();
  const canSort = header.column.getCanSort();
  const isSystemCol = header.column.id === "_select" || header.column.id === "actions";

  return (
    <th
      ref={setNodeRef}
      style={{
        ...style,
        position: isSystemCol ? "sticky" : "relative",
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
        userSelect: "none",
        width: header.getSize(),
        minWidth: 80,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
        {!isSystemCol && (
          <button
            {...attributes}
            {...listeners}
            style={{
              background: "none",
              border: "none",
              cursor: isDragging ? "grabbing" : "grab",
              padding: "4px",
              margin: "-4px 0",
              color: "#ccc",
              display: "flex",
              alignItems: "center",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#007AFF")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#ccc")}
          >
            <GripVertical size={12} />
          </button>
        )}
        <div
          onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
          style={{ cursor: canSort ? "pointer" : "default", display: "flex", alignItems: "center", gap: 5 }}
        >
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
      </div>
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
            backgroundColor: header.column.getIsResizing() ? "rgba(0,122,255,0.5)" : "transparent",
            transition: "background-color 0.1s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(0,122,255,0.3)")}
          onMouseLeave={(e) => {
            if (!header.column.getIsResizing()) e.currentTarget.style.backgroundColor = "transparent";
          }}
        />
      )}
    </th>
  );
};
