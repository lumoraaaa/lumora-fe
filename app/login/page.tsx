"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell, buttonClass, inputClass } from "@/components/auth-shell";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const schema = z.object({ email: z.email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function submit(values: FormValues) {
    setError("");
    try {
      const user = await api<User>("/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
      });
      window.dispatchEvent(new Event("lumora-auth"));
      const requested = new URLSearchParams(window.location.search).get("next");
      const safeNext =
        user.role === "CUSTOMER" &&
        requested?.startsWith("/") &&
        !requested.startsWith("//")
          ? requested
          : null;
      router.push(
        safeNext ??
          (user.role === "ADMIN"
            ? "/admin"
            : user.role === "PHOTOGRAPHER"
              ? "/staff"
              : "/account"),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể đăng nhập.");
    }
  }

  return (
    <AuthShell
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để tiếp tục cùng Lumora."
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <label className="block text-sm font-medium text-[#2f2117]/80">
          Email
          <input
            type="email"
            autoComplete="email"
            {...register("email")}
            className={inputClass}
          />
        </label>
        {errors.email && (
          <p className="text-sm text-red-700">Email không hợp lệ.</p>
        )}
        <label className="block text-sm font-medium text-[#2f2117]/80">
          Mật khẩu
          <input
            type="password"
            autoComplete="current-password"
            {...register("password")}
            className={inputClass}
          />
        </label>
        {errors.password && (
          <p className="text-sm text-red-700">Vui lòng nhập mật khẩu.</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          {isSubmitting ? "Đang đăng nhập…" : "Đăng nhập"}
        </button>
      </form>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-sm text-[#8e6126]">
        <Link href="/register" className="transition hover:text-[#2f2117]">
          Tạo tài khoản
        </Link>
        <Link href="/forgot-password" className="transition hover:text-[#2f2117]">
          Quên mật khẩu?
        </Link>
      </div>
    </AuthShell>
  );
}
