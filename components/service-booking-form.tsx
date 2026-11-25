"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { ServiceTemplate } from "@/lib/service-template-data";

const field =
  "w-full rounded-xl border border-[#ded3bf] bg-[#fffdf8] px-4 py-3.5 text-sm text-[#2f2117] outline-none transition placeholder:text-[#2f2117]/35 focus:border-[#ba9e69] focus:ring-4 focus:ring-[#ba9e69]/15";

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
    <main className="lm-site flex-1">
      <section className="lm-surface lm-lattice border-b border-[#ded3bf] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <Link
            href={`/services/${service.slug}`}
            className="text-sm text-[#2f2117]/60 hover:text-[#8e6126]"
          >
            ← Quay lại dịch vụ
          </Link>
          <p className="mt-10 text-[11px] font-semibold uppercase tracking-[.27em] text-[#8e6126]">
            Lumora / Đặt lịch
          </p>
          <h1 className="lm-display mt-5 text-5xl sm:text-7xl">
            Bắt đầu với {service.title.toLocaleLowerCase("vi")}.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#2f2117]/70">
            Chọn gói và để lại thông tin để xem trước yêu cầu. Form này là mẫu
            giao diện, chưa gửi dữ liệu đến studio.
          </p>
        </div>
      </section>
      <section className="lm-surface py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14 lg:px-12">
          <div>
            {showPreview && draft ? (
              <div
                className="rounded-[22px] border border-[#ba9e69] bg-[#fffaf0] p-7 sm:p-9"
                role="status"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#8e6126]">
                  Bản xem trước · chưa gửi
                </p>
                <h2 className="lm-display mt-4 text-4xl">
                  Yêu cầu của {draft.name}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#2f2117]/70">
                  Thông tin này chỉ hiển thị trong phiên xem trước và chưa được
                  gửi đến studio.
                </p>
                <dl className="mt-8 divide-y divide-[#ded3bf] border-y border-[#ded3bf] text-sm">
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
                      <dt className="text-[#2f2117]/55">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="lm-pill mt-8 h-11 border border-[#2f2117]/30 px-5 text-sm hover:bg-[#f9f7f1]"
                >
                  Chỉnh sửa thông tin
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-9">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#8e6126]">
                    01 / Chọn gói tham khảo
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {service.plans.map((plan, index) => (
                      <button
                        key={plan.name}
                        type="button"
                        onClick={() => setPlanIndex(index)}
                        aria-pressed={planIndex === index}
                        className={`rounded-[18px] border p-5 text-left transition ${planIndex === index ? "border-[#8e6126] bg-[#fffaf0] ring-2 ring-[#ba9e69]/30" : "border-[#ded3bf] bg-[#fffaf0] hover:border-[#ba9e69]"}`}
                      >
                        <span className="block text-base font-semibold">
                          {plan.name}
                        </span>
                        <span className="mt-2 block text-xs text-[#2f2117]/55">
                          {plan.duration}
                        </span>
                        <span className="mt-4 block font-semibold text-[#8e6126]">
                          {plan.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#8e6126]">
                    02 / Lịch mong muốn
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#2f2117]/80">
                      Ngày dự kiến
                      <input
                        name="date"
                        type="date"
                        defaultValue={draft?.date ?? ""}
                        className={`${field} mt-2`}
                      />
                    </label>
                    <label className="block text-sm font-medium text-[#2f2117]/80">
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
                  <p className="text-[11px] font-semibold uppercase tracking-[.23em] text-[#8e6126]">
                    03 / Thông tin của bạn
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-[#2f2117]/80">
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
                    <label className="block text-sm font-medium text-[#2f2117]/80">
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
                    <label className="block text-sm font-medium text-[#2f2117]/80 sm:col-span-2">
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
                    <label className="block text-sm font-medium text-[#2f2117]/80 sm:col-span-2">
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
                <div className="border-t border-[#ded3bf] pt-7">
                  <button
                    type="submit"
                    className="lm-pill h-14 bg-[#8e6126] px-8 text-base text-[#f9f7f1] hover:bg-[#7a5220]"
                  >
                    Xem trước yêu cầu ↗
                  </button>
                  <p className="mt-4 text-xs leading-6 text-[#2f2117]/55">
                    Bản demo không lưu hoặc gửi thông tin.
                  </p>
                </div>
              </form>
            )}
          </div>
          <aside className="h-fit overflow-hidden rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] lg:sticky lg:top-28">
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
              <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-[#8e6126]">
                Dịch vụ đã chọn
              </p>
              <h2 className="lm-display mt-3 text-3xl">{service.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[#2f2117]/65">
                {service.summary}
              </p>
              <p className="mt-6 border-t border-[#ded3bf] pt-5 text-lg font-semibold text-[#8e6126]">
                {service.plans[planIndex]?.price}
              </p>
              <Link
                href={`/services/${service.slug}#bang-gia`}
                className="mt-5 inline-block text-sm text-[#8e6126] underline underline-offset-4 hover:text-[#2f2117]"
              >
                Xem chi tiết quyền lợi
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
