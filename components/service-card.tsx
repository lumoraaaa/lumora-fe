import Link from "next/link";
import { vnd } from "@/lib/api";
import type { ServicePackage } from "@/lib/types";
import { ServiceImage } from "@/components/service-image";

export function ServiceCard({
  item,
}: {
  item: ServicePackage;
  index?: number;
}) {
  return (
    <Link
      href={`/services/${item.slug}`}
      className="group relative block h-[520px] overflow-hidden rounded-[18px] bg-[#2f2117] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ba9e69]"
    >
      <ServiceImage
        item={item}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1d140d]/90 via-[#1d140d]/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-8 text-[#f9f7f1]">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#ba9e69]">
          {item.category.name}
        </p>
        <h3 className="lm-display mt-3 text-[32px] leading-none">
          {item.name}
        </h3>
        {item.summary && (
          <p className="mt-3 line-clamp-2 text-sm text-[#f9f7f1]/75">
            {item.summary}
          </p>
        )}
        <p className="mt-4 text-xs text-[#f9f7f1]/60">
          {item.durationMinutes} phút · {item.editedPhotoCount} ảnh chỉnh ·{" "}
          {item.deliveredPhotoCount} ảnh gốc
        </p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-[#f9f7f1]/80">Từ {vnd(item.priceVnd)}</span>
          <span className="font-medium transition group-hover:translate-x-1">
            Xem chi tiết →
          </span>
        </div>
      </div>
    </Link>
  );
}
