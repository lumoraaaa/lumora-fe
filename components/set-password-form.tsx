"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell, buttonClass, inputClass } from "./auth-shell";
import { api } from "@/lib/api";

const schema = z.object({
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự."),
});
type FormValues = z.infer<typeof schema>;

export function SetPasswordForm({
  token,
  invite,
}: {
  token?: string;
  invite?: boolean;
}) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function submit(values: FormValues) {
    setError("");
    try {
      await api(invite ? "/auth/accept-invite" : "/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password: values.password }),
      });
      setDone(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Liên kết không hợp lệ hoặc đã hết hạn.",
      );
    }
  }

  return (
    <AuthShell
      title={invite ? "Tham gia Lumora" : "Mật khẩu mới"}
      subtitle={
        invite
          ? "Đặt mật khẩu để truy cập tài khoản nhiếp ảnh gia."
          : "Chọn mật khẩu mới cho tài khoản của bạn."
      }
    >
      {!token ? (
        <div>
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            Liên kết không hợp lệ.
          </p>
          {!invite && (
            <Link
              href="/forgot-password"
              className="mt-5 inline-block text-sm font-medium text-[#8e6126] transition hover:text-[#2f2117]"
            >
              Yêu cầu liên kết mới →
            </Link>
          )}
        </div>
      ) : done ? (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          Mật khẩu đã được cập nhật.{" "}
          <Link
            href="/login"
            className="font-medium underline underline-offset-4"
          >
            Đăng nhập
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit(submit)} className="space-y-5">
          <label className="block text-sm font-medium text-[#2f2117]/80">
            Mật khẩu mới
            <input
              type="password"
              autoComplete="new-password"
              {...register("password")}
              className={inputClass}
            />
          </label>
          {errors.password && (
            <p className="text-sm text-red-700">{errors.password.message}</p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <button type="submit" disabled={isSubmitting} className={buttonClass}>
            {isSubmitting ? "Đang lưu…" : "Lưu mật khẩu"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
