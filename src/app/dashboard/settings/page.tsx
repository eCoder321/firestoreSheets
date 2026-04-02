"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  CheckCircle2,
  XCircle,
  Key,
  RefreshCw,
  LogOut,
  Copy,
  Check,
} from "lucide-react";

interface ProjectInfo {
  projectId: string | null;
  clientEmail?: string;
}

export default function SettingsPage() {
  const [info, setInfo] = useState<ProjectInfo>({ projectId: null });
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/project/info")
      .then((r) => r.json())
      .then((d) => setInfo(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const connected = !!info.projectId;

  const handleSwitchProject = async () => {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/";
  };

  const card = (children: React.ReactNode) => (
    <div
      style={{
        backgroundColor: "var(--surface-primary)",
        borderRadius: 16,
        border: "1px solid var(--border-default)",
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );

  const row = (
    label: string,
    value: string | undefined,
    key: string,
    mono?: boolean
  ) => (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 20px",
        borderBottom: "1px solid var(--border-default)",
        gap: 16,
      }}
    >
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: "var(--text-secondary)",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-primary)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            fontFamily: mono
              ? "ui-monospace, 'SF Mono', Menlo, monospace"
              : "inherit",
          }}
        >
          {value || "—"}
        </span>
        {value && (
          <button
            onClick={() => copyToClipboard(value, key)}
            title="Copy to clipboard"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 26,
              height: 26,
              borderRadius: 7,
              border: "1px solid var(--border-default)",
              backgroundColor: "var(--surface-tertiary)",
              color: copied === key ? "#059669" : "var(--text-tertiary)",
              cursor: "pointer",
              flexShrink: 0,
              transition: "all 0.15s",
            }}
          >
            {copied === key ? <Check size={12} /> : <Copy size={12} />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="scroll-wrapper"
      style={{ flex: 1, overflowY: "auto", minHeight: 0 }}
    >
      <div style={{ maxWidth: 660, margin: "0 auto", padding: "32px 24px 48px" }}>
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{ marginBottom: 32 }}
        >
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "var(--text-primary)",
              margin: "0 0 6px",
            }}
          >
            Settings
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", margin: 0 }}>
            Manage your connected Firebase project and session.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          style={{ display: "flex", flexDirection: "column", gap: 20 }}
        >
          {/* Connection Status */}
          {card(
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--border-default)",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0,122,255,0.1)",
                    color: "var(--accent)",
                  }}
                >
                  <Database size={18} />
                </div>
                <div>
                  <h2
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      margin: 0,
                    }}
                  >
                    Firebase Connection
                  </h2>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-secondary)",
                      margin: 0,
                    }}
                  >
                    Current session details
                  </p>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
                  {loading ? (
                    <span
                      style={{
                        fontSize: 12,
                        color: "var(--text-tertiary)",
                        fontWeight: 500,
                      }}
                    >
                      Loading…
                    </span>
                  ) : connected ? (
                    <>
                      <CheckCircle2 size={16} style={{ color: "#22c55e" }} />
                      <span
                        style={{ fontSize: 12, fontWeight: 600, color: "#22c55e" }}
                      >
                        Connected
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle size={16} style={{ color: "#ef4444" }} />
                      <span
                        style={{ fontSize: 12, fontWeight: 600, color: "#ef4444" }}
                      >
                        Not connected
                      </span>
                    </>
                  )}
                </div>
              </div>

              {row("Project ID", info.projectId ?? undefined, "projectId", true)}
              {row(
                "Service Account",
                info.clientEmail,
                "clientEmail"
              )}

              {/* No bottom-border on last row */}
              <div style={{ padding: "14px 20px", display: "flex", gap: 10 }}>
                <button
                  onClick={handleSwitchProject}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "9px 16px",
                    borderRadius: 10,
                    border: "1px solid var(--border-default)",
                    backgroundColor: "var(--surface-tertiary)",
                    color: "var(--text-primary)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--surface-secondary)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "var(--surface-tertiary)")
                  }
                >
                  <RefreshCw size={14} />
                  Switch Project
                </button>

                <button
                  onClick={handleSwitchProject}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "9px 16px",
                    borderRadius: 10,
                    border: "1px solid #fca5a5",
                    backgroundColor: "transparent",
                    color: "#ef4444",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#fef2f2")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            </>
          )}

          {/* Key Info card */}
          {card(
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "16px 20px",
                  borderBottom: "1px solid var(--border-default)",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(245,158,11,0.1)",
                    color: "#f59e0b",
                  }}
                >
                  <Key size={18} />
                </div>
                <div>
                  <h2
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      margin: 0,
                    }}
                  >
                    Authentication
                  </h2>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-secondary)",
                      margin: 0,
                    }}
                  >
                    Service account credentials
                  </p>
                </div>
              </div>

              <div style={{ padding: "14px 20px" }}>
                <div
                  style={{
                    padding: "12px 14px",
                    borderRadius: 10,
                    backgroundColor: "rgba(245,158,11,0.06)",
                    border: "1px solid rgba(245,158,11,0.15)",
                  }}
                >
                  <p
                    style={{
                      fontSize: 13,
                      color: "#92400e",
                      margin: 0,
                      lineHeight: 1.6,
                    }}
                  >
                    Your Service Account JSON is encrypted in a secure{" "}
                    <code
                      style={{
                        fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                        fontSize: 12,
                        padding: "1px 5px",
                        borderRadius: 4,
                        backgroundColor: "rgba(245,158,11,0.12)",
                      }}
                    >
                      HttpOnly
                    </code>{" "}
                    session cookie using{" "}
                    <code
                      style={{
                        fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                        fontSize: 12,
                        padding: "1px 5px",
                        borderRadius: 4,
                        backgroundColor: "rgba(245,158,11,0.12)",
                      }}
                    >
                      iron-session
                    </code>
                    . It is never stored on disk or sent to a third party. Signing
                    out permanently removes it.
                  </p>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
