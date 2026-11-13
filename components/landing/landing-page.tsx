"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  landingFaq,
  landingGallery,
  landingServices,
  landingSteps,
} from "./landing-data";
import { PrepTools, ReelShowcase } from "./landing-extras";

const blueButton =
  "inline-flex items-center justify-center gap-3 rounded-md bg-[#3d5adf] px-6 py-4 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(49,77,211,.25)] transition hover:-translate-y-0.5 hover:bg-[#536eed] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7990ff]";
const outlineButton =
  "inline-flex items-center justify-center gap-3 rounded-md border border-white/20 bg-white/[.04] px-6 py-4 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/[.08]";
const sectionWrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#8ca0ff]">
      <span className="h-px w-7 bg-[#6884ff]" />
      {children}
    </p>
  );
}

function SectionTitle({
  kicker,
  title,
  copy,
}: {
  kicker: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{kicker}</Eyebrow>
      <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
        {title}
      </h2>
      {copy && (
        <p className="mt-5 max-w-xl text-base leading-8 text-white/50">
          {copy}
        </p>
      )}
    </div>
  );
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <span aria-hidden="true" className="text-lg font-light">
      {diagonal ? "↗" : "→"}
    </span>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="relative isolate min-h-[680px] overflow-hidden bg-[#08090d] lg:min-h-[730px]"
    >
      <div className="absolute inset-0 lg:left-[30%]">
        <Image
          src="/landing/hero.jpg"
          alt="Chân dung studio với ánh sáng xanh"
          fill
          preload
          sizes="(max-width: 1024px) 100vw, 70vw"
          className="object-cover object-[68%_center]"
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,#08090d_0%,rgba(8,9,13,.96)_28%,rgba(8,9,13,.62)_53%,rgba(8,9,13,.05)_100%)] max-lg:bg-[linear-gradient(90deg,rgba(8,9,13,.94),rgba(8,9,13,.52))]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#08090d_0%,transparent_22%)]" />
      <div
        className={`${sectionWrap} relative flex min-h-[680px] items-center py-20 lg:min-h-[730px]`}
      >
        <div className="max-w-[700px] pt-3">
          <Eyebrow>Photography studio · Lumora</Eyebrow>
          <h1 className="mt-7 text-[clamp(3.2rem,6.5vw,6.7rem)] font-semibold leading-[1.01] tracking-[-.07em]">
            Mỗi khoảnh khắc
            <br />
            <span className="text-[#a8b6ff]">đều có một</span>
            <br />
            câu chuyện.
          </h1>
          <p className="mt-7 max-w-[540px] text-base leading-8 text-white/65 sm:text-lg">
            Từ chân dung đầy cá tính đến những phút giây bên người thương.
            Lumora tạo không gian để bạn được là chính mình trước ống kính.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/booking" className={blueButton}>
              Đặt lịch chụp <Arrow />
            </Link>
            <Link href="/#services" className={outlineButton}>
              Khám phá dịch vụ <Arrow />
            </Link>
          </div>
          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-xs text-white/45">
            <span>
              <strong className="mr-2 text-white">01</strong> Ý tưởng riêng cho
              mỗi câu chuyện
            </span>
            <span>
              <strong className="mr-2 text-white">02</strong> Hình ảnh giàu cảm
              xúc
            </span>
            <span>
              <strong className="mr-2 text-white">03</strong> Trải nghiệm thoải
              mái
            </span>
          </div>
        </div>
      </div>
      <span className="absolute bottom-11 right-8 hidden text-[10px] uppercase tracking-[.28em] text-white/45 lg:block">
        Scroll to explore ↓
      </span>
    </section>
  );
}

function StudioIntro() {
  return (
    <section
      id="studio"
      className="scroll-mt-24 border-t border-white/5 bg-[#0a0b10] py-24 sm:py-32"
    >
      <div
        className={`${sectionWrap} grid items-center gap-12 lg:grid-cols-[1.12fr_.88fr] lg:gap-20`}
      >
        <div className="relative aspect-[1.28] overflow-hidden rounded-md bg-[#141722]">
          <Image
            src="/demo/ai-studio-bts.jpg"
            alt="Hậu trường buổi chụp tại studio"
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
          <span className="absolute bottom-6 left-6 border-l-2 border-[#6884ff] pl-4 text-xs uppercase tracking-[.22em] text-white/80">
            Behind the frame / 001
          </span>
        </div>
        <div>
          <SectionTitle
            kicker="Bên trong Lumora"
            title="Không chỉ là một buổi chụp ảnh."
            copy="Một buổi chụp đẹp bắt đầu từ cảm giác được lắng nghe. Chúng tôi dành thời gian hiểu câu chuyện của bạn, thử ánh sáng, chọn bối cảnh và để những khoảnh khắc thật diễn ra."
          />
          <div className="mt-9 grid gap-5 border-t border-white/10 pt-8 sm:grid-cols-2">
            <div>
              <strong className="text-3xl font-semibold tracking-[-.05em] text-white">
                01 /
              </strong>
              <p className="mt-2 text-sm leading-6 text-white/50">
                Cùng lên ý tưởng từ điều bạn yêu thích.
              </p>
            </div>
            <div>
              <strong className="text-3xl font-semibold tracking-[-.05em] text-white">
                02 /
              </strong>
              <p className="mt-2 text-sm leading-6 text-white/50">
                Chụp trong nhịp điệu tự nhiên của bạn.
              </p>
            </div>
          </div>
          <Link
            href="/#process"
            className="mt-9 inline-flex items-center gap-3 text-sm font-semibold text-[#a7b5ff] hover:text-white"
          >
            Xem cách chúng tôi làm việc <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="scroll-mt-24 bg-[#0e1018] py-24 sm:py-32">
      <div className={sectionWrap}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionTitle
            kicker="Dịch vụ & trải nghiệm"
            title="Mọi câu chuyện đều xứng đáng có khung hình riêng."
            copy="Chọn một điểm bắt đầu. Concept, lịch chụp và chi tiết gói sẽ được điều chỉnh theo nhu cầu thực tế của bạn."
          />
          <Link
            href="/services"
            className="inline-flex items-center gap-3 border-b border-[#7188fa] pb-2 text-sm font-semibold text-[#a7b5ff] hover:text-white"
          >
            Xem tất cả gói chụp <Arrow />
          </Link>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {landingServices.map((service) => (
            <Link
              key={service.number}
              href="/services"
              className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-md border border-white/10 bg-[#151823] p-6 transition hover:border-[#6884ff]/70 sm:min-h-[340px] sm:p-7"
            >
              <Image
                src={service.image}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover opacity-55 transition duration-700 group-hover:scale-105 group-hover:opacity-70"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#06070b] via-[#06070b]/35 to-black/25" />
              <div className="relative flex items-start justify-between">
                <span className="text-[11px] font-semibold tracking-[.2em] text-white/70">
                  {service.category}
                </span>
                <span className="text-xs text-white/45">
                  {service.number} / 06
                </span>
              </div>
              <div className="relative">
                <h3 className="text-[27px] font-semibold tracking-[-.045em] sm:text-[31px]">
                  {service.title}
                </h3>
                <p className="mt-2 max-w-[310px] text-sm leading-6 text-white/65">
                  {service.detail}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
                  <span className="text-xs font-medium text-white/85">
                    {service.price}
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-white/40 transition group-hover:border-[#6884ff] group-hover:bg-[#3d5adf]">
                    <Arrow diagonal />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-5 text-xs text-white/35">
          Hình ảnh và mức giá trong phần này là dữ liệu minh họa cho giao diện.
        </p>
      </div>
    </section>
  );
}

function Portfolio() {
  const [filter, setFilter] = useState("Tất cả");
  const [selected, setSelected] = useState<
    (typeof landingGallery)[number] | null
  >(null);
  const filters = [
    "Tất cả",
    "Studio",
    "Ngoại cảnh",
    "Đời thường",
    "Hậu trường",
  ];
  const visible =
    filter === "Tất cả"
      ? landingGallery
      : landingGallery.filter((item) => item.kind === filter);
  useEffect(() => {
    if (!selected) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selected]);

  return (
    <section
      id="portfolio"
      className="scroll-mt-24 bg-[#090a0e] py-24 sm:py-32"
    >
      <div className={sectionWrap}>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionTitle
            kicker="Thư viện ảnh"
            title="Những khung hình biết kể chuyện."
            copy="Một vài góc nhìn mẫu để bạn hình dung phong cách ánh sáng, màu sắc và cảm xúc của Lumora."
          />
          <Link
            href="/portfolio"
            className="text-xs font-semibold uppercase tracking-[.2em] text-white/65 hover:text-white"
          >
            Xem portfolio đã duyệt ↗
          </Link>
        </div>
        <div aria-label="Lọc thư viện" className="mt-10 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${filter === item ? "border-[#647ef5] bg-[#3d5adf] text-white" : "border-white/15 text-white/55 hover:border-white/50 hover:text-white"}`}
            >
              {item}
            </button>
          ))}
        </div>
        <div
          className={`mt-7 grid gap-3 ${visible.length === 1 ? "grid-cols-1" : "grid-cols-2 lg:grid-cols-3"}`}
        >
          {visible.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setSelected(item)}
              className={`group relative overflow-hidden rounded-sm bg-[#171923] text-left ${filter === "Tất cả" && index === 3 ? "col-span-2 lg:col-span-2" : ""} ${filter === "Tất cả" && index === 4 ? "col-span-2 lg:col-span-1" : ""} ${item.shape === "wide" ? "aspect-[1.45]" : "aspect-[.85]"}`}
              aria-label={`Xem lớn: ${item.title}`}
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-700 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <span>
                  <span className="block text-[10px] uppercase tracking-[.22em] text-[#b6c0ff]">
                    {item.kind}
                  </span>
                  <span className="mt-1 block text-lg font-semibold text-white">
                    {item.title}
                  </span>
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full border border-white/60 text-white">
                  <Arrow diagonal />
                </span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs text-white/35">
          Ảnh minh họa cho bản demo, gồm ảnh tạo mới và ảnh tham khảo có ghi nguồn.
        </p>
      </div>
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-5"
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            aria-label="Đóng ảnh"
            onClick={() => setSelected(null)}
            className="absolute right-6 top-6 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/30 text-2xl text-white"
          >
            ×
          </button>
          <div
            className="relative h-[80vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={selected.image}
              alt={selected.title}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <p className="absolute -bottom-9 left-0 text-xs uppercase tracking-[.2em] text-white/65">
              {selected.title} · {selected.kind}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

function Process() {
  return (
    <section
      id="process"
      className="scroll-mt-24 border-y border-white/10 bg-[#0d1019] py-24 sm:py-32"
    >
      <div className={sectionWrap}>
        <SectionTitle
          kicker="Từ ý tưởng đến thành phẩm"
          title="Một hành trình nhẹ nhàng, rõ ràng."
          copy="Bạn luôn biết điều gì sẽ diễn ra tiếp theo, từ lúc trao đổi ý tưởng đến khi nhận bộ ảnh cuối cùng."
        />
        <div className="mt-14 grid gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {landingSteps.map((step) => (
            <div
              key={step.number}
              className="min-h-[245px] bg-[#10131d] p-7 sm:p-8"
            >
              <span className="text-5xl font-light tracking-[-.07em] text-[#536be1]">
                {step.number}
              </span>
              <div className="mt-9 h-px w-9 bg-[#6884ff]" />
              <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-white/50">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section className="relative overflow-hidden bg-[#090a0e] py-24 sm:py-32">
      <div
        className={`${sectionWrap} grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20`}
      >
        <div>
          <Eyebrow>Chất riêng Lumora</Eyebrow>
          <blockquote className="mt-7 text-4xl font-semibold leading-[1.14] tracking-[-.055em] sm:text-5xl">
            “Một bức ảnh đẹp là khi bạn nhìn vào đó và{" "}
            <span className="text-[#9cadff]">nhận ra chính mình.</span>”
          </blockquote>
          <p className="mt-8 max-w-lg text-base leading-8 text-white/50">
            Chúng tôi yêu sự chân thật hơn những khuôn mẫu. Ánh sáng, bố cục và
            màu sắc chỉ là cách để câu chuyện của bạn hiện lên rõ hơn.
          </p>
          <Link
            href="/#contact"
            className="mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#a7b5ff] hover:text-white"
          >
            Cùng tạo bộ ảnh của bạn <Arrow />
          </Link>
        </div>
        <div className="relative aspect-[1.18] overflow-hidden rounded-md">
          <Image
            src="/landing/editorial.jpg"
            alt="Chân dung nghệ thuật với sắc đỏ"
            fill
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
          <span className="absolute bottom-6 left-6 text-xs uppercase tracking-[.2em] text-white/75">
            Art direction / Lumora
          </span>
        </div>
      </div>
    </section>
  );
}

function Inspiration() {
  const notes = [
    {
      category: "Góc nhìn 01",
      title: "Một buổi chụp chân dung bắt đầu từ đâu?",
      text: "Hãy nghĩ về cảm giác bạn muốn giữ lại, rồi chọn trang phục và bối cảnh đi cùng cảm giác ấy.",
      image: "/demo/ai-portrait-ivory.jpg",
    },
    {
      category: "Góc nhìn 02",
      title: "Khi cả nhà cùng ở trong khung hình",
      text: "Những lần nhìn nhau, những tiếng cười bất chợt thường là phần đẹp nhất của buổi chụp.",
      image: "/demo/ai-family-warm.jpg",
    },
    {
      category: "Góc nhìn 03",
      title: "Ánh sáng cuối ngày và câu chuyện hai người",
      text: "Một chút chuyển động và ánh sáng xanh dịu có thể khiến khung hình rất riêng.",
      image: "/demo/web-couple-park.jpg",
    },
  ];
  return (
    <section className="bg-[#0d0f16] py-24 sm:py-32">
      <div className={sectionWrap}>
        <SectionTitle
          kicker="Góc cảm hứng"
          title="Trước khi bấm máy."
          copy="Những gợi ý nhỏ để buổi chụp của bạn có thêm cảm hứng. Nội dung minh họa cho landing."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {notes.map((note) => (
            <article
              key={note.category}
              className="border-t border-white/15 pt-5"
            >
              <div className="relative aspect-[1.55] overflow-hidden rounded-sm">
                <Image
                  src={note.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-6 text-[11px] uppercase tracking-[.2em] text-[#9cadff]">
                {note.category}
              </p>
              <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-.035em]">
                {note.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-white/50">
                {note.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 bg-[#090a0e] py-24 sm:py-32">
      <div
        className={`${sectionWrap} grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-20`}
      >
        <div>
          <SectionTitle
            kicker="Hỏi nhanh về Lumora"
            title="Trước buổi chụp, bạn có thể muốn biết."
          />
          <p className="mt-7 text-sm leading-7 text-white/45">
            Còn điều gì chưa rõ? Mở mục Hỏi nhanh để phác thảo ý tưởng cùng
            Lumora.
          </p>
        </div>
        <div className="border-t border-white/15">
          {landingFaq.map((item) => (
            <details
              key={item.question}
              className="group border-b border-white/15 py-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-base font-medium text-white marker:hidden sm:text-lg">
                {item.question}
                <span className="text-2xl font-light text-[#9cadff] transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-2 pt-4 text-sm leading-7 text-white/55">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ onConsult }: { onConsult: () => void }) {
  return (
    <section
      id="contact"
      className="scroll-mt-24 border-y border-white/10 bg-[#1b2d88] py-20 sm:py-24"
    >
      <div
        className={`${sectionWrap} flex flex-col items-start justify-between gap-9 lg:flex-row lg:items-end`}
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.3em] text-white/65">
            Your story starts here
          </p>
          <h2 className="mt-5 max-w-[780px] text-4xl font-semibold leading-[1.08] tracking-[-.055em] sm:text-6xl">
            Một câu chuyện đẹp
            <br />
            đang chờ được kể.
          </h2>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/70">
            Chọn dịch vụ bạn yêu thích hoặc phác thảo ý tưởng đầu tiên. Lumora
            sẽ giúp bạn hình dung bước tiếp theo.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/booking"
            className="inline-flex shrink-0 items-center gap-4 rounded-md bg-white px-7 py-4 text-sm font-semibold text-[#1d2f8e] transition hover:bg-[#dfe5ff]"
          >
            Chọn lịch chụp <Arrow diagonal />
          </Link>
          <button
            type="button"
            onClick={onConsult}
            className="inline-flex items-center gap-3 rounded-md border border-white/35 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Tư vấn ý tưởng <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer({ onConsult }: { onConsult: () => void }) {
  return (
    <footer className="bg-[#08090d] py-16 text-white">
      <div
        className={`${sectionWrap} grid gap-12 border-b border-white/10 pb-14 md:grid-cols-[1.25fr_.75fr_.75fr]`}
      >
        <div>
          <p className="text-2xl font-black tracking-[-.08em]">
            LUMORA<span className="text-[#6884ff]">.</span>
          </p>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/50">
            Studio hình ảnh dành cho những câu chuyện thật. Chúng tôi tin mỗi
            người đều có một góc nhìn đáng được lưu giữ.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[.2em] text-white/85">
            Khám phá
          </h3>
          <div className="mt-5 grid gap-3 text-sm text-white/50">
            <Link href="/#studio" className="hover:text-white">
              Về Lumora
            </Link>
            <Link href="/services" className="hover:text-white">
              Gói chụp
            </Link>
            <Link href="/portfolio" className="hover:text-white">
              Thư viện
            </Link>
            <Link href="/#process" className="hover:text-white">
              Quy trình
            </Link>
          </div>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[.2em] text-white/85">
            Bắt đầu
          </h3>
          <div className="mt-5 grid gap-3 text-sm text-white/50">
            <Link href="/booking" className="hover:text-white">
              Đặt lịch chụp
            </Link>
            <button
              type="button"
              onClick={onConsult}
              className="w-fit text-left hover:text-white"
            >
              Tư vấn concept
            </button>
            <Link href="/#faq" className="hover:text-white">
              Câu hỏi thường gặp
            </Link>
            <Link href="/login" className="hover:text-white">
              Tài khoản
            </Link>
          </div>
        </div>
      </div>
      <div
        className={`${sectionWrap} flex flex-wrap justify-between gap-4 pt-6 text-xs text-white/35`}
      >
        <span>© Lumora Studio · Landing demo</span>
        <span>Hình ảnh và thông tin dịch vụ mang tính minh họa.</span>
      </div>
    </footer>
  );
}

function ConsultationDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tư vấn buổi chụp"
      className="fixed inset-0 z-[75] flex justify-end bg-black/70"
      onClick={onClose}
    >
      <div
        className="h-full w-full max-w-[490px] overflow-y-auto border-l border-white/15 bg-[#10131d] p-7 text-white shadow-2xl sm:p-10"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <Eyebrow>Bắt đầu câu chuyện</Eyebrow>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-.05em]">
              Tư vấn buổi chụp
            </h2>
          </div>
          <button
            type="button"
            aria-label="Đóng bảng tư vấn"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-2xl"
          >
            ×
          </button>
        </div>
        <p className="mt-5 text-sm leading-7 text-white/55">
          Phác thảo nhu cầu của bạn trong vài dòng. Đây là biểu mẫu minh họa
          giao diện; dữ liệu không được gửi đi.
        </p>
        {sent ? (
          <div
            role="status"
            className="mt-9 rounded-md border border-[#6884ff]/40 bg-[#27336b]/30 p-5"
          >
            <h3 className="text-lg font-semibold">
              Ý tưởng của bạn đã được ghi trong bản demo.
            </h3>
            <p className="mt-2 text-sm leading-6 text-white/60">
              Trang này chưa kết nối chức năng gửi yêu cầu. Bạn có thể xem các
              gói chụp đang có.
            </p>
            <Link
              href="/services"
              className="mt-5 inline-flex text-sm font-semibold text-[#b5c0ff] underline"
            >
              Xem dịch vụ →
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
            className="mt-9 space-y-5"
          >
            <label className="block text-sm text-white/75">
              Tên của bạn
              <input
                required
                minLength={2}
                name="name"
                autoComplete="name"
                className="mt-2 w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white outline-none focus:border-[#6884ff]"
                placeholder="Bạn muốn chúng tôi gọi là…"
              />
            </label>
            <label className="block text-sm text-white/75">
              Email
              <input
                required
                type="email"
                name="email"
                autoComplete="email"
                className="mt-2 w-full rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white outline-none focus:border-[#6884ff]"
                placeholder="email@example.com"
              />
            </label>
            <label className="block text-sm text-white/75">
              Bạn quan tâm đến
              <select
                name="service"
                className="mt-2 w-full rounded-md border border-white/15 bg-[#1a1d28] px-4 py-3 text-white outline-none focus:border-[#6884ff]"
              >
                <option>Chân dung cá nhân</option>
                <option>Gia đình & người thương</option>
                <option>Chân dung concept</option>
                <option>Cặp đôi</option>
                <option>Sự kiện</option>
                <option>Thương hiệu</option>
              </select>
            </label>
            <label className="block text-sm text-white/75">
              Ý tưởng của bạn
              <textarea
                required
                minLength={10}
                rows={5}
                name="idea"
                className="mt-2 w-full resize-y rounded-md border border-white/15 bg-white/5 px-4 py-3 text-white outline-none focus:border-[#6884ff]"
                placeholder="Màu sắc, bối cảnh hoặc cảm xúc bạn đang nghĩ tới…"
              />
            </label>
            <button type="submit" className={`${blueButton} w-full`}>
              Xem xác nhận demo <Arrow />
            </button>
          </form>
        )}
        <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-6 text-white/35">
          Nếu muốn xem thông số và giá gói hiện có, hãy vào trang{" "}
          <Link href="/services" className="text-[#b5c0ff] underline">
            Dịch vụ
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

function HelpWidget({ onConsult }: { onConsult: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-[60] text-white sm:bottom-7 sm:right-7">
      {open && (
        <div className="mb-3 w-[min(340px,calc(100vw-40px))] rounded-xl border border-white/15 bg-[#141827] p-5 shadow-2xl">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#a9b7ff]">
                Lumora guide
              </span>
              <h3 className="mt-2 text-lg font-semibold">Bạn cần gợi ý?</h3>
            </div>
            <button
              type="button"
              aria-label="Đóng trợ giúp"
              onClick={() => setOpen(false)}
              className="text-xl text-white/60"
            >
              ×
            </button>
          </div>
          <p className="mt-2 text-sm leading-6 text-white/55">
            Chọn một mục để bắt đầu. Đây là trợ giúp mẫu, không phải tư vấn tự
            động.
          </p>
          <div className="mt-4 grid gap-2">
            <Link
              href="/booking"
              onClick={() => setOpen(false)}
              className="rounded-md bg-[#3d5adf] px-3 py-2 text-sm hover:bg-[#536eed]"
            >
              Đặt lịch chụp →
            </Link>
            <Link
              href="/#services"
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/10 px-3 py-2 text-sm hover:bg-white/10"
            >
              Xem gói chụp →
            </Link>
            <Link
              href="/#faq"
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/10 px-3 py-2 text-sm hover:bg-white/10"
            >
              Câu hỏi thường gặp →
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onConsult();
              }}
              className="rounded-md border border-white/10 px-3 py-2 text-left text-sm hover:bg-white/10"
            >
              Phác thảo ý tưởng →
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        aria-label="Mở trợ giúp"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-12 w-12 items-center justify-center gap-3 rounded-full border border-[#8ca0ff]/40 bg-[#354fc4] text-sm font-semibold shadow-[0_12px_35px_rgba(0,0,0,.4)] hover:bg-[#4b67e9] sm:h-auto sm:w-auto sm:px-5 sm:py-3"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20 text-xs">
          ✦
        </span>
        <span className="hidden sm:inline">Hỏi nhanh</span>
      </button>
    </div>
  );
}

export function LandingPage() {
  const [consultOpen, setConsultOpen] = useState(false);
  return (
    <main className="bg-[#08090d] font-sans text-white selection:bg-[#5269dd] selection:text-white">
      <Hero />
      <StudioIntro />
      <ReelShowcase />
      <Services />
      <Portfolio />
      <Process />
      <PrepTools />
      <Story />
      <Inspiration />
      <Faq />
      <Contact onConsult={() => setConsultOpen(true)} />
      <Footer onConsult={() => setConsultOpen(true)} />
      <HelpWidget onConsult={() => setConsultOpen(true)} />
      <ConsultationDrawer
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
      />
    </main>
  );
}
