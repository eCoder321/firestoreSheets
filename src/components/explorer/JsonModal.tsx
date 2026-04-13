"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface JsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: any;
  title: string;
}

export const JsonModal = ({ isOpen, onClose, data, title }: JsonModalProps) => (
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
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "20px 24px",
              borderBottom: "1px solid #f0f0f0",
              flexShrink: 0,
            }}
          >
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1d1d1f", margin: 0, fontFamily: "monospace" }}>
              {title}
            </h3>
            <button
              onClick={onClose}
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                color: "#999",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={18} />
            </button>
          </div>
          <div style={{ padding: 24, overflow: "auto", backgroundColor: "#f8f8f8", flex: 1 }}>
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
