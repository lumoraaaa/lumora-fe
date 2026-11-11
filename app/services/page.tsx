"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ServiceCard } from "@/components/service-card";
import { api } from "@/lib/api";
import {
  serviceGroups,
  serviceTemplates,
  type ServiceGroup,
} from "@/lib/service-template-data";
import type { ServicePackage } from "@/lib/types";

const wrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12";

export default function ServicesPage() {
  const [group, setGroup] = useState<ServiceGroup | "all">("all");
  const [query, setQuery] = useState("");
  const [packages, setPackages] = useState<ServicePackage[]>([]);

  useEffect(() => {
    api<ServicePackage[]>("/packages")
      .then(setPackages)
      .catch(() => setPackages([]));
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase("vi");
  const visibleServices = useMemo(
    () =>
      serviceTemplates.filter(
        (item) =>
          (group === "all" || item.group === group) &&
          (!normalizedQuery ||
            `${item.title} ${item.englishTitle} ${item.summary}`
              .toLocaleLowerCase("vi")
              .includes(normalizedQuery)),
      ),
    [group, normalizedQuery],
  );
  const visiblePackages = packages.filter(
    (item) =>
      (group === "all" || group === "photo") &&
      (!normalizedQuery ||
        `${item.name} ${item.summary ?? ""}`
          .toLocaleLowerCase("vi")
          .includes(normalizedQuery)),
  );

  return (
    <main className="min-h-screen bg-[#090a0f] text-white">
      <section className="relative isolate overflow-hidden border-b border-white/10 py-20 sm:py-24">
        <div className="absolute -right-28 -top-28 h-[420px] w-[420px] rounded-full bg-[#3653cf]/10 blur-[110px]" />
        <div className={`${wrap} relative`}>
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#9baaff]">
            <span className="h-px w-7 bg-[#7188fa]" />
            Lumora / Dịch vụ
          </p>
          <div className="mt-6 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-[clamp(3.7rem,7vw,7rem)] font-semibold leading-none tracking-[-.075em]">
                Dịch vụ<span className="text-[#8499ff]">.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-white/55">
                Từ một tấm chân dung đến cả chiến dịch hình ảnh. Khám phá trải
                nghiệm phù hợp, xem chi tiết gói và bắt đầu từ câu chuyện của
                bạn.
              </p>
            </div>
            <span className="pb-2 text-xs uppercase tracking-[.22em] text-white/35">
              {serviceTemplates.length} dịch vụ /{" "}
              {String(serviceGroups.length).padStart(2, "0")} nhóm trải nghiệm
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className={wrap}>
          <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Lọc nhóm dịch vụ"
            >
              <button
                type="button"
                onClick={() => setGroup("all")}
                aria-pressed={group === "all"}
                className={`rounded-full border px-5 py-2.5 text-xs font-semibold transition ${group === "all" ? "border-[#617afa] bg-[#3d5adf] text-white" : "border-white/15 bg-white/[.04] text-white/60 hover:border-white/40 hover:text-white"}`}
              >
                Tất cả
              </button>
              {serviceGroups.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGroup(item.id)}
                  aria-pressed={group === item.id}
                  className={`rounded-full border px-5 py-2.5 text-xs font-semibold transition ${group === item.id ? "border-[#617afa] bg-[#3d5adf] text-white" : "border-white/15 bg-white/[.04] text-white/60 hover:border-white/40 hover:text-white"}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="flex w-full items-center gap-3 border-b border-white/25 pb-3 text-white/50 focus-within:border-[#8da0ff] lg:w-64">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Tìm dịch vụ</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm dịch vụ..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Xóa từ khóa"
                  className="text-white/55 hover:text-white"
                >
                  ×
                </button>
              )}
            </label>
          </div>
          <div className="mt-6 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[.2em] text-white/35">
            <span>{visibleServices.length} trải nghiệm</span>
            <span>Dữ liệu minh họa</span>
          </div>

          {visibleServices.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {visibleServices.map((service, index) => (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className="group relative isolate flex aspect-[.82] min-h-[350px] overflow-hidden rounded-md border border-white/10 bg-[#171923] transition hover:-translate-y-1 hover:border-[#8da0ff]/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8498ff]"
                >
                  <Image
                    src={service.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#05060a] via-[#05060a]/5 to-black/10" />
                  <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/30 text-sm backdrop-blur-sm transition group-hover:bg-[#3d5adf]">
                    ↗
                  </span>
                  <span className="relative mt-auto block w-full p-5 sm:p-6">
                    <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#b5c1ff]">
                      {
                        serviceGroups.find((item) => item.id === service.group)
                          ?.label
                      }{" "}
                      / {String(index + 1).padStart(2, "0")}
                    </span>
                    <strong className="mt-2 block text-[23px] font-semibold leading-tight tracking-[-.04em]">
                      {service.title}
                    </strong>
                    <span className="mt-4 block text-xs font-medium text-white/80">
                      {service.priceFrom}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-6 border border-white/10 bg-[#151721] px-6 py-14 text-center">
              <h2 className="text-2xl font-semibold">
                Chưa có dịch vụ phù hợp.
              </h2>
              <p className="mt-3 text-sm text-white/50">
                Thử nhóm dịch vụ hoặc từ khóa khác.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGroup("all");
                  setQuery("");
                }}
                className="mt-6 text-sm font-semibold text-[#a9b8ff] hover:text-white"
              >
                Xem tất cả ↗
              </button>
            </div>
          )}
        </div>
      </section>

      {visiblePackages.length > 0 && (
        <section className="border-t border-white/10 bg-[#0d0f17] py-20 sm:py-24">
          <div className={wrap}>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#9baaff]">
              <span className="h-px w-7 bg-[#7188fa]" />
              Gói chụp đang mở
            </p>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
              <h2 className="text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                Chọn gói cụ thể.
              </h2>
              <p className="max-w-sm text-sm leading-7 text-white/45">
                Xem giá, thời lượng và số ảnh bàn giao của những gói chụp đang
                mở tại Lumora.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {visiblePackages.map((item, index) => (
                <ServiceCard key={item.id} item={item} index={index} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-white/10 py-20 sm:py-24">
        <div
          className={`${wrap} grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20`}
        >
          <div className="relative aspect-[1.35] overflow-hidden rounded-md bg-[#151923]">
            <Image
              src="/landing/studio.jpg"
              alt="Ekip Lumora chuẩn bị tại studio"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.27em] text-[#9baaff]">
              Dành riêng cho bạn
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-[-.055em] sm:text-5xl">
              Chưa thấy gói chụp đúng ý?
            </h2>
            <p className="mt-6 max-w-lg text-base leading-8 text-white/50">
              Hãy kể chúng tôi nghe điều bạn đang hình dung. Lumora sẽ cùng bạn
              chọn cách thực hiện phù hợp với mục tiêu, thời gian và ngân sách.
            </p>
            <Link
              href="/#contact"
              className="mt-8 inline-flex items-center gap-3 rounded-md bg-[#3d5adf] px-6 py-4 text-sm font-semibold transition hover:bg-[#536eed]"
            >
              Trao đổi với Lumora ↗
            </Link>
          </div>
        </div>
      </section>
      <footer
        className={`${wrap} flex flex-wrap justify-between gap-3 border-t border-white/10 py-8 text-xs text-white/35`}
      >
        <span>© Lumora Studio · Made for your story</span>
        <Link href="/" className="hover:text-white">
          Trở về trang chủ ↗
        </Link>
      </footer>
    </main>
  );
}
