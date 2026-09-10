import { Link, useLocation } from "@tanstack/react-router";
import { BookOpen, Heart, Trophy, BarChart3, Sparkles, MessageCircle, LogOut, X, Menu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../integrations/supabase/AuthContext";
import { useState } from "react";

const navItems = [
  { to: "/", icon: BarChart3, label: "Dashboard" },
  { to: "/study-planner", icon: BookOpen, label: "Study Planner" },
  { to: "/chat", icon: MessageCircle, label: "AI Chat" },
  { to: "/wellness", icon: Heart, label: "Wellness" },
  { to: "/progress", icon: Trophy, label: "Progress" },
] as const;

export function Sidebar() {
  const location = useLocation();
  const { signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) =>
    location.pathname === to ||
    (to !== "/" && location.pathname.startsWith(to));

  return (
    <>
      {/* ─── Desktop Sidebar (md+) ──────────────────────────────── */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-border bg-sidebar px-4 py-6 md:flex">
        <Link to="/" className="mb-10 flex items-center gap-3 px-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-soft">
            <span className="font-display text-sm font-bold tracking-tight text-primary-foreground">MM</span>
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-foreground">MindMate</h1>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Sparkles className="h-3 w-3" /> AI Powered
            </p>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-1.5">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
            >
              {isActive(item.to) && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-accent"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <item.icon
                className={`relative z-10 h-[18px] w-[18px] ${isActive(item.to) ? "text-primary" : "text-muted-foreground"}`}
              />
              <span className={`relative z-10 ${isActive(item.to) ? "text-accent-foreground" : "text-muted-foreground"}`}>
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <Link to="/wellness" className="block rounded-xl gradient-calm p-4">
            <p className="font-display text-sm font-semibold text-accent-foreground">Need a break?</p>
            <p className="mt-1 text-xs text-muted-foreground">Try a 5-min breathing exercise</p>
          </Link>
          <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
            <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
            <button onClick={signOut} title="Sign out" className="text-muted-foreground hover:text-destructive">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── Mobile: Top Bar ───────────────────────────────────────── */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-border bg-sidebar/95 px-4 py-3 backdrop-blur md:hidden">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-soft">
            <span className="font-display text-xs font-bold text-primary-foreground">MM</span>
          </div>
          <span className="font-display text-base font-bold text-foreground">MindMate</span>
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* ─── Mobile: Drawer Overlay ─────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            />

            {/* Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 z-[60] flex h-screen w-72 flex-col border-r border-border bg-sidebar px-4 py-6 md:hidden"
            >
              {/* Drawer Header */}
              <div className="mb-8 flex items-center justify-between px-1">
                <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-soft">
                    <span className="font-display text-sm font-bold text-primary-foreground">MM</span>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-foreground">MindMate</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Sparkles className="h-3 w-3" /> AI Powered
                    </p>
                  </div>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-accent"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Nav Links */}
              <nav className="flex flex-1 flex-col gap-1.5">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors"
                  >
                    {isActive(item.to) && (
                      <motion.div
                        layoutId="drawer-active"
                        className="absolute inset-0 rounded-xl bg-accent"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    <item.icon
                      className={`relative z-10 h-[20px] w-[20px] ${isActive(item.to) ? "text-primary" : "text-muted-foreground"}`}
                    />
                    <span className={`relative z-10 text-base ${isActive(item.to) ? "text-accent-foreground font-semibold" : "text-muted-foreground"}`}>
                      {item.label}
                    </span>
                  </Link>
                ))}
              </nav>

              {/* Drawer Footer */}
              <div className="mt-auto space-y-3">
                <Link to="/wellness" onClick={() => setMobileOpen(false)} className="block rounded-xl gradient-calm p-4">
                  <p className="font-display text-sm font-semibold text-accent-foreground">Need a break?</p>
                  <p className="mt-1 text-xs text-muted-foreground">Try a 5-min breathing exercise</p>
                </Link>
                <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2">
                  <span className="truncate text-xs text-muted-foreground">{user?.email}</span>
                  <button onClick={signOut} title="Sign out" className="text-muted-foreground hover:text-destructive">
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ─── Mobile: Bottom Nav Bar ─────────────────────────────────── */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-border bg-sidebar/95 px-2 py-2 backdrop-blur md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="relative flex flex-col items-center gap-0.5 rounded-xl p-2 transition-colors"
          >
            {isActive(item.to) && (
              <motion.div
                layoutId="bottom-nav-active"
                className="absolute inset-0 rounded-xl bg-accent"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <item.icon
              className={`relative z-10 h-5 w-5 ${isActive(item.to) ? "text-primary" : "text-muted-foreground"}`}
            />
            <span
              className={`relative z-10 text-[10px] font-medium ${isActive(item.to) ? "text-primary" : "text-muted-foreground"}`}
            >
              {item.label}
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}
