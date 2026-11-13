"use client";

import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowLeft, Camera } from "lucide-react";
import { api } from "@/lib/api";
import type { Portfolio } from "@/lib/portfolio";

function PortfolioDetailContent() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Portfolio | null>(null);
  const [error, setError] = useState("");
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
    <main className="min-h-screen bg-[#08090d] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 lg:px-12">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white"
        >
          <ArrowLeft className="size-4" /> Tất cả bộ ảnh
        </Link>
        {error && (
          <p
            role="alert"
            className="mt-10 rounded border border-red-400/30 p-4 text-red-200"
          >
            {error}
          </p>
        )}
        {!item && !error && (
          <p className="py-20 text-white/50">Đang tải bộ ảnh…</p>
        )}
        {item && (
          <>
            <header className="max-w-4xl pb-12 pt-14">
              <p className="text-xs uppercase tracking-[.24em] text-[#8ea2ff]">
                {item.photographer?.displayName ?? "Lumora Studio"}
              </p>
              <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-7xl">
                {item.title}
              </h1>
              {item.description && (
                <p className="mt-6 whitespace-pre-line text-lg leading-8 text-white/55">
                  {item.description}
                </p>
              )}
            </header>
            {item.photos.length === 0 ? (
              <div className="rounded-xl border border-white/10 p-16 text-center">
                <Camera className="mx-auto mb-4 size-10 text-white/30" />
                Chưa có ảnh công khai.
              </div>
            ) : (
              <div className="grid items-start gap-5 md:grid-cols-2">
                {item.photos.map((photo, index) => (
                  <figure
                    key={photo.id}
                    className={`overflow-hidden rounded-lg bg-white/5 ${index % 5 === 0 ? "md:col-span-2" : ""}`}
                  >
                    {photo.url && (
                      <Image
                        src={photo.url}
                        alt={photo.alt ?? item.title}
                        width={1600}
                        height={1200}
                        unoptimized
                        className="h-auto w-full object-cover"
                      />
                    )}
                    {photo.alt && (
                      <figcaption className="px-4 py-3 text-sm text-white/50">
                        {photo.alt}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function PortfolioDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#08090d] p-12 text-white/50">
          Đang tải bộ ảnh…
        </main>
      }
    >
      <PortfolioDetailContent />
    </Suspense>
  );
}
