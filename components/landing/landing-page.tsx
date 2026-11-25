"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { api, vnd } from "@/lib/api";
import {
  articleCoverUrl,
  type Article,
  type ArticleList,
} from "@/lib/articles";
import { describeTiers } from "@/lib/payments";
import type { ServicePackage, Studio } from "@/lib/types";
import {
  CtaBand,
  Eyebrow,
  lmBrownPill,
  lmGhostPill,
  lmGoldPill,
  lmWrap,
  SectionHeading,
} from "@/components/lumora-ui";

const wrap = lmWrap;
const brownPill = lmBrownPill;
const ghostPill = lmGhostPill;
const goldPill = lmGoldPill;

const fallbackImages = [
  "/demo/ai-portrait-ivory.jpg",
  "/demo/ai-family-warm.jpg",
  "/demo/ai-couple-golden.jpg",
  "/demo/ai-maternity-ivory.jpg",
  "/demo/ai-child-play.jpg",
  "/demo/ai-brand-founder.jpg",
];

const gallery = [
  ["/demo/ai-portrait-ivory.jpg", "Chân dung ánh sáng mềm"],
  ["/landing/editorial.jpg", "Editorial"],
  ["/demo/ai-maternity-ivory.jpg", "Mẹ bầu"],
  ["/demo/web-portrait-monochrome.jpg", "Đen trắng"],
  ["/demo/ai-family-warm.jpg", "Gia đình"],
  ["/landing/couple.jpg", "Cặp đôi"],
  ["/demo/ai-child-play.jpg", "Em bé"],
  ["/landing/family.jpg", "Khoảnh khắc ở nhà"],
] as const;

const steps = [
  ["Chọn gói", "Giá và số ảnh rõ ràng trước khi đặt"],
  ["Chọn giờ", "Chỉ hiện khung giờ thật còn trống"],
  ["Đặt cọc VietQR", "Ngân hàng báo có là đơn được xác nhận"],
  ["Nhận ảnh", "Theo dõi tiến độ trong tài khoản"],
] as const;

const imageSrc = (src: string | null | undefined, index: number) =>
  src || fallbackImages[index % fallbackImages.length];
const isRemote = (src: string) => /^https?:\/\//.test(src);

function Polaroid({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <div
      className={`absolute hidden bg-[#fffdf8] p-2.5 pb-9 shadow-[0_24px_50px_-20px_rgba(47,33,23,.55)] lg:block ${className}`}
    >
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="260px"
          className="object-cover"
        />
      </div>
    </div>
  );
}

function Hero({
  packages,
  studio,
}: {
  packages: ServicePackage[];
  studio: Studio | null;
}) {
  const minPrice = packages.length
    ? Math.min(...packages.map((item) => item.priceVnd))
    : null;
  const fullRefundHours = studio?.cancellationTiers?.find(
    (tier) => tier.refundPercent === 100,
  )?.minHoursBefore;
  const stats = [
    [String(packages.length || "—"), "Gói chụp đang mở"],
    ["15′", "Giữ chỗ khi đặt lịch"],
    ["VietQR", "Cọc xác nhận tự động"],
    [
      fullRefundHours !== undefined ? `${fullRefundHours}h` : "—",
      "Hủy trước, hoàn 100% cọc",
    ],
  ];
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pb-16 pt-28">
      <Image
        src="/demo/ai-studio-bts.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="scale-110 object-cover blur-[6px]"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,247,241,.92)_0%,rgba(249,247,241,.82)_45%,rgba(243,236,220,.7)_100%)]" />
      <Polaroid
        src="/demo/ai-family-warm.jpg"
        alt="Ảnh gia đình mẫu"
        className="left-[3%] top-[17%] h-52 w-40 -rotate-6"
      />
      <Polaroid
        src="/demo/ai-maternity-ivory.jpg"
        alt="Ảnh mẹ bầu mẫu"
        className="left-[6%] top-[60%] h-44 w-36 rotate-[8deg]"
      />
      <Polaroid
        src="/demo/ai-couple-golden.jpg"
        alt="Ảnh cặp đôi mẫu"
        className="right-[3%] top-[15%] h-52 w-40 rotate-[7deg]"
      />
      <Polaroid
        src="/demo/ai-child-play.jpg"
        alt="Ảnh em bé mẫu"
        className="right-[6%] top-[58%] h-44 w-36 -rotate-[9deg]"
      />
      <div className={`${wrap} relative text-center`}>
        <p className="lm-reveal inline-flex rounded-full bg-[#f9f7f1]/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
          Studio chân dung & gia đình · Đặt lịch trực tuyến
        </p>
        <h1 className="lm-display lm-reveal mx-auto mt-8 max-w-5xl text-[44px] leading-[0.95] sm:text-[76px] xl:text-[92px]">
          Mỗi khoảnh khắc
          <br />
          đều xứng đáng
          <br />
          <em>được kể lại</em>
        </h1>
        <div className="lm-reveal mx-auto mt-10 max-w-xl rounded-2xl bg-[#f9f7f1]/75 px-6 py-5 text-base leading-7 text-[#2f2117]/80 backdrop-blur-sm">
          Lumora chụp chân dung, gia đình và concept bằng ánh sáng tự nhiên.
          Chọn gói, chọn giờ, đặt cọc qua VietQR — xong trong vài phút.
          {minPrice !== null && (
            <>
              {" "}
              <strong className="text-[#2f2117]">
                Từ {vnd(minPrice)} trọn gói.
              </strong>
            </>
          )}
        </div>
        <div className="lm-reveal mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/booking" className={brownPill}>
            Đặt lịch chụp →
          </Link>
          <Link href="/services" className={ghostPill}>
            Xem {packages.length || ""} gói dịch vụ
          </Link>
        </div>
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(([value, label]) => (
            <div
              key={label}
              className="rounded-[18px] border border-[#ded3bf]/60 bg-[#f9f7f1]/70 px-4 py-5"
            >
              <p className="lm-display text-3xl normal-case text-[#8e6126]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2f2117]/60">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StepsStrip() {
  return (
    <section className="lm-surface border-y border-[#ded3bf] py-14">
      <div className={wrap}>
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
          Đặt lịch với Lumora
        </p>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, copy], index) => (
            <li key={title} className="text-center">
              <p className="lm-display text-3xl text-[#2f2117]">
                <span className="mr-2 text-[#ba9e69]">0{index + 1}</span>
                {title}
              </p>
              <p className="mt-2 text-sm text-[#2f2117]/60">{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FeatureBanner({
  eyebrow,
  title,
  accent,
  copy,
  href,
  cta,
  meta,
  media,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  copy: string;
  href: string;
  cta: string;
  meta: string;
  media: ReactNode;
}) {
  return (
    <div className="grid overflow-hidden rounded-[22px] shadow-[0_30px_60px_-35px_rgba(47,33,23,.6)] lg:grid-cols-[1fr_1.05fr]">
      <div className="lm-surface-deep lm-lattice flex flex-col justify-center px-8 py-14 sm:px-14">
        <Eyebrow light>{eyebrow}</Eyebrow>
        <h2 className="lm-display mt-6 text-5xl text-[#f9f7f1] sm:text-6xl">
          {title}
          <br />
          <em className="text-[#ba9e69]">{accent}</em>
        </h2>
        <p className="mt-6 max-w-md text-base leading-7 text-[#f9f7f1]/75">
          {copy}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link href={href} className={goldPill}>
            {cta}
          </Link>
          <p className="text-xs text-[#f9f7f1]/55">{meta}</p>
        </div>
      </div>
      <div className="relative min-h-[420px] bg-[#e9dcc6]">{media}</div>
    </div>
  );
}

function Banners() {
  return (
    <section className="lm-surface lm-lattice py-24">
      <div className={`${wrap} space-y-16`}>
        <FeatureBanner
          eyebrow="Bộ sưu tập 2026"
          title="Mùa nắng"
          accent="dịu dàng bên người thương"
          copy="Ánh chiều, phố cây xanh và hai người đi cạnh nhau. Một buổi chụp nhẹ nhàng, không gượng ép — ảnh chỉnh màu ấm và trả trong tài khoản của bạn."
          href="/services"
          cta="Khám phá gói cặp đôi"
          meta="Ngoại cảnh · Studio · Theo yêu cầu"
          media={
            <Image
              src="/demo/ai-couple-golden.jpg"
              alt="Cặp đôi đi dạo trong nắng chiều"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
          }
        />
        <FeatureBanner
          eyebrow="Về Lumora"
          title="Lumora studio"
          accent="kể chuyện bằng ánh sáng"
          copy="Một buổi chụp khoảng hai giờ, một nhiếp ảnh gia đi cùng bạn từ lúc chọn trang phục đến khi chọn ảnh. Lịch, cọc và tiến độ đều nằm trong một tài khoản."
          href="/portfolio"
          cta="Xem thư viện Lumora"
          meta="Chân dung · Gia đình · Concept"
          media={
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#f6ecdb,#e2d0b1)]">
              {[
                [
                  "/demo/ai-family-warm.jpg",
                  "left-[8%] top-[12%] h-56 w-44 -rotate-6",
                ],
                [
                  "/demo/web-portrait-monochrome.jpg",
                  "left-[36%] top-[6%] h-64 w-48 rotate-3",
                ],
                [
                  "/demo/ai-child-play.jpg",
                  "left-[12%] top-[52%] h-52 w-40 rotate-[5deg]",
                ],
                [
                  "/demo/ai-maternity-ivory.jpg",
                  "left-[58%] top-[46%] h-56 w-44 -rotate-[7deg]",
                ],
              ].map(([src, position]) => (
                <div
                  key={src}
                  className={`absolute bg-[#fffdf8] p-2 pb-7 shadow-[0_18px_40px_-18px_rgba(47,33,23,.6)] ${position}`}
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          }
        />
      </div>
    </section>
  );
}

function Services({ packages }: { packages: ServicePackage[] }) {
  const items = packages.slice(0, 6);
  return (
    <section id="dich-vu" className="lm-surface lm-lattice py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Dịch vụ"
          title="Chọn câu chuyện"
          accent="bạn muốn kể"
          copy="Mỗi gói ghi rõ thời lượng, số ảnh và tiền cọc. Giá được chốt tại thời điểm bạn đặt."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const src = imageSrc(item.coverImageUrl, index);
            return (
              <Link
                key={item.id}
                href={`/services/${item.slug}`}
                className="group relative block h-[540px] overflow-hidden rounded-[18px] bg-[#2f2117]"
              >
                <Image
                  src={src}
                  alt={item.name}
                  fill
                  unoptimized={isRemote(src)}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d140d]/90 via-[#1d140d]/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-8 text-[#f9f7f1]">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ba9e69]">
                    {item.category?.name ?? "Concept"}
                  </p>
                  <h3 className="lm-display mt-3 text-[32px] leading-none">
                    {item.name}
                  </h3>
                  {item.summary && (
                    <p className="mt-3 line-clamp-2 text-sm text-[#f9f7f1]/75">
                      {item.summary}
                    </p>
                  )}
                  <div className="mt-5 flex items-center justify-between text-sm">
                    <span className="text-[#f9f7f1]/70">
                      Từ {vnd(item.priceVnd)}
                    </span>
                    <span className="font-medium transition group-hover:translate-x-1">
                      Xem chi tiết →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        <p className="mt-10 text-center">
          <Link
            href="/services"
            className="text-sm font-medium text-[#8e6126] underline-offset-4 hover:underline"
          >
            Xem tất cả gói chụp →
          </Link>
        </p>
      </div>
    </section>
  );
}

function Gallery() {
  return (
    <section className="lm-surface py-28">
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow="Thư viện ảnh"
            title="Khoảnh khắc"
            accent="đã được giữ lại"
          />
          <Link
            href="/portfolio"
            className="lm-pill h-12 border border-[#2f2117]/30 px-6 text-sm hover:bg-[#f9f7f1]"
          >
            Xem toàn bộ thư viện →
          </Link>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {gallery.map(([src, label]) => (
            <figure
              key={src}
              className="group relative aspect-[3/4] overflow-hidden rounded-[18px] bg-[#e9dcc6]"
            >
              <Image
                src={src}
                alt={label}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1d140d]/70 to-transparent p-4 text-sm text-[#f9f7f1] opacity-0 transition group-hover:opacity-100">
                {label}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Commitments({ studio }: { studio: Studio | null }) {
  const tiers = studio?.cancellationTiers;
  const items = [
    [
      "Giá & cọc minh bạch",
      "Giá gói, dịch vụ thêm và tiền cọc hiện trước khi bạn xác nhận; hệ thống chốt giá tại thời điểm đặt.",
      "/services",
    ],
    [
      "Giữ chỗ thật",
      "Khung giờ được giữ 15 phút cho riêng bạn. Chuyển khoản VietQR, ngân hàng báo có là đơn được ghi nhận.",
      "/booking",
    ],
    [
      "Hoàn cọc rõ ràng",
      tiers?.length
        ? `${describeTiers(tiers)[0]}. Studio hủy thì hoàn 100%.`
        : "Mức hoàn cọc được ghi rõ theo từng mốc thời gian; studio hủy thì hoàn 100%.",
      "/#chinh-sach",
    ],
  ] as const;
  return (
    <section
      id="cam-ket"
      className="lm-surface-deep lm-lattice scroll-mt-24 py-28 text-[#f9f7f1]"
    >
      <div className={wrap}>
        <SectionHeading
          light
          eyebrow="Ba điều Lumora giữ"
          title="Cam kết"
          accent="bằng việc làm"
        />
        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {items.map(([title, copy, href], index) => (
            <article key={title}>
              <p className="lm-display text-6xl text-[#ba9e69]/80">
                0{index + 1}
              </p>
              <h3 className="lm-display mt-6 text-4xl">{title}</h3>
              <p className="mt-4 text-sm leading-7 text-[#f9f7f1]/70">{copy}</p>
              <Link
                href={href}
                className="mt-6 inline-flex text-sm text-[#ba9e69] hover:text-[#f9f7f1]"
              >
                Tìm hiểu thêm →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function pickTiers(packages: ServicePackage[]) {
  const sorted = [...packages].sort((a, b) => a.priceVnd - b.priceVnd);
  if (sorted.length <= 3) return sorted;
  return [
    sorted[0],
    sorted[Math.floor(sorted.length / 2)],
    sorted[sorted.length - 1],
  ];
}

function Pricing({
  packages,
  studio,
}: {
  packages: ServicePackage[];
  studio: Studio | null;
}) {
  const tiers = pickTiers(packages);
  const policy = studio?.cancellationTiers?.length
    ? describeTiers(studio.cancellationTiers)
    : [];
  return (
    <section id="bang-gia" className="lm-surface lm-lattice scroll-mt-24 py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Bảng giá · Trọn gói"
          title="Gói nào"
          accent="dành cho bạn?"
          copy="Chọn gói phù hợp với câu chuyện bạn muốn kể."
        />
        <div className="mt-16 grid items-center gap-6 lg:grid-cols-3">
          {tiers.map((item, index) => {
            const featured = tiers.length === 3 && index === 1;
            const features = [
              `${item.durationMinutes} phút chụp cùng nhiếp ảnh gia`,
              `${item.editedPhotoCount} ảnh chỉnh sửa hoàn thiện`,
              `${item.deliveredPhotoCount} ảnh gốc bàn giao`,
              `Cọc ${item.depositPercent}% qua VietQR, giữ chỗ 15 phút`,
              ...item.styleTags.slice(0, 3).map((tag) => `Phong cách ${tag}`),
              "Theo dõi tiến độ & nhận ảnh trong tài khoản",
            ];
            return (
              <article
                key={item.id}
                className={`relative flex flex-col rounded-[22px] ${
                  featured
                    ? "lm-surface-deep px-10 pb-10 pt-16 text-[#f9f7f1] shadow-[0_30px_60px_-30px_rgba(36,23,16,.8)] lg:-my-6"
                    : "border border-[#ded3bf] bg-[#fffaf0] p-10"
                }`}
              >
                {featured && (
                  <span className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-[#ba9e69] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2f2117]">
                    Được chọn nhiều
                  </span>
                )}
                <h3 className="lm-display text-4xl">{item.name}</h3>
                <p
                  className={`mt-3 min-h-12 text-sm leading-6 ${
                    featured ? "text-[#f9f7f1]/70" : "text-[#2f2117]/65"
                  }`}
                >
                  {item.summary || item.category?.name}
                </p>
                <p className="lm-display mt-8 text-5xl normal-case">
                  {new Intl.NumberFormat("vi-VN").format(item.priceVnd)}
                  <span className="text-3xl">đ</span>
                </p>
                <p
                  className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.15em] ${
                    featured ? "text-[#ba9e69]" : "text-[#8e6126]"
                  }`}
                >
                  Giá trọn gói · đã gồm cọc {item.depositPercent}%
                </p>
                <ul
                  className={`mt-8 space-y-3 border-t pt-8 text-sm ${
                    featured
                      ? "border-[#f9f7f1]/15 text-[#f9f7f1]/85"
                      : "border-[#ded3bf] text-[#2f2117]/80"
                  }`}
                >
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span
                        aria-hidden
                        className={
                          featured ? "text-[#ba9e69]" : "text-[#8e6126]"
                        }
                      >
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/services/${item.slug}/booking`}
                  className={`lm-pill mt-10 h-12 text-sm ${
                    featured
                      ? "bg-[#ba9e69] font-semibold text-[#2f2117] hover:bg-[#c9ae7b]"
                      : "bg-[#8e6126] text-[#f9f7f1] hover:bg-[#7a5220]"
                  }`}
                >
                  Đặt {item.name}
                </Link>
              </article>
            );
          })}
        </div>
        <div
          id="chinh-sach"
          className="mx-auto mt-16 max-w-3xl scroll-mt-28 text-center text-sm leading-7 text-[#2f2117]/65"
        >
          {policy.length > 0 && (
            <p>
              <span className="font-semibold text-[#8e6126]">
                Chính sách hủy:{" "}
              </span>
              {policy.join(" · ")}. Phí chỉ tính trên tiền cọc; studio hủy hoàn
              100%.
            </p>
          )}
          {studio?.reschedulePolicy && (
            <p className="mt-2">
              <span className="font-semibold text-[#8e6126]">Đổi lịch: </span>
              {studio.reschedulePolicy}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Stories({ articles }: { articles: Article[] }) {
  if (!articles.length) return null;
  return (
    <section className="bg-gradient-to-b from-[#fbf7ed] to-[#f7efe0] py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Câu chuyện & bài viết"
          title="Hơn cả bộ ảnh"
          accent="là những câu chuyện"
        />
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {articles.map((article, index) => {
            const cover =
              articleCoverUrl(article.coverAssetId) || imageSrc(null, index);
            return (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group overflow-hidden rounded-[18px] border border-[#ded3bf] bg-[#fffaf0]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e9dcc6]">
                  <Image
                    src={cover}
                    alt={article.title}
                    fill
                    unoptimized={isRemote(cover)}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-7">
                  <h3 className="lm-display text-2xl normal-case leading-tight">
                    {article.title}
                  </h3>
                  {article.excerpt && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#2f2117]/65">
                      {article.excerpt}
                    </p>
                  )}
                  <p className="mt-5 text-sm font-medium text-[#8e6126]">
                    Đọc câu chuyện →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Visit({ studio }: { studio: Studio | null }) {
  const hours = studio?.openingHours
    ? Object.values(studio.openingHours).find(Boolean)
    : null;
  const mapHref = studio?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`
    : null;
  return (
    <section id="lien-he" className="lm-surface lm-lattice scroll-mt-24 py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Studio"
          title="Ghé thăm"
          accent={studio?.name || "Lumora"}
        />
        <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
          <article className="rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10">
            <Eyebrow>Cơ sở chính</Eyebrow>
            <h3 className="lm-display mt-4 text-4xl">
              {studio?.serviceAreas?.[0] || "Studio Lumora"}
            </h3>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-[#2f2117]/75">
              <li>📍 {studio?.address || "Địa chỉ đang cập nhật"}</li>
              {studio?.contactPhone && <li>☎ {studio.contactPhone}</li>}
              {hours && <li>🕘 Mở cửa: {hours}</li>}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/booking"
                className="lm-pill h-11 flex-1 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
              >
                Đặt lịch
              </Link>
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lm-pill h-11 flex-1 border border-[#2f2117]/30 px-6 text-sm hover:bg-[#f9f7f1]"
                >
                  Chỉ đường →
                </a>
              )}
            </div>
          </article>
          <article className="rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10">
            <Eyebrow>Khu vực phục vụ</Eyebrow>
            <h3 className="lm-display mt-4 text-4xl">Chụp tại nơi bạn chọn</h3>
            <p className="mt-6 text-sm leading-6 text-[#2f2117]/75">
              {studio?.serviceAreas?.length
                ? `Nhiếp ảnh gia di chuyển tới: ${studio.serviceAreas.join(", ")}.`
                : "Chụp tại studio hoặc ngoại cảnh theo yêu cầu."}{" "}
              Lịch trống được tính theo nhiếp ảnh gia và địa điểm thật.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {studio?.contactEmail && (
                <a
                  href={`mailto:${studio.contactEmail}`}
                  className="lm-pill h-11 flex-1 border border-[#2f2117]/30 px-6 text-sm hover:bg-[#f9f7f1]"
                >
                  Gửi email
                </a>
              )}
              <Link
                href="/services"
                className="lm-pill h-11 flex-1 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
              >
                Xem lịch trống
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function LandingPage() {
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [studio, setStudio] = useState<Studio | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    void api<ServicePackage[]>("/packages", options)
      .then(setPackages)
      .catch(() => undefined);
    void api<Studio>("/studio", options)
      .then(setStudio)
      .catch(() => undefined);
    void api<ArticleList>("/articles?page=1&perPage=3", options)
      .then((result) => setArticles(result.rows))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const sortedPackages = useMemo(
    () => [...packages].sort((a, b) => a.priceVnd - b.priceVnd),
    [packages],
  );

  return (
    <main className="lm-site">
      <Hero packages={sortedPackages} studio={studio} />
      <StepsStrip />
      <Banners />
      <Services packages={packages} />
      <Gallery />
      <Commitments studio={studio} />
      {sortedPackages.length > 0 && (
        <Pricing packages={sortedPackages} studio={studio} />
      )}
      <Stories articles={articles} />
      <Visit studio={studio} />
      <CtaBand />
    </main>
  );
}
