"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { api, vnd } from "@/lib/api";
import { Pencil } from "lucide-react";
import type { User } from "@/lib/types";
import type { PublicReview } from "@/lib/aftercare";
import { articleCoverUrl, type Article } from "@/lib/articles";
import type { ServicePackage, Studio } from "@/lib/types";
import { ServiceImage } from "@/components/service-image";
import {
  selectSource,
  resolveImage,
  type WebsitePayload,
  type WebsitePortfolio,
  type WebsiteSection,
  type WebsiteGlobal,
} from "@/lib/website";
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
          unoptimized={isRemote(src)}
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
  config,
  mediaUrls,
}: {
  packages: ServicePackage[];
  config: Extract<WebsiteSection, { type: "hero" }>["config"];
  mediaUrls: Record<string, string>;
}) {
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
        src={resolveImage(config.backgroundImage, mediaUrls)}
        unoptimized={isRemote(resolveImage(config.backgroundImage, mediaUrls))}
        alt=""
        fill
        priority
        sizes="100vw"
        className="scale-110 object-cover blur-[6px]"
      />
      <div
        className={
          config.overlay === "soft"
            ? "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,247,241,.92)_0%,rgba(249,247,241,.82)_45%,rgba(243,236,220,.7)_100%)]"
            : "absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(249,237,212,.9)_0%,rgba(239,219,185,.8)_50%,rgba(226,200,160,.7)_100%)]"
        }
      />
      {config.decorations.map((item, index) => (
        <Polaroid
          key={`${item.image}:${index}`}
          src={resolveImage(item.image, mediaUrls)}
          alt={item.alt}
          className={
            [
              "left-[3%] top-[17%] h-52 w-40 -rotate-6",
              "left-[6%] top-[60%] h-44 w-36 rotate-[8deg]",
              "right-[3%] top-[15%] h-52 w-40 rotate-[7deg]",
              "right-[6%] top-[58%] h-44 w-36 -rotate-[9deg]",
            ][index] || "left-[3%] top-[17%] h-52 w-40 -rotate-6"
          }
        />
      ))}
      <div className={`${wrap} relative text-center`}>
        <p className="lm-reveal inline-flex rounded-full bg-[#f9f7f1]/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
          {config.eyebrow}
        </p>
        <h1 className="lm-display lm-reveal mx-auto mt-8 max-w-5xl text-[44px] leading-[0.95] sm:text-[76px] xl:text-[92px]">
          {config.titleLines.map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
          <em>{config.accent}</em>
        </h1>
        <div className="lm-reveal mx-auto mt-10 max-w-xl rounded-2xl bg-[#f9f7f1]/75 px-6 py-5 text-base leading-7 text-[#2f2117]/80 backdrop-blur-sm">
          {config.description}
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
          <Link href={config.primaryCta.href} className={brownPill}>
            {config.primaryCta.label}
          </Link>
          <Link href={config.secondaryCta.href} className={ghostPill}>
            {config.secondaryCta.label}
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

function StepsStrip({
  config,
}: {
  config: Extract<WebsiteSection, { type: "highlights" }>["config"];
}) {
  return (
    <section className="lm-surface border-y border-[#ded3bf] py-14">
      <div className={wrap}>
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8e6126]">
          {config.eyebrow}
        </p>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {config.items.map((item, index) => (
            <li key={`${item.title}:${index}`} className="text-center">
              <p className="lm-display text-3xl text-[#2f2117]">
                <span className="mr-2 text-[#ba9e69]">0{index + 1}</span>
                {item.title}
              </p>
              <p className="mt-2 text-sm text-[#2f2117]/60">
                {item.description}
              </p>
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
  imageSide,
  background,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  copy: string;
  href: string;
  cta: string;
  meta: string;
  media: ReactNode;
  imageSide: "left" | "right";
  background: "deep" | "cream";
}) {
  return (
    <div className="grid overflow-hidden rounded-[22px] shadow-[0_30px_60px_-35px_rgba(47,33,23,.6)] lg:grid-cols-[1fr_1.05fr]">
      <div
        className={`${background === "deep" ? "lm-surface-deep" : "lm-surface"} lm-lattice flex flex-col justify-center px-8 py-14 sm:px-14 ${imageSide === "left" ? "lg:order-2" : ""}`}
      >
        <Eyebrow light={background === "deep"}>{eyebrow}</Eyebrow>
        <h2
          className={`lm-display mt-6 text-5xl sm:text-6xl ${background === "deep" ? "text-[#f9f7f1]" : "text-[#2f2117]"}`}
        >
          {title}
          <br />
          <em className="text-[#ba9e69]">{accent}</em>
        </h2>
        <p
          className={`mt-6 max-w-md text-base leading-7 ${background === "deep" ? "text-[#f9f7f1]/75" : "text-[#2f2117]/75"}`}
        >
          {copy}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link
            href={href}
            className={background === "deep" ? goldPill : brownPill}
          >
            {cta}
          </Link>
          <p
            className={`text-xs ${background === "deep" ? "text-[#f9f7f1]/55" : "text-[#2f2117]/55"}`}
          >
            {meta}
          </p>
        </div>
      </div>
      <div className="relative min-h-[420px] bg-[#e9dcc6]">{media}</div>
    </div>
  );
}

function Banner({
  config,
  mediaUrls,
  first,
  last,
}: {
  config: Extract<WebsiteSection, { type: "banner" }>["config"];
  mediaUrls: Record<string, string>;
  first: boolean;
  last: boolean;
}) {
  const collagePositions = [
    "left-[8%] top-[12%] h-56 w-44 -rotate-6",
    "left-[36%] top-[6%] h-64 w-48 rotate-3",
    "left-[12%] top-[52%] h-52 w-40 rotate-[5deg]",
    "left-[58%] top-[46%] h-56 w-44 -rotate-[7deg]",
  ];
  const media = config.collageImages.length ? (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#f6ecdb,#e2d0b1)]">
      {config.collageImages.map((image, index) => (
        <div
          key={`${image}:${index}`}
          className={`absolute bg-[#fffdf8] p-2 pb-7 shadow-[0_18px_40px_-18px_rgba(47,33,23,.6)] ${collagePositions[index]}`}
        >
          <div className="relative h-full w-full overflow-hidden">
            <Image
              src={resolveImage(image, mediaUrls)}
              unoptimized={isRemote(resolveImage(image, mediaUrls))}
              alt=""
              fill
              sizes="200px"
              className="object-cover"
            />
          </div>
        </div>
      ))}
    </div>
  ) : (
    <Image
      src={resolveImage(config.image, mediaUrls)}
      unoptimized={isRemote(resolveImage(config.image, mediaUrls))}
      alt={config.imageAlt}
      fill
      sizes="(min-width: 1024px) 50vw, 100vw"
      className="object-cover object-[50%_30%]"
    />
  );
  return (
    <section
      className={`lm-surface lm-lattice ${first ? "pt-24" : "pt-8"} ${last ? "pb-24" : "pb-8"}`}
    >
      <div className={wrap}>
        <FeatureBanner
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
          href={config.cta.href}
          cta={config.cta.label}
          meta={config.meta}
          media={media}
          imageSide={config.imageSide}
          background={config.background}
        />
      </div>
    </section>
  );
}

function Services({
  packages,
  config,
  source,
}: {
  packages: ServicePackage[];
  config: Extract<WebsiteSection, { type: "services" }>["config"];
  source: WebsiteSection["source"];
}) {
  const items = selectSource(packages, source, config.limit);
  if (!items.length) return null;
  return (
    <section id="dich-vu" className="lm-surface lm-lattice py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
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
            href={config.cta.href}
            className="text-sm font-medium text-[#8e6126] underline-offset-4 hover:underline"
          >
            {config.cta.label}
          </Link>
        </p>
      </div>
    </section>
  );
}

function Gallery({
  portfolios,
  config,
  source,
  mediaUrls,
  variant,
}: {
  portfolios: WebsitePortfolio[];
  config: Extract<WebsiteSection, { type: "gallery" }>["config"];
  source: WebsiteSection["source"];
  mediaUrls: Record<string, string>;
  variant: "grid" | "masonry";
}) {
  const gallery = selectSource(
    portfolios.filter((item) => item.photos[0]?.url),
    source,
    config.limit,
  );
  const images = config.imageRefs.slice(0, config.limit);
  if (!gallery.length && !images.length) return null;
  return (
    <section className="lm-surface py-28">
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            align="left"
            eyebrow={config.eyebrow}
            title={config.title}
            accent={config.accent}
            copy={config.description}
          />
          <Link
            href={config.cta.href}
            className="lm-pill h-12 border border-[#2f2117]/30 px-6 text-sm hover:bg-[#f9f7f1]"
          >
            {config.cta.label}
          </Link>
        </div>
        <div
          className={
            variant === "grid"
              ? "mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4"
              : "mt-14 columns-2 gap-4 lg:columns-4"
          }
        >
          {images.length
            ? images.map((ref, index) => (
                <div
                  key={`${ref}:${index}`}
                  className={`relative overflow-hidden rounded-[18px] bg-[#e9dcc6] ${variant === "grid" ? "aspect-[3/4]" : "mb-4 aspect-[3/4] break-inside-avoid"}`}
                >
                  <Image
                    src={resolveImage(ref, mediaUrls)}
                    unoptimized={isRemote(resolveImage(ref, mediaUrls))}
                    alt={`Ảnh thư viện ${index + 1}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ))
            : gallery.map((item) => (
                <Link
                  href={`/portfolio/${item.slug}`}
                  key={item.id}
                  className={`group relative block aspect-[3/4] overflow-hidden rounded-[18px] bg-[#e9dcc6] ${variant === "masonry" ? "mb-4 break-inside-avoid" : ""}`}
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

function Commitments({
  config,
}: {
  config: Extract<WebsiteSection, { type: "commitments" }>["config"];
}) {
  const items = config.items;
  return (
    <section
      id="cam-ket"
      className="lm-surface-deep lm-lattice scroll-mt-24 py-28 text-[#f9f7f1]"
    >
      <div className={wrap}>
        <SectionHeading
          light
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
        />
        <div className="mt-16 grid gap-12 md:grid-cols-3">
          {items.map((item, index) => (
            <article key={`${item.title}:${index}`}>
              <p className="lm-display text-6xl text-[#ba9e69]/80">
                0{index + 1}
              </p>
              <h3 className="lm-display mt-6 text-4xl">{item.title}</h3>
              <p className="mt-4 text-sm leading-7 text-[#f9f7f1]/70">
                {item.description}
              </p>
              <Link
                href={item.cta.href}
                className="mt-6 inline-flex text-sm text-[#ba9e69] hover:text-[#f9f7f1]"
              >
                {item.cta.label}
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
  config,
  source,
}: {
  packages: ServicePackage[];
  studio: Studio | null;
  config: Extract<WebsiteSection, { type: "pricing" }>["config"];
  source: WebsiteSection["source"];
}) {
  const tiers =
    source?.mode === "manual"
      ? selectSource(packages, source, 3)
      : pickTiers(packages);
  return (
    <section id="bang-gia" className="lm-surface lm-lattice scroll-mt-24 py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
        />
        <div className="mt-16 grid items-center gap-6 lg:grid-cols-3">
          {tiers.map((item, index) => {
            const featured = config.featuredPackageId
              ? item.id === config.featuredPackageId
              : tiers.length === 3 && index === 1;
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
                  {config.ctaLabel} {item.name}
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

function Stories({
  articles,
  config,
  source,
}: {
  articles: Article[];
  config: Extract<WebsiteSection, { type: "stories" }>["config"];
  source: WebsiteSection["source"];
}) {
  articles = selectSource(articles, source, config.limit);
  if (!articles.length) return null;
  return (
    <section className="bg-gradient-to-b from-[#fbf7ed] to-[#f7efe0] py-28">
      <div className={wrap}>
        <SectionHeading
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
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

function CustomerReviews({
  reviews,
  config,
  source,
}: {
  reviews: PublicReview[];
  config: Extract<WebsiteSection, { type: "reviews" }>["config"];
  source: WebsiteSection["source"];
}) {
  reviews = selectSource(reviews, source, config.limit);
  if (!reviews.length) return null;
  return (
    <section className="bg-[#f9f7f1] py-24">
      <div className={wrap}>
        <SectionHeading
          eyebrow={config.eyebrow}
          title={config.title}
          accent={config.accent}
          copy={config.description}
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

function Visit({
  studio,
  config,
  global,
}: {
  studio: Studio | null;
  global: WebsiteGlobal;
  config: Extract<WebsiteSection, { type: "contact" }>["config"];
}) {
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
          eyebrow={config.eyebrow}
          title={config.title}
          accent={studio?.name || config.accent}
          copy={config.description}
        />
        <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
          <article className="rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10">
            <Eyebrow>{config.visitEyebrow}</Eyebrow>
            <h3 className="lm-display mt-4 text-4xl">
              {studio?.address
                ? studio.serviceAreas?.[0] || studio.name
                : config.visitTitle}
            </h3>
            <ul className="mt-6 space-y-3 text-sm leading-6 text-[#2f2117]/75">
              {studio?.address && <li>{studio.address}</li>}
              {studio?.contactPhone && <li>{studio.contactPhone}</li>}
              {studio?.address && hours && <li>Mở cửa: {hours}</li>}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={config.bookingCta.href}
                className="lm-pill h-11 flex-1 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
              >
                {config.bookingCta.label}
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
            {global.footerLinks.social.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-4 text-sm text-[#8e6126]">
                {global.footerLinks.social.map(({ label, href }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {label} ↗
                  </a>
                ))}
              </div>
            )}
          </article>
          <article className="rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10">
            <Eyebrow>{config.areasEyebrow}</Eyebrow>
            <h3 className="lm-display mt-4 text-4xl">{config.areasTitle}</h3>
            <p className="mt-6 text-sm leading-6 text-[#2f2117]/75">
              {studio?.serviceAreas?.length
                ? `Chúng tôi nhận lịch tại ${studio.serviceAreas.join(", ")}. `
                : ""}
              {config.areasDescription}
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
                href={config.servicesCta.href}
                className="lm-pill h-11 flex-1 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
              >
                {config.servicesCta.label}
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function LandingPage({
  page,
  selectedId,
  onSelect,
}: {
  page: WebsitePayload;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}) {
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (onSelect) return;
    void api<User>("/auth/me")
      .then((user) => setIsAdmin(user.role === "ADMIN"))
      .catch(() => setIsAdmin(false));
  }, [onSelect]);
  const { packages, portfolios, articles, reviews, studio } = page.data;
  const sortedPackages = [...packages].sort((a, b) => a.priceVnd - b.priceVnd);
  const preview = Boolean(onSelect);
  return (
    <main className="lm-site">
      {page.snapshot.sections
        .filter((section) => section.visible)
        .map((section, index, visibleSections) => {
          let content: ReactNode;
          switch (section.type) {
            case "hero":
              content = (
                <Hero
                  packages={sortedPackages}
                  config={section.config}
                  mediaUrls={page.mediaUrls}
                />
              );
              break;
            case "highlights":
              content = <StepsStrip config={section.config} />;
              break;
            case "banner":
              content = (
                <Banner
                  config={section.config}
                  mediaUrls={page.mediaUrls}
                  first={visibleSections[index - 1]?.type !== "banner"}
                  last={visibleSections[index + 1]?.type !== "banner"}
                />
              );
              break;
            case "services":
              content = (
                <Services
                  packages={packages}
                  config={section.config}
                  source={section.source}
                />
              );
              break;
            case "gallery":
              content = (
                <Gallery
                  portfolios={portfolios}
                  config={section.config}
                  source={section.source}
                  mediaUrls={page.mediaUrls}
                  variant={section.variant}
                />
              );
              break;
            case "commitments":
              content = <Commitments config={section.config} />;
              break;
            case "pricing":
              content = (
                <Pricing
                  packages={sortedPackages}
                  studio={studio}
                  config={section.config}
                  source={section.source}
                />
              );
              break;
            case "reviews":
              content = (
                <CustomerReviews
                  reviews={reviews}
                  config={section.config}
                  source={section.source}
                />
              );
              break;
            case "stories":
              content = (
                <Stories
                  articles={articles}
                  config={section.config}
                  source={section.source}
                />
              );
              break;
            case "contact":
              content = (
                <Visit
                  studio={studio}
                  config={section.config}
                  global={page.global}
                />
              );
              break;
            case "finalCta":
              content = (
                <CtaBand
                  eyebrow={section.config.eyebrow}
                  title={section.config.title}
                  accent={section.config.accent}
                  copy={section.config.description}
                  primaryCta={section.config.primaryCta}
                  secondaryCta={section.config.secondaryCta}
                />
              );
              break;
          }
          return (
            <div
              key={section.id}
              data-section-id={section.id}
              className={`relative ${preview && selectedId === section.id ? "outline outline-4 outline-[#ba9e69] outline-offset-[-4px]" : ""}`}
              onClickCapture={
                preview
                  ? (event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onSelect?.(section.id);
                    }
                  : undefined
              }
            >
              {content}
              {isAdmin && !preview && (
                <Link
                  href={`/admin/website-builder/home?section=${encodeURIComponent(section.id)}`}
                  className="absolute right-5 top-24 z-30 inline-flex items-center gap-2 rounded-full bg-[#2f2117] px-4 py-2 text-xs font-semibold text-[#f9f7f1] shadow-lg hover:bg-[#8e6126]"
                >
                  <Pencil className="size-3.5" /> Chỉnh sửa section
                </Link>
              )}
            </div>
          );
        })}
    </main>
  );
}
