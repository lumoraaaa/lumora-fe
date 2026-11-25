"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ServiceCard } from "@/components/service-card";
import { api } from "@/lib/api";
import { serviceGroups, serviceTemplates } from "@/lib/service-template-data";
import type { Category, ServicePackage } from "@/lib/types";
import {
  chipClass,
  CtaBand,
  EmptyState,
  lmSmallPill,
  lmWrap,
  PageHero,
  SectionHeading,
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
  const otherServices = serviceTemplates.filter(
    (item) => item.group !== "photo",
  );

  return (
    <main className="lm-site flex-1">
      <PageHero
        crumb="Dịch vụ"
        title="Chọn câu chuyện"
        accent="bạn muốn kể"
        copy="Mỗi gói ghi rõ thời lượng, số ảnh và tiền cọc. Giá được chốt tại thời điểm bạn đặt lịch."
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

      {otherServices.length > 0 && (
        <section className="lm-surface lm-lattice border-t border-[#ded3bf] py-24">
          <div className={lmWrap}>
            <SectionHeading
              eyebrow="Trải nghiệm khác"
              title="Video, studio"
              accent="& thiệp mời"
              copy="Những dịch vụ đang được giới thiệu tham khảo — liên hệ studio để nhận báo giá."
            />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {otherServices.map((service) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="group overflow-hidden rounded-[18px] border border-[#ded3bf] bg-[#fffaf0] transition hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#e9dcc6]">
                    <Image
                      src={service.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8e6126]">
                      {
                        serviceGroups.find((item) => item.id === service.group)
                          ?.label
                      }
                    </p>
                    <h3 className="lm-display mt-2 text-2xl">
                      {service.title}
                    </h3>
                    <p className="mt-3 text-sm text-[#2f2117]/60">
                      {service.priceFrom}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand
        title="Chưa thấy gói"
        accent="đúng ý bạn?"
        copy="Kể cho Lumora nghe điều bạn đang hình dung — chúng tôi cùng bạn chọn cách thực hiện hợp mục tiêu, thời gian và ngân sách."
      />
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
