"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ServiceCard } from "./service-card";
import { api } from "@/lib/api";
import type { ServicePackage } from "@/lib/types";

export function FeaturedServices() {
  const [items, setItems] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ServicePackage[]>("/packages")
      .then((data) => setItems(data.slice(0, 3)))
      .catch(() => setError("Chưa tải được dịch vụ."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
            Khám phá
          </p>
          <h2 className="mt-3 text-3xl font-light text-stone-900 sm:text-4xl">
            Dịch vụ nổi bật
          </h2>
        </div>
        <Link
          href="/services"
          className="text-sm font-medium text-amber-800 hover:underline"
        >
          Xem tất cả →
        </Link>
      </div>
      {loading && <p className="text-stone-500">Đang tải dịch vụ…</p>}
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && items.length === 0 && (
        <p className="text-stone-500">Dịch vụ sẽ sớm được cập nhật.</p>
      )}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <ServiceCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
