"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const frames = [
  {
    title: "Một góc studio",
    label: "01 / Behind the light",
    image: "/demo/ai-studio-bts.jpg",
    text: "Không khí phía sau ống kính: thử ánh sáng, chỉnh một chi tiết nhỏ và chờ khoảnh khắc vừa đúng.",
  },
  {
    title: "Một sắc thái riêng",
    label: "02 / Creative portrait",
    image: "/demo/web-portrait-monochrome.jpg",
    text: "Màu sắc và chuyển động giúp một ý tưởng chân dung trở nên cá nhân hơn.",
  },
  {
    title: "Một buổi chiều cùng nhau",
    label: "03 / Real connection",
    image: "/demo/ai-family-warm.jpg",
    text: "Những tiếng cười tự nhiên thường là điều đáng nhớ nhất khi nhìn lại.",
  },
] as const;

const guides = [
  {
    name: "Checklist chuẩn bị",
    tag: "TRƯỚC BUỔI CHỤP",
    title: "Sẵn sàng mà không vội vàng",
    tips: [
      "Lưu 3–5 ảnh tham khảo đúng cảm giác bạn thích.",
      "Thử trang phục trước ngày chụp và ưu tiên thứ bạn thoải mái.",
      "Đến sớm một chút để làm quen không gian và ánh sáng.",
    ],
  },
  {
    name: "Chọn sắc màu",
    tag: "TRANG PHỤC",
    title: "Để màu sắc nói cùng câu chuyện",
    tips: [
      "Một bảng màu gọn giúp bộ ảnh liền mạch hơn.",
      "Màu trung tính hợp với chân dung tối giản; màu đậm tạo điểm nhấn.",
      "Tránh họa tiết quá nhỏ nếu bối cảnh đã nhiều chi tiết.",
    ],
  },
  {
    name: "Ánh sáng phù hợp",
    tag: "BỐI CẢNH",
    title: "Mỗi ánh sáng có một nhịp riêng",
    tips: [
      "Ánh sáng mềm tạo cảm giác gần gũi, dịu dàng.",
      "Ánh sáng gắt và bóng đổ phù hợp concept cá tính.",
      "Nếu chụp ngoại cảnh, hãy trao đổi giờ chụp với ekip từ sớm.",
    ],
  },
] as const;

export function ReelShowcase() {
  const [index, setIndex] = useState(0);
  const frame = frames[index];
  const shift = (direction: number) =>
    setIndex(
      (current) => (current + direction + frames.length) % frames.length,
    );

  return (
    <section className="bg-[#090b11] py-24 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.27em] text-[#8ca0ff]">
              Visual stories / Lumora
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
              Một vòng quanh studio.
            </h2>
          </div>
          <span className="text-xs text-white/40">
            Ảnh minh họa / {frame.label}
          </span>
        </div>
        <div className="grid overflow-hidden rounded-md border border-white/10 bg-[#151925] lg:grid-cols-[1.35fr_.65fr]">
          <div className="relative aspect-[1.5] min-h-[320px] overflow-hidden lg:aspect-auto">
            <Image
              src={frame.image}
              alt={frame.title}
              fill
              sizes="(max-width: 1024px) 100vw, 65vw"
              className="object-cover"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            <span className="absolute bottom-6 left-6 text-xs uppercase tracking-[.2em] text-white/80">
              Frame {String(index + 1).padStart(2, "0")} /{" "}
              {String(frames.length).padStart(2, "0")}
            </span>
          </div>
          <div className="flex flex-col justify-between p-7 sm:p-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[.24em] text-[#9daeff]">
                Chuyện phía sau khung hình
              </p>
              <h3 className="mt-7 text-3xl font-semibold leading-tight tracking-[-.05em] sm:text-4xl">
                {frame.title}
              </h3>
              <p className="mt-5 text-sm leading-7 text-white/55">
                {frame.text}
              </p>
              <Link
                href="/portfolio"
                className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#aab8ff] hover:text-white"
              >
                Khám phá thư viện <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="mt-12 flex items-center justify-between border-t border-white/15 pt-5">
              <span className="text-sm text-white/50">
                0{index + 1}{" "}
                <span className="text-white/25">/ 0{frames.length}</span>
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={() => shift(-1)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-lg hover:border-[#6884ff] hover:bg-[#3d5adf]"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Ảnh sau"
                  onClick={() => shift(1)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-lg hover:border-[#6884ff] hover:bg-[#3d5adf]"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PrepTools() {
  const [active, setActive] = useState(0);
  const guide = guides[active];
  return (
    <section className="bg-[#0a0c12] py-24 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-7">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.27em] text-[#8ca0ff]">
              Góc chuẩn bị
            </p>
            <h2 className="mt-4 max-w-[700px] text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
              Một chút chuẩn bị. Nhiều điều thú vị hơn.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-white/45">
            Chọn một chủ đề để xem gợi ý nhanh trước buổi chụp. Nội dung mẫu để
            bạn tham khảo.
          </p>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
          <div className="grid gap-3">
            {guides.map((item, index) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={active === index}
                className={`flex items-center justify-between rounded-md border px-6 py-5 text-left transition ${active === index ? "border-[#6884ff] bg-[#25346e]/50" : "border-white/10 bg-[#131722] hover:border-white/35"}`}
              >
                <span>
                  <span className="block text-[10px] uppercase tracking-[.22em] text-[#9daeff]">
                    {item.tag}
                  </span>
                  <span className="mt-2 block text-lg font-semibold">
                    {item.name}
                  </span>
                </span>
                <span aria-hidden="true" className="text-xl text-white/65">
                  ↗
                </span>
              </button>
            ))}
          </div>
          <div className="rounded-md border border-white/10 bg-[#141925] p-7 sm:p-10">
            <p className="text-xs uppercase tracking-[.22em] text-[#9daeff]">
              0{active + 1} / 0{guides.length}
            </p>
            <h3 className="mt-5 text-2xl font-semibold tracking-[-.04em] sm:text-3xl">
              {guide.title}
            </h3>
            <ul className="mt-7 space-y-5">
              {guide.tips.map((tip) => (
                <li
                  key={tip}
                  className="flex gap-4 border-t border-white/10 pt-4 text-sm leading-7 text-white/65"
                >
                  <span className="text-[#9daeff]">✦</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
