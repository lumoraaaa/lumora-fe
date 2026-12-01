"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { PortfolioList } from "@/lib/portfolio";
import {
  CtaBand,
  EmptyState,
  lmSmallPill,
  lmWrap,
  PageHero,
} from "@/components/lumora-ui";

export default function PortfolioPage() {
  const [data, setData] = useState<PortfolioList | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api<PortfolioList>(`/portfolios?page=${page}&perPage=12`, {
      signal: controller.signal,
    })
      .then((value) => {
        setData(value);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được thư viện.",
          );
      });
    return () => controller.abort();
  }, [page]);
  const pages = data ? Math.max(1, Math.ceil(data.total / data.perPage)) : 1;
  return (
    <main className="lm-site flex-1">
      <PageHero
        crumb="Thư viện"
        title="Khoảnh khắc"
        accent="đã được giữ lại"
        copy="Một góc nhìn về ánh sáng, con người và những cảm xúc được kể bằng hình ảnh."
      />
      <section className="lm-surface py-20">
        <div className={lmWrap}>
          {error && (
            <p
              role="alert"
              className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
            >
              {error}
            </p>
          )}
          {!data && !error && (
            <p role="status" className="py-16 text-center text-[#2f2117]/60">
              Đang tải thư viện…
            </p>
          )}
          {data?.rows.length === 0 && (
            <EmptyState
              title="Chưa có bộ ảnh để xem"
              copy="Hãy ghé lại thư viện của Lumora vào dịp khác."
            />
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.rows.map((item) => {
              const cover = item.photos[0]?.url;
              return (
                <Link
                  key={item.id}
                  href={`/portfolio/${item.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-[18px] bg-[#e9dcc6]"
                >
                  {cover ? (
                    <Image
                      src={cover}
                      alt={item.photos[0].alt ?? item.title}
                      fill
                      unoptimized
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="lm-surface lm-lattice flex size-full items-center justify-center">
                      <span className="lm-display text-6xl text-[#ba9e69]">
                        L
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1d140d]/85 via-[#1d140d]/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-[#f9f7f1]">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ba9e69]">
                      {item.photographer?.displayName ??
                        (item.slug.startsWith("demo-imagery-")
                          ? "Ảnh được cấp phép"
                          : "Lumora Studio")}
                    </p>
                    <h2 className="lm-display mt-3 text-[30px] leading-none">
                      {item.title}
                    </h2>
                    <p className="mt-4 text-sm text-[#f9f7f1]/75">
                      <span className="font-medium text-[#f9f7f1] transition group-hover:translate-x-1">
                        Xem bộ ảnh →
                      </span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
          {data && pages > 1 && (
            <div className="mt-14 flex items-center justify-center gap-4">
              <button
                type="button"
                className={lmSmallPill}
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                ← Trước
              </button>
              <span className="text-sm text-[#2f2117]/60">
                {page} / {pages}
              </span>
              <button
                type="button"
                className={lmSmallPill}
                disabled={page >= pages}
                onClick={() => setPage(page + 1)}
              >
                Sau →
              </button>
            </div>
          )}
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
