import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex-1 bg-[#090b12] text-white">
      <div className="mx-auto grid min-h-[calc(100vh-76px)] max-w-[1440px] lg:grid-cols-2">
        <aside className="relative hidden min-h-[620px] overflow-hidden lg:block">
          <Image
            src="/landing/hero.jpg"
            alt="Chân dung tại Lumora Studio"
            fill
            priority
            sizes="(min-width: 1440px) 720px, 50vw"
            className="object-cover object-[58%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080a11] via-[#080a11]/10 to-[#080a11]/35" />
          <div className="absolute left-10 top-12 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.23em] text-white/80 xl:left-16">
            <span className="h-px w-10 bg-[#6880f8]" />
            Lumora Studio / Est. 2026
          </div>
          <div className="absolute bottom-12 left-10 right-10 xl:bottom-16 xl:left-16 xl:right-16">
            <span className="mb-5 block text-[11px] font-bold uppercase tracking-[0.3em] text-[#a7b6ff]">
              The art of being you
            </span>
            <p className="max-w-[580px] text-4xl font-semibold leading-[1.12] tracking-[-0.05em] xl:text-[52px]">
              Khoảnh khắc đẹp bắt đầu từ đây
              <span className="text-[#6880f8]">.</span>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
              Một không gian để bạn là chính mình, và mỗi câu chuyện được kể
              bằng ánh sáng.
            </p>
          </div>
        </aside>

        <section className="relative flex items-center justify-center border-white/10 px-5 py-12 sm:px-10 sm:py-16 lg:border-l lg:bg-[#0d1019] lg:px-12 lg:py-8 xl:px-20">
          <div className="pointer-events-none absolute right-0 top-0 h-60 w-60 rounded-full bg-[#3856d9]/10 blur-[100px]" />
          <div className="relative w-full max-w-[430px]">
            <div className="mb-9 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#a7b6ff]">
              <span className="h-px w-8 bg-[#6880f8]" />
              Tài khoản Lumora
            </div>
            <h1 className="text-[38px] font-semibold leading-[1.12] tracking-[-0.055em] text-white sm:text-[46px]">
              {title}
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/55">{subtitle}</p>
            <div className="mt-9">{children}</div>
            <div className="mt-10 border-t border-white/10 pt-6">
              <Link
                href="/"
                className="text-xs font-medium text-white/45 transition hover:text-white"
              >
                ← Trở về trang chủ
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export const inputClass =
  "mt-2.5 w-full rounded-md border border-white/15 bg-white/[0.045] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 outline-none transition focus:border-[#7288ff] focus:bg-white/[0.065] focus:ring-2 focus:ring-[#7288ff]/15";
export const buttonClass =
  "w-full rounded-md bg-[#3856d9] px-5 py-3.5 text-sm font-bold text-white shadow-[0_8px_30px_rgba(56,86,217,.24)] transition hover:bg-[#4c69ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a7b6ff] disabled:cursor-not-allowed disabled:opacity-50";
