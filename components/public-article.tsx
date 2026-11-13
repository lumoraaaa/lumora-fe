"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { api } from "@/lib/api";
import { articleCoverUrl, type Article } from "@/lib/articles";
import { ArticleContent } from "@/components/article-content";

export function PublicArticle({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api<Article>(`/articles/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
    })
      .then((result) => {
        setArticle(result);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được bài viết.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug]);
  return (
    <main className="min-h-screen bg-[#08090d] text-white">
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white"
        >
          <ArrowLeft className="size-4" /> Tất cả bài viết
        </Link>
        {loading && <p className="py-24 text-white/50">Đang tải bài viết…</p>}
        {error && (
          <div className="mt-20 rounded-2xl border border-white/10 p-12 text-center">
            <FileText className="mx-auto mb-4 size-10 text-white/30" />
            <p role="alert">{error}</p>
          </div>
        )}
        {article && (
          <article className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-[#8ea2ff]">
              Lumora / Bài viết
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="mt-5 max-w-3xl text-lg leading-8 text-white/60">
                {article.excerpt}
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-x-4 gap-y-2 border-b border-white/15 pb-8 text-sm text-white/45">
              <span>{article.author.name}</span>
              <span>·</span>
              <time dateTime={article.publishedAt ?? article.createdAt}>
                {new Intl.DateTimeFormat("vi-VN", {
                  dateStyle: "long",
                  timeZone: "Asia/Ho_Chi_Minh",
                }).format(new Date(article.publishedAt ?? article.createdAt))}
              </time>
            </div>
            {article.coverAssetId && (
              <div className="relative mt-9 aspect-[16/10] overflow-hidden rounded-2xl bg-white/5">
                <Image
                  src={articleCoverUrl(article.coverAssetId)}
                  alt={article.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            )}
            <div className="mt-12 max-w-none text-white/80">
              {article.content && <ArticleContent document={article.content} />}
            </div>
            <div className="mt-16 border-t border-white/15 pt-8">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#8ea2ff]"
              >
                <ArrowLeft className="size-4" /> Xem thêm bài viết
              </Link>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
