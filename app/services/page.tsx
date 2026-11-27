"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ServiceCard } from "@/components/service-card";
import { api } from "@/lib/api";
import type { Category, ServicePackage } from "@/lib/types";
import {
  chipClass,
  EmptyState,
  lmSmallPill,
  lmWrap,
  PageHero,
} from "@/components/lumora-ui";

function ServicesContent() {
  const searchParams = useSearchParams();
  const [chosenCategory, setCategory] = useState<string | null>(null);
  const category = chosenCategory ?? searchParams.get("category") ?? "all";
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<ServicePackage[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    api<ServicePackage[]>("/packages")
      .then(setPackages)
      .catch(() => setPackages([]));
    api<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("vi");
  const visiblePackages = useMemo(
    () =>
      (packages ?? []).filter(
        (item) =>
          (category === "all" || item.category.slug === category) &&
          (!normalizedQuery ||
            `${item.name} ${item.summary ?? ""} ${item.category.name}`
              .toLocaleLowerCase("vi")
              .includes(normalizedQuery)),
      ),
    [packages, category, normalizedQuery],
  );

  return (
    <main className="lm-site flex-1">
      <PageHero
        crumb="Dịch vụ"
        title="Chọn câu chuyện"
        accent="bạn muốn kể"
        copy="Khám phá những buổi chụp dành cho chân dung, gia đình và các dịp đáng nhớ. Thời lượng, số ảnh và chi phí được thể hiện trong từng gói."
      />
      <section className="lm-surface py-16">
        <div className={lmWrap}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Lọc theo danh mục"
            >
              <button
                type="button"
                aria-pressed={category === "all"}
                onClick={() => setCategory("all")}
                className={chipClass(category === "all")}
              >
                Tất cả
              </button>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.slug}
                  onClick={() => setCategory(item.slug)}
                  className={chipClass(category === item.slug)}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <label className="flex w-full items-center gap-3 rounded-full border border-[#ded3bf] bg-[#fffaf0] px-5 py-3 text-[#2f2117]/50 focus-within:border-[#ba9e69] lg:w-72">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Tìm gói chụp</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm gói chụp…"
                className="w-full bg-transparent text-sm text-[#2f2117] outline-none placeholder:text-[#2f2117]/40"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Xóa từ khóa"
                  className="hover:text-[#2f2117]"
                >
                  ×
                </button>
              )}
            </label>
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#2f2117]/50">
            {packages === null
              ? "Đang tải gói chụp…"
              : `${visiblePackages.length} gói chụp`}
          </p>
          {packages !== null && visiblePackages.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="Chưa có gói phù hợp"
                copy="Thử danh mục hoặc từ khóa khác."
                action={
                  <button
                    type="button"
                    className={lmSmallPill}
                    onClick={() => {
                      setCategory("all");
                      setQuery("");
                    }}
                  >
                    Xem tất cả
                  </button>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePackages.map((item) => (
                <ServiceCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <main className="lm-site lm-surface min-h-[60vh] flex-1 p-10 text-[#2f2117]/60">
          Đang tải dịch vụ…
        </main>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}
