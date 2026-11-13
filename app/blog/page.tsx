"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { articleCoverUrl, type ArticleList } from "@/lib/articles";
import { Button } from "@/components/ui/button";

export default function BlogPage() {
  const [data, setData] = useState<ArticleList | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api<ArticleList>(
      `/articles?page=${page}&perPage=9&sort=publishedAt&order=desc`,
      { signal: controller.signal },
    )
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được bài viết.",
          );
      });
    return () => controller.abort();
  }, [page]);
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / 9));
  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 lg:px-12">
        <div className="mb-14 max-w-3xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.3em] text-[#8ea2ff]">
            Lumora / Bài viết
          </p>
          <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
            Câu chuyện <span className="text-white/50">& cảm hứng.</span>
          </h1>
          <p className="mt-6 max-w-xl leading-7 text-white/55">
            Góc nhìn, kinh nghiệm và những câu chuyện đằng sau mỗi khung hình.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="mb-8 rounded-xl border border-red-400/30 p-4 text-red-200"
          >
            {error}
          </p>
        )}
        {!data && !error && (
          <p className="py-20 text-white/50">Đang tải bài viết…</p>
        )}
        {data?.rows.length === 0 && (
          <div className="rounded-2xl border border-white/15 p-14 text-center">
            <FileText className="mx-auto mb-4 size-10 text-white/25" />
            <h2 className="text-xl font-medium">Chưa có bài viết công khai</h2>
            <p className="mt-2 text-white/50">
              Những câu chuyện mới sẽ xuất hiện tại đây.
            </p>
          </div>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data?.rows.map((item) => (
            <Link
              href={`/blog/${item.slug}`}
              key={item.id}
              className="group overflow-hidden rounded-xl border border-white/10 bg-white/[.035] transition hover:border-white/30"
            >
              <div className="relative aspect-[16/10] bg-white/5">
                {item.coverAssetId ? (
                  <Image
                    src={articleCoverUrl(item.coverAssetId)}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <FileText className="size-10 text-white/20" />
                  </div>
                )}
              </div>
              <div className="p-6">
                <p className="text-[11px] uppercase tracking-[.16em] text-white/45">
                  {item.publishedAt
                    ? new Intl.DateTimeFormat("vi-VN", {
                        dateStyle: "long",
                        timeZone: "Asia/Ho_Chi_Minh",
                      }).format(new Date(item.publishedAt))
                    : "Lumora Studio"}
                </p>
                <h2 className="mt-3 text-xl font-semibold leading-snug">
                  {item.title}
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/50">
                  {item.excerpt}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.14em] text-[#8ea2ff]">
                  Đọc bài viết{" "}
                  <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        {pages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-4">
            <Button
              type="button"
              variant="outline"
              disabled={page <= 1}
              onClick={() => {
                setData(null);
                setPage(page - 1);
              }}
            >
              Trước
            </Button>
            <span className="text-sm text-white/50">
              {page} / {pages}
            </span>
            <Button
              type="button"
              variant="outline"
              disabled={page >= pages}
              onClick={() => {
                setData(null);
                setPage(page + 1);
              }}
            >
              Sau
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
