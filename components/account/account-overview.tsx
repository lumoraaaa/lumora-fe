"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  CalendarHeart,
  Camera,
  CircleCheck,
  CreditCard,
  Images,
  Landmark,
  MapPin,
  Sparkles,
} from "lucide-react";
import { vnd } from "@/lib/api";
import {
  accountApi,
  bookingGroupLabels,
  type AccountAction,
  type AccountOverview,
  type BookingGroup,
} from "@/lib/account";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import {
  errorMessage,
  formatRelative,
  notificationsApi,
  type NotificationItem,
} from "@/lib/workspace";
import { AccountHeader, panelClass } from "@/components/account/account-ui";
import { useAccountUser } from "@/components/account/account-shell";
import { ErrorState, LoadingState } from "@/components/workspace/states";
import { cn } from "@/lib/utils";

const actionCopy: Record<
  AccountAction["type"],
  { title: string; cta: string; icon: typeof CreditCard; tab?: string }
> = {
  PAY_DEPOSIT: {
    title: "Thanh toán cọc cho đơn cũ",
    cta: "Thanh toán",
    icon: CreditCard,
  },
  REFUND_ACCOUNT: {
    title: "Bổ sung tài khoản nhận hoàn tiền",
    cta: "Bổ sung",
    icon: Landmark,
  },
  SELECT_PHOTOS: {
    title: "Chọn ảnh bạn muốn hậu kỳ",
    cta: "Chọn ảnh",
    icon: Images,
    tab: "photos",
  },
  REVIEW_DELIVERY: {
    title: "Xem và duyệt ảnh thành phẩm",
    cta: "Xem ảnh",
    icon: CircleCheck,
    tab: "photos",
  },
};

function daysUntil(value: string) {
  const day = (date: Date) =>
    Math.floor((date.getTime() + 7 * 3_600_000) / 86_400_000);
  return day(new Date(value)) - day(new Date());
}

export function AccountOverviewPage() {
  const user = useAccountUser();
  const [data, setData] = useState<AccountOverview | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([accountApi.overview(), notificationsApi.list()])
        .then(([overview, inbox]) => {
          setData(overview);
          setNotifications(inbox.rows.slice(0, 5));
          setError("");
        })
        .catch((cause) =>
          setError(errorMessage(cause, "Không tải được tổng quan tài khoản.")),
        ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return <LoadingState />;

  const next = data.nextShoot;
  const total = Object.values(data.counts).reduce((a, b) => a + b, 0);
  const firstName = user.name.trim().split(/\s+/).at(-1);

  return (
    <div className="space-y-8">
      <AccountHeader
        eyebrow="Tài khoản Lumora"
        title={
          <>
            Xin chào, <em>{firstName}</em>
          </>
        }
        description={
          total
            ? "Theo dõi lịch chụp, thanh toán và ảnh của bạn ở cùng một nơi."
            : "Bạn chưa có lịch chụp nào. Bắt đầu bằng việc chọn một gói chụp phù hợp."
        }
      />

      {next ? (
        <section
          aria-label="Buổi chụp sắp tới"
          className="relative overflow-hidden rounded-[24px] bg-[#2f2117] p-6 text-[#f9f7f1] sm:p-8"
        >
          <div
            className="lm-lattice pointer-events-none absolute inset-0 opacity-20"
            aria-hidden
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#ba9e69]">
                Buổi chụp sắp tới
              </p>
              <p className="lm-display mt-3 text-4xl sm:text-5xl">
                {(() => {
                  const days = daysUntil(next.startAt);
                  return days <= 0
                    ? "Hôm nay"
                    : days === 1
                      ? "Ngày mai"
                      : `Còn ${days} ngày`;
                })()}
              </p>
              <p className="mt-3 text-sm text-[#f9f7f1]/80">
                {formatVietnamDateTime(next.startAt)}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#f9f7f1]/80">
                <MapPin className="size-4" aria-hidden /> {next.location}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#f9f7f1]/80">
                <Camera className="size-4" aria-hidden />
                {next.packageNameSnapshot ?? "Buổi chụp"} ·{" "}
                {next.photographer.displayName}
              </p>
            </div>
            <Link
              href={`/account/bookings/${next.id}`}
              className="lm-pill h-11 gap-2 bg-[#f9f7f1] px-6 text-sm text-[#2f2117] hover:bg-[#f3ecdc]"
            >
              Xem chi tiết <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      ) : (
        <section
          className={cn(
            panelClass,
            "lm-lattice flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <div>
            <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
              Chưa có buổi chụp sắp tới
            </p>
            <p className="mt-1 text-sm text-[#2f2117]/70">
              Chọn gói chụp và khung giờ còn trống, chỉ mất vài phút.
            </p>
          </div>
          <Link
            href="/services"
            className="lm-pill h-11 gap-2 bg-[#8e6126] px-6 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
          >
            <Sparkles className="size-4" aria-hidden /> Khám phá gói chụp
          </Link>
        </section>
      )}

      <section aria-labelledby="todo-title" className={panelClass}>
        <h2
          id="todo-title"
          className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold"
        >
          Việc cần bạn làm
        </h2>
        {data.actions.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-[#2f2117]/70">
            <CircleCheck className="size-4 text-[#21613f]" aria-hidden />
            Không có việc gì cần bạn xử lý lúc này.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#ded3bf]/70">
            {data.actions.map((action) => {
              const copy = actionCopy[action.type];
              const booking = action.booking;
              return (
                <li
                  key={`${action.type}-${booking.id}`}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3ecdc] text-[#8e6126]">
                    <copy.icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{copy.title}</p>
                    <p className="text-sm text-[#2f2117]/70">
                      {booking.code} ·{" "}
                      {booking.packageNameSnapshot ?? "Buổi chụp"}
                      {action.type === "PAY_DEPOSIT" &&
                        booking.holdExpiresAt && (
                          <>
                            {" "}
                            · giữ chỗ tới{" "}
                            {formatVietnamDateTime(booking.holdExpiresAt)}
                          </>
                        )}
                      {action.type === "PAY_DEPOSIT" &&
                        (booking.depositSnapshotVnd ?? 0) > 0 && (
                          <> · cọc {vnd(booking.depositSnapshotVnd ?? 0)}</>
                        )}
                      {action.type === "REFUND_ACCOUNT" && (
                        <> · hoàn {vnd(action.amountVnd)}</>
                      )}
                    </p>
                  </div>
                  <Link
                    href={copy.tab === "photos"
                      ? `/account/albums/${booking.id}`
                      : `/account/bookings/${booking.id}${copy.tab ? `?tab=${copy.tab}` : ""}`}
                    className="lm-pill h-10 gap-2 bg-[#8e6126] px-5 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
                  >
                    {copy.cta} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="bookings-title" className={panelClass}>
          <div className="flex items-center justify-between">
            <h2
              id="bookings-title"
              className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold"
            >
              Lịch chụp của tôi
            </h2>
            <CalendarHeart className="size-5 text-[#ba9e69]" aria-hidden />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {(Object.keys(bookingGroupLabels) as BookingGroup[]).map(
              (group) => (
                <li key={group}>
                  <Link
                    href={`/account/bookings?group=${group}`}
                    className="block rounded-2xl border border-[#ded3bf] bg-[#f9f7f1] p-4 transition hover:border-[#ba9e69]"
                  >
                    <span className="block font-[family-name:var(--font-cormorant)] text-3xl font-semibold">
                      {data.counts[group]}
                    </span>
                    <span className="text-xs text-[#2f2117]/70">
                      {bookingGroupLabels[group]}
                    </span>
                  </Link>
                </li>
              ),
            )}
          </ul>
          <p className="mt-4 text-xs text-[#2f2117]/60">
            Tổng đã thanh toán: <strong>{vnd(data.paidVnd)}</strong>
          </p>
        </section>

        <section aria-labelledby="notif-title" className={panelClass}>
          <div className="flex items-center justify-between">
            <h2
              id="notif-title"
              className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold"
            >
              Thông báo gần đây
            </h2>
            <Link
              href="/account/notifications"
              className="text-sm font-semibold text-[#8e6126] hover:underline"
            >
              Xem tất cả
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-[#2f2117]/70">
              <Bell className="size-4" aria-hidden /> Chưa có thông báo nào.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#ded3bf]/70">
              {notifications.map((item) => (
                <li key={item.id} className="py-3">
                  <Link
                    href={item.link ?? "/account/notifications"}
                    className="group block"
                  >
                    <p
                      className={cn(
                        "text-sm group-hover:text-[#8e6126]",
                        !item.readAt && "font-semibold",
                      )}
                    >
                      {item.title}
                    </p>
                    <p className="line-clamp-1 text-xs text-[#2f2117]/60">
                      {formatRelative(item.createdAt)} · {item.body}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
