"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/use-auth";
import { Toaster } from "@/components/ui/sonner";
import type { UserRole } from "@/lib/types";

const adminLinks = [
  ["Tổng quan", "/admin"],
  ["Studio", "/admin/settings"],
  ["Nhiếp ảnh gia", "/admin/photographers"],
  ["Dịch vụ", "/admin/services"],
];

export function PrivateArea({
  role,
  title,
  children,
}: {
  role: UserRole;
  title: string;
  children: ReactNode;
}) {
  const { user, loading, error } = useAuth(role);
  // Customer pages share the Lumora palette for shadcn components.
  useEffect(() => {
    if (role !== "CUSTOMER") return;
    document.body.classList.add("lm-theme");
    return () => document.body.classList.remove("lm-theme");
  }, [role]);
  if (loading)
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-stone-600">
        Đang kiểm tra tài khoản…
      </main>
    );
  if (!user)
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p role="alert" className="text-red-700">
          {error}
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block text-amber-800 underline"
        >
          Đăng nhập
        </Link>
      </main>
    );

  return (
    <main className="min-h-[80vh] bg-stone-50 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-amber-800">
              Lumora
            </p>
            <h1 className="mt-2 text-3xl font-light">{title}</h1>
          </div>
          <p className="text-sm text-stone-600">
            {user.name} · {user.email}
          </p>
        </div>
        {role === "ADMIN" && (
          <nav aria-label="Quản trị" className="mb-8 flex flex-wrap gap-2">
            {adminLinks.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm hover:border-amber-700"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}
        {children}
      </div>
      {role === "CUSTOMER" && <Toaster position="top-right" richColors />}
    </main>
  );
}

export const panelClass =
  "rounded-2xl border border-stone-200 bg-white p-6 shadow-sm";
export const fieldClass =
  "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-amber-700";
export const actionClass =
  "rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50";

export function FormMessage({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  return (
    <>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="text-sm text-emerald-700">
          {success}
        </p>
      )}
    </>
  );
}
