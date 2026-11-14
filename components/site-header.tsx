"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const nav = [
  ["Giới thiệu", "/#studio"],
  ["Dịch vụ", "/services"],
  ["Thư viện", "/portfolio"],
  ["Bài viết", "/blog"],
  ["Quy trình", "/#process"],
  ["Hỏi đáp", "/#faq"],
] as const;

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const load = () =>
      api<User>("/auth/me")
        .then(setUser)
        .catch(() => setUser(null));
    void load();
    window.addEventListener("lumora-auth", load);
    return () => window.removeEventListener("lumora-auth", load);
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    router.push("/");
  }

  const accountHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "PHOTOGRAPHER"
        ? "/staff"
        : "/account";

  if (pathname.startsWith("/admin") || pathname.startsWith("/staff"))
    return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#08090d]/95 text-white backdrop-blur-xl">
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-7 px-5 sm:px-8 lg:px-12"
      >
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-[21px] font-black uppercase tracking-[-0.08em] text-white"
        >
          <span className="h-4 w-4 -skew-x-12 rounded-[2px] bg-[#5975f5] shadow-[0_0_18px_#5975f5]" />
          LUMORA<span className="text-[#6880f8]">.</span>
        </Link>
        <div className="hidden items-center gap-7 lg:flex xl:gap-9">
          {nav.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-[11px] font-semibold uppercase tracking-[0.17em] text-white/55 transition hover:text-white"
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-4 lg:flex">
          {user ? (
            <>
              <Link
                href={accountHref}
                className="max-w-32 truncate text-xs text-white/70 hover:text-white"
              >
                {user.name}
              </Link>
              <button
                onClick={logout}
                className="text-xs text-white/45 hover:text-white"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="text-xs text-white/70 hover:text-white"
            >
              Đăng nhập
            </Link>
          )}
          <Link
            href="/booking"
            className="rounded-md bg-[#3856d9] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.13em] shadow-[0_5px_24px_rgba(52,81,217,.3)] transition hover:bg-[#4c69ed]"
          >
            Đặt lịch chụp
          </Link>
        </div>
        <button
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded border border-white/15 lg:hidden"
        >
          <span className="h-px w-5 bg-white" />
          <span className="h-px w-5 bg-white" />
          <span className="h-px w-5 bg-white" />
        </button>
      </nav>
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#08090d] px-5 pb-6 pt-2 lg:hidden">
          {nav.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-white/10 py-4 text-sm uppercase tracking-[0.15em] text-white/75"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/services"
            onClick={() => setMenuOpen(false)}
            className="block border-b border-white/10 py-4 text-sm uppercase tracking-[0.15em] text-white/75"
          >
            Tất cả gói chụp
          </Link>
          {user ? (
            <div className="flex items-center justify-between pt-5">
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="text-sm"
              >
                {user.name}
              </Link>
              <button onClick={logout} className="text-sm text-white/60">
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="block pt-5 text-sm"
            >
              Đăng nhập
            </Link>
          )}
          <Link
            href="/booking"
            onClick={() => setMenuOpen(false)}
            className="mt-5 block rounded bg-[#3856d9] px-5 py-3 text-center text-sm font-semibold"
          >
            Đặt lịch chụp
          </Link>
        </div>
      )}
    </header>
  );
}
