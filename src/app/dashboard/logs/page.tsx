"use client";

import { Activity } from "lucide-react";

export default function LogsPage() {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 32,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 18,
          backgroundColor: "rgba(0,122,255,0.08)",
          border: "1px solid rgba(0,122,255,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--accent)",
        }}
      >
        <Activity size={28} strokeWidth={1.5} />
      </div>
      <div>
        <h1
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: "var(--text-primary)",
            margin: "0 0 6px",
            letterSpacing: "-0.02em",
          }}
        >
          Audit Log
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0, maxWidth: 280 }}>
          Document edit history and access logs will appear here. Coming in Phase 4.
        </p>
      </div>
    </div>
  );
}
