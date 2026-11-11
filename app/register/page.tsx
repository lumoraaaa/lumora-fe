"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell, buttonClass, inputClass } from "@/components/auth-shell";
import { api } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Tên cần ít nhất 2 ký tự."),
  email: z.email("Email không hợp lệ."),
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự."),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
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
      await api("/auth/register", {
        method: "POST",
        body: JSON.stringify(values),
      });
      window.dispatchEvent(new Event("lumora-auth"));
      router.push("/account");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể tạo tài khoản.",
      );
    }
  }

  return (
    <AuthShell
      title="Tạo tài khoản"
      subtitle="Bắt đầu hành trình lưu giữ khoảnh khắc cùng Lumora."
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <label className="block text-sm font-medium text-white/80">
          Họ tên
          <input
            autoComplete="name"
            {...register("name")}
            className={inputClass}
          />
        </label>
        {errors.name && (
          <p className="text-sm text-red-300">{errors.name.message}</p>
        )}
        <label className="block text-sm font-medium text-white/80">
          Email
          <input
            type="email"
            autoComplete="email"
            {...register("email")}
            className={inputClass}
          />
        </label>
        {errors.email && (
          <p className="text-sm text-red-300">{errors.email.message}</p>
        )}
        <label className="block text-sm font-medium text-white/80">
          Mật khẩu
          <input
            type="password"
            autoComplete="new-password"
            {...register("password")}
            className={inputClass}
          />
        </label>
        {errors.password && (
          <p className="text-sm text-red-300">{errors.password.message}</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          {isSubmitting ? "Đang tạo…" : "Tạo tài khoản"}
        </button>
      </form>
      <p className="mt-7 text-sm text-white/55">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-medium text-[#a7b6ff] transition hover:text-white"
        >
          Đăng nhập
        </Link>
      </p>
    </AuthShell>
  );
}
