import Image from "next/image";
import Link from "next/link";
import {
  serviceGroups,
  serviceTemplates,
  type ServiceTemplate,
} from "@/lib/service-template-data";

const wrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12";

export function ServiceTemplatePage({ service }: { service: ServiceTemplate }) {
  const groupLabel =
    serviceGroups.find((group) => group.id === service.group)?.label ??
    "Dịch vụ";
  const related = serviceTemplates
    .filter(
      (item) => item.slug !== service.slug && item.group === service.group,
    )
    .slice(0, 3);
  const galleryTitle = {
    photo: "Cảm hứng trước ống kính.",
    video: "Hậu trường chuyển động.",
    studio: "Không gian sáng tạo.",
    digital: "Ý tưởng cho ngày đặc biệt.",
  }[service.group];
  const bookingHref =
    service.group === "digital"
      ? `/services/${service.slug}/booking`
      : `/booking?service=${service.slug}`;

  return (
    <main className="min-h-screen bg-[#090a0f] text-white">
      <section className="relative isolate min-h-[570px] overflow-hidden bg-[#141722]">
        <Image
          src={service.image}
          alt={`Minh họa dịch vụ ${service.title}`}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,6,10,.94),rgba(5,6,10,.72)_48%,rgba(5,6,10,.22))]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090a0f] via-transparent to-transparent" />
        <div
          className={`${wrap} relative flex min-h-[570px] flex-col justify-between py-10 sm:py-12`}
        >
          <Link
            href="/services"
            className="w-fit text-sm text-white/65 transition hover:text-white"
          >
            ← Tất cả dịch vụ
          </Link>
          <div className="max-w-[790px] pb-5">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
              <span className="h-px w-7 bg-[#8295ff]" />
              {groupLabel} / {service.englishTitle}
            </p>
            <h1 className="mt-6 text-[clamp(3.3rem,7vw,7rem)] font-semibold leading-[1.01] tracking-[-.065em]">
              {service.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
              {service.summary}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#bang-gia"
                className="inline-flex items-center gap-3 rounded-md bg-[#3d5adf] px-6 py-4 text-sm font-semibold transition hover:bg-[#536eed]"
              >
                Xem các gói <span aria-hidden="true">↘</span>
              </a>
              <Link
                href={bookingHref}
                className="inline-flex items-center gap-3 rounded-md border border-white/25 bg-white/[.04] px-6 py-4 text-sm font-semibold transition hover:border-white/55"
              >
                {service.group === "digital"
                  ? "Gửi yêu cầu ↗"
                  : "Đặt lịch chụp ↗"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-white/10 bg-[#10121a]">
        <div
          className={`${wrap} flex flex-wrap gap-x-8 gap-y-4 py-6 text-xs text-white/65`}
        >
          {service.highlights.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <span className="text-[#8ea1ff]">✓</span>
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="py-20 sm:py-28">
        <div
          className={`${wrap} grid items-center gap-11 lg:grid-cols-[1fr_1fr] lg:gap-20`}
        >
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
              <span className="h-px w-7 bg-[#8295ff]" />
              Trải nghiệm Lumora
            </p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-[-.055em] sm:text-5xl">
              Một cách kể chuyện bằng hình ảnh.
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-white/55">
              {service.intro}
            </p>
            <p className="mt-7 text-sm font-semibold text-[#aab8ff]">
              Thông tin và mức giá trên trang hiện là dữ liệu minh họa.
            </p>
          </div>
          <div className="relative aspect-[1.23] overflow-hidden rounded-md bg-[#171923]">
            <Image
              src={service.gallery[1] ?? service.image}
              alt={`Không khí của dịch vụ ${service.title}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section
        id="bang-gia"
        className="scroll-mt-24 border-t border-white/10 bg-[#0e1018] py-20 sm:py-28"
      >
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
                <span className="h-px w-7 bg-[#8295ff]" />
                Bảng giá tham khảo
              </p>
              <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                Chọn cách bắt đầu.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-white/45">
              Mỗi gói là một điểm bắt đầu. Thời lượng và quyền lợi có thể được
              trao đổi thêm theo nhu cầu thực tế.
            </p>
          </div>
          <div
            className={`mt-10 grid gap-4 ${service.plans.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}
          >
            {service.plans.map((plan, index) => (
              <article
                key={plan.name}
                className={`relative flex flex-col rounded-md border p-7 sm:p-8 ${plan.featured ? "border-[#647df7] bg-[#181e38] shadow-[0_18px_55px_rgba(47,69,170,.15)]" : "border-white/10 bg-[#151721]"}`}
              >
                {plan.featured && (
                  <span className="absolute right-6 top-0 -translate-y-1/2 rounded-full bg-[#3d5adf] px-3 py-1 text-[10px] font-bold uppercase tracking-[.15em]">
                    Phổ biến
                  </span>
                )}
                <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#aab8ff]">
                  Gói {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-5 text-2xl font-semibold tracking-[-.045em]">
                  {plan.name}
                </h3>
                <p className="mt-2 text-sm text-white/45">{plan.duration}</p>
                <p className="mt-7 text-3xl font-semibold tracking-[-.05em] sm:text-4xl">
                  {plan.price}
                </p>
                <ul className="mt-8 flex-1 space-y-4 border-t border-white/10 pt-7 text-sm leading-6 text-white/65">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span className="text-[#8295ff]">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={
                    service.group === "digital"
                      ? `${bookingHref}?plan=${index}`
                      : `${bookingHref}&plan=${index}`
                  }
                  className={`mt-9 flex justify-center rounded-md px-5 py-3.5 text-sm font-semibold transition ${plan.featured ? "bg-[#3d5adf] hover:bg-[#536eed]" : "border border-white/20 hover:border-white/60"}`}
                >
                  Chọn gói này ↗
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className={wrap}>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
                <span className="h-px w-7 bg-[#8295ff]" />
                Hình ảnh minh họa
              </p>
              <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
                {galleryTitle}
              </h2>
            </div>
            <span className="text-xs uppercase tracking-[.2em] text-white/35">
              01 — 03 / Gallery
            </span>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-[1.35fr_1fr_1fr]">
            {service.gallery.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className={`relative overflow-hidden rounded-md bg-[#171923] ${index === 0 ? "aspect-[1.22]" : "aspect-[.9] md:aspect-auto"}`}
              >
                <Image
                  src={image}
                  alt={`Ảnh minh họa ${index + 1} cho ${service.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute bottom-4 left-4 text-[10px] font-semibold tracking-[.2em] text-white/80">
                  0{index + 1} / LUMORA
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#0e1018] py-20 sm:py-28">
        <div className={wrap}>
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
            <span className="h-px w-7 bg-[#8295ff]" />
            Từ ý tưởng đến thành phẩm
          </p>
          <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
            Quy trình rõ ràng, trải nghiệm nhẹ nhàng.
          </h2>
          <div className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-4">
            {service.steps.map((step, index) => (
              <div key={step.title} className="border-t border-white/15 pt-5">
                <span className="text-sm font-semibold text-[#9daeff]">
                  0{index + 1} /
                </span>
                <h3 className="mt-6 text-xl font-semibold tracking-[-.04em]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/45">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div
          className={`${wrap} grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20`}
        >
          <div>
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
              <span className="h-px w-7 bg-[#8295ff]" />
              Hỏi đáp
            </p>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-5xl">
              Điều bạn có thể đang thắc mắc.
            </h2>
          </div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {service.faqs.map((faq) => (
              <details key={faq.question} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:hidden">
                  <span>{faq.question}</span>
                  <span className="text-[#aab8ff] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/50">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-[#141827] py-20 sm:py-24">
        <div
          className={`${wrap} flex flex-col justify-between gap-8 lg:flex-row lg:items-end`}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
              Tiếp theo là câu chuyện của bạn
            </p>
            <h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-[-.055em] sm:text-5xl">
              Sẵn sàng bắt đầu với {service.title.toLocaleLowerCase("vi")}?
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/50">
              Hãy chọn gói tham khảo và xem trước yêu cầu của bạn.
            </p>
          </div>
          <Link
            href={bookingHref}
            className="inline-flex w-fit items-center gap-3 rounded-md bg-[#3d5adf] px-6 py-4 text-sm font-semibold transition hover:bg-[#536eed]"
          >
            {service.group === "digital" ? "Xem form yêu cầu ↗" : "Xem form đặt lịch ↗"}
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16 sm:py-20">
          <div className={wrap}>
            <h2 className="text-2xl font-semibold tracking-[-.04em]">
              Khám phá thêm
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  className="group relative aspect-[1.3] overflow-hidden rounded-md bg-[#171923]"
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                  <span className="absolute bottom-5 left-5 text-lg font-semibold">
                    {item.title} ↗
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <footer
        className={`${wrap} flex flex-wrap justify-between gap-3 border-t border-white/10 py-8 text-xs text-white/35`}
      >
        <span>© Lumora Studio · Made for your story</span>
        <Link href="/services" className="hover:text-white">
          Tất cả dịch vụ ↗
        </Link>
      </footer>
    </main>
  );
}
