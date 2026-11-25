"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ServiceImage } from "@/components/service-image";
import { PackageAvailability } from "@/components/package-availability";
import { api, vnd } from "@/lib/api";
import type { ServicePackage } from "@/lib/types";
import {
  CtaBand,
  EmptyState,
  Eyebrow,
  lmBrownPill,
  lmSmallPill,
  lmWrap,
} from "@/components/lumora-ui";

const wrap = lmWrap;

export function PackageDetail({ slug }: { slug: string }) {
  const [item, setItem] = useState<ServicePackage | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<ServicePackage>(`/packages/${encodeURIComponent(slug)}`)
      .then((result) => {
        if (active) setItem(result);
      })
      .catch(() => {
        if (active) setError("Không tìm thấy gói chụp này.");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (error)
    return (
      <main className="lm-site lm-surface flex-1 py-24" role="alert">
        <div className="mx-auto max-w-2xl px-5">
          <EmptyState
            title={error}
            action={
              <Link href="/services" className={lmSmallPill}>
                Xem tất cả gói chụp →
              </Link>
            }
          />
        </div>
      </main>
    );

  if (!item)
    return (
      <main
        className="lm-site lm-surface flex-1 px-6 py-28 text-center text-[#2f2117]/60"
        aria-label="Đang tải gói chụp"
      >
        Đang tải gói chụp…
      </main>
    );

  const steps = [
    [
      "Cùng lên ý tưởng",
      "Trao đổi concept, trang phục và mong muốn trước buổi chụp.",
    ],
    [
      "Thả lỏng trước ống kính",
      "Nhiếp ảnh gia hướng dẫn nhẹ nhàng để bạn tự nhiên nhất.",
    ],
    [
      "Giữ lại điều đẹp nhất",
      "Ảnh được chọn lọc, chỉnh sửa và trả trong tài khoản.",
    ],
  ];

  return (
    <main className="lm-site flex-1">
      <section className="lm-surface lm-lattice border-b border-[#ded3bf] py-14 sm:py-20">
        <div
          className={`${wrap} grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]`}
        >
          <div>
            <nav
              aria-label="Đường dẫn"
              className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8e6126]"
            >
              <Link href="/" className="hover:text-[#2f2117]">
                Lumora
              </Link>
              <span className="mx-2 text-[#ba9e69]">/</span>
              <Link href="/services" className="hover:text-[#2f2117]">
                Dịch vụ
              </Link>
              <span className="mx-2 text-[#ba9e69]">/</span>
              {item.category.name}
            </nav>
            <h1 className="lm-display mt-7 text-[48px] sm:text-[76px]">
              {item.name}
            </h1>
            <p className="mt-6 max-w-xl font-[family-name:var(--font-cormorant)] text-2xl italic leading-snug text-[#8e6126]">
              {item.summary ?? "Một trải nghiệm được tạo nên cho riêng bạn."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={`/booking?package=${encodeURIComponent(item.slug)}`}
                className={lmBrownPill}
              >
                Đặt lịch gói này →
              </Link>
              <p className="text-sm text-[#2f2117]/65">
                Từ{" "}
                <strong className="text-lg text-[#2f2117]">
                  {vnd(item.priceVnd)}
                </strong>
              </p>
            </div>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#e9dcc6] shadow-[0_30px_60px_-35px_rgba(47,33,23,.7)] sm:aspect-[5/4] lg:aspect-[4/5]">
            <ServiceImage
              item={item}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-center"
            />
          </div>
        </div>
      </section>

      <section className="lm-surface py-20 sm:py-24">
        <div
          className={`${wrap} grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16`}
        >
          <article>
            <Eyebrow>Về trải nghiệm</Eyebrow>
            <h2 className="lm-display mt-5 max-w-2xl text-5xl">
              Những khung hình
              <br />
              <em>mang dấu ấn của bạn</em>
            </h2>
            <p className="mt-7 max-w-2xl whitespace-pre-line text-base leading-8 text-[#2f2117]/75">
              {item.description ||
                "Chúng tôi bắt đầu bằng việc lắng nghe điều bạn muốn lưu giữ, sau đó cùng chọn ánh sáng, bối cảnh và nhịp chụp thoải mái nhất. Mỗi bức ảnh là một phần câu chuyện được kể bằng cảm xúc thật."}
            </p>
            {item.styleTags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {item.styleTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#ded3bf] bg-[#fffaf0] px-4 py-2 text-xs font-medium text-[#2f2117]/70"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-14 grid gap-8 border-t border-[#ded3bf] pt-10 sm:grid-cols-3">
              {steps.map(([title, copy], index) => (
                <div key={title}>
                  <p className="lm-display text-5xl text-[#ba9e69]">
                    0{index + 1}
                  </p>
                  <h3 className="lm-display mt-4 text-2xl">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#2f2117]/65">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <aside className="h-fit rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-8 lg:sticky lg:top-28">
            <Eyebrow>Chi tiết gói chụp</Eyebrow>
            <p className="lm-display mt-5 text-5xl normal-case">
              {new Intl.NumberFormat("vi-VN").format(item.priceVnd)}
              <span className="text-3xl">đ</span>
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8e6126]">
              Giá trọn gói · cọc {item.depositPercent}% khi đặt
            </p>
            <dl className="mt-7 divide-y divide-[#ded3bf] border-y border-[#ded3bf] text-sm">
              {[
                ["Thời lượng", `${item.durationMinutes} phút`],
                ["Ảnh bàn giao", `${item.deliveredPhotoCount} ảnh`],
                ["Ảnh chỉnh sửa", `${item.editedPhotoCount} ảnh`],
                [
                  "Bàn giao",
                  `trong ${item.deliveryDays ?? 7} ngày sau buổi chụp`,
                ],
                ["Đặt cọc", `${item.depositPercent}%`],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-5 py-3.5">
                  <dt className="text-[#2f2117]/60">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {Boolean(item.addOns?.length) && (
              <div className="mt-7">
                <h3 className="text-sm font-semibold">Có thể chọn thêm</h3>
                <ul className="mt-3 space-y-3 text-sm">
                  {item.addOns?.map((addOn) => (
                    <li key={addOn.id} className="flex justify-between gap-4">
                      <span className="text-[#2f2117]/70">{addOn.name}</span>
                      <span>+{vnd(addOn.priceVnd)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <PackageAvailability packageId={item.id} />
            <Link
              href={`/booking?package=${encodeURIComponent(item.slug)}`}
              className={`${lmBrownPill} mt-8 w-full`}
            >
              Đặt lịch gói này →
            </Link>
            <p className="mt-4 text-center text-xs leading-5 text-[#2f2117]/55">
              Khung giờ được giữ 15 phút khi bạn tạo đơn.
            </p>
          </aside>
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
