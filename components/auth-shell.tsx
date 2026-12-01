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
    <main className="lm-site lm-surface lm-lattice flex-1">
      <div className="mx-auto grid min-h-[calc(100vh-84px)] max-w-[1320px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-16">
        <aside className="relative hidden h-[640px] overflow-hidden rounded-[22px] shadow-[0_30px_60px_-35px_rgba(47,33,23,.7)] lg:block">
          <Image
            src="/demo/web-portrait-monochrome.jpg"
            alt="Chân dung tại Lumora Studio"
            fill
            priority
            sizes="(min-width: 1320px) 640px, 50vw"
            className="object-cover object-[50%_25%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#241710]/90 via-[#241710]/20 to-transparent" />
          <div className="absolute inset-x-10 bottom-10 text-[#f9f7f1]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#ba9e69]">
              Lumora Studio
            </p>
            <p className="lm-display mt-5 text-5xl">
              Khoảnh khắc đẹp
              <br />
              <em className="text-[#ba9e69]">bắt đầu từ đây</em>
            </p>
            <p className="mt-5 max-w-sm text-sm leading-7 text-[#f9f7f1]/75">
              Chọn buổi chụp phù hợp và giữ những khung hình bạn yêu thích ở một
              nơi.
            </p>
          </div>
        </aside>

        <section className="mx-auto w-full max-w-[480px] rounded-[22px] border border-[#ded3bf] bg-[#fffaf0]/95 p-8 shadow-[0_24px_60px_-40px_rgba(47,33,23,.6)] sm:p-11">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
            Tài khoản Lumora
          </p>
          <h1 className="lm-display mt-5 text-[44px] sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm leading-7 text-[#2f2117]/65">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-10 border-t border-[#ded3bf] pt-6">
            <Link
              href="/"
              className="text-xs font-medium text-[#2f2117]/55 transition hover:text-[#8e6126]"
            >
              ← Trở về trang chủ
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export const inputClass =
  "mt-2.5 w-full rounded-xl border border-[#ded3bf] bg-[#fffdf8] px-4 py-3.5 text-[15px] font-normal text-[#2f2117] outline-none transition placeholder:text-[#2f2117]/35 focus:border-[#ba9e69] focus:ring-4 focus:ring-[#ba9e69]/15";
export const buttonClass =
  "lm-pill h-[52px] w-full bg-[#8e6126] px-5 text-sm font-semibold text-[#f9f7f1] shadow-[0_14px_30px_-16px_rgba(142,97,38,.9)] hover:bg-[#7a5220] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ba9e69] disabled:cursor-not-allowed disabled:opacity-50";
