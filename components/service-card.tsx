import Link from "next/link";
import { vnd } from "@/lib/api";
import type { ServicePackage } from "@/lib/types";
import { ServiceImage } from "@/components/service-image";

export function ServiceCard({
  item,
  index = 0,
}: {
  item: ServicePackage;
  index?: number;
}) {
  return (
    <Link
      href={`/services/${item.slug}`}
      className="group block overflow-hidden rounded-md border border-white/10 bg-[#171923] transition duration-300 hover:-translate-y-1 hover:border-[#7188fa]/60 hover:shadow-[0_28px_70px_rgba(0,0,0,.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8498ff]"
    >
      <div className="relative aspect-[1.42] overflow-hidden bg-[#202430] sm:aspect-[1.5]">
        <ServiceImage
          item={item}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="transition duration-700 group-hover:scale-[1.045]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c13]/60 via-transparent to-black/25" />
        <div className="absolute inset-x-6 top-6 flex items-start justify-between text-[11px] font-semibold uppercase tracking-[.2em] text-white sm:inset-x-8 sm:top-8">
          <span className="rounded-full border border-white/55 bg-black/20 px-4 py-2 backdrop-blur-sm">
            {item.category.name}
          </span>
          <span className="text-white/70">0{index + 1} / Experience</span>
        </div>
        <span className="absolute bottom-6 right-6 grid h-11 w-11 place-items-center rounded-full border border-white/50 text-lg text-white transition group-hover:border-[#7b90ff] group-hover:bg-[#3d5adf] sm:bottom-8 sm:right-8">
          ↗
        </span>
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="text-[27px] font-semibold tracking-[-.05em] text-white transition group-hover:text-[#b5c1ff] sm:text-[32px]">
            {item.name}
          </h3>
          <strong className="text-lg font-semibold text-[#a9b8ff]">
            {vnd(item.priceVnd)}
          </strong>
        </div>
        <p className="mt-3 min-h-12 text-sm leading-6 text-white/55">
          {item.summary ??
            "Một trải nghiệm được thiết kế cho câu chuyện của bạn."}
        </p>
        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/55">
          <span>{item.durationMinutes} phút chụp</span>
          <span>{item.deliveredPhotoCount} ảnh bàn giao</span>
          <span>{item.editedPhotoCount} ảnh chỉnh sửa</span>
        </div>
      </div>
    </Link>
  );
}
