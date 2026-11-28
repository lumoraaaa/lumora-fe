"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import {
  Bell,
  CalendarHeart,
  LayoutGrid,
  Images,
  LifeBuoy,
  LogOut,
  Plus,
  Settings2,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/use-auth";
import type { User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const links = [
  { href: "/account", label: "Tổng quan", icon: LayoutGrid },
  { href: "/account/albums", label: "Album của tôi", icon: Images },
  { href: "/account/support", label: "Hỗ trợ", icon: LifeBuoy },
  {
    href: "/account/bookings",
    label: "Lịch chụp của tôi",
    icon: CalendarHeart,
  },
  { href: "/account/notifications", label: "Thông báo", icon: Bell },
  { href: "/account/settings", label: "Hồ sơ & bảo mật", icon: Settings2 },
] as const;

const AccountUserContext = createContext<User | null>(null);

/** Signed-in customer, available to every page inside the account area. */
export function useAccountUser() {
  const user = useContext(AccountUserContext);
  if (!user) throw new Error("useAccountUser must be used inside AccountShell");
  return user;
}

/**
 * Customer account area: Lumora palette, a side navigation on desktop and a
 * scrollable tab bar on phones, under the public site header.
 */
export function AccountShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, error } = useAuth("CUSTOMER");

  useEffect(() => {
    document.body.classList.add("lm-theme");
    return () => document.body.classList.remove("lm-theme");
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    window.dispatchEvent(new Event("lumora-auth"));
    router.push("/login");
  }

  const active = (href: string) =>
    href === "/account" ? pathname === "/account" : pathname.startsWith(href);

  if (loading)
    return (
      <main className="lm-site lm-surface min-h-[70vh] px-5 py-10" aria-busy>
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[240px_1fr]">
          <Skeleton className="hidden h-64 lg:block" />
          <div className="space-y-4">
            <Skeleton className="h-12 w-72" />
            <Skeleton className="h-56 w-full" />
          </div>
        </div>
      </main>
    );

  if (!user)
    return (
      <main className="lm-site lm-surface lm-lattice flex min-h-[70vh] items-center justify-center px-5 py-16">
        <div className="w-full max-w-md rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10 text-center">
          <h1 className="lm-display text-4xl">
            Tài khoản <em>của bạn</em>
          </h1>
          <p role="alert" className="mt-4 text-sm text-[#2f2117]/70">
            {error}
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            className="lm-pill mt-8 h-12 w-full bg-[#8e6126] text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
          >
            Đăng nhập
          </Link>
          <p className="mt-4 text-sm text-[#2f2117]/70">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#8e6126] underline"
            >
              Đăng ký
            </Link>
          </p>
        </div>
      </main>
    );

  return (
    <AccountUserContext.Provider value={user}>
      <main className="lm-site lm-surface min-h-[70vh] px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-28 lg:h-fit">
            <div className="hidden items-center gap-3 rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-4 lg:flex">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#8e6126] font-[family-name:var(--font-cormorant)] text-xl font-semibold text-[#f9f7f1]">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {user.name}
                </span>
                <span className="block truncate text-xs text-[#2f2117]/60">
                  {user.email}
                </span>
              </span>
            </div>
            <nav
              aria-label="Tài khoản"
              className="-mx-4 mt-0 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:mt-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
            >
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active(link.href) ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium transition",
                    active(link.href)
                      ? "bg-[#8e6126] text-[#f9f7f1]"
                      : "border border-[#ded3bf] bg-[#fffaf0] text-[#2f2117]/80 hover:border-[#ba9e69] lg:border-transparent lg:bg-transparent lg:hover:bg-[#f3ecdc]",
                  )}
                >
                  <link.icon className="size-4" aria-hidden />
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => void logout()}
                className="hidden items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-[#2f2117]/70 hover:bg-[#f3ecdc] lg:flex"
              >
                <LogOut className="size-4" aria-hidden /> Đăng xuất
              </button>
            </nav>
            <div className="mt-4 hidden lg:block">
              <Link
                href="/booking"
                className="lm-pill h-11 w-full gap-2 bg-[#2f2117] text-sm text-[#f9f7f1] hover:bg-[#1d1510]"
              >
                <Plus className="size-4" aria-hidden /> Đặt lịch mới
              </Link>
            </div>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <Toaster position="top-right" richColors />
    </AccountUserContext.Provider>
  );
}
