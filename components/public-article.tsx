"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  articleCoverUrl,
  type Article,
  type ArticleList,
} from "@/lib/articles";
import { ArticleContent } from "@/components/article-content";
import {
  CtaBand,
  EmptyState,
  Eyebrow,
  lmSmallPill,
  lmWrap,
} from "@/components/lumora-ui";

export const formatArticleDate = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "long",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));

export function ArticleCard({ article }: { article: Article }) {
  const cover = articleCoverUrl(article.coverAssetId);
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-[#ded3bf] bg-[#fffaf0] transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(47,33,23,.5)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#e9dcc6]">
        {cover ? (
          <Image
            src={cover}
            alt={article.title}
            fill
            unoptimized
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="lm-surface lm-lattice flex size-full items-center justify-center">
            <span className="lm-display text-5xl text-[#ba9e69]">L</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e6126]">
          {article.publishedAt
            ? formatArticleDate(article.publishedAt)
            : "Lumora Studio"}
        </p>
        <h2 className="mt-3 font-[family-name:var(--font-cormorant)] text-[28px] font-semibold leading-tight text-[#2f2117]">
          {article.title}
        </h2>
        {article.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#2f2117]/65">
            {article.excerpt}
          </p>
        )}
        <span className="mt-auto pt-6 text-sm font-medium text-[#8e6126]">
          Đọc câu chuyện{" "}
          <span className="inline-block transition group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

export function PublicArticle({ slug }: { slug: string }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [more, setMore] = useState<Article[]>([]);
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
    api<ArticleList>("/articles?page=1&perPage=4&sort=publishedAt&order=desc", {
      signal: controller.signal,
    })
      .then((result) =>
        setMore(result.rows.filter((item) => item.slug !== slug).slice(0, 3)),
      )
      .catch(() => undefined);
    return () => controller.abort();
  }, [slug]);

  return (
    <main className="lm-site flex-1">
      <section className="lm-surface lm-lattice border-b border-[#ded3bf] pb-14 pt-14 sm:pt-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <nav
            aria-label="Đường dẫn"
            className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]"
          >
            <Link href="/" className="hover:text-[#2f2117]">
              Lumora
            </Link>
            <span className="mx-2 text-[#ba9e69]">/</span>
            <Link href="/blog" className="hover:text-[#2f2117]">
              Câu chuyện
            </Link>
          </nav>
          {loading && (
            <p role="status" className="py-20 text-[#2f2117]/60">
              Đang tải bài viết…
            </p>
          )}
          {error && (
            <div className="mt-12 text-left">
              <EmptyState
                title="Không tìm thấy bài viết"
                copy={error}
                action={
                  <Link href="/blog" className={lmSmallPill}>
                    ← Tất cả bài viết
                  </Link>
                }
              />
            </div>
          )}
          {article && (
            <>
              <h1 className="mt-7 font-[family-name:var(--font-cormorant)] text-[42px] font-semibold leading-[1.05] tracking-[-0.02em] text-[#2f2117] sm:text-[64px]">
                {article.title}
              </h1>
              {article.excerpt && (
                <p className="mx-auto mt-6 max-w-2xl font-[family-name:var(--font-cormorant)] text-2xl italic leading-snug text-[#8e6126]">
                  {article.excerpt}
                </p>
              )}
              <p className="mt-8 text-sm text-[#2f2117]/60">
                {article.author.name}
                <span className="mx-3 text-[#ba9e69]">◆</span>
                <time dateTime={article.publishedAt ?? article.createdAt}>
                  {formatArticleDate(article.publishedAt ?? article.createdAt)}
                </time>
              </p>
            </>
          )}
        </div>
      </section>
      {article && (
        <article className="pb-24">
          {article.coverAssetId && (
            <div className="mx-auto -mt-px max-w-5xl px-5 pt-12 sm:px-8">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] bg-[#e9dcc6] shadow-[0_30px_60px_-35px_rgba(47,33,23,.6)]">
                <Image
                  src={articleCoverUrl(article.coverAssetId)}
                  alt={article.title}
                  fill
                  unoptimized
                  priority
                  className="object-cover"
                />
              </div>
            </div>
          )}
          <div className="mx-auto max-w-[720px] px-5 pt-14 sm:px-8">
            {article.content && <ArticleContent document={article.content} />}
            <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[#ded3bf] pt-8">
              <Link href="/blog" className={lmSmallPill}>
                ← Tất cả câu chuyện
              </Link>
              <Link
                href="/booking"
                className="text-sm font-medium text-[#8e6126] hover:text-[#2f2117]"
              >
                Đặt lịch chụp cùng Lumora →
              </Link>
            </div>
          </div>
        </article>
      )}
      {more.length > 0 && (
        <section className="lm-surface border-t border-[#ded3bf] py-24">
          <div className={lmWrap}>
            <div className="text-center">
              <Eyebrow>Đọc tiếp</Eyebrow>
              <h2 className="lm-display mt-5 text-5xl">
                Những câu chuyện <em>khác</em>
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {more.map((item) => (
                <ArticleCard key={item.id} article={item} />
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand />
    </main>
  );
}
