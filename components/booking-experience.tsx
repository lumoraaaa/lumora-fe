"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { serviceTemplates } from "@/lib/service-template-data";

const bookableServices = serviceTemplates.filter(
  (service) => service.group !== "digital",
);

const locations = [
  {
    id: "hcm",
    name: "Studio Lumora · TP.HCM",
    detail: "Không gian chụp với ánh sáng và bối cảnh linh hoạt.",
    image: "/landing/studio.jpg",
  },
  {
    id: "hanoi",
    name: "Studio Lumora · Hà Nội",
    detail: "Không gian riêng tư cho chân dung và các buổi chụp nhỏ.",
    image: "/landing/hero.jpg",
  },
  {
    id: "your-place",
    name: "Địa điểm của bạn",
    detail: "Ekip đến địa điểm phù hợp với ý tưởng của bạn.",
    image: "/landing/corporate.jpg",
  },
] as const;

const timeSlots = [
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "18:00",
  "19:00",
];

const fieldClass =
  "mt-2.5 w-full rounded-md border border-white/15 bg-[#151925] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#8498ff] focus:ring-2 focus:ring-[#8498ff]/15";
const primaryButton =
  "rounded-md bg-[#3d5adf] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#536eed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9aabff] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/35";

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(value: string) {
  if (!value) return "Chưa chọn";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function StepHeading({
  number,
  title,
  copy,
}: {
  number: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="mb-7">
      <p className="text-[11px] font-bold uppercase tracking-[.25em] text-[#9eafff]">
        Bước {number} / 03
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-[-.045em] text-white sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-white/50">{copy}</p>
    </div>
  );
}

export function BookingExperience({
  initialServiceSlug,
  initialPlanIndex,
}: {
  initialServiceSlug?: string;
  initialPlanIndex: number | null;
}) {
  const [step, setStep] = useState(1);
  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug ?? "");
  const [planIndex, setPlanIndex] = useState<number | null>(initialPlanIndex);
  const [locationId, setLocationId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [baseDate] = useState(() => new Date());
  const [complete, setComplete] = useState(false);
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    note: "",
  });

  const service = bookableServices.find((item) => item.slug === serviceSlug);
  const plan = planIndex === null ? undefined : service?.plans[planIndex];
  const location = locations.find((item) => item.id === locationId);
  const dates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(baseDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + 1 + weekOffset * 7 + index);
    return date;
  });
  const selectedDayIndex = dates.findIndex(
    (date) => dateKey(date) === selectedDate,
  );

  function goToStep(nextStep: number) {
    setStep(nextStep);
    requestAnimationFrame(() =>
      document.getElementById("booking-flow")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setComplete(true);
    requestAnimationFrame(() =>
      document.getElementById("booking-flow")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  }

  return (
    <main className="min-h-screen bg-[#090b12] text-white">
      <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#101522]">
        <Image
          src="/landing/studio.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090b12] via-[#090b12]/85 to-[#090b12]/55" />
        <div className="relative mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-5 py-10 sm:px-8 sm:py-12 lg:flex-row lg:items-end lg:px-12">
          <div>
            <Link href="/" className="text-sm text-white/55 hover:text-white">
              ← Về trang chủ
            </Link>
            <p className="mt-7 text-[11px] font-bold uppercase tracking-[.27em] text-[#aab8ff]">
              Lumora Studio / Booking
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-.055em] sm:text-6xl">
              Đặt lịch chụp<span className="text-[#7188ff]">.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              Chọn dịch vụ, địa điểm và thời gian phù hợp. Hoàn tất thông tin để
              xem bản yêu cầu của bạn.
            </p>
          </div>
          <div className="w-full rounded-md border border-white/15 bg-[#121725]/85 p-5 backdrop-blur-md sm:max-w-[300px]">
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#aab8ff]">
              Lịch của bạn
            </p>
            <div className="mt-3 space-y-2 text-sm">
              <p className="flex justify-between gap-3">
                <span className="text-white/45">Dịch vụ</span>
                <strong className="text-right font-medium">
                  {service?.title ?? "Chưa chọn"}
                </strong>
              </p>
              <p className="flex justify-between gap-3">
                <span className="text-white/45">Địa điểm</span>
                <strong className="text-right font-medium">
                  {location?.name ?? "Chưa chọn"}
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="booking-flow"
        className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-14 lg:px-12"
      >
        <div className="mb-8 grid grid-cols-3 gap-2 text-xs sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:text-sm">
          {[
            [1, "Chọn dịch vụ"],
            [2, "Nơi & giờ"],
            [3, "Xác nhận"],
          ].map(([number, label]) => (
            <div
              key={number}
              className="flex flex-col items-center gap-2 sm:flex-row sm:gap-3"
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-bold ${Number(number) <= step ? "border-[#657ff4] bg-[#3d5adf] text-white" : "border-white/15 text-white/40"}`}
              >
                {number}
              </span>
              <span
                className={
                  Number(number) === step
                    ? "text-center text-white"
                    : "text-center text-white/40"
                }
              >
                {label}
              </span>
              {Number(number) < 3 && (
                <span className="ml-1 hidden h-px w-10 bg-white/20 sm:block" />
              )}
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-md border border-white/10 bg-[#111520] shadow-[0_25px_90px_rgba(0,0,0,.16)]">
          {complete ? (
            <div role="status" className="px-5 py-12 sm:px-10 sm:py-16">
              <span className="grid h-14 w-14 place-items-center rounded-full border border-emerald-400/35 bg-emerald-400/10 text-2xl text-emerald-300">
                ✓
              </span>
              <p className="mt-7 text-[11px] font-bold uppercase tracking-[.25em] text-[#aab8ff]">
                Bản xem trước
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-.05em] sm:text-4xl">
                Lịch dự kiến của {customer.name}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55">
                Đây là giao diện mẫu. Yêu cầu chưa được gửi đến Lumora và khung
                giờ chưa được giữ chỗ.
              </p>
              <dl className="mt-8 grid max-w-2xl gap-0 divide-y divide-white/10 border-y border-white/10 text-sm">
                {[
                  ["Dịch vụ", service?.title ?? ""],
                  ["Gói", plan?.name ?? ""],
                  ["Địa điểm", location?.name ?? ""],
                  [
                    "Thời gian",
                    `${formatDate(selectedDate)} · ${selectedTime}`,
                  ],
                  ["Liên hệ", `${customer.phone} · ${customer.email}`],
                  ["Ghi chú", customer.note || "Không có"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-2 py-4 sm:grid-cols-[150px_1fr]"
                  >
                    <dt className="text-white/45">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                onClick={() => {
                  setComplete(false);
                  goToStep(3);
                }}
                className="mt-8 rounded-md border border-white/20 px-5 py-3 text-sm font-medium hover:border-white/55"
              >
                Chỉnh sửa thông tin
              </button>
            </div>
          ) : (
            <>
              <div className="p-5 sm:p-8 lg:p-10">
                {step === 1 && (
                  <div>
                    <StepHeading
                      number="01"
                      title={service ? "Chọn gói phù hợp" : "Bạn muốn chụp gì?"}
                      copy={
                        service
                          ? "Chọn gói tham khảo. Chi tiết có thể điều chỉnh theo nhu cầu của bạn."
                          : "Bắt đầu bằng một dịch vụ. Bạn có thể đổi lựa chọn trước khi xem lịch."
                      }
                    />
                    {service ? (
                      <>
                        <div className="flex items-center gap-4 rounded-md border border-white/10 bg-white/[.035] p-3 sm:p-4">
                          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded sm:h-20 sm:w-20">
                            <Image
                              src={service.image}
                              alt=""
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#aab8ff]">
                              Đã chọn dịch vụ
                            </p>
                            <h3 className="mt-1 text-lg font-semibold">
                              {service.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setServiceSlug("");
                              setPlanIndex(null);
                            }}
                            className="text-sm font-medium text-[#aab8ff] hover:text-white"
                          >
                            Đổi
                          </button>
                        </div>
                        <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                          {service.plans.map((item, index) => (
                            <button
                              type="button"
                              key={item.name}
                              aria-pressed={planIndex === index}
                              onClick={() => setPlanIndex(index)}
                              className={`flex min-h-44 flex-col rounded-md border p-5 text-left transition ${planIndex === index ? "border-[#758bff] bg-[#1c2548]" : "border-white/10 bg-[#171b26] hover:border-white/35"}`}
                            >
                              <span className="text-lg font-semibold">
                                {item.name}
                              </span>
                              <span className="mt-2 text-sm text-white/45">
                                {item.duration}
                              </span>
                              <span className="mt-auto pt-5 text-xl font-semibold text-[#b6c2ff]">
                                {item.price}
                              </span>
                            </button>
                          ))}
                        </div>
                        {plan && (
                          <div className="mt-6 rounded-md border border-[#7188ff]/25 bg-[#171d35] p-5">
                            <p className="text-sm font-semibold text-white">
                              Gói {plan.name} gồm
                            </p>
                            <ul className="mt-3 grid gap-2 text-sm leading-6 text-white/60 sm:grid-cols-2">
                              {plan.features.map((feature) => (
                                <li key={feature} className="flex gap-2">
                                  <span className="text-[#9eafff]">✓</span>
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {bookableServices.map((item) => (
                          <button
                            type="button"
                            key={item.slug}
                            onClick={() => {
                              setServiceSlug(item.slug);
                              setPlanIndex(null);
                            }}
                            className="group overflow-hidden rounded-md border border-white/10 bg-[#181c27] text-left transition hover:border-[#7188ff]"
                          >
                            <span className="relative block aspect-[1.35] overflow-hidden">
                              <Image
                                src={item.image}
                                alt=""
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                className="object-cover transition duration-500 group-hover:scale-105"
                              />
                            </span>
                            <span className="block p-4">
                              <span className="block text-[10px] font-bold uppercase tracking-[.18em] text-[#aab8ff]">
                                {item.group === "photo"
                                  ? "Chụp ảnh"
                                  : item.group === "video"
                                    ? "Video & Live"
                                    : "Studio"}
                              </span>
                              <strong className="mt-2 block min-h-12 text-base leading-6">
                                {item.title}
                              </strong>
                              <span className="mt-3 block border-t border-white/10 pt-3 text-sm text-white/60">
                                {item.priceFrom}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <StepHeading
                      number="02"
                      title="Chọn nơi và giờ"
                      copy="Địa điểm và khung giờ dưới đây là dữ liệu minh họa để hoàn thiện mẫu đặt lịch."
                    />
                    <h3 className="text-lg font-semibold">
                      Bạn muốn chụp ở đâu?
                    </h3>
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      {locations.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={locationId === item.id}
                          onClick={() => setLocationId(item.id)}
                          className={`overflow-hidden rounded-md border text-left transition ${locationId === item.id ? "border-[#758bff] bg-[#1c2548]" : "border-white/10 bg-[#171b26] hover:border-white/35"}`}
                        >
                          <span className="relative block aspect-[1.9] overflow-hidden">
                            <Image
                              src={item.image}
                              alt=""
                              fill
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover"
                            />
                          </span>
                          <span className="block p-4">
                            <strong className="block text-sm">
                              {item.name}
                            </strong>
                            <span className="mt-2 block text-xs leading-5 text-white/50">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold">
                          Ngày & giờ dự kiến
                        </h3>
                        <p className="mt-1 text-sm text-white/45">
                          Chọn một ngày và khung giờ phù hợp.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          aria-label="Tuần trước"
                          disabled={weekOffset === 0}
                          onClick={() => {
                            setWeekOffset((value) => value - 1);
                            setSelectedDate("");
                            setSelectedTime("");
                          }}
                          className="grid h-9 w-9 place-items-center rounded border border-white/15 disabled:opacity-30"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Tuần sau"
                          disabled={weekOffset === 7}
                          onClick={() => {
                            setWeekOffset((value) => value + 1);
                            setSelectedDate("");
                            setSelectedTime("");
                          }}
                          className="grid h-9 w-9 place-items-center rounded border border-white/15 disabled:opacity-30"
                        >
                          →
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {dates.map((date) => {
                        const key = dateKey(date);
                        return (
                          <button
                            type="button"
                            key={key}
                            aria-pressed={selectedDate === key}
                            onClick={() => {
                              setSelectedDate(key);
                              setSelectedTime("");
                            }}
                            className={`rounded-md border px-2 py-3 text-center transition ${selectedDate === key ? "border-[#758bff] bg-[#3d5adf]" : "border-white/15 bg-white/[.025] hover:border-white/45"}`}
                          >
                            <span className="block text-[11px] text-white/60">
                              {new Intl.DateTimeFormat("vi-VN", {
                                weekday: "short",
                              }).format(date)}
                            </span>
                            <strong className="mt-1 block text-sm">
                              {String(date.getDate()).padStart(2, "0")}/
                              {String(date.getMonth() + 1).padStart(2, "0")}
                            </strong>
                          </button>
                        );
                      })}
                    </div>
                    {locationId && selectedDate ? (
                      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
                        {timeSlots.map((time, index) => {
                          const unavailable =
                            (selectedDayIndex + index) % 6 === 0;
                          return (
                            <button
                              key={time}
                              type="button"
                              disabled={unavailable}
                              aria-pressed={selectedTime === time}
                              onClick={() => setSelectedTime(time)}
                              className={`rounded-md border px-2 py-3 text-sm transition ${unavailable ? "border-white/5 bg-white/[.02] text-white/25 line-through" : selectedTime === time ? "border-[#758bff] bg-[#1c2548] text-white" : "border-white/15 text-white/70 hover:border-white/45"}`}
                            >
                              {time}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-5 rounded-md bg-white/[.035] px-4 py-4 text-sm text-white/45">
                        Chọn địa điểm và ngày để xem khung giờ mẫu.
                      </p>
                    )}
                    <p className="mt-3 text-xs text-white/35">
                      Khung giờ gạch ngang minh họa lịch đã kín; chưa có kiểm
                      tra thời gian thực.
                    </p>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <StepHeading
                      number="03"
                      title="Xem lại yêu cầu"
                      copy="Thêm thông tin liên hệ để hoàn thiện bản xem trước. Chưa có dữ liệu nào được gửi đi."
                    />
                    <div className="grid gap-8 lg:grid-cols-[1fr_330px]">
                      <form
                        id="booking-contact"
                        onSubmit={submit}
                        className="grid gap-5 sm:grid-cols-2"
                      >
                        <label className="block text-sm text-white/75">
                          Họ và tên *
                          <input
                            required
                            minLength={2}
                            autoComplete="name"
                            value={customer.name}
                            onChange={(event) =>
                              setCustomer({
                                ...customer,
                                name: event.target.value,
                              })
                            }
                            placeholder="Tên của bạn"
                            className={fieldClass}
                          />
                        </label>
                        <label className="block text-sm text-white/75">
                          Số điện thoại *
                          <input
                            required
                            type="tel"
                            autoComplete="tel"
                            value={customer.phone}
                            onChange={(event) =>
                              setCustomer({
                                ...customer,
                                phone: event.target.value,
                              })
                            }
                            placeholder="Số điện thoại"
                            className={fieldClass}
                          />
                        </label>
                        <label className="block text-sm text-white/75 sm:col-span-2">
                          Email *
                          <input
                            required
                            type="email"
                            autoComplete="email"
                            value={customer.email}
                            onChange={(event) =>
                              setCustomer({
                                ...customer,
                                email: event.target.value,
                              })
                            }
                            placeholder="email@example.com"
                            className={fieldClass}
                          />
                        </label>
                        <label className="block text-sm text-white/75 sm:col-span-2">
                          Ghi chú cho ekip
                          <textarea
                            rows={4}
                            value={customer.note}
                            onChange={(event) =>
                              setCustomer({
                                ...customer,
                                note: event.target.value,
                              })
                            }
                            placeholder="Concept, số người hoặc điều bạn muốn chia sẻ…"
                            className={`${fieldClass} resize-y`}
                          />
                        </label>
                      </form>
                      <aside className="h-fit rounded-md border border-white/10 bg-[#191e2b] p-5">
                        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[#aab8ff]">
                          Lịch dự kiến
                        </p>
                        <h3 className="mt-4 text-xl font-semibold">
                          {service?.title}
                        </h3>
                        <p className="mt-1 text-sm text-white/50">
                          Gói {plan?.name}
                        </p>
                        <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm">
                          <p className="flex justify-between gap-4">
                            <span className="text-white/45">Địa điểm</span>
                            <strong className="text-right font-medium">
                              {location?.name}
                            </strong>
                          </p>
                          <p className="flex justify-between gap-4">
                            <span className="text-white/45">Thời gian</span>
                            <strong className="text-right font-medium">
                              {formatDate(selectedDate)} · {selectedTime}
                            </strong>
                          </p>
                          <p className="flex justify-between gap-4">
                            <span className="text-white/45">Giá từ</span>
                            <strong className="text-right font-medium text-[#b6c2ff]">
                              {plan?.price}
                            </strong>
                          </p>
                        </div>
                        <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-5 text-white/40">
                          Giá và lịch chỉ là dữ liệu mẫu; chưa giữ chỗ hoặc
                          thanh toán.
                        </p>
                      </aside>
                    </div>
                  </div>
                )}
              </div>
              <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#161b29]/95 px-5 py-5 backdrop-blur-md sm:px-8 lg:px-10">
                <button
                  type="button"
                  onClick={() => goToStep(Math.max(1, step - 1))}
                  disabled={step === 1}
                  className="text-sm text-white/60 transition hover:text-white disabled:opacity-30"
                >
                  ← Quay lại
                </button>
                <div className="flex flex-wrap items-center gap-4">
                  <span className="hidden max-w-[300px] truncate text-sm text-white/50 sm:block">
                    {service
                      ? `${service.title}${plan ? ` · ${plan.name}` : ""}`
                      : "Chưa chọn dịch vụ"}
                  </span>
                  {step === 1 ? (
                    <button
                      type="button"
                      disabled={!plan}
                      onClick={() => goToStep(2)}
                      className={primaryButton}
                    >
                      Tiếp tục chọn nơi & giờ →
                    </button>
                  ) : step === 2 ? (
                    <button
                      type="button"
                      disabled={!locationId || !selectedDate || !selectedTime}
                      onClick={() => goToStep(3)}
                      className={primaryButton}
                    >
                      Tiếp tục xác nhận →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="booking-contact"
                      className={primaryButton}
                    >
                      Xem bản yêu cầu →
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        <p className="mt-5 text-xs leading-6 text-white/35">
          Đây là mẫu giao diện đặt lịch. Dịch vụ, mức giá và lịch trống đang
          dùng dữ liệu minh họa.
        </p>
      </section>
    </main>
  );
}
