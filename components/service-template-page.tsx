import Image from "next/image";
import Link from "next/link";
import {
  serviceGroups,
  serviceTemplates,
  type ServiceTemplate,
} from "@/lib/service-template-data";
import {
  CtaBand,
  Eyebrow,
  lmBrownPill,
  lmGhostPill,
  lmWrap,
  SectionHeading,
} from "@/components/lumora-ui";

const wrap = lmWrap;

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
    photo: ["Cảm hứng", "trước ống kính"],
    video: ["Hậu trường", "chuyển động"],
    studio: ["Không gian", "sáng tạo"],
    digital: ["Ý tưởng", "cho ngày đặc biệt"],
  }[service.group];
  const bookingHref =
    service.group === "digital"
      ? `/services/${service.slug}/booking`
      : `/booking?service=${service.slug}`;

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
              {groupLabel}
            </nav>
            <h1 className="lm-display mt-7 text-[48px] sm:text-[76px]">
              {service.title}
            </h1>
            <p className="mt-6 max-w-xl font-[family-name:var(--font-cormorant)] text-2xl italic leading-snug text-[#8e6126]">
              {service.summary}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#bang-gia" className={lmBrownPill}>
                Xem các gói ↓
              </a>
              <Link href={bookingHref} className={lmGhostPill}>
                {service.group === "digital" ? "Gửi yêu cầu" : "Đặt lịch chụp"}
              </Link>
            </div>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-[#e9dcc6] shadow-[0_30px_60px_-35px_rgba(47,33,23,.7)]">
            <Image
              src={service.image}
              alt={`Minh họa dịch vụ ${service.title}`}
              fill
              preload
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <div className="border-b border-[#ded3bf] bg-[#fffaf0]">
        <div
          className={`${wrap} flex flex-wrap justify-center gap-x-10 gap-y-3 py-6 text-sm text-[#2f2117]/75`}
        >
          {service.highlights.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <span className="text-[#ba9e69]">◆</span>
              {item}
            </span>
          ))}
        </div>
      </div>

      <section className="lm-surface py-24">
        <div
          className={`${wrap} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}
        >
          <div>
            <SectionHeading
              align="left"
              eyebrow="Trải nghiệm Lumora"
              title="Kể chuyện"
              accent="bằng hình ảnh"
              copy={service.intro}
            />
            <p className="mt-6 text-sm font-medium text-[#8e6126]">
              Thông tin và mức giá trên trang này là dữ liệu minh họa.
            </p>
          </div>
          <div className="relative aspect-[1.23] overflow-hidden rounded-[22px] bg-[#e9dcc6]">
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
        className="lm-surface lm-lattice scroll-mt-24 border-t border-[#ded3bf] py-24"
      >
        <div className={wrap}>
          <SectionHeading
            eyebrow="Bảng giá tham khảo"
            title="Chọn cách"
            accent="bắt đầu"
            copy="Mỗi gói là một điểm bắt đầu; thời lượng và quyền lợi có thể trao đổi thêm theo nhu cầu."
          />
          <div
            className={`mt-14 grid items-center gap-6 ${service.plans.length === 2 ? "mx-auto max-w-4xl lg:grid-cols-2" : "lg:grid-cols-3"}`}
          >
            {service.plans.map((plan, index) => (
              <article
                key={plan.name}
                className={`relative flex flex-col rounded-[22px] ${
                  plan.featured
                    ? "lm-surface-deep px-10 pb-10 pt-16 text-[#f9f7f1] shadow-[0_30px_60px_-30px_rgba(36,23,16,.8)]"
                    : "border border-[#ded3bf] bg-[#fffaf0] p-10"
                }`}
              >
                {plan.featured && (
                  <span className="absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-[#ba9e69] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2f2117]">
                    Phổ biến
                  </span>
                )}
                <h3 className="lm-display text-4xl">{plan.name}</h3>
                <p
                  className={`mt-2 text-sm ${plan.featured ? "text-[#f9f7f1]/65" : "text-[#2f2117]/60"}`}
                >
                  {plan.duration}
                </p>
                <p className="lm-display mt-7 text-4xl normal-case">
                  {plan.price}
                </p>
                <ul
                  className={`mt-8 flex-1 space-y-3 border-t pt-8 text-sm ${
                    plan.featured
                      ? "border-[#f9f7f1]/15 text-[#f9f7f1]/85"
                      : "border-[#ded3bf] text-[#2f2117]/80"
                  }`}
                >
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span
                        className={
                          plan.featured ? "text-[#ba9e69]" : "text-[#8e6126]"
                        }
                      >
                        ✓
                      </span>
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
                  className={`lm-pill mt-10 h-12 text-sm ${
                    plan.featured
                      ? "bg-[#ba9e69] font-semibold text-[#2f2117] hover:bg-[#c9ae7b]"
                      : "bg-[#8e6126] text-[#f9f7f1] hover:bg-[#7a5220]"
                  }`}
                >
                  Chọn gói này
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lm-surface py-24">
        <div className={wrap}>
          <SectionHeading
            align="left"
            eyebrow="Hình ảnh minh họa"
            title={galleryTitle[0]}
            accent={galleryTitle[1]}
          />
          <div className="mt-12 grid gap-4 md:grid-cols-[1.35fr_1fr_1fr]">
            {service.gallery.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className={`relative overflow-hidden rounded-[18px] bg-[#e9dcc6] ${index === 0 ? "aspect-[1.22]" : "aspect-[.9] md:aspect-auto"}`}
              >
                <Image
                  src={image}
                  alt={`Ảnh minh họa ${index + 1} cho ${service.title}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lm-surface-deep lm-lattice py-24 text-[#f9f7f1]">
        <div className={wrap}>
          <SectionHeading
            light
            eyebrow="Từ ý tưởng đến thành phẩm"
            title="Quy trình rõ ràng"
            accent="trải nghiệm nhẹ nhàng"
          />
          <div className="mt-14 grid gap-10 md:grid-cols-2 xl:grid-cols-4">
            {service.steps.map((step, index) => (
              <div key={step.title}>
                <p className="lm-display text-5xl text-[#ba9e69]/80">
                  0{index + 1}
                </p>
                <h3 className="lm-display mt-5 text-3xl">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#f9f7f1]/70">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="lm-surface py-24">
        <div
          className={`${wrap} grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-20`}
        >
          <SectionHeading
            align="left"
            eyebrow="Hỏi đáp"
            title="Điều bạn"
            accent="có thể thắc mắc"
          />
          <div className="divide-y divide-[#ded3bf] border-y border-[#ded3bf]">
            {service.faqs.map((faq) => (
              <details key={faq.question} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold marker:hidden">
                  <span>{faq.question}</span>
                  <span className="text-xl text-[#8e6126] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#2f2117]/70">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="lm-surface border-t border-[#ded3bf] py-20">
          <div className={wrap}>
            <Eyebrow>Khám phá thêm</Eyebrow>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/services/${item.slug}`}
                  className="group relative aspect-[1.3] overflow-hidden rounded-[18px] bg-[#2f2117]"
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-[#1d140d]/85 via-transparent to-transparent" />
                  <span className="lm-display absolute bottom-5 left-6 text-2xl text-[#f9f7f1]">
                    {item.title} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand
        title={`Sẵn sàng với`}
        accent={service.title.toLocaleLowerCase("vi")}
        copy="Chọn gói tham khảo và gửi yêu cầu — Lumora sẽ liên hệ để chốt lịch cùng bạn."
      />
    </main>
  );
}
