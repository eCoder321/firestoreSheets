"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Collections", href: "/dashboard/collections", icon: FolderOpen },
  { name: "Users", href: "/dashboard/users", icon: Users },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
  { name: "Audit Log", href: "/dashboard/logs", icon: Activity },
];

// ─── Dark mode helpers ────────────────────────────────────────────────────────
type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme) {
  const html = document.documentElement;
  if (theme === "dark") {
    html.setAttribute("data-theme", "dark");
  } else if (theme === "light") {
    html.setAttribute("data-theme", "light");
  } else {
    html.removeAttribute("data-theme");
  }
}

function getEffectiveDark(): boolean {
  const stored = localStorage.getItem("theme") as Theme | null;
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// ─── Sidebar Content ──────────────────────────────────────────────────────────
function SidebarContent({
  pathname,
  projectId,
  isDark,
  toggleDark,
}: {
  pathname: string | null;
  projectId: string | null;
  isDark: boolean;
  toggleDark: () => void;
}) {
  return (
    <>
      {/* Brand + Project Indicator */}
      <div
        className="flex items-center gap-3 px-6 py-5"
        style={{ borderBottom: "1px solid var(--border-default)" }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg flex-shrink-0"
          style={{
            backgroundColor: "var(--accent)",
            boxShadow: "0 4px 12px rgba(0,122,255,0.25)",
          }}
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
          {projectId ? (
            <div className="flex items-center gap-1.5 mt-0.5">
              <Circle size={6} className="fill-emerald-500 text-emerald-500 flex-shrink-0" />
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
                "flex items-center gap-3 px-4 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-150"
              )}
              style={
                isActive
                  ? {
                      background: "rgba(0,122,255,0.1)",
                      color: "var(--accent)",
                    }
                  : { color: "var(--text-secondary)" }
              }
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.04)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <Icon
                size={18}
                strokeWidth={isActive ? 2.5 : 2}
                style={{
                  color: isActive ? "var(--accent)" : "var(--text-tertiary)",
                  flexShrink: 0,
                }}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className="p-4 space-y-1"
        style={{ borderTop: "1px solid var(--border-default)" }}
      >
        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all w-full"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--surface-tertiary)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          {isDark ? (
            <Sun size={16} style={{ flexShrink: 0 }} />
          ) : (
            <Moon size={16} style={{ flexShrink: 0 }} />
          )}
          {isDark ? "Light Mode" : "Dark Mode"}
        </button>

        {/* Switch Project */}
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--surface-tertiary)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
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
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all w-full"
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
    </>
  );
}

// ─── Main Layout ──────────────────────────────────────────────────────────────
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [projectId, setProjectId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // On mount: read saved theme from localStorage
  useEffect(() => {
    setIsDark(getEffectiveDark());
    const stored = localStorage.getItem("theme") as Theme | null;
    if (stored) applyTheme(stored);
  }, []);

  // Fetch project ID
  useEffect(() => {
    fetch("/api/project")
      .then((r) => r.json())
      .then((d) => {
        if (d.projectId) setProjectId(d.projectId);
      })
      .catch(() => {});
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleDark = useCallback(() => {
    const next = !isDark;
    setIsDark(next);
    const theme: Theme = next ? "dark" : "light";
    localStorage.setItem("theme", theme);
    applyTheme(theme);
  }, [isDark]);

  const sidebarProps = { pathname, projectId, isDark, toggleDark };

  return (
    <div
      className="flex h-[100dvh]"
      style={{ background: "var(--surface-secondary)" }}
    >
      {/* ── Desktop Sidebar ── */}
      <aside
        className="hidden md:flex w-[260px] flex-col flex-shrink-0 z-30"
        style={{
          background: "var(--surface-secondary)",
          borderRight: "1px solid var(--border-default)",
        }}
      >
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* ── Mobile: Hamburger top bar ── */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 h-14 z-40 flex items-center px-4 gap-3"
        style={{
          background: "var(--surface-secondary)",
          borderBottom: "1px solid var(--border-default)",
        }}
      >
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center justify-center w-9 h-9 rounded-xl"
          style={{
            background: "var(--surface-tertiary)",
            color: "var(--text-primary)",
          }}
        >
          <Menu size={18} />
        </button>
        <span
          className="font-bold text-[17px] tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          Database
        </span>
        {projectId && (
          <div className="flex items-center gap-1.5 ml-1">
            <Circle size={6} className="fill-emerald-500 text-emerald-500 flex-shrink-0" />
            <span
              className="text-[12px] font-medium truncate max-w-[130px]"
              style={{ color: "var(--text-secondary)" }}
            >
              {projectId}
            </span>
          </div>
        )}
      </div>

      {/* ── Mobile: Slide-over drawer backdrop ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex"
          onClick={() => setMobileOpen(false)}
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          {/* Drawer itself — stop propagation so clicking inside doesn't close */}
          <aside
            className="relative w-[280px] flex flex-col z-10 h-full"
            style={{
              background: "var(--surface-secondary)",
              borderRight: "1px solid var(--border-default)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: "1px solid var(--border-default)" }}
            >
              <span
                className="font-bold text-[17px]"
                style={{ color: "var(--text-primary)" }}
              >
                Database
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-8 h-8 rounded-lg"
                style={{
                  background: "var(--surface-tertiary)",
                  color: "var(--text-secondary)",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <SidebarContent {...sidebarProps} />
          </aside>
        </div>
      )}

      {/* ── Main Content ── */}
      <main
        className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden md:pt-0 pt-14"
        style={{ background: "var(--surface-secondary)" }}
      >
        {children}
      </main>
    </div>
  );
}
