"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell, buttonClass, inputClass } from "@/components/auth-shell";
import { api } from "@/lib/api";

const schema = z.object({ email: z.email("Email không hợp lệ.") });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function submit(values: FormValues) {
    setError("");
    try {
      await api("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify(values),
      });
      setSent(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể gửi yêu cầu.",
      );
    }
  }

  return (
    <AuthShell
      title="Đặt lại mật khẩu"
      subtitle="Nhập email tài khoản để nhận liên kết đặt lại mật khẩu."
    >
      {sent ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800"
        >
          Nếu email tồn tại, Lumora đã gửi hướng dẫn đặt lại mật khẩu.
        </p>
      ) : (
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
            <p className="text-sm text-red-700">{errors.email.message}</p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={isSubmitting} className={buttonClass}>
            {isSubmitting ? "Đang gửi…" : "Gửi liên kết"}
          </button>
        </form>
      )}
      <p className="mt-7 text-sm text-[#2f2117]/60">
        Đã nhớ mật khẩu?{" "}
        <Link
          href="/login"
          className="font-medium text-[#8e6126] transition hover:text-[#2f2117]"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthShell>
  );
}
