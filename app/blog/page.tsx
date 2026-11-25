"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ArticleList } from "@/lib/articles";
import { ArticleCard } from "@/components/public-article";
import {
  CtaBand,
  EmptyState,
  lmSmallPill,
  lmWrap,
  PageHero,
} from "@/components/lumora-ui";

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
    <main className="lm-site flex-1">
      <PageHero
        crumb="Câu chuyện"
        title="Hơn cả bộ ảnh"
        accent="là những câu chuyện"
        copy="Kinh nghiệm chuẩn bị, góc nhìn của nhiếp ảnh gia và những điều đằng sau mỗi khung hình."
      />
      <section className="lm-surface py-20">
        <div className={lmWrap}>
          {error && (
            <p
              role="alert"
              className="mb-8 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
            >
              {error}
            </p>
          )}
          {!data && !error && (
            <p role="status" className="py-16 text-center text-[#2f2117]/60">
              Đang tải bài viết…
            </p>
          )}
          {data?.rows.length === 0 && (
            <EmptyState
              title="Chưa có bài viết công khai"
              copy="Những câu chuyện mới sẽ xuất hiện tại đây."
            />
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.rows.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
          {pages > 1 && (
            <div className="mt-14 flex items-center justify-center gap-4">
              <button
                type="button"
                className={lmSmallPill}
                disabled={page <= 1}
                onClick={() => {
                  setData(null);
                  setPage(page - 1);
                }}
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
                onClick={() => {
                  setData(null);
                  setPage(page + 1);
                }}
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
