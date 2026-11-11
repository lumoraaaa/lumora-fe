"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { ServiceTemplate } from "@/lib/service-template-data";

const field =
  "w-full rounded-md border border-white/15 bg-[#151823] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#8498ff]";

type BookingPreview = {
  plan: string;
  name: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  note: string;
};

export function ServiceBookingForm({
  service,
  initialPlan,
}: {
  service: ServiceTemplate;
  initialPlan: number;
}) {
  const [planIndex, setPlanIndex] = useState(initialPlan);
  const [draft, setDraft] = useState<BookingPreview | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setDraft({
      plan: service.plans[planIndex]?.name ?? "Tư vấn theo nhu cầu",
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      date: String(data.get("date") ?? ""),
      time: String(data.get("time") ?? ""),
      note: String(data.get("note") ?? ""),
    });
    setShowPreview(true);
  }

  return (
    <main className="min-h-screen bg-[#090a0f] text-white">
      <section className="border-b border-white/10 bg-[#10121a] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <Link
            href={`/services/${service.slug}`}
            className="text-sm text-white/60 hover:text-white"
          >
            ← Quay lại dịch vụ
          </Link>
          <p className="mt-10 text-[11px] font-semibold uppercase tracking-[.27em] text-[#aab8ff]">
            Lumora / Đặt lịch
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-.055em] sm:text-6xl">
            Bắt đầu với {service.title.toLocaleLowerCase("vi")}.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/55">
            Chọn gói và để lại thông tin để xem trước yêu cầu. Form này là mẫu
            giao diện, chưa gửi dữ liệu đến studio.
          </p>
        </div>
      </section>
      <section className="py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14 lg:px-12">
          <div>
            {showPreview && draft ? (
              <div
                className="rounded-md border border-[#6079e8]/55 bg-[#161d36] p-7 sm:p-9"
                role="status"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#aab8ff]">
                  Bản xem trước · chưa gửi
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-.05em]">
                  Yêu cầu của {draft.name}
                </h2>
                <p className="mt-3 text-sm leading-7 text-white/55">
                  Thông tin này chỉ hiển thị trong phiên xem trước và chưa được
                  gửi đến studio.
                </p>
                <dl className="mt-8 divide-y divide-white/10 border-y border-white/10 text-sm">
                  {[
                    ["Dịch vụ", service.title],
                    ["Gói", draft.plan],
                    ["Ngày mong muốn", draft.date || "Chưa chọn"],
                    ["Khung giờ", draft.time || "Linh hoạt"],
                    ["Số điện thoại", draft.phone],
                    ["Email", draft.email || "Chưa nhập"],
                    ["Ghi chú", draft.note || "Không có"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="grid gap-2 py-4 sm:grid-cols-[160px_1fr]"
                    >
                      <dt className="text-white/45">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="mt-8 rounded-md border border-white/25 px-5 py-3 text-sm font-semibold hover:border-white/60"
                >
                  Chỉnh sửa thông tin
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-9">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#aab8ff]">
                    01 / Chọn gói tham khảo
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {service.plans.map((plan, index) => (
                      <button
                        key={plan.name}
                        type="button"
                        onClick={() => setPlanIndex(index)}
                        aria-pressed={planIndex === index}
                        className={`rounded-md border p-5 text-left transition ${planIndex === index ? "border-[#7389fb] bg-[#1a2141]" : "border-white/10 bg-[#151721] hover:border-white/35"}`}
                      >
                        <span className="block text-base font-semibold">
                          {plan.name}
                        </span>
                        <span className="mt-2 block text-xs text-white/45">
                          {plan.duration}
                        </span>
                        <span className="mt-4 block font-semibold text-[#b1beff]">
                          {plan.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#aab8ff]">
                    02 / Lịch mong muốn
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm text-white/65">
                      Ngày dự kiến
                      <input
                        name="date"
                        type="date"
                        defaultValue={draft?.date ?? ""}
                        className={`${field} mt-2 [color-scheme:dark]`}
                      />
                    </label>
                    <label className="block text-sm text-white/65">
                      Khung giờ
                      <select
                        name="time"
                        defaultValue={draft?.time ?? ""}
                        className={`${field} mt-2`}
                      >
                        <option value="">Linh hoạt</option>
                        <option value="Sáng">Buổi sáng</option>
                        <option value="Chiều">Buổi chiều</option>
                        <option value="Tối">Buổi tối</option>
                      </select>
                    </label>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#aab8ff]">
                    03 / Thông tin của bạn
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm text-white/65">
                      Họ và tên *
                      <input
                        name="name"
                        required
                        defaultValue={draft?.name ?? ""}
                        autoComplete="name"
                        placeholder="Tên của bạn"
                        className={`${field} mt-2`}
                      />
                    </label>
                    <label className="block text-sm text-white/65">
                      Số điện thoại *
                      <input
                        name="phone"
                        required
                        defaultValue={draft?.phone ?? ""}
                        type="tel"
                        autoComplete="tel"
                        placeholder="Số điện thoại"
                        className={`${field} mt-2`}
                      />
                    </label>
                    <label className="block text-sm text-white/65 sm:col-span-2">
                      Email
                      <input
                        name="email"
                        type="email"
                        defaultValue={draft?.email ?? ""}
                        autoComplete="email"
                        placeholder="email@example.com"
                        className={`${field} mt-2`}
                      />
                    </label>
                    <label className="block text-sm text-white/65 sm:col-span-2">
                      Điều bạn muốn chia sẻ
                      <textarea
                        name="note"
                        rows={4}
                        defaultValue={draft?.note ?? ""}
                        placeholder="Concept, địa điểm, số người hoặc câu hỏi của bạn..."
                        className={`${field} mt-2 resize-y`}
                      />
                    </label>
                  </div>
                </div>
                <div className="border-t border-white/10 pt-7">
                  <button
                    type="submit"
                    className="rounded-md bg-[#3d5adf] px-7 py-4 text-sm font-semibold transition hover:bg-[#536eed]"
                  >
                    Xem trước yêu cầu ↗
                  </button>
                  <p className="mt-4 text-xs leading-6 text-white/40">
                    Bản demo không lưu hoặc gửi thông tin.
                  </p>
                </div>
              </form>
            )}
          </div>
          <aside className="h-fit overflow-hidden rounded-md border border-white/10 bg-[#151721] lg:sticky lg:top-28">
            <div className="relative aspect-[1.5]">
              <Image
                src={service.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 360px"
                className="object-cover"
              />
            </div>
            <div className="p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#aab8ff]">
                Dịch vụ đã chọn
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-.04em]">
                {service.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/50">
                {service.summary}
              </p>
              <p className="mt-6 border-t border-white/10 pt-5 text-lg font-semibold text-[#b1beff]">
                {service.plans[planIndex]?.price}
              </p>
              <Link
                href={`/services/${service.slug}#bang-gia`}
                className="mt-5 inline-block text-sm text-white/60 underline underline-offset-4 hover:text-white"
              >
                Xem chi tiết quyền lợi
              </Link>
            </div>
          </aside>
        </div>
      </section>
      <footer className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 border-t border-white/10 px-5 py-8 text-xs text-white/35 sm:px-8 lg:px-12">
        <span>© Lumora Studio · Made for your story</span>
        <Link href="/services" className="hover:text-white">
          Tất cả dịch vụ ↗
        </Link>
      </footer>
    </main>
  );
}
