"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  FolderKanban,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions/auth";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ROLE_LABELS, type StaffRole } from "@/lib/cms/constants";
import { useScrollLock } from "@/lib/useScrollLock";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  "/admin": LayoutDashboard,
  "/admin/enquiries": Inbox,
  "/admin/media": Images,
  "/admin/categories": FolderKanban,
  "/admin/team": Users,
  "/admin/trash": Trash2,
  "/admin/activity": Activity,
  "/admin/settings": Settings,
};

export interface ShellNavItem {
  readonly href: string;
  readonly label: string;
}

function NavLinks({ items, onNavigate }: { items: readonly ShellNavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const Icon = ICONS[item.href] ?? LayoutDashboard;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex min-h-11 items-center gap-3 rounded-sm px-3 font-display text-sm font-medium transition-colors",
                active ? "bg-white/[0.07] text-white" : "text-steel-300 hover:bg-white/[0.04] hover:text-white"
              )}
            >
              {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 bg-forge-500" />}
              <Icon className={cn("h-4 w-4", active ? "text-forge-400" : "text-steel-400 group-hover:text-steel-200")} aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function AccountCard({ email, role }: { email: string; role: StaffRole }) {
  return (
    <div className="border-t border-white/10 p-4">
      <p className="truncate text-sm text-white" title={email}>{email}</p>
      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-forge-400">{ROLE_LABELS[role]}</p>
      <form action={signOutAction} className="mt-3">
        <button
          type="submit"
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-sm border border-white/12 px-3 font-display text-xs font-semibold uppercase tracking-wider text-steel-200 transition-colors hover:border-forge-500 hover:text-white"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </form>
    </div>
  );
}

/** Responsive admin chrome: fixed sidebar on desktop, slide-in drawer on mobile/tablet. */
export function AdminShell({
  items,
  email,
  role,
  children,
}: {
  items: readonly ShellNavItem[];
  email: string;
  role: StaffRole;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const pathname = usePathname();
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-dvh lg:pl-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/10 bg-carbon-950 lg:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <BrandLogo theme="dark" size="sm" showTagline={false} />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-industrial text-steel-400">Portfolio CMS</p>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto p-3">
          <NavLinks items={items} />
        </nav>
        <AccountCard email={email} role={role} />
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 bg-carbon-950/95 px-4 backdrop-blur-md lg:hidden">
        <BrandLogo theme="dark" size="sm" showTagline={false} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={open}
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 bg-carbon-900 text-steel-100"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="admin-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              aria-hidden="true"
            />
            <motion.div
              key={`admin-drawer-${pathname}`}
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
              animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col border-r border-white/10 bg-carbon-950 lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <span className="font-mono text-[11px] uppercase tracking-industrial text-forge-400">Portfolio CMS</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close admin menu"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 text-steel-100"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto p-3">
                <NavLinks items={items} onNavigate={() => setOpen(false)} />
              </nav>
              <AccountCard email={email} role={role} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
