"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import type { WebsiteGlobal } from "@/lib/website";
import { NotificationBell } from "@/components/workspace/notification-bell";

export function LumoraLogo({
  light = false,
  logoUrl,
  studioName = "Lumora",
}: {
  light?: boolean;
  logoUrl?: string;
  studioName?: string;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`grid size-9 place-items-center rounded-full border font-[family-name:var(--font-cormorant)] text-lg italic ${
          light
            ? "border-[#ba9e69]/60 text-[#ba9e69]"
            : "border-[#8e6126]/40 text-[#8e6126]"
        }`}
      >
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="size-8 rounded-full object-cover"
          />
        ) : (
          studioName.charAt(0)
        )}
      </span>
      <span className="leading-none">
        <span
          className={`block font-[family-name:var(--font-cormorant)] text-[22px] font-semibold uppercase tracking-[0.18em] ${
            light ? "text-[#f9f7f1]" : "text-[#2f2117]"
          }`}
        >
          {studioName}
        </span>
        <span
          className={`mt-1 block text-[9px] font-semibold uppercase tracking-[0.32em] ${
            light ? "text-[#ba9e69]" : "text-[#8e6126]"
          }`}
        >
          Photo studio
        </span>
      </span>
    </span>
  );
}

export function SiteHeader({
  previewGlobal,
}: { previewGlobal?: WebsiteGlobal } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [fetchedGlobal, setGlobal] = useState<WebsiteGlobal | null>(null);
  const global = previewGlobal ?? fetchedGlobal;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (previewGlobal) return;
    const load = () =>
      api<User>("/auth/me")
        .then(setUser)
        .catch(() => setUser(null));
    void load();
    void api<WebsiteGlobal>("/website/pages/global/settings")
      .then(setGlobal)
      .catch(() => undefined);
    window.addEventListener("lumora-auth", load);
    return () => window.removeEventListener("lumora-auth", load);
  }, [previewGlobal]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/staff") ||
    (pathname.startsWith("/website-preview") && !previewGlobal)
  )
    return null;

  const home = pathname === "/" || Boolean(previewGlobal);
  const solid = !home || scrolled || menuOpen;

  return (
    <header
      className={`${home ? "fixed inset-x-0" : "sticky"} top-0 z-50 font-[family-name:var(--font-manrope)] text-[#2f2117] transition-all duration-300 ${
        solid
          ? "lm-surface border-b border-[#ded3bf]/70 shadow-[0_8px_30px_-18px_rgba(47,33,23,.35)]"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Điều hướng chính"
        className="mx-auto flex h-[84px] max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8"
      >
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          aria-label="Lumora — trang chủ"
        >
          <LumoraLogo
            logoUrl={global?.resolvedLogoUrl}
            studioName={global?.studioName}
          />
        </Link>
        <div className="hidden items-center gap-7 lg:flex">
          {(global?.navigation ?? []).map(({ label, href }) => (
            <Link
              key={`${label}:${href}`}
              href={href}
              className="text-sm font-medium text-[#2f2117]/80 transition hover:text-[#8e6126]"
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {user.role === "CUSTOMER" && <NotificationBell />}
              <Link
                href={accountHref}
                className="max-w-36 truncate rounded-full border border-[#ded3bf] bg-[#f9f7f1]/80 px-4 py-2 text-sm font-medium hover:border-[#ba9e69]"
              >
                {user.name}
              </Link>
              <button
                onClick={logout}
                className="text-sm text-[#2f2117]/60 hover:text-[#8e6126]"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-[#ded3bf] bg-[#f9f7f1]/80 px-4 py-2 text-sm font-medium hover:border-[#ba9e69]"
            >
              Đăng nhập
            </Link>
          )}
          <Link
            href="/booking"
            className="lm-pill h-11 bg-[#8e6126] px-5 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
          >
            Đặt lịch
          </Link>
        </div>
        <button
          type="button"
          aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex size-11 flex-col items-center justify-center gap-1.5 rounded-full border border-[#ded3bf] bg-[#f9f7f1]/80 lg:hidden"
        >
          <span className="h-px w-5 bg-[#2f2117]" />
          <span className="h-px w-5 bg-[#2f2117]" />
          <span className="h-px w-5 bg-[#2f2117]" />
        </button>
      </nav>
      {menuOpen && (
        <div className="border-t border-[#ded3bf] px-5 pb-6 pt-2 lg:hidden">
          {(global?.navigation ?? []).map(({ label, href }) => (
            <Link
              key={`${label}:${href}`}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-[#ded3bf]/70 py-4 text-base"
            >
              {label}
            </Link>
          ))}
          {user ? (
            <div className="flex items-center justify-between pt-5">
              <Link
                href={accountHref}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium"
              >
                {user.name}
              </Link>
              <button onClick={logout} className="text-sm text-[#2f2117]/60">
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="block pt-5 text-sm font-medium"
            >
              Đăng nhập
            </Link>
          )}
          <Link
            href="/booking"
            onClick={() => setMenuOpen(false)}
            className="lm-pill mt-5 h-12 w-full bg-[#8e6126] text-[#f9f7f1]"
          >
            Đặt lịch chụp
          </Link>
        </div>
      )}
    </header>
  );
}
