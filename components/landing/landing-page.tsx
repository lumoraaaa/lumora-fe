"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { api, vnd } from "@/lib/api";
import type { Page, PublicReview } from "@/lib/aftercare";
import {
  articleCoverUrl,
  type Article,
  type ArticleList,
} from "@/lib/articles";
import type { ServicePackage, Studio } from "@/lib/types";
import type { PortfolioList, Portfolio } from "@/lib/portfolio";
import { ServiceImage } from "@/components/service-image";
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

const steps = [
  ["Chọn gói", "Tìm trải nghiệm phù hợp với bạn"],
  ["Chọn ngày", "Dành một khoảng thời gian cho buổi chụp"],
  ["Chụp ảnh", "Thoải mái thể hiện theo cách của mình"],
  ["Nhận ảnh", "Chọn và lưu giữ khung hình yêu thích"],
] as const;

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

function Hero({ packages }: { packages: ServicePackage[] }) {
  const minPrice = packages.length
    ? Math.min(...packages.map((item) => item.priceVnd))
    : null;
  const categories = Array.from(
    new Map(
      packages.map((item) => [item.category.slug, item.category]),
    ).values(),
  ).slice(0, 4);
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
        alt="Khoảnh khắc gia đình"
        className="left-[3%] top-[17%] h-52 w-40 -rotate-6"
      />
      <Polaroid
        src="/demo/ai-maternity-ivory.jpg"
        alt="Chân dung mẹ bầu"
        className="left-[6%] top-[60%] h-44 w-36 rotate-[8deg]"
      />
      <Polaroid
        src="/demo/ai-couple-golden.jpg"
        alt="Khoảnh khắc của hai người"
        className="right-[3%] top-[15%] h-52 w-40 rotate-[7deg]"
      />
      <Polaroid
        src="/demo/ai-child-play.jpg"
        alt="Khoảnh khắc tuổi thơ"
        className="right-[6%] top-[58%] h-44 w-36 -rotate-[9deg]"
      />
      <div className={`${wrap} relative text-center`}>
        <p className="lm-reveal inline-flex rounded-full bg-[#f9f7f1]/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
          Lumora Studio · Nhiếp ảnh & những câu chuyện riêng
        </p>
        <h1 className="lm-display lm-reveal mx-auto mt-8 max-w-5xl text-[44px] leading-[0.95] sm:text-[76px] xl:text-[92px]">
          Những điều
          <br />
          thân thương
          <br />
          <em>ở lại trong ảnh</em>
        </h1>
        <div className="lm-reveal mx-auto mt-10 max-w-xl rounded-2xl bg-[#f9f7f1]/75 px-6 py-5 text-base leading-7 text-[#2f2117]/80 backdrop-blur-sm">
          Một buổi chụp dành cho những điều bạn muốn nhớ lâu hơn. Lumora tìm ánh
          sáng và nhịp điệu phù hợp để mỗi bức ảnh vẫn là chính bạn.
          {minPrice !== null && (
            <>
              {" "}
              <strong className="text-[#2f2117]">
                Gói chụp từ {vnd(minPrice)}.
              </strong>
            </>
          )}
        </div>
        <div className="lm-reveal mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/booking" className={brownPill}>
            Đặt lịch chụp →
          </Link>
          <Link href="/services" className={ghostPill}>
            Khám phá gói chụp
          </Link>
        </div>
        {categories.length > 0 && (
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((category) => (
              <Link
                href={`/services?category=${category.slug}`}
                key={category.slug}
                className="rounded-[18px] border border-[#ded3bf]/60 bg-[#f9f7f1]/70 px-4 py-5"
              >
                <p className="lm-display text-3xl normal-case text-[#8e6126]">
                  {category.name}
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2f2117]/60">
                  {
                    packages.filter(
                      (item) => item.category.slug === category.slug,
                    ).length
                  }{" "}
                  gói chụp
                </p>
              </Link>
            ))}
          </div>
        )}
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
          eyebrow="Cảm hứng"
          title="Mùa nắng"
          accent="dịu dàng bên người thương"
          copy="Ánh chiều, phố cây xanh và hai người đi cạnh nhau. Có những khoảnh khắc đẹp nhất khi ta quên mất ống kính đang ở đó."
          href="/services"
          cta="Khám phá gói chụp"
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
          copy="Chúng tôi yêu những biểu cảm tự nhiên, cử chỉ gần gũi và ánh sáng khiến bạn muốn nhìn lại thật lâu. Mỗi buổi chụp bắt đầu từ câu chuyện của riêng bạn."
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
  if (!items.length) return null;
  return (
    <section id="dich-vu" className="lm-surface lm-lattice py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Dịch vụ"
          title="Chọn câu chuyện"
          accent="bạn muốn kể"
          copy="Từ chân dung riêng tư đến những cuộc gặp gỡ thân thương, hãy chọn buổi chụp bạn muốn dành cho mình."
        />
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/services/${item.slug}`}
              className="group relative block h-[540px] overflow-hidden rounded-[18px] bg-[#2f2117]"
            >
              <ServiceImage
                item={item}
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
                    {vnd(item.priceVnd)}
                  </span>
                  <span className="font-medium transition group-hover:translate-x-1">
                    Xem chi tiết →
                  </span>
                </div>
              </div>
            </Link>
          ))}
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

function Gallery({ portfolios }: { portfolios: Portfolio[] }) {
  const gallery = portfolios.filter((item) => item.photos[0]?.url).slice(0, 8);
  if (!gallery.length) return null;
  return (
    <section className="lm-surface py-28">
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow="Thư viện ảnh"
            title="Cảm hứng"
            accent="qua từng khung hình"
          />
          <Link
            href="/portfolio"
            className="lm-pill h-12 border border-[#2f2117]/30 px-6 text-sm hover:bg-[#f9f7f1]"
          >
            Xem toàn bộ thư viện →
          </Link>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {gallery.map((item) => (
            <Link
              href={`/portfolio/${item.slug}`}
              key={item.id}
              className="group relative aspect-[3/4] overflow-hidden rounded-[18px] bg-[#e9dcc6]"
            >
              <Image
                src={item.photos[0].url!}
                alt={item.photos[0].alt || item.title}
                fill
                unoptimized={isRemote(item.photos[0].url!)}
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1d140d]/70 to-transparent p-4 text-sm text-[#f9f7f1] opacity-0 transition group-hover:opacity-100">
                {item.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Commitments() {
  const items = [
    [
      "Chọn gói phù hợp",
      "Thời lượng, số ảnh và chi phí được thể hiện cùng mỗi gói để bạn dễ cân nhắc.",
      "/services",
    ],
    [
      "Dành thời gian cho bạn",
      "Chọn ngày chụp phù hợp và chia sẻ những điều bạn mong muốn ở bộ ảnh.",
      "/booking",
    ],
    [
      "Giữ trọn cảm xúc",
      "Từ lúc chuẩn bị đến khi chọn ảnh, điều quan trọng nhất vẫn là câu chuyện của bạn.",
      "/portfolio",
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
              `${item.deliveredPhotoCount} ảnh bàn giao`,
            ];
            return (
              <article
                key={item.id}
                className={`relative flex flex-col rounded-[22px] ${
                  featured
                    ? "lm-surface-deep p-10 text-[#f9f7f1] shadow-[0_30px_60px_-30px_rgba(36,23,16,.8)] lg:-my-6"
                    : "border border-[#ded3bf] bg-[#fffaf0] p-10"
                }`}
              >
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
                  href={`/booking?package=${encodeURIComponent(item.slug)}`}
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
        {(studio?.cancellationPolicy || studio?.reschedulePolicy) && (
          <div
            id="chinh-sach"
            className="mx-auto mt-16 max-w-3xl scroll-mt-28 text-center text-sm leading-7 text-[#2f2117]/65"
          >
            {studio?.cancellationPolicy && (
              <p>
                <span className="font-semibold text-[#8e6126]">Hủy lịch: </span>
                {studio.cancellationPolicy}
              </p>
            )}
            {studio?.reschedulePolicy && (
              <p className="mt-2">
                <span className="font-semibold text-[#8e6126]">Đổi lịch: </span>
                {studio.reschedulePolicy}
              </p>
            )}
          </div>
        )}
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
          {articles.map((article) => {
            const cover = articleCoverUrl(article.coverAssetId);
            return (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group overflow-hidden rounded-[18px] border border-[#ded3bf] bg-[#fffaf0]"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e9dcc6]">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={article.title}
                      fill
                      unoptimized={isRemote(cover)}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid size-full place-items-center bg-[#d7c6ab]">
                      <span className="lm-display text-6xl text-[#8e6126]">
                        Lumora
                      </span>
                    </div>
                  )}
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

function CustomerReviews({ reviews }: { reviews: PublicReview[] }) {
  if (!reviews.length) return null;
  return (
    <section className="bg-[#f9f7f1] py-24">
      <div className={wrap}>
        <SectionHeading
          eyebrow="Khách hàng nói gì"
          title="Cảm nhận thật"
          accent="sau buổi chụp"
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-7"
            >
              <p
                className="text-lg tracking-wider text-[#b78b48]"
                aria-label={`${review.rating} trên 5 sao`}
              >
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </p>
              {review.title && (
                <h3 className="mt-4 text-lg font-semibold">{review.title}</h3>
              )}
              <p className="mt-3 line-clamp-6 whitespace-pre-wrap text-sm leading-6 text-[#2f2117]/75">
                {review.body}
              </p>
              <p className="mt-6 border-t border-[#ded3bf] pt-4 text-sm font-medium">
                {review.customer.name}
              </p>
              {review.booking.packageNameSnapshot && (
                <p className="mt-1 text-xs text-[#2f2117]/55">
                  {review.booking.packageNameSnapshot}
                </p>
              )}
            </article>
          ))}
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
          title="Kết nối"
          accent={studio?.name || "Lumora"}
        />
        <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
          <article className="rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10">
            <Eyebrow>Hẹn một buổi chụp</Eyebrow>
            <h3 className="lm-display mt-4 text-4xl">
              {studio?.address
                ? studio.serviceAreas?.[0] || studio.name
                : "Một buổi chụp dành cho bạn"}
            </h3>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-[#2f2117]/75">
              {studio?.address && <li>{studio.address}</li>}
              {studio?.contactPhone && <li>{studio.contactPhone}</li>}
              {studio?.address && hours && <li>Mở cửa: {hours}</li>}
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
                ? `Chúng tôi nhận lịch tại ${studio.serviceAreas.join(", ")}. `
                : ""}
              Chia sẻ địa điểm bạn mong muốn khi đặt lịch để Lumora chuẩn bị phù
              hợp.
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
                Xem gói chụp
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
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);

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
    void api<Page<PublicReview>>("/reviews?page=1&perPage=3", options)
      .then((result) => setReviews(result.rows))
      .catch(() => undefined);
    void api<PortfolioList>("/portfolios?page=1&perPage=8", options)
      .then((result) => setPortfolios(result.rows))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  const sortedPackages = useMemo(
    () => [...packages].sort((a, b) => a.priceVnd - b.priceVnd),
    [packages],
  );

  return (
    <main className="lm-site">
      <Hero packages={sortedPackages} />
      <StepsStrip />
      <Banners />
      <Services packages={packages} />
      <Gallery portfolios={portfolios} />
      <Commitments />
      {sortedPackages.length > 0 && (
        <Pricing packages={sortedPackages} studio={studio} />
      )}
      <CustomerReviews reviews={reviews} />
      <Stories articles={articles} />
      <Visit studio={studio} />
      <CtaBand />
    </main>
  );
}
