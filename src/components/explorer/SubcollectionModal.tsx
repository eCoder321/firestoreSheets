"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { FolderTree, ChevronRight, X } from "lucide-react";

interface SubcollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  docId: string;
  collectionId: string;
}

export const SubcollectionModal = ({ isOpen, onClose, docId, collectionId }: SubcollectionModalProps) => {
  const router = useRouter();
  const [subs, setSubs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) { setSubs([]); return; }
    setLoading(true);
    fetch(`/api/documents/${encodeURIComponent(collectionId)}/${encodeURIComponent(docId)}/subcollections`)
      .then((res) => res.json())
      .then((res) => {
        if (res.error) throw new Error(res.error);
        setSubs(res.subcollections || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [isOpen, docId, collectionId]);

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
              backgroundColor: "rgba(0,0,0,0.2)",
              backdropFilter: "blur(3px)",
              zIndex: 50,
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: "100%",
              maxWidth: 440,
              backgroundColor: "#fff",
              borderRadius: 20,
              boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
              zIndex: 51,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 24px 16px",
                borderBottom: "1px solid #f0f0f0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <FolderTree size={18} color="#a855f7" />
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1d1d1f", margin: 0 }}>
                    Subcollections
                  </h3>
                  <p style={{ fontSize: 12, color: "#999", margin: 0, fontFamily: "monospace" }}>
                    {docId.slice(0, 24)}{docId.length > 24 ? "…" : ""}
                  </p>
                </div>
              </div>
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
            <div style={{ padding: 24, minHeight: 120 }}>
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 80 }}>
                  <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#a855f7" }}
                  />
                </div>
              ) : error ? (
                <p style={{ color: "#ef4444", fontSize: 14, textAlign: "center" }}>{error}</p>
              ) : subs.length === 0 ? (
                <p style={{ color: "#999", fontSize: 14, textAlign: "center" }}>No subcollections found.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {subs.map((sub) => (
                    <button
                      key={sub}
                      onClick={() => {
                        const path = encodeURIComponent(`${collectionId}/${docId}/${sub}`);
                        router.push(`/dashboard/${path}`);
                      }}
                      style={{
                        padding: "12px 16px",
                        borderRadius: 12,
                        border: "1px solid #e8e8e8",
                        backgroundColor: "#fbfbfb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#1d1d1f",
                        transition: "all 0.15s",
                        fontFamily: "inherit",
                        width: "100%",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fff";
                        e.currentTarget.style.borderColor = "#a855f7";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(168,85,247,0.08)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#fbfbfb";
                        e.currentTarget.style.borderColor = "#e8e8e8";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <FolderTree size={16} color="#a855f7" />
                        <span>{sub}</span>
                      </div>
                      <ChevronRight size={16} color="#ccc" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
