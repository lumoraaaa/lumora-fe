"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ServiceImage } from "@/components/service-image";
import { PackageAvailability } from "@/components/package-availability";
import { api, vnd } from "@/lib/api";
import type { ServicePackage } from "@/lib/types";

const wrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12";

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
      <main
        className="min-h-[65vh] bg-[#0b0c12] px-5 py-28 text-center text-white"
        role="alert"
      >
        <p className="text-sm uppercase tracking-[.25em] text-[#9caeff]">
          Lumora / Dịch vụ
        </p>
        <h1 className="mt-5 text-4xl font-semibold tracking-[-.05em]">
          {error}
        </h1>
        <Link
          href="/services"
          className="mt-8 inline-flex rounded-md bg-[#3d5adf] px-6 py-3 text-sm font-semibold hover:bg-[#536eed]"
        >
          Xem tất cả gói chụp ↗
        </Link>
      </main>
    );

  if (!item)
    return (
      <main
        className="min-h-[65vh] bg-[#0b0c12] px-6 py-28 text-center text-white/60"
        aria-label="Đang tải gói chụp"
      >
        Đang tải gói chụp…
      </main>
    );

  return (
    <main className="min-h-screen bg-[#0b0c12] text-white">
      <section className="relative isolate min-h-[510px] overflow-hidden bg-[#10121a] sm:min-h-[590px]">
        <ServiceImage
          item={item}
          priority
          sizes="100vw"
          className="object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,8,13,.93),rgba(7,8,13,.56)_52%,rgba(7,8,13,.12))]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c12] via-transparent to-transparent" />
        <div
          className={`${wrap} relative flex min-h-[510px] flex-col justify-between py-10 sm:min-h-[590px] sm:py-12`}
        >
          <Link
            href="/services"
            className="inline-flex w-fit items-center gap-3 text-sm text-white/70 transition hover:text-white"
          >
            ← Tất cả gói chụp
          </Link>
          <div className="max-w-[790px] pb-6">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#a9b8ff]">
              <span className="h-px w-7 bg-[#7188fa]" />
              {item.category.name} / Lumora
            </p>
            <h1 className="mt-6 text-[clamp(3.2rem,7vw,7rem)] font-semibold leading-[1.02] tracking-[-.065em]">
              {item.name}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              {item.summary ?? "Một trải nghiệm được tạo nên cho riêng bạn."}
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div
          className={`${wrap} grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-20`}
        >
          <article>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#a9b8ff]">
              <span className="h-px w-7 bg-[#7188fa]" />
              Về trải nghiệm
            </p>
            <h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-.055em] sm:text-5xl">
              Những khung hình mang dấu ấn của bạn.
            </h2>
            <p className="mt-7 max-w-2xl whitespace-pre-line text-base leading-8 text-white/55">
              {item.description ||
                "Chúng tôi bắt đầu bằng việc lắng nghe điều bạn muốn lưu giữ, sau đó cùng chọn ánh sáng, bối cảnh và nhịp chụp thoải mái nhất. Mỗi bức ảnh là một phần câu chuyện được kể bằng cảm xúc thật."}
            </p>
            {item.styleTags.length > 0 && (
              <div className="mt-9 flex flex-wrap gap-2">
                {item.styleTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 px-4 py-2 text-xs uppercase tracking-[.12em] text-white/60"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-14 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              <div>
                <span className="text-xs uppercase tracking-[.2em] text-[#93a5ff]">
                  01 /
                </span>
                <h3 className="mt-4 text-lg font-semibold">Cùng lên ý tưởng</h3>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  Trao đổi concept và mong muốn trước buổi chụp.
                </p>
              </div>
              <div>
                <span className="text-xs uppercase tracking-[.2em] text-[#93a5ff]">
                  02 /
                </span>
                <h3 className="mt-4 text-lg font-semibold">
                  Thả lỏng trước ống kính
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  Chúng tôi hướng dẫn nhẹ nhàng để bạn tự nhiên nhất.
                </p>
              </div>
              <div>
                <span className="text-xs uppercase tracking-[.2em] text-[#93a5ff]">
                  03 /
                </span>
                <h3 className="mt-4 text-lg font-semibold">
                  Giữ lại điều đẹp nhất
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/45">
                  Ảnh được chọn lọc và chỉnh sửa chỉn chu.
                </p>
              </div>
            </div>
          </article>

          <aside className="h-fit rounded-md border border-white/10 bg-[#171923] p-7 sm:p-8 lg:sticky lg:top-28">
            <p className="text-[11px] font-semibold uppercase tracking-[.22em] text-[#a9b8ff]">
              Chi tiết gói chụp
            </p>
            <p className="mt-5 text-4xl font-semibold tracking-[-.055em]">
              {vnd(item.priceVnd)}
            </p>
            <p className="mt-2 text-sm text-white/40">
              Giá tham khảo cho gói tiêu chuẩn
            </p>
            <dl className="mt-8 divide-y divide-white/10 border-y border-white/10 text-sm">
              <div className="flex justify-between gap-5 py-4">
                <dt className="text-white/45">Thời lượng</dt>
                <dd>{item.durationMinutes} phút</dd>
              </div>
              <div className="flex justify-between gap-5 py-4">
                <dt className="text-white/45">Ảnh bàn giao</dt>
                <dd>{item.deliveredPhotoCount} ảnh</dd>
              </div>
              <div className="flex justify-between gap-5 py-4">
                <dt className="text-white/45">Ảnh chỉnh sửa</dt>
                <dd>{item.editedPhotoCount} ảnh</dd>
              </div>
              <div className="flex justify-between gap-5 py-4">
                <dt className="text-white/45">Đặt cọc</dt>
                <dd>{item.depositPercent}%</dd>
              </div>
            </dl>
            {Boolean(item.addOns?.length) && (
              <div className="mt-7 border-t border-white/10 pt-6">
                <h3 className="text-sm font-semibold">Có thể chọn thêm</h3>
                <ul className="mt-3 space-y-3 text-sm">
                  {item.addOns?.map((addOn) => (
                    <li key={addOn.id} className="flex justify-between gap-4">
                      <span className="text-white/60">{addOn.name}</span>
                      <span>+{vnd(addOn.priceVnd)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <PackageAvailability packageId={item.id} />
            <Link
              href={`/booking?package=${encodeURIComponent(item.slug)}`}
              className="mt-8 flex items-center justify-center gap-3 rounded-md bg-[#3d5adf] px-5 py-4 text-sm font-semibold transition hover:bg-[#536eed]"
            >
              Đặt lịch gói này <span aria-hidden="true">↗</span>
            </Link>
            <p className="mt-5 text-center text-xs leading-5 text-white/40">
              Chọn lịch trống và gửi yêu cầu từ tài khoản khách hàng.
            </p>
          </aside>
        </div>
      </section>
      <div
        className={`${wrap} flex flex-wrap justify-between gap-3 border-t border-white/10 py-8 text-xs text-white/35`}
      >
        <span>© Lumora Studio · Made for your story</span>
        <Link href="/services" className="hover:text-white">
          Xem thêm gói chụp ↗
        </Link>
      </div>
    </main>
  );
}
