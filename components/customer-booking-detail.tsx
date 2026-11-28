"use client";

import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, vnd } from "@/lib/api";
import {
  bookingStatusLabels,
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import { panelClass } from "@/components/account/account-ui";
import { CustomerReviewPanel } from "@/components/account/customer-review-panel";
import { CustomerPaymentPanel } from "@/components/customer-payment-panel";
import {
  emptyRefundAccount,
  isRefundAccountComplete,
  RefundAccountFields,
} from "@/components/refund-account-fields";
import {
  describeTiers,
  type CancellationQuote,
  type RefundAccount,
} from "@/lib/payments";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AdminWorkspaceSection } from "@/components/workspace/admin-workspace-section";
import {
  ErrorState,
  LoadingState,
  StatusBadge,
} from "@/components/workspace/states";
import type { ShootStatus } from "@/lib/shoots";
import { cn } from "@/lib/utils";

const customerSteps: { label: string; statuses: string[] }[] = [
  { label: "Đặt lịch", statuses: ["PENDING_DEPOSIT"] },
  {
    label: "Xác nhận",
    statuses: ["DEPOSIT_PAID", "CONFIRMED", "RESCHEDULE_REQUESTED"],
  },
  { label: "Chụp", statuses: ["IN_PROGRESS", "SHOT"] },
  { label: "Chọn ảnh", statuses: ["PHOTO_SELECTION"] },
  { label: "Hậu kỳ", statuses: ["EDITING"] },
  { label: "Nhận ảnh", statuses: ["DELIVERED", "COMPLETED"] },
];

function CustomerStepper({ status }: { status: string }) {
  const index = customerSteps.findIndex((step) =>
    step.statuses.includes(status),
  );
  if (index < 0) return null;
  const done = status === "COMPLETED";
  return (
    <ol
      aria-label="Tiến trình buổi chụp"
      className="mt-6 grid grid-cols-6 gap-1.5 text-[11px] font-medium sm:text-xs"
    >
      {customerSteps.map((step, i) => (
        <li
          key={step.label}
          aria-current={i === index ? "step" : undefined}
          className="min-w-0"
        >
          <span
            className={cn(
              "block h-1.5 rounded-full",
              i < index || done
                ? "bg-[#8e6126]"
                : i === index
                  ? "bg-[#ba9e69]"
                  : "bg-[#ded3bf]",
            )}
          />
          <span
            className={cn(
              "mt-1.5 block truncate",
              i === index ? "text-[#2f2117]" : "text-[#2f2117]/55",
            )}
          >
            {(i < index || done) && (
              <Check className="mr-0.5 inline size-3" aria-hidden />
            )}
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

const nextStepCopy: Partial<
  Record<string, { title: string; body: string; tab?: string }>
> = {
  SHOT: {
    title: "Buổi chụp đã hoàn tất",
    body: "Studio hoặc nhiếp ảnh gia sẽ mở mã QR trong mục Thanh toán để bạn chuyển khoản toàn bộ giá đã chốt.",
  },
  PHOTO_SELECTION: {
    title: "Ảnh preview đã sẵn sàng",
    body: "Chọn những tấm bạn muốn hậu kỳ trong mục Ảnh & trao đổi bên dưới.",
    tab: "photos",
  },
  DELIVERED: {
    title: "Ảnh thành phẩm đã được bàn giao",
    body: "Xem từng ảnh, yêu cầu chỉnh sửa nếu cần hoặc duyệt để hoàn tất.",
    tab: "photos",
  },
  EDITING: {
    title: "Nhiếp ảnh gia đang hậu kỳ",
    body: "Lumora sẽ báo cho bạn ngay khi ảnh thành phẩm sẵn sàng.",
  },
  DEPOSIT_PAID: {
    title: "Đã nhận tiền cọc",
    body: "Studio đang xác nhận lịch và nhiếp ảnh gia cho buổi chụp của bạn.",
  },
  CONFIRMED: {
    title: "Lịch chụp đã được xác nhận",
    body: "Bạn có thể nhắn cho studio về trang phục, địa điểm hoặc ý tưởng trong mục Tin nhắn.",
    tab: "messages",
  },
};

function NextStepBanner({ booking }: { booking: CustomerBooking }) {
  const copy = nextStepCopy[booking.status];
  if (!copy) return null;
  return (
    <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#ded3bf] bg-[#f9f7f1] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">{copy.title}</p>
        <p className="text-sm text-[#2f2117]/70">{copy.body}</p>
      </div>
      {copy.tab && (
        <Link
          href={
            copy.tab === "photos"
              ? `/account/albums/${booking.id}`
              : `?tab=${copy.tab}#workspace`
          }
          scroll={copy.tab !== "photos" ? false : undefined}
          className="lm-pill h-10 shrink-0 bg-[#8e6126] px-5 text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
        >
          {copy.tab === "photos" ? "Mở ảnh" : "Nhắn tin"}
        </Link>
      )}
    </div>
  );
}

export function CustomerBookingDetail({ id }: { id: string }) {
  const [booking, setBooking] = useState<CustomerBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [quote, setQuote] = useState<CancellationQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [refundAccount, setRefundAccount] =
    useState<RefundAccount>(emptyRefundAccount);
  const [requestedLocal, setRequestedLocal] = useState("");
  const [requestReason, setRequestReason] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState("");
  const refreshBooking = useCallback(() => {
    void api<CustomerBooking>(`/bookings/${id}`)
      .then(setBooking)
      .catch((cause) =>
        setError(
          cause instanceof Error
            ? cause.message
            : "Không tải được đơn đặt lịch.",
        ),
      );
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    void api<CustomerBooking>(`/bookings/${id}`, { signal: controller.signal })
      .then(setBooking)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được đơn đặt lịch.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  async function openCancel(open: boolean) {
    setCancelOpen(open);
    if (!open) return;
    setQuote(null);
    setCancelError("");
    setQuoteLoading(true);
    try {
      setQuote(
        await api<CancellationQuote>(`/bookings/${id}/cancellation-quote`),
      );
    } catch (cause) {
      setCancelError(
        cause instanceof Error
          ? cause.message
          : "Không tính được khoản hoàn tiền.",
      );
    } finally {
      setQuoteLoading(false);
    }
  }

  const needsAccount = !!quote?.requiresRefundAccount;
  const canSubmitCancel =
    !!quote?.allowed &&
    reason.trim().length >= 2 &&
    (!needsAccount || isRefundAccountComplete(refundAccount)) &&
    !cancelling;

  async function cancel() {
    if (!canSubmitCancel) return;
    setCancelling(true);
    setCancelError("");
    try {
      const updated = await api<CustomerBooking>(`/bookings/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({
          reason: reason.trim(),
          ...(needsAccount ? { refundAccount } : {}),
        }),
      });
      setBooking(updated);
      setCancelOpen(false);
    } catch (cause) {
      setCancelError(
        cause instanceof Error ? cause.message : "Không hủy được đơn đặt lịch.",
      );
    } finally {
      setCancelling(false);
    }
  }

  async function requestReschedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requestReason.trim().length < 2 || requesting) return;
    const requestedStartAt = new Date(`${requestedLocal}:00+07:00`);
    if (!Number.isFinite(requestedStartAt.getTime())) {
      setRequestError("Ngày giờ đề xuất không hợp lệ.");
      return;
    }
    setRequesting(true);
    setRequestError("");
    try {
      const updated = await api<CustomerBooking>(`/bookings/${id}/reschedule`, {
        method: "POST",
        body: JSON.stringify({
          requestedStartAt: requestedStartAt.toISOString(),
          reason: requestReason.trim(),
        }),
      });
      setBooking(updated);
      setRequestedLocal("");
      setRequestReason("");
    } catch (cause) {
      setRequestError(
        cause instanceof Error
          ? cause.message
          : "Không gửi được yêu cầu đổi lịch.",
      );
    } finally {
      setRequesting(false);
    }
  }

  const pendingReschedule = booking?.rescheduleRequests.find(
    (request) => request.status === "PENDING",
  );
  const canRequestReschedule =
    booking &&
    ["PENDING_DEPOSIT", "DEPOSIT_PAID", "CONFIRMED"].includes(booking.status);
  const cancellableStatus =
    booking?.status === "RESCHEDULE_REQUESTED"
      ? pendingReschedule?.previousStatus
      : booking?.status;
  const awaitingDeposit = cancellableStatus === "PENDING_DEPOSIT";
  const canCancel =
    !!booking &&
    !!cancellableStatus &&
    ["PENDING_DEPOSIT", "DEPOSIT_PAID", "CONFIRMED"].includes(
      cancellableStatus,
    ) &&
    (awaitingDeposit || new Date(booking.startAt) > new Date());
  const policyLines = booking?.cancellationTiersSnapshot?.length
    ? describeTiers(booking.cancellationTiersSnapshot)
    : [];

  return (
    <div className="space-y-6">
      <Link
        href="/account/bookings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8e6126] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Lịch chụp của tôi
      </Link>
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {booking && (
        <>
          <section className={panelClass}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8e6126]">
                  {booking.code}
                </p>
                <h1 className="lm-display mt-2 text-3xl sm:text-4xl">
                  {booking.packageNameSnapshot || "Gói chụp"}
                </h1>
                <p className="mt-2 text-sm text-[#2f2117]/70">
                  {formatVietnamDateTime(booking.startAt)} · {booking.location}
                </p>
              </div>
              <StatusBadge
                status={booking.status as ShootStatus}
                label={bookingStatusLabels[booking.status]}
                className="px-3 py-1 text-sm"
              />
            </div>
            <CustomerStepper status={booking.status} />
            <NextStepBanner booking={booking} />
            {[
              "SHOT",
              "PHOTO_SELECTION",
              "EDITING",
              "DELIVERED",
              "COMPLETED",
            ].includes(booking.status) && (
              <Link
                href={`/account/albums/${booking.id}`}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#8e6126] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#7a5220]"
              >
                Mở album của bạn →
              </Link>
            )}
            <Link
              href={`/account/support/new?bookingId=${booking.id}`}
              className="ml-3 inline-flex items-center text-sm font-medium text-[#8e6126] hover:underline"
            >
              Cần hỗ trợ về buổi chụp?
            </Link>
            {awaitingDeposit && (
              <p className="mt-6 rounded-xl border border-[#f1cf9b] bg-[#fff1dc] p-4 text-sm text-[#2f2117]">
                Giữ chỗ đến{" "}
                {booking.holdExpiresAt
                  ? formatVietnamDateTime(booking.holdExpiresAt)
                  : "khi hết thời gian chờ"}
                . Bạn có thể thanh toán cọc tại mục bên dưới.
              </p>
            )}
            {booking.status === "CANCELLED" && booking.cancelledAt && (
              <div className="mt-6 rounded-xl border border-[#ded3bf] bg-[#f9f7f1] p-4 text-sm text-[#2f2117]">
                <p className="font-medium">
                  {booking.cancelledBy === "STUDIO"
                    ? "Studio đã hủy đơn"
                    : "Bạn đã hủy đơn"}{" "}
                  {formatVietnamDateTime(booking.cancelledAt)}.
                </p>
                {booking.cancellationReason && (
                  <p className="mt-1 text-[#2f2117]/70">
                    Lý do: {booking.cancellationReason}
                  </p>
                )}
                {(booking.cancellationRefundVnd ?? 0) +
                  (booking.cancellationFeeVnd ?? 0) >
                  0 && (
                  <p className="mt-1 text-[#2f2117]/70">
                    Phí hủy {vnd(booking.cancellationFeeVnd ?? 0)} · Hoàn lại{" "}
                    {vnd(booking.cancellationRefundVnd ?? 0)} (
                    {booking.cancellationRefundPercent}% tiền cọc). Theo dõi
                    hoàn tiền ở mục Thanh toán.
                  </p>
                )}
              </div>
            )}
            {canCancel && (
              <AlertDialog open={cancelOpen} onOpenChange={openCancel}>
                <AlertDialogTrigger asChild>
                  <button className="mt-4 rounded-full border border-[#efc5c0] px-4 py-2 text-sm font-medium text-[#b42318] hover:bg-[#fbeceb]">
                    Hủy đơn
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-h-[90vh] overflow-y-auto">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hủy đơn đặt lịch?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Đơn sẽ chuyển sang trạng thái đã hủy và khung giờ được mở
                      lại. Thao tác này không thể hoàn tác.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  {quoteLoading && (
                    <p role="status" className="text-sm text-[#2f2117]/70">
                      Đang tính khoản hoàn tiền…
                    </p>
                  )}
                  {quote && (
                    <div className="rounded-lg border border-[#ded3bf] bg-[#f9f7f1] p-3 text-sm">
                      {quote.paidVnd > 0 ? (
                        <dl className="space-y-1">
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#2f2117]/70">Đã thanh toán</dt>
                            <dd>{vnd(quote.paidVnd)}</dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-[#2f2117]/70">
                              Phí hủy ({100 - quote.refundPercent}% tiền cọc)
                            </dt>
                            <dd>−{vnd(quote.feeVnd)}</dd>
                          </div>
                          <div className="flex justify-between gap-3 border-t border-[#ded3bf] pt-1 font-medium">
                            <dt>Bạn được hoàn</dt>
                            <dd>{vnd(quote.refundVnd)}</dd>
                          </div>
                          <p className="pt-1 text-xs text-[#2f2117]/60">
                            Còn khoảng{" "}
                            {Math.max(0, Math.floor(quote.hoursBefore))} giờ
                            trước buổi chụp. Khoản hoàn được chuyển về tài khoản
                            bạn cung cấp.
                          </p>
                        </dl>
                      ) : (
                        <p>
                          Đơn chưa ghi nhận khoản thanh toán nào; không phát
                          sinh phí.
                        </p>
                      )}
                      {!quote.allowed && quote.blockedReason && (
                        <p role="alert" className="mt-2 text-[#b42318]">
                          {quote.blockedReason}
                        </p>
                      )}
                    </div>
                  )}
                  <label
                    htmlFor="cancel-reason"
                    className="text-sm font-medium"
                  >
                    Lý do hủy
                  </label>
                  <textarea
                    id="cancel-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    minLength={2}
                    maxLength={500}
                    className="min-h-20 w-full rounded-xl border border-[#ded3bf] p-2 text-sm"
                    placeholder="Cho chúng tôi biết lý do hủy"
                  />
                  {needsAccount && (
                    <RefundAccountFields
                      idPrefix="cancel-refund"
                      value={refundAccount}
                      onChange={setRefundAccount}
                    />
                  )}
                  {cancelError && (
                    <p role="alert" className="text-sm text-[#b42318]">
                      {cancelError}
                    </p>
                  )}
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={cancelling}>
                      Giữ đơn
                    </AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      disabled={!canSubmitCancel}
                      onClick={(event) => {
                        event.preventDefault();
                        void cancel();
                      }}
                    >
                      {cancelling ? "Đang hủy…" : "Xác nhận hủy"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </section>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-6">
              {[
                "SHOT",
                "PHOTO_SELECTION",
                "EDITING",
                "DELIVERED",
                "COMPLETED",
              ].includes(booking.status) && (
                <>
                  {!["PENDING_DEPOSIT", "EXPIRED"].includes(booking.status) && (
                    <section id="workspace" className={panelClass}>
                      <AdminWorkspaceSection
                        id={booking.id}
                        mode="customer"
                        version={booking.status}
                        title="Ảnh & trao đổi"
                        description="Chọn ảnh để hậu kỳ, xem ảnh bàn giao, yêu cầu chỉnh sửa và nhắn tin với studio."
                      />
                    </section>
                  )}
                </>
              )}
              {booking.status === "COMPLETED" && (
                <CustomerReviewPanel bookingId={booking.id} />
              )}
              <CustomerPaymentPanel
                key={booking.status}
                booking={booking}
                onChanged={refreshBooking}
              />
              {(canRequestReschedule || pendingReschedule) && (
                <section className={panelClass}>
                  <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                    Đổi lịch chụp
                  </h2>
                  {pendingReschedule ? (
                    <div className="mt-4 rounded-xl border border-[#f1cf9b] bg-[#fff1dc] p-4 text-sm">
                      <p className="font-medium">
                        Đang chờ studio xử lý đề xuất{" "}
                        {formatVietnamDateTime(
                          pendingReschedule.requestedStartAt,
                        )}
                        .
                      </p>
                      <p className="mt-2 text-[#2f2117]/70">
                        Lịch hiện tại vẫn được giữ cho đến khi có quyết định.{" "}
                        {pendingReschedule.previousStatus === "PENDING_DEPOSIT"
                          ? "Thời hạn giữ chỗ 15 phút vẫn tiếp tục chạy."
                          : ""}
                      </p>
                    </div>
                  ) : (
                    <form
                      onSubmit={requestReschedule}
                      className="mt-4 space-y-4"
                    >
                      <p className="text-sm text-[#2f2117]/70">
                        Gửi thời gian bạn muốn chuyển sang. Studio sẽ kiểm tra
                        lịch và xác nhận hoặc từ chối. Hạn gửi yêu cầu:{" "}
                        {booking.rescheduleCutoffHoursSnapshot ?? 0} giờ trước
                        buổi chụp.
                      </p>
                      <div>
                        <label
                          htmlFor="reschedule-time"
                          className="text-sm font-medium"
                        >
                          Ngày giờ mới (giờ Việt Nam)
                        </label>
                        <input
                          id="reschedule-time"
                          type="datetime-local"
                          step={1800}
                          required
                          value={requestedLocal}
                          onChange={(event) =>
                            setRequestedLocal(event.target.value)
                          }
                          className="mt-2 block w-full max-w-sm rounded-xl border border-[#ded3bf] px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="reschedule-reason"
                          className="text-sm font-medium"
                        >
                          Lý do đổi lịch
                        </label>
                        <textarea
                          id="reschedule-reason"
                          required
                          minLength={2}
                          maxLength={500}
                          value={requestReason}
                          onChange={(event) =>
                            setRequestReason(event.target.value)
                          }
                          className="mt-2 block min-h-20 w-full rounded-xl border border-[#ded3bf] px-3 py-2 text-sm"
                        />
                      </div>
                      {requestError && (
                        <p role="alert" className="text-sm text-[#b42318]">
                          {requestError}
                        </p>
                      )}
                      <button
                        disabled={
                          requesting ||
                          requestReason.trim().length < 2 ||
                          !requestedLocal
                        }
                        className="rounded-full bg-[#8e6126] px-4 py-2.5 text-sm font-medium text-[#f9f7f1] disabled:opacity-50"
                      >
                        {requesting ? "Đang gửi…" : "Gửi yêu cầu đổi lịch"}
                      </button>
                    </form>
                  )}
                </section>
              )}
              {booking.rescheduleRequests.length > 0 && (
                <section className={panelClass}>
                  <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                    Các yêu cầu đổi lịch
                  </h2>
                  <ul className="mt-4 divide-y border-y text-sm">
                    {booking.rescheduleRequests.map((request) => (
                      <li key={request.id} className="py-4">
                        <p className="font-medium">
                          {formatVietnamDateTime(request.requestedStartAt)} ·{" "}
                          {request.status === "PENDING"
                            ? "Chờ xử lý"
                            : request.status === "APPROVED"
                              ? "Đã duyệt"
                              : request.status === "REJECTED"
                                ? "Đã từ chối"
                                : request.status === "EXPIRED"
                                  ? "Hết hạn"
                                  : "Đã hủy"}
                        </p>
                        <p className="mt-1 text-[#2f2117]/70">
                          Lý do: {request.reason}
                        </p>
                        {request.decisionReason && (
                          <p className="mt-1 text-[#2f2117]/70">
                            Phản hồi: {request.decisionReason}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {![
                "SHOT",
                "PHOTO_SELECTION",
                "EDITING",
                "DELIVERED",
                "COMPLETED",
              ].includes(booking.status) && (
                <>
                  {!["PENDING_DEPOSIT", "EXPIRED"].includes(booking.status) && (
                    <section id="workspace" className={panelClass}>
                      <AdminWorkspaceSection
                        id={booking.id}
                        mode="customer"
                        version={booking.status}
                        title="Ảnh & trao đổi"
                        description="Chọn ảnh để hậu kỳ, xem ảnh bàn giao, yêu cầu chỉnh sửa và nhắn tin với studio."
                      />
                    </section>
                  )}
                </>
              )}
            </div>
            <div className="min-w-0 space-y-6">
              <section className={panelClass}>
                <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                  Thông tin buổi chụp
                </h2>
                <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[#2f2117]/60">Thời gian</dt>
                    <dd className="mt-1 font-medium">
                      {formatVietnamDateTime(booking.startAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Địa điểm</dt>
                    <dd className="mt-1 font-medium">{booking.location}</dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Khách hàng</dt>
                    <dd className="mt-1 font-medium">{booking.customerName}</dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Email</dt>
                    <dd className="mt-1 font-medium">
                      {booking.customerEmail}
                    </dd>
                  </div>
                  {booking.note && (
                    <div className="sm:col-span-2">
                      <dt className="text-[#2f2117]/60">Yêu cầu riêng</dt>
                      <dd className="mt-1 whitespace-pre-wrap">
                        {booking.note}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
              <section className={panelClass}>
                <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                  Giá và nội dung gói tại thời điểm đặt
                </h2>
                <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[#2f2117]/60">Giá gói</dt>
                    <dd className="mt-1 text-lg font-semibold">
                      {vnd(
                        booking.basePriceSnapshotVnd ??
                          booking.priceSnapshotVnd ??
                          0,
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Thanh toán</dt>
                    <dd className="mt-1 text-lg font-semibold">
                      {booking.depositSnapshotVnd
                        ? `Cọc ${vnd(booking.depositSnapshotVnd)}`
                        : "Toàn bộ sau buổi chụp qua QR"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Thời lượng</dt>
                    <dd className="mt-1">
                      {booking.durationSnapshotMinutes} phút
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#2f2117]/60">Số ảnh</dt>
                    <dd className="mt-1">
                      {booking.deliveredPhotoSnapshotCount} ảnh bàn giao ·{" "}
                      {booking.editedPhotoSnapshotCount} ảnh chỉnh sửa
                    </dd>
                  </div>
                  {booking.addOns.map((addOn) => (
                    <div key={addOn.id}>
                      <dt className="text-[#2f2117]/60">
                        {addOn.nameSnapshot}
                      </dt>
                      <dd className="mt-1">+{vnd(addOn.priceSnapshotVnd)}</dd>
                    </div>
                  ))}
                  <div className="border-t border-[#ded3bf] pt-4 sm:col-span-2">
                    <dt className="font-medium">Tổng giá trị đơn</dt>
                    <dd className="mt-1 text-xl font-semibold">
                      {vnd(booking.priceSnapshotVnd ?? 0)}
                    </dd>
                  </div>
                </dl>
              </section>
              {(booking.depositPolicySnapshot ||
                booking.reschedulePolicySnapshot ||
                booking.cancellationPolicySnapshot ||
                policyLines.length > 0) && (
                <section className={panelClass}>
                  <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                    Chính sách áp dụng
                  </h2>
                  <dl className="mt-4 space-y-4 text-sm leading-6">
                    {booking.depositPolicySnapshot && (
                      <div>
                        <dt className="font-medium">Đặt cọc</dt>
                        <dd className="text-[#2f2117]/70">
                          {booking.depositPolicySnapshot}
                        </dd>
                      </div>
                    )}
                    {booking.reschedulePolicySnapshot && (
                      <div>
                        <dt className="font-medium">Đổi lịch</dt>
                        <dd className="text-[#2f2117]/70">
                          {booking.reschedulePolicySnapshot}
                        </dd>
                      </div>
                    )}
                    {(booking.cancellationPolicySnapshot ||
                      policyLines.length > 0) && (
                      <div>
                        <dt className="font-medium">Hủy lịch</dt>
                        {booking.cancellationPolicySnapshot && (
                          <dd className="text-[#2f2117]/70">
                            {booking.cancellationPolicySnapshot}
                          </dd>
                        )}
                        {policyLines.length > 0 && (
                          <dd>
                            <ul className="mt-1 list-disc pl-5 text-[#2f2117]/70">
                              {policyLines.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>
                            <p className="mt-1 text-xs text-[#2f2117]/60">
                              Phí hủy chỉ tính trên tiền cọc; khoản thanh toán
                              thêm được hoàn đủ. Nếu studio hủy, bạn được hoàn
                              100%.
                            </p>
                          </dd>
                        )}
                      </div>
                    )}
                  </dl>
                </section>
              )}
              <section className={panelClass}>
                <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                  Lịch sử trạng thái
                </h2>
                <ol className="mt-4 space-y-4 border-l border-[#ded3bf] pl-5 text-sm">
                  {booking.history.map((entry) => (
                    <li
                      key={entry.id}
                      className="relative before:absolute before:-left-[25px] before:top-1.5 before:size-2 before:rounded-full before:bg-[#8e6126]"
                    >
                      <p className="font-medium">
                        {bookingStatusLabels[entry.toStatus] ?? entry.toStatus}
                      </p>
                      <p className="mt-1 text-[#2f2117]/60">
                        {formatVietnamDateTime(entry.createdAt)}
                        {entry.reason ? ` · ${entry.reason}` : ""}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
