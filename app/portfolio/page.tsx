"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, Camera } from "lucide-react";
import { api } from "@/lib/api";
import type { PortfolioList } from "@/lib/portfolio";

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
  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 lg:px-12">
        <div className="mb-12 max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.3em] text-[#8ea2ff]">
            Lumora / Portfolio
          </p>
          <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
            Những câu chuyện
            <br />
            <span className="text-white/50">bằng ánh sáng.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/55">
            Tác phẩm được tuyển chọn từ studio và đội ngũ nhiếp ảnh gia Lumora.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="mb-8 rounded-lg border border-red-400/30 p-4 text-red-200"
          >
            {error}
          </p>
        )}
        {!data && !error && (
          <p className="py-20 text-white/50">Đang tải thư viện…</p>
        )}
        {data?.rows.length === 0 && (
          <div className="rounded-2xl border border-white/15 p-12 text-center">
            <Camera className="mx-auto mb-4 size-10 text-white/30" />
            <h2 className="text-xl font-medium">Chưa có bộ ảnh công khai</h2>
            <p className="mt-2 text-white/50">
              Các bộ ảnh mới sẽ xuất hiện sau khi được duyệt.
            </p>
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data?.rows.map((item) => (
            <Link
              key={item.id}
              href={`/portfolio/${item.slug}`}
              className="group overflow-hidden rounded-xl border border-white/10 bg-white/[.035] transition hover:border-white/30"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                {item.photos[0]?.url ? (
                  <Image
                    src={item.photos[0].url}
                    alt={item.photos[0].alt ?? item.title}
                    fill
                    unoptimized
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <Camera className="size-10 text-white/20" />
                  </div>
                )}
              </div>
              <div className="flex items-end justify-between gap-4 p-5">
                <div>
                  <p className="text-xs uppercase tracking-[.18em] text-white/45">
                    {item.photographer?.displayName ?? "Lumora Studio"}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
                </div>
                <ArrowRight className="size-5 shrink-0 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
        {data && data.total > data.perPage && (
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded border border-white/20 px-4 py-2 disabled:opacity-40"
            >
              Trước
            </button>
            <span className="text-sm text-white/60">
              {page} / {Math.ceil(data.total / data.perPage)}
            </span>
            <button
              disabled={page * data.perPage >= data.total}
              onClick={() => setPage(page + 1)}
              className="rounded border border-white/20 px-4 py-2 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
