"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  children: React.ReactNode;
  /** Optional label shown in the error card, e.g. the collection name */
  label?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Wraps any section of the UI and catches render errors gracefully.
 * On error it renders an inline retry card instead of crashing the whole page.
 *
 * Usage:
 *   <ErrorBoundary label="activity">
 *     <CollectionCard ... />
 *   </ErrorBoundary>
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          padding: "32px 24px",
          borderRadius: 16,
          border: "1px solid #fee2e2",
          backgroundColor: "#fff5f5",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ef4444",
          }}
        >
          <AlertTriangle size={22} strokeWidth={2} />
        </div>

        <div>
          <p
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "#1d1d1f",
              margin: "0 0 4px",
            }}
          >
            {this.props.label
              ? `Failed to load "${this.props.label}"`
              : "Something went wrong"}
          </p>
          <p
            style={{
              fontSize: 13,
              color: "#6b7280",
              margin: 0,
              maxWidth: 280,
            }}
          >
            {this.state.message || "An unexpected error occurred."}
          </p>
        </div>

        <button
          onClick={this.handleRetry}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 16px",
            borderRadius: 10,
            border: "1px solid #fca5a5",
            backgroundColor: "white",
            color: "#ef4444",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#fef2f2";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "white";
          }}
        >
          <RefreshCw size={14} />
          Try Again
        </button>
      </div>
    );
  }
}
