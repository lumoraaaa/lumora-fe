"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Portfolio } from "@/lib/portfolio";
import {
  CtaBand,
  EmptyState,
  lmSmallPill,
  lmWrap,
} from "@/components/lumora-ui";

function PortfolioDetailContent() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Portfolio | null>(null);
  const [error, setError] = useState("");
  const licensedDemo = item?.slug.startsWith("demo-imagery-") ?? false;
  useEffect(() => {
    const controller = new AbortController();
    api<Portfolio>(`/portfolios/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
    })
      .then(setItem)
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được bộ ảnh.",
          );
      });
    return () => controller.abort();
  }, [slug]);
  return (
    <main className="lm-site flex-1">
      <section className="lm-surface lm-lattice border-b border-[#ded3bf] pb-16 pt-14 sm:pt-20">
        <div className={`${lmWrap} text-center`}>
          <nav
            aria-label="Đường dẫn"
            className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]"
          >
            <Link href="/" className="hover:text-[#2f2117]">
              Lumora
            </Link>
            <span className="mx-2 text-[#ba9e69]">/</span>
            <Link href="/portfolio" className="hover:text-[#2f2117]">
              Thư viện
            </Link>
          </nav>
          {!item && !error && (
            <p role="status" className="py-16 text-[#2f2117]/60">
              Đang tải bộ ảnh…
            </p>
          )}
          {error && (
            <div className="mx-auto mt-12 max-w-2xl text-left">
              <EmptyState
                title="Không tìm thấy bộ ảnh"
                copy={error}
                action={
                  <Link href="/portfolio" className={lmSmallPill}>
                    ← Tất cả bộ ảnh
                  </Link>
                }
              />
            </div>
          )}
          {item && (
            <>
              <h1 className="lm-display mx-auto mt-6 max-w-4xl text-[44px] sm:text-7xl">
                {item.title}
              </h1>
              <p className="mt-5 text-sm text-[#2f2117]/60">
                {item.photographer?.displayName ??
                  (licensedDemo ? "Ảnh minh họa có ghi nguồn" : "Lumora Studio")}
                <span className="mx-3 text-[#ba9e69]">◆</span>
                {item.photos.length} ảnh
              </p>
              {item.description && licensedDemo ? (
                <div className="mx-auto mt-6 max-w-2xl text-sm leading-6 text-[#2f2117]/65">
                  <p>{item.description}</p>
                  <Link href="/photo-credits" className="mt-2 inline-block text-[#8e6126] underline">
                    Xem tác giả, ảnh gốc và giấy phép
                  </Link>
                </div>
              ) : item.description ? (
                <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line font-[family-name:var(--font-cormorant)] text-2xl italic leading-snug text-[#8e6126]">
                  {item.description}
                </p>
              ) : null}
            </>
          )}
        </div>
      </section>
      {item && (
        <section className="lm-surface py-16">
          <div className={lmWrap}>
            {item.photos.length === 0 ? (
              <EmptyState title="Chưa có ảnh công khai" />
            ) : (
              <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
                {item.photos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="mb-5 break-inside-avoid overflow-hidden rounded-[18px] bg-[#fffdf8] p-2.5 shadow-[0_20px_40px_-30px_rgba(47,33,23,.6)]"
                  >
                    {photo.url && (
                      <Image
                        src={photo.url}
                        alt={photo.alt ?? item.title}
                        width={1200}
                        height={1500}
                        unoptimized
                        className="h-auto w-full rounded-[12px] object-cover"
                      />
                    )}
                    {photo.alt && !licensedDemo && (
                      <figcaption className="px-2 pb-1 pt-3 text-center font-[family-name:var(--font-cormorant)] text-lg italic text-[#2f2117]/70">
                        {photo.alt}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#ded3bf] pt-8">
              <Link href="/portfolio" className={lmSmallPill}>
                ← Tất cả bộ ảnh
              </Link>
              <Link
                href="/booking"
                className="text-sm font-medium text-[#8e6126] hover:text-[#2f2117]"
              >
                Đặt một buổi chụp như thế này →
              </Link>
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </main>
  );
}

export default function PortfolioDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="lm-site lm-surface flex-1 p-12 text-[#2f2117]/60">
          Đang tải bộ ảnh…
        </main>
      }
    >
      <PortfolioDetailContent />
    </Suspense>
  );
}
