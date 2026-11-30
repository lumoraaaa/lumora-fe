"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { api, ApiError, vnd } from "@/lib/api";
import {
  formatVietnamTime,
  PAYMENT_WINDOW_MINUTES,
  paymentOptionLabels,
  type CustomerBooking,
  type PaymentOption,
} from "@/lib/customer-bookings";
import type { ServicePackage } from "@/lib/types";
import { useAuth } from "@/lib/use-auth";
import { lmBrownPill, lmInput, PageHero } from "@/components/lumora-ui";

type Availability = {
  date: string;
  durationMinutes: number;
  slots: { startAt: string; endAt: string; availablePhotographers: number }[];
};

function vietnamDate(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}
const subscribe = () => () => {};
const serverDate = () => "";
const todaySnapshot = () => vietnamDate();
const tomorrowSnapshot = () => vietnamDate(1);

const inputClass = lmInput;

const paymentChoices: { value: PaymentOption; description: string }[] = [
  {
    value: "PAY_NOW",
    description: `Quét mã QR trả toàn bộ ngay sau khi đặt. Lịch được giữ ${PAYMENT_WINDOW_MINUTES} phút và xác nhận khi nhận đủ tiền.`,
  },
  {
    value: "PAY_LATER",
    description:
      "Lịch được xác nhận ngay. Trả toàn bộ sau buổi chụp bằng QR hoặc tiền mặt, giống thanh toán khi nhận hàng.",
  },
];

export function CustomerBookingPage({
  initialSlug,
  initialDate,
}: {
  initialSlug?: string;
  initialDate?: string;
}) {
  const router = useRouter();
  const { user, loading: authLoading, error: authError } = useAuth("CUSTOMER");
  const today = useSyncExternalStore(subscribe, todaySnapshot, serverDate);
  const tomorrow = useSyncExternalStore(
    subscribe,
    tomorrowSnapshot,
    serverDate,
  );
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [loadError, setLoadError] = useState("");
  const [chosenSlug, setChosenSlug] = useState<string | null>(null);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [startAt, setStartAt] = useState("");
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [paymentOption, setPaymentOption] =
    useState<PaymentOption>("PAY_LATER");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const requestKey = useRef<string | null>(null);

  useEffect(() => {
    void api<ServicePackage[]>("/packages")
      .then(setPackages)
      .catch((cause) =>
        setLoadError(
          cause instanceof Error ? cause.message : "Không tải được gói chụp.",
        ),
      );
  }, []);

  const slug =
    chosenSlug ??
    (packages.some((item) => item.slug === initialSlug)
      ? initialSlug
      : packages[0]?.slug) ??
    "";
  const selectedPackage = packages.find((item) => item.slug === slug);
  const selectedAddOns = (selectedPackage?.addOns ?? []).filter((addOn) =>
    selectedAddOnIds.includes(addOn.id),
  );
  const totalPrice =
    (selectedPackage?.priceVnd ?? 0) +
    selectedAddOns.reduce((sum, addOn) => sum + addOn.priceVnd, 0);
  const date =
    chosenDate ??
    (initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate)
      ? initialDate
      : tomorrow);
  const availabilityKey = `${selectedPackage?.id ?? ""}:${date}:${refresh}`;
  const [availabilityResult, setAvailabilityResult] = useState<{
    key: string;
    data: Availability | null;
    error: string;
  } | null>(null);
  const availability =
    availabilityResult?.key === availabilityKey
      ? availabilityResult.data
      : null;
  const availabilityError =
    availabilityResult?.key === availabilityKey ? availabilityResult.error : "";
  const availabilityLoading =
    Boolean(selectedPackage && date) &&
    availabilityResult?.key !== availabilityKey;
  const selectedSlot = availability?.slots.find(
    (slot) => slot.startAt === startAt,
  );

  useEffect(() => {
    if (!selectedPackage || !date) return;
    const controller = new AbortController();
    void api<Availability>(
      `/availability?packageId=${encodeURIComponent(selectedPackage.id)}&date=${encodeURIComponent(date)}`,
      { signal: controller.signal },
    )
      .then((data) =>
        setAvailabilityResult({ key: availabilityKey, data, error: "" }),
      )
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setAvailabilityResult({
            key: availabilityKey,
            data: null,
            error:
              cause instanceof Error
                ? cause.message
                : "Không tải được lịch trống.",
          });
      });
    return () => controller.abort();
  }, [selectedPackage, date, availabilityKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !user ||
      !selectedPackage ||
      !selectedSlot ||
      location.trim().length < 2
    )
      return;
    setSubmitError("");
    setSubmitting(true);
    requestKey.current ??= crypto.randomUUID();
    try {
      const booking = await api<CustomerBooking>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId: selectedPackage.id,
          addOnIds: selectedAddOns.map((addOn) => addOn.id),
          startAt: selectedSlot.startAt,
          location: location.trim(),
          note: note.trim() || undefined,
          idempotencyKey: requestKey.current,
          paymentOption,
        }),
      });
      if (booking.status === "PENDING_PAYMENT") {
        // Create the QR right away so it is ready on the booking page; the
        // booking page offers a retry if this fails.
        await api(`/bookings/${booking.id}/payments/prepay`, {
          method: "POST",
        }).catch(() => undefined);
      }
      router.push(`/account/bookings/${booking.id}`);
    } catch (cause) {
      setSubmitError(
        cause instanceof Error ? cause.message : "Không tạo được đơn đặt lịch.",
      );
      if (cause instanceof ApiError && cause.status === 409) {
        requestKey.current = null;
        setStartAt("");
        setRefresh((value) => value + 1);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const loginReturn = `/booking?package=${encodeURIComponent(slug)}&date=${encodeURIComponent(date)}`;

  return (
    <main className="lm-site flex-1">
      <PageHero
        crumb="Đặt lịch"
        title="Chọn lịch chụp"
        accent="của bạn"
        copy="Chọn gói chụp, ngày và khung giờ phù hợp. Bạn có thể chia sẻ thêm những điều mong muốn cho buổi chụp ở bước bên dưới."
      />
      <section className="lm-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_340px]">
          <form
            onSubmit={submit}
            className="space-y-7 rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-6 sm:p-10"
          >
            <div>
              <label
                className="text-sm font-semibold text-[#2f2117]"
                htmlFor="booking-package"
              >
                Gói chụp
              </label>
              <select
                id="booking-package"
                className={inputClass}
                value={selectedPackage?.slug ?? ""}
                onChange={(event) => {
                  setChosenSlug(event.target.value);
                  setStartAt("");
                  setSelectedAddOnIds([]);
                  requestKey.current = null;
                }}
                disabled={!packages.length}
                required
              >
                {!packages.length && (
                  <option value="">Đang tải gói chụp…</option>
                )}
                {packages.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name} · {vnd(item.priceVnd)}
                  </option>
                ))}
              </select>
              {loadError && (
                <p role="alert" className="mt-2 text-sm text-red-700">
                  {loadError}
                </p>
              )}
            </div>
            {Boolean(selectedPackage?.addOns?.length) && (
              <fieldset>
                <legend className="text-sm font-semibold text-[#2f2117]">
                  Dịch vụ bổ sung
                </legend>
                <p className="mt-1 text-xs text-[#2f2117]/60">
                  Chọn thêm theo nhu cầu. Giá được tính vào tổng đơn.
                </p>
                <div className="mt-3 space-y-2">
                  {selectedPackage?.addOns?.map((addOn) => (
                    <label
                      key={addOn.id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ded3bf] bg-[#fffdf8] px-4 py-3 hover:border-[#ba9e69]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedAddOnIds.includes(addOn.id)}
                        onChange={(event) => {
                          setSelectedAddOnIds((ids) =>
                            event.target.checked
                              ? [...ids, addOn.id]
                              : ids.filter((id) => id !== addOn.id),
                          );
                          requestKey.current = null;
                        }}
                        className="mt-1 accent-[#8e6126]"
                      />
                      <span className="flex-1">
                        <span className="block text-sm font-medium">
                          {addOn.name}
                        </span>
                        {addOn.description && (
                          <span className="mt-1 block text-xs text-[#2f2117]/60">
                            {addOn.description}
                          </span>
                        )}
                      </span>
                      <span className="text-sm font-semibold text-[#2f2117]">
                        +{vnd(addOn.priceVnd)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <div>
              <label
                className="text-sm font-semibold text-[#2f2117]"
                htmlFor="booking-date"
              >
                Ngày chụp
              </label>
              <input
                id="booking-date"
                type="date"
                min={today || undefined}
                className={inputClass}
                value={date}
                onChange={(event) => {
                  setChosenDate(event.target.value);
                  setStartAt("");
                  requestKey.current = null;
                }}
                required
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#2f2117]">
                Khung giờ còn trống
              </h2>
              <div className="mt-3 min-h-14" aria-live="polite">
                {availabilityLoading && (
                  <p className="text-sm text-[#2f2117]/60">
                    Đang kiểm tra lịch…
                  </p>
                )}
                {availabilityError && (
                  <p role="alert" className="text-sm text-red-700">
                    {availabilityError}
                  </p>
                )}
                {!availabilityLoading && availability?.slots.length === 0 && (
                  <p className="text-sm text-[#2f2117]/60">
                    Ngày này chưa có lịch trống. Hãy chọn ngày khác.
                  </p>
                )}
                {availability && availability.slots.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {availability.slots.map((slot) => (
                      <button
                        key={slot.startAt}
                        type="button"
                        aria-pressed={startAt === slot.startAt}
                        onClick={() => {
                          setStartAt(slot.startAt);
                          requestKey.current = null;
                        }}
                        className={`rounded-full border px-3 py-3 text-sm transition ${startAt === slot.startAt ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]" : "border-[#ded3bf] bg-[#fffdf8] text-[#2f2117]/80 hover:border-[#ba9e69]"}`}
                      >
                        {formatVietnamTime(slot.startAt)} –{" "}
                        {formatVietnamTime(slot.endAt)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div>
              <label
                className="text-sm font-semibold text-[#2f2117]"
                htmlFor="booking-location"
              >
                Địa điểm chụp
              </label>
              <input
                id="booking-location"
                className={inputClass}
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  requestKey.current = null;
                }}
                minLength={2}
                maxLength={250}
                placeholder="Studio Lumora hoặc địa chỉ của bạn"
                required
              />
            </div>
            <div>
              <label
                className="text-sm font-semibold text-[#2f2117]"
                htmlFor="booking-note"
              >
                Yêu cầu riêng (không bắt buộc)
              </label>
              <textarea
                id="booking-note"
                className={`${inputClass} min-h-28`}
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  requestKey.current = null;
                }}
                maxLength={3000}
                placeholder="Concept, số người tham gia, điều cần lưu ý…"
              />
            </div>
            <fieldset>
              <legend className="text-sm font-semibold text-[#2f2117]">
                Cách thanh toán
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {paymentChoices.map((choice) => (
                  <label
                    key={choice.value}
                    className={`flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 text-sm transition ${paymentOption === choice.value ? "border-[#8e6126] bg-[#f6ecdf] ring-1 ring-[#8e6126]" : "border-[#ded3bf] bg-[#fffdf8] hover:border-[#ba9e69]"}`}
                  >
                    <input
                      type="radio"
                      name="paymentOption"
                      value={choice.value}
                      checked={paymentOption === choice.value}
                      onChange={() => {
                        setPaymentOption(choice.value);
                        requestKey.current = null;
                      }}
                      className="sr-only"
                    />
                    <span className="font-semibold text-[#2f2117]">
                      {paymentOptionLabels[choice.value]}
                    </span>
                    <span className="leading-6 text-[#2f2117]/70">
                      {choice.description}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            {submitError && (
              <p role="alert" className="text-sm text-red-700">
                {submitError}
              </p>
            )}
            {authLoading ? (
              <p className="text-sm text-[#2f2117]/60">
                Đang kiểm tra tài khoản…
              </p>
            ) : user ? (
              <button
                className={`${lmBrownPill} w-full sm:w-auto`}
                disabled={!selectedSlot || submitting}
              >
                {submitting
                  ? "Đang xác nhận…"
                  : paymentOption === "PAY_NOW"
                    ? "Đặt lịch và thanh toán"
                    : "Xác nhận lịch chụp"}
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#2f2117]/65">
                  {authError || "Đăng nhập tài khoản khách hàng để đặt lịch."}
                </p>
                <Link
                  className={lmBrownPill}
                  href={`/login?next=${encodeURIComponent(loginReturn)}`}
                >
                  Đăng nhập để tiếp tục
                </Link>
              </div>
            )}
          </form>
          <aside className="h-fit rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-7 lg:sticky lg:top-28">
            <h2 className="lm-display text-3xl">Tóm tắt đơn</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#2f2117]/60">Gói chụp</dt>
                <dd className="text-right">
                  {selectedPackage?.name ?? "Chưa chọn"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#2f2117]/60">Giá gói</dt>
                <dd>{selectedPackage ? vnd(selectedPackage.priceVnd) : "—"}</dd>
              </div>
              {selectedAddOns.map((addOn) => (
                <div key={addOn.id} className="flex justify-between gap-4">
                  <dt className="text-[#2f2117]/60">{addOn.name}</dt>
                  <dd>+{vnd(addOn.priceVnd)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-[#ded3bf] pt-3 font-semibold">
                <dt>Tổng cộng</dt>
                <dd>{selectedPackage ? vnd(totalPrice) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#2f2117]/60">
                  {paymentOptionLabels[paymentOption]}
                </dt>
                <dd>{selectedPackage ? vnd(totalPrice) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#2f2117]/60">Giờ chụp</dt>
                <dd className="text-right">
                  {selectedSlot
                    ? `${formatVietnamTime(selectedSlot.startAt)} – ${formatVietnamTime(selectedSlot.endAt)}`
                    : "Chưa chọn"}
                </dd>
              </div>
            </dl>
            <p className="mt-6 border-t border-[#ded3bf] pt-5 text-xs leading-6 text-[#2f2117]/60">
              {paymentOption === "PAY_NOW"
                ? `Sau khi đặt, bạn quét mã QR để thanh toán toàn bộ. Lumora giữ khung giờ ${PAYMENT_WINDOW_MINUTES} phút; quá hạn chưa thanh toán, đơn tự hủy.`
                : "Lịch được xác nhận ngay. Sau buổi chụp, bạn thanh toán toàn bộ bằng mã QR hoặc tiền mặt tại studio."}
            </p>
            <Link
              href="/account/bookings"
              className="mt-5 inline-block text-sm font-medium text-[#8e6126] hover:text-[#2f2117]"
            >
              Xem đơn của tôi →
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}
