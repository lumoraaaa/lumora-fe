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
  type CustomerBooking,
} from "@/lib/customer-bookings";
import type { ServicePackage } from "@/lib/types";
import { useAuth } from "@/lib/use-auth";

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

const inputClass =
  "mt-2 w-full rounded-md border border-white/15 bg-[#151925] px-4 py-3 text-sm text-white outline-none focus:border-[#8498ff]";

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
        }),
      });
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
    <main className="min-h-screen bg-[#090b12] text-white">
      <section className="border-b border-white/10 bg-[#111624] px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/services"
            className="text-sm text-white/55 hover:text-white"
          >
            ← Xem gói chụp
          </Link>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[.25em] text-[#aab8ff]">
            LUMORA / ĐẶT LỊCH
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
            Chọn lịch chụp của bạn.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-white/60">
            Chọn gói đang mở và một khung giờ trống. Giá và tiền cọc được lưu
            tại thời điểm tạo đơn.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form
          onSubmit={submit}
          className="space-y-7 rounded-xl border border-white/10 bg-[#121722] p-6 sm:p-8"
        >
          <div>
            <label className="text-sm font-medium" htmlFor="booking-package">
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
              {!packages.length && <option value="">Đang tải gói chụp…</option>}
              {packages.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name} · {vnd(item.priceVnd)}
                </option>
              ))}
            </select>
            {loadError && (
              <p role="alert" className="mt-2 text-sm text-rose-300">
                {loadError}
              </p>
            )}
          </div>
          {Boolean(selectedPackage?.addOns?.length) && (
            <fieldset>
              <legend className="text-sm font-medium">Dịch vụ bổ sung</legend>
              <p className="mt-1 text-xs text-white/50">
                Chọn thêm theo nhu cầu. Giá được tính vào tổng đơn và tiền cọc.
              </p>
              <div className="mt-3 space-y-2">
                {selectedPackage?.addOns?.map((addOn) => (
                  <label
                    key={addOn.id}
                    className="flex cursor-pointer items-start gap-3 rounded-md border border-white/15 bg-white/[.04] px-4 py-3 hover:border-white/35"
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
                      className="mt-1 accent-[#536eed]"
                    />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">
                        {addOn.name}
                      </span>
                      {addOn.description && (
                        <span className="mt-1 block text-xs text-white/50">
                          {addOn.description}
                        </span>
                      )}
                    </span>
                    <span className="text-sm font-medium">
                      +{vnd(addOn.priceVnd)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div>
            <label className="text-sm font-medium" htmlFor="booking-date">
              Ngày chụp
            </label>
            <input
              id="booking-date"
              type="date"
              min={today || undefined}
              className={`${inputClass} [color-scheme:dark]`}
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
            <h2 className="text-sm font-medium">Khung giờ còn trống</h2>
            <div className="mt-3 min-h-14" aria-live="polite">
              {availabilityLoading && (
                <p className="text-sm text-white/50">Đang kiểm tra lịch…</p>
              )}
              {availabilityError && (
                <p role="alert" className="text-sm text-rose-300">
                  {availabilityError}
                </p>
              )}
              {!availabilityLoading && availability?.slots.length === 0 && (
                <p className="text-sm text-white/50">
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
                      className={`rounded-md border px-3 py-3 text-sm transition ${startAt === slot.startAt ? "border-[#8397ff] bg-[#3d5adf] text-white" : "border-white/15 bg-white/[.04] text-white/70 hover:border-white/40"}`}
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
            <label className="text-sm font-medium" htmlFor="booking-location">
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
            <label className="text-sm font-medium" htmlFor="booking-note">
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
          {submitError && (
            <p role="alert" className="text-sm text-rose-300">
              {submitError}
            </p>
          )}
          {authLoading ? (
            <p className="text-sm text-white/50">Đang kiểm tra tài khoản…</p>
          ) : user ? (
            <button
              className="rounded-md bg-[#3d5adf] px-6 py-3 text-sm font-semibold hover:bg-[#536eed] disabled:opacity-50"
              disabled={!selectedSlot || submitting}
            >
              {submitting ? "Đang tạo đơn…" : "Tạo đơn và giữ chỗ 15 phút"}
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-white/60">
                {authError || "Đăng nhập tài khoản khách hàng để đặt lịch."}
              </p>
              <Link
                className="inline-flex rounded-md bg-[#3d5adf] px-6 py-3 text-sm font-semibold"
                href={`/login?next=${encodeURIComponent(loginReturn)}`}
              >
                Đăng nhập để tiếp tục
              </Link>
            </div>
          )}
        </form>
        <aside className="h-fit rounded-xl border border-white/10 bg-[#161b27] p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Tóm tắt</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-white/50">Gói chụp</dt>
              <dd className="text-right">
                {selectedPackage?.name ?? "Chưa chọn"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/50">Giá gói</dt>
              <dd>{selectedPackage ? vnd(selectedPackage.priceVnd) : "—"}</dd>
            </div>
            {selectedAddOns.map((addOn) => (
              <div key={addOn.id} className="flex justify-between gap-4">
                <dt className="text-white/50">{addOn.name}</dt>
                <dd>+{vnd(addOn.priceVnd)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-white/10 pt-3 font-semibold">
              <dt>Tổng cộng</dt>
              <dd>{selectedPackage ? vnd(totalPrice) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/50">Tiền cọc dự kiến</dt>
              <dd>
                {selectedPackage
                  ? vnd(
                      Math.round(
                        (totalPrice * selectedPackage.depositPercent) / 100,
                      ),
                    )
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-white/50">Giờ chụp</dt>
              <dd className="text-right">
                {selectedSlot
                  ? `${formatVietnamTime(selectedSlot.startAt)} – ${formatVietnamTime(selectedSlot.endAt)}`
                  : "Chưa chọn"}
              </dd>
            </div>
          </dl>
          <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-6 text-white/45">
            Giờ trống được kiểm tra lại khi tạo đơn. Hiện chưa có thanh toán
            trực tuyến; nếu chưa thanh toán cọc, lượt giữ chỗ tự hết hạn sau 15
            phút.
          </p>
          <Link
            href="/account/bookings"
            className="mt-5 inline-block text-sm text-[#aab8ff] hover:text-white"
          >
            Xem đơn của tôi →
          </Link>
        </aside>
      </section>
    </main>
  );
}
