import Link from "next/link";
import type { ReactNode } from "react";

/** Shared building blocks for Lumora's public pages (cream & brown style). */
export const lmWrap = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12";
export const lmBrownPill =
  "lm-pill h-14 bg-[#8e6126] px-8 text-base text-[#f9f7f1] shadow-[0_14px_30px_-16px_rgba(142,97,38,.9)] hover:bg-[#7a5220] disabled:cursor-not-allowed disabled:opacity-50";
export const lmGhostPill =
  "lm-pill h-14 border border-[#2f2117]/40 bg-[#f9f7f1]/60 px-8 text-base text-[#2f2117] hover:bg-[#f9f7f1]";
export const lmGoldPill =
  "lm-pill h-12 bg-[#ba9e69] px-7 text-sm font-semibold text-[#2f2117] hover:bg-[#c9ae7b]";
export const lmSmallPill =
  "lm-pill h-11 border border-[#2f2117]/25 px-5 text-sm hover:bg-[#f9f7f1] disabled:pointer-events-none disabled:opacity-40";
export const lmCard = "rounded-[22px] border border-[#ded3bf] bg-[#fffaf0]";
export const lmInput =
  "mt-2 w-full rounded-xl border border-[#ded3bf] bg-[#fffdf8] px-4 py-3.5 text-[15px] text-[#2f2117] outline-none transition placeholder:text-[#2f2117]/35 focus:border-[#ba9e69] focus:ring-4 focus:ring-[#ba9e69]/15";

export function chipClass(active: boolean) {
  return `rounded-full border px-5 py-2.5 text-sm font-medium transition ${
    active
      ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
      : "border-[#ded3bf] bg-[#fffaf0] text-[#2f2117]/75 hover:border-[#ba9e69] hover:text-[#2f2117]"
  }`;
}

export function Eyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.3em] ${
        light ? "text-[#ba9e69]" : "text-[#8e6126]"
      }`}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  copy,
  light = false,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  copy?: string;
  light?: boolean;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : ""}>
      <Eyebrow light={light}>{eyebrow}</Eyebrow>
      <h2
        className={`lm-display mt-5 text-[40px] sm:text-6xl ${
          light ? "text-[#f9f7f1]" : "text-[#2f2117]"
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <em className={light ? "text-[#ba9e69]" : undefined}>{accent}</em>
          </>
        )}
      </h2>
      {copy && (
        <p
          className={`mt-6 text-base leading-7 ${
            light ? "text-[#f9f7f1]/70" : "text-[#2f2117]/70"
          }`}
        >
          {copy}
        </p>
      )}
    </div>
  );
}

/** Top-of-page banner used by inner public pages. */
export function PageHero({
  crumb,
  title,
  accent,
  copy,
  children,
}: {
  crumb: string;
  title: string;
  accent?: string;
  copy?: string;
  children?: ReactNode;
}) {
  return (
    <section className="lm-surface lm-lattice border-b border-[#ded3bf] pb-16 pt-14 sm:pb-20 sm:pt-20">
      <div className={`${lmWrap} text-center`}>
        <nav
          aria-label="Đường dẫn"
          className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]"
        >
          <Link href="/" className="hover:text-[#2f2117]">
            Lumora
          </Link>
          <span className="mx-2 text-[#ba9e69]">/</span>
          {crumb}
        </nav>
        <h1 className="lm-display mx-auto mt-6 max-w-4xl text-[44px] sm:text-7xl">
          {title}
          {accent && (
            <>
              <br />
              <em>{accent}</em>
            </>
          )}
        </h1>
        {copy && (
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#2f2117]/70">
            {copy}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}

export function EmptyState({
  title,
  copy,
  action,
}: {
  title: string;
  copy?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`${lmCard} px-6 py-16 text-center`}>
      <p className="lm-display text-3xl">{title}</p>
      {copy && <p className="mt-3 text-sm text-[#2f2117]/60">{copy}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function CtaBand({
  eyebrow = "Khi bạn sẵn sàng",
  title = "Câu chuyện của bạn",
  accent = "bắt đầu từ đây",
  copy = "Chọn gói chụp và thời gian phù hợp. Lumora sẽ cùng bạn chuẩn bị để buổi chụp diễn ra thật thoải mái.",
  primaryCta = { label: "Đặt lịch chụp →", href: "/booking" },
  secondaryCta = { label: "Xem các gói chụp", href: "/services" },
}: {
  eyebrow?: string;
  title?: string;
  accent?: string;
  copy?: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}) {
  return (
    <section className="lm-surface-deep lm-lattice py-28 text-center text-[#f9f7f1]">
      <div className={lmWrap}>
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h2 className="lm-display mx-auto mt-6 max-w-4xl text-5xl sm:text-7xl">
          {title}
          <br />
          <em className="text-[#ba9e69]">{accent}</em>
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-base leading-7 text-[#f9f7f1]/70">
          {copy}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href={primaryCta.href}
            className={lmGoldPill.replace("h-12", "h-14")}
          >
            {primaryCta.label}
          </Link>
          <Link
            href={secondaryCta.href}
            className="lm-pill h-14 border border-[#f9f7f1]/30 px-8 text-sm hover:bg-[#f9f7f1]/10"
          >
            {secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
