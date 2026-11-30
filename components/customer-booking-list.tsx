"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarHeart, MapPin, Plus, Search } from "lucide-react";
import { api, vnd } from "@/lib/api";
import {
  accountApi,
  bookingGroupLabels,
  type BookingGroup,
} from "@/lib/account";
import {
  bookingStatusLabels,
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import type { ShootStatus } from "@/lib/shoots";
import { errorMessage } from "@/lib/workspace";
import { AccountHeader } from "@/components/account/account-ui";
import {
  ErrorState,
  LoadingState,
  StateBlock,
  StatusBadge,
} from "@/components/workspace/states";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type BookingPage = { rows: CustomerBooking[]; total: number };
const PER_PAGE = 10;
const groups = Object.keys(bookingGroupLabels) as BookingGroup[];

/** What the customer should do next for a booking, if anything. */
function nextStep(booking: CustomerBooking) {
  switch (booking.status) {
    case "PENDING_PAYMENT":
      return "Quét QR thanh toán để giữ lịch";
    case "PHOTO_SELECTION":
      return "Chọn ảnh để hậu kỳ";
    case "DELIVERED":
      return "Xem và duyệt ảnh thành phẩm";
    case "RESCHEDULE_REQUESTED":
      return "Đang chờ studio duyệt đổi lịch";
    case "EDITING":
      return "Nhiếp ảnh gia đang hậu kỳ";
    default:
      return null;
  }
}

export function CustomerBookingList() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const group = (params.get("group") as BookingGroup | null) ?? null;
  const page = Number(params.get("page") ?? 1) || 1;
  const [q, setQ] = useState(params.get("q") ?? "");
  const [result, setResult] = useState<BookingPage | null>(null);
  const [counts, setCounts] = useState<Record<BookingGroup, number> | null>(
    null,
  );
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const key = `${params.toString()}#${attempt}`;

  function set(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [name, value] of Object.entries(patch))
      if (value) next.set(name, value);
      else next.delete(name);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if ((params.get("q") ?? "") !== q.trim()) {
        const next = new URLSearchParams(params.toString());
        if (q.trim()) next.set("q", q.trim());
        else next.delete("q");
        next.delete("page");
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [q, params, pathname, router]);

  useEffect(() => {
    accountApi
      .overview()
      .then((value) => setCounts(value.counts))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const search = new URLSearchParams({
      page: String(page),
      perPage: String(PER_PAGE),
    });
    if (group) search.set("group", group);
    if (params.get("q")) search.set("q", params.get("q")!);
    api<BookingPage>(`/me/bookings?${search.toString()}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setResult(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(errorMessage(cause, "Không tải được lịch chụp."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(key);
      });
    return () => controller.abort();
  }, [group, page, params, key]);

  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / PER_PAGE));
  const loading = loadedKey !== key;
  const tabs: [BookingGroup | null, string][] = [
    [null, "Tất cả"],
    ...groups.map(
      (value) => [value, bookingGroupLabels[value]] as [BookingGroup, string],
    ),
  ];

  return (
    <div>
      <AccountHeader
        eyebrow="Lịch chụp"
        title={
          <>
            Lịch chụp <em>của tôi</em>
          </>
        }
        description="Theo dõi thanh toán, lịch hẹn và ảnh của từng buổi chụp."
        actions={
          <Link
            href="/booking"
            className="lm-pill h-11 gap-2 bg-[#8e6126] px-5 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
          >
            <Plus className="size-4" aria-hidden /> Đặt lịch mới
          </Link>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Nhóm lịch chụp"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0"
        >
          {tabs.map(([value, label]) => (
            <button
              key={value ?? "all"}
              type="button"
              role="tab"
              aria-selected={group === value}
              onClick={() => set({ group: value, page: null })}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                group === value
                  ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                  : "border-[#ded3bf] bg-[#fffaf0] hover:border-[#ba9e69]",
              )}
            >
              {label}
              {value && counts && (
                <span className="ml-1.5 tabular-nums opacity-70">
                  {counts[value]}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="relative md:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#2f2117]/50"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Tìm mã đơn, gói, địa điểm"
            aria-label="Tìm lịch chụp"
            className="rounded-full bg-[#fffdf8] pl-9"
          />
        </div>
      </div>

      <div className="mt-6">
        {error ? (
          <ErrorState
            message={error}
            onRetry={() => setAttempt((n) => n + 1)}
          />
        ) : !result ? (
          <LoadingState variant="list" />
        ) : result.rows.length === 0 ? (
          <StateBlock
            icon={CalendarHeart}
            title={
              params.get("q") || group
                ? "Không có lịch chụp phù hợp"
                : "Bạn chưa có lịch chụp nào"
            }
            description={
              params.get("q") || group
                ? "Thử chọn nhóm khác hoặc đổi từ khóa tìm kiếm."
                : "Chọn một gói chụp và khung giờ còn trống để bắt đầu."
            }
            action={
              <Link
                href={
                  params.get("q") || group ? "/account/bookings" : "/services"
                }
                className="lm-pill h-11 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
              >
                {params.get("q") || group ? "Xem tất cả" : "Khám phá gói chụp"}
              </Link>
            }
          />
        ) : (
          <ul
            className={cn("space-y-3", loading && "opacity-60")}
            aria-busy={loading}
          >
            {result.rows.map((booking) => {
              const step = nextStep(booking);
              return (
                <li key={booking.id}>
                  <Link
                    href={`/account/bookings/${booking.id}`}
                    className="group grid gap-4 rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-5 transition hover:border-[#ba9e69] hover:shadow-[0_18px_36px_-28px_rgba(47,33,23,.6)] sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:items-center"
                  >
                    <span className="flex items-baseline gap-2 sm:block sm:text-center">
                      <span className="block font-[family-name:var(--font-cormorant)] text-4xl font-semibold leading-none">
                        {new Intl.DateTimeFormat("vi-VN", {
                          day: "2-digit",
                          timeZone: "Asia/Ho_Chi_Minh",
                        }).format(new Date(booking.startAt))}
                      </span>
                      <span className="text-xs uppercase tracking-[0.16em] text-[#8e6126]">
                        {new Intl.DateTimeFormat("vi-VN", {
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Ho_Chi_Minh",
                        }).format(new Date(booking.startAt))}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <StatusBadge
                          status={booking.status as ShootStatus}
                          label={bookingStatusLabels[booking.status]}
                        />
                        <span className="text-xs font-semibold tracking-wider text-[#2f2117]/60">
                          {booking.code}
                        </span>
                      </span>
                      <span className="mt-2 block truncate font-semibold">
                        {booking.packageNameSnapshot || "Gói chụp"}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-[#2f2117]/70">
                        {formatVietnamDateTime(booking.startAt)}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-sm text-[#2f2117]/70">
                        <MapPin className="size-3.5 shrink-0" aria-hidden />{" "}
                        {booking.location}
                      </span>
                      {step && (
                        <span className="mt-2 inline-block rounded-full bg-[#f3ecdc] px-3 py-1 text-xs font-medium text-[#8e6126]">
                          {step}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-4 sm:block sm:text-right">
                      <span className="font-semibold tabular-nums">
                        {vnd(booking.priceSnapshotVnd ?? 0)}
                      </span>
                      <ArrowRight
                        className="size-4 text-[#ba9e69] transition group-hover:translate-x-0.5 sm:ml-auto sm:mt-3"
                        aria-hidden
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
        {result && totalPages > 1 && (
          <nav
            aria-label="Phân trang lịch chụp"
            className="mt-6 flex items-center justify-between text-sm"
          >
            <span className="text-[#2f2117]/70">
              Trang {page}/{totalPages} · {result.total} lịch chụp
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => set({ page: String(page - 1) })}
                className="rounded-full border border-[#ded3bf] bg-[#fffaf0] px-4 py-2 disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => set({ page: String(page + 1) })}
                className="rounded-full border border-[#ded3bf] bg-[#fffaf0] px-4 py-2 disabled:opacity-40"
              >
                Sau
              </button>
            </span>
          </nav>
        )}
      </div>
    </div>
  );
}
