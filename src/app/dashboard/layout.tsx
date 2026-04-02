"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Database,
  Home,
  FolderOpen,
  Users,
  Settings,
  Activity,
  LogOut,
  Search,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/cn";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Collections", href: "/dashboard/collections", icon: FolderOpen },
  { name: "Users", href: "/dashboard/users", icon: Users },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
  { name: "Audit Log", href: "/dashboard/logs", icon: Activity },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [projectId, setProjectId] = useState<string | null>(null);

  // Fetch the connected project ID from the session so we can display it.
  useEffect(() => {
    fetch("/api/project")
      .then((r) => r.json())
      .then((d) => { if (d.projectId) setProjectId(d.projectId); })
      .catch(() => {});
  }, []);

  return (
    <div className="flex h-[100dvh]" style={{ background: "var(--surface-secondary)" }}>
      {/* ── Sidebar ── */}
      <aside
        className="w-[280px] flex flex-col flex-shrink-0 z-30"
        style={{
          background: "var(--surface-secondary)",
          borderRight: "1px solid var(--border-default)",
        }}
      >
        {/* Brand + Project Indicator */}
        <div
          className="flex items-center gap-3 px-6 py-5"
          style={{ borderBottom: "1px solid var(--border-default)" }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg flex-shrink-0"
            style={{ backgroundColor: "var(--accent)", boxShadow: "0 4px 12px rgba(0,122,255,0.25)" }}
          >
            <Database size={20} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col min-w-0">
            <span
              className="font-bold text-[17px] tracking-tight leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Database
            </span>
            {/* Connected project pill */}
            {projectId ? (
              <div className="flex items-center gap-1.5 mt-0.5">
                <Circle
                  size={6}
                  className="fill-emerald-500 text-emerald-500 flex-shrink-0"
                />
                <span
                  className="text-[12px] font-medium truncate max-w-[160px]"
                  style={{ color: "var(--text-secondary)" }}
                  title={projectId}
                >
                  {projectId}
                </span>
              </div>
            ) : (
              <span
                className="text-[13px] font-semibold leading-tight"
                style={{ color: "var(--text-secondary)" }}
              >
                Manager
              </span>
            )}
          </div>
        </div>

        {/* Global Search */}
        <div className="px-4 py-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2"
              size={14}
              style={{ color: "var(--text-tertiary)" }}
            />
            <input
              type="text"
              placeholder="Search anything..."
              className="w-full h-9 pl-8 pr-3 rounded-xl text-[13px] focus:outline-none focus:ring-2 transition-all"
              style={{
                background: "var(--surface-primary)",
                border: "1px solid var(--border-default)",
                color: "var(--text-primary)",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
              }}
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname?.startsWith(item.href);

            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-150 group",
                  isActive
                    ? "text-[#007AFF]"
                    : "hover:bg-black/5"
                )}
                style={
                  isActive
                    ? { background: "rgba(0,122,255,0.1)", color: "var(--accent)" }
                    : { color: "var(--text-secondary)" }
                }
              >
                <Icon
                  size={18}
                  strokeWidth={isActive ? 2.5 : 2}
                  style={{ color: isActive ? "var(--accent)" : "var(--text-tertiary)", flexShrink: 0 }}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer: Switch Project + Sign Out */}
        <div className="p-4 space-y-1" style={{ borderTop: "1px solid var(--border-default)" }}>
          {/* Switch Project link */}
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all"
            style={{ color: "var(--text-secondary)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-tertiary)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Database size={16} style={{ color: "var(--text-tertiary)", flexShrink: 0 }} />
            Switch Project
          </Link>

          {/* Sign Out */}
          <button
            onClick={async () => {
              await fetch("/api/logout", { method: "POST" });
              window.location.href = "/";
            }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all w-full group"
            style={{ color: "var(--text-secondary)" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#fef2f2";
              e.currentTarget.style.color = "#ef4444";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <LogOut size={16} style={{ flexShrink: 0 }} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main
        className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden"
        style={{ background: "var(--surface-secondary)" }}
      >
        {children}
      </main>
    </div>
  );
}
