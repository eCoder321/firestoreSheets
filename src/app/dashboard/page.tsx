"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Database, Filter, Plus, Eye, Edit2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function DashboardPage() {
  const router = useRouter();
  const [collections, setCollections] = useState<string[]>([]);
  const [stats, setStats] = useState<Record<string, { fieldCount: number }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setCollections(data.collections || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchCollections();

    // Stats load in background — non-blocking, cached in sessionStorage
    async function fetchStats() {
      const cached = sessionStorage.getItem("collection-stats");
      if (cached) { try { setStats(JSON.parse(cached)); return; } catch {} }
      try {
        const res = await fetch("/api/collections/stats");
        const data = await res.json();
        if (data.stats) {
          setStats(data.stats);
          sessionStorage.setItem("collection-stats", JSON.stringify(data.stats));
        }
      } catch {}
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center" style={{ minHeight: 0 }}>
        <motion.div
          animate={{ scale: [1, 1.05, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,122,255,0.1)", color: "var(--accent)" }}
        >
          <Database size={24} />
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-center" style={{ minHeight: 0 }}>
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-red-500">Connection Error</h2>
          <p className="max-w-sm" style={{ color: "var(--text-secondary)" }}>{error}</p>
          <button
            onClick={() => router.push("/")}
            className="inline-flex px-6 py-2.5 rounded-xl font-medium text-white"
            style={{ backgroundColor: "var(--foreground)" }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto w-full">
      <div className="w-full max-w-[1400px] mx-auto px-8 py-10 flex flex-col gap-10">

        {/* Page Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1
              className="text-[32px] font-bold tracking-tight leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Database Overview
            </h1>
            <p className="font-medium text-[15px]" style={{ color: "var(--text-secondary)" }}>
              {collections.length} Total Collections
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              className="flex items-center gap-2 px-4 h-10 bg-white border rounded-xl text-[14px] font-medium shadow-sm hover:bg-gray-50 transition-colors"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              <Filter size={16} style={{ color: "var(--text-secondary)" }} />
              <span>Filter</span>
            </button>

            <button
              className="flex items-center gap-2 px-5 h-10 text-white rounded-xl text-[14px] font-medium shadow-sm transition-all active:scale-[0.97]"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <span>New Table</span>
              <Plus size={16} />
            </button>
          </div>
        </header>

        {/* Collections Grid */}
        <ErrorBoundary label="Collections">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 content-start"
        >
          {collections.map((col, i) => (
            <motion.div
              key={col}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, type: "spring", stiffness: 400, damping: 30 }}
              className="group flex flex-col rounded-2xl p-5 transition-all duration-300 hover:shadow-lg"
              style={{
                backgroundColor: "var(--surface-primary)",
                border: "1px solid var(--border-default)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              }}
            >
              {/* Card Header */}
              <div className="flex justify-between items-start mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300"
                  style={{ backgroundColor: "rgba(0,122,255,0.08)", color: "var(--accent)" }}
                >
                  <Database size={22} strokeWidth={2.5} />
                </div>
                <span
                  className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full"
                  style={{
                    backgroundColor: "#ecfdf5",
                    color: "#059669",
                    boxShadow: "inset 0 0 0 1px rgba(5,150,105,0.15)",
                  }}
                >
                  Active
                </span>
              </div>

              {/* Card Body */}
              <div className="mb-6 space-y-1.5 flex-1">
                <h3
                  className="text-[17px] font-bold truncate tracking-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  {col}
                </h3>
                <p className="text-[13px] font-medium" style={{ color: "var(--text-secondary)" }}>
                  {stats[col]
                    ? `~${stats[col].fieldCount} fields · NoSQL Collection`
                    : "Dynamic Schema · NoSQL Collection"}
                </p>
              </div>

              {/* Card Actions */}
              <div
                className="flex items-center gap-2 mt-auto pt-4"
                style={{ borderTop: "1px solid var(--border-default)" }}
              >
                <Link
                  href={`/dashboard/${col}`}
                  className="flex-1 flex justify-center items-center gap-2 h-9 rounded-lg text-[13px] font-medium transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: "var(--surface-tertiary)",
                    color: "var(--text-primary)",
                    boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
                  }}
                >
                  <Eye size={14} />
                  <span>View</span>
                </Link>

                <Link
                  href={`/dashboard/${col}`}
                  className="flex-1 flex justify-center items-center gap-2 h-9 rounded-lg text-[13px] font-medium transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: "var(--surface-tertiary)",
                    color: "var(--text-primary)",
                    boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
                  }}
                >
                  <Edit2 size={13} />
                  <span>Edit</span>
                </Link>

                <button
                  className="flex justify-center items-center w-10 h-9 rounded-lg transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: "var(--surface-tertiary)",
                    color: "var(--text-secondary)",
                    boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)",
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
        </ErrorBoundary>

      </div>
    </div>
  );
}
