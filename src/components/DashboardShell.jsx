"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FolderOpen, Home, LogOut, Plus, Search } from "lucide-react";
import { useAuth } from "./AuthProvider";
import BrandMark from "./ui/BrandMark";
import Tip from "./ui/Tip";
import { loginHref } from "@/lib/redirect";

const NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/browse", label: "Browse cases", short: "Browse", icon: Search },
  { href: "/my-reports", label: "My cases", icon: FolderOpen },
];

const REPORT = { href: "/dashboard/persons/new", label: "Report someone missing", short: "Report", icon: Plus };

export default function DashboardShell({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    // Send signed-out visitors to sign in, then back to the page they asked for.
    if (!loading && !user) router.replace(loginHref(pathname, window.location.search));
  }, [user, loading, router, pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [menuOpen]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex items-center gap-3 text-ink-2" role="status">
          <span className="size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
          Opening your cases…
        </div>
      </div>
    );
  }

  const isActive = (href) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const signOut = async () => {
    await logout();
    router.replace("/");
  };


  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar (laptop and up) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line/80 bg-[linear-gradient(180deg,#17142e_0%,#0b0a16_60%,#170c22_100%)] lg:flex">
        <div className="px-5 py-5">
          <BrandMark href="/dashboard" />
        </div>

        <div className="px-3">
          <Link
            href={REPORT.href}
            className={`mb-4 flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 text-base font-semibold text-white transition ${
              isActive(REPORT.href) ? "bg-brand" : "bg-brand-strong hover:bg-brand"
            }`}
          >
            <Plus aria-hidden="true" className="size-5" />
            {REPORT.label}
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-base font-semibold transition ${
                  active
                    ? "bg-raised text-ink shadow-[inset_3px_0_0_var(--color-brand-soft)]"
                    : "text-ink-2 hover:bg-raised/60 hover:text-ink"
                }`}
              >
                <Icon aria-hidden="true" className={`size-5 ${active ? "text-brand-soft" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line/80 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-brand/25 font-semibold text-brand-soft">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-ink-3">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink-2 transition hover:bg-raised hover:text-ink"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        {/* Top bar (phone and tablet) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line/70 bg-night/95 px-4 lg:hidden">
          <BrandMark href="/dashboard" size="sm" />
          <div className="relative" ref={menuRef}>
            <Tip label="Open account menu" side="bottom" align="end">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-label={`Account menu for ${user.name}`}
                className="grid size-11 place-items-center rounded-full"
              >
                <span className="grid size-9 place-items-center rounded-full bg-brand/25 font-semibold text-brand-soft">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </span>
              </button>
            </Tip>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-64 rounded-2xl border border-line bg-surface p-3 shadow-2xl">
                <p className="truncate px-2 text-sm font-semibold text-ink">{user.name}</p>
                <p className="mb-3 truncate px-2 text-xs text-ink-3">{user.email}</p>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex h-11 w-full items-center gap-2 rounded-xl px-2 text-base text-ink-2 hover:bg-raised hover:text-ink"
                >
                  <LogOut aria-hidden="true" className="size-5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <main id="main" className="flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
          {children}
        </main>

        {/* Bottom tabs (phone and tablet) */}
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line/80 bg-night/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 lg:hidden"
        >
          {[NAV[0], NAV[1], REPORT, NAV[2]].map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            const isReport = item === REPORT;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-semibold"
              >
                <span
                  className={`grid h-8 w-12 place-items-center rounded-full transition ${
                    isReport
                      ? "bg-brand-strong text-white"
                      : active
                        ? "bg-raised text-brand-soft"
                        : "text-ink-3"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className={active || isReport ? "text-ink" : "text-ink-3"}>{item.short || item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
