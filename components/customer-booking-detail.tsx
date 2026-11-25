"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, vnd } from "@/lib/api";
import {
  bookingStatusLabels,
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import { panelClass } from "@/components/private-area";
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
    <div className="space-y-5">
      <Link
        href="/account/bookings"
        className="inline-flex text-sm text-amber-800 hover:underline"
      >
        ← Tất cả đơn đặt lịch
      </Link>
      {loading && (
        <section role="status" className={panelClass}>
          Đang tải đơn đặt lịch…
        </section>
      )}
      {error && (
        <section role="alert" className={`${panelClass} text-red-700`}>
          {error}
        </section>
      )}
      {booking && (
        <>
          <section className={panelClass}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  {booking.code}
                </p>
                <h2 className="mt-2 text-2xl font-medium">
                  {booking.packageNameSnapshot || "Gói chụp"}
                </h2>
                <p className="mt-2 text-sm text-stone-600">
                  Tạo lúc {formatVietnamDateTime(booking.createdAt)}
                </p>
              </div>
              <span className="rounded-full bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-800">
                {bookingStatusLabels[booking.status] ?? booking.status}
              </span>
            </div>
            {awaitingDeposit && (
              <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-800">
                Giữ chỗ đến{" "}
                {booking.holdExpiresAt
                  ? formatVietnamDateTime(booking.holdExpiresAt)
                  : "khi hết thời gian chờ"}
                . Bạn có thể thanh toán cọc tại mục bên dưới.
              </p>
            )}
            {booking.status === "CANCELLED" && booking.cancelledAt && (
              <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-800">
                <p className="font-medium">
                  {booking.cancelledBy === "STUDIO"
                    ? "Studio đã hủy đơn"
                    : "Bạn đã hủy đơn"}{" "}
                  {formatVietnamDateTime(booking.cancelledAt)}.
                </p>
                {booking.cancellationReason && (
                  <p className="mt-1 text-stone-600">
                    Lý do: {booking.cancellationReason}
                  </p>
                )}
                {(booking.cancellationRefundVnd ?? 0) +
                  (booking.cancellationFeeVnd ?? 0) >
                  0 && (
                  <p className="mt-1 text-stone-600">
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
                  <button className="mt-4 rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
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
                    <p role="status" className="text-sm text-stone-600">
                      Đang tính khoản hoàn tiền…
                    </p>
                  )}
                  {quote && (
                    <div className="rounded-lg border border-stone-200 bg-stone-50 p-3 text-sm">
                      {quote.paidVnd > 0 ? (
                        <dl className="space-y-1">
                          <div className="flex justify-between gap-3">
                            <dt className="text-stone-600">Đã thanh toán</dt>
                            <dd>{vnd(quote.paidVnd)}</dd>
                          </div>
                          <div className="flex justify-between gap-3">
                            <dt className="text-stone-600">
                              Phí hủy ({100 - quote.refundPercent}% tiền cọc)
                            </dt>
                            <dd>−{vnd(quote.feeVnd)}</dd>
                          </div>
                          <div className="flex justify-between gap-3 border-t border-stone-200 pt-1 font-medium">
                            <dt>Bạn được hoàn</dt>
                            <dd>{vnd(quote.refundVnd)}</dd>
                          </div>
                          <p className="pt-1 text-xs text-stone-500">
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
                        <p role="alert" className="mt-2 text-red-700">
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
                    className="min-h-20 w-full rounded-md border border-stone-300 p-2 text-sm"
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
                    <p role="alert" className="text-sm text-red-700">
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
          <CustomerPaymentPanel
            key={booking.status}
            booking={booking}
            onChanged={refreshBooking}
          />
          {(canRequestReschedule || pendingReschedule) && (
            <section className={panelClass}>
              <h2 className="text-lg font-medium">Đổi lịch chụp</h2>
              {pendingReschedule ? (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                  <p className="font-medium">
                    Đang chờ studio xử lý đề xuất{" "}
                    {formatVietnamDateTime(pendingReschedule.requestedStartAt)}.
                  </p>
                  <p className="mt-2 text-stone-600">
                    Lịch hiện tại vẫn được giữ cho đến khi có quyết định.{" "}
                    {pendingReschedule.previousStatus === "PENDING_DEPOSIT"
                      ? "Thời hạn giữ chỗ 15 phút vẫn tiếp tục chạy."
                      : ""}
                  </p>
                </div>
              ) : (
                <form onSubmit={requestReschedule} className="mt-4 space-y-4">
                  <p className="text-sm text-stone-600">
                    Gửi thời gian bạn muốn chuyển sang. Studio sẽ kiểm tra lịch
                    và xác nhận hoặc từ chối. Hạn gửi yêu cầu:{" "}
                    {booking.rescheduleCutoffHoursSnapshot ?? 0} giờ trước buổi
                    chụp.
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
                      className="mt-2 block w-full max-w-sm rounded-md border border-stone-300 px-3 py-2 text-sm"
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
                      onChange={(event) => setRequestReason(event.target.value)}
                      className="mt-2 block min-h-20 w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  {requestError && (
                    <p role="alert" className="text-sm text-red-700">
                      {requestError}
                    </p>
                  )}
                  <button
                    disabled={
                      requesting ||
                      requestReason.trim().length < 2 ||
                      !requestedLocal
                    }
                    className="rounded-md bg-stone-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {requesting ? "Đang gửi…" : "Gửi yêu cầu đổi lịch"}
                  </button>
                </form>
              )}
            </section>
          )}
          {booking.rescheduleRequests.length > 0 && (
            <section className={panelClass}>
              <h2 className="text-lg font-medium">Các yêu cầu đổi lịch</h2>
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
                    <p className="mt-1 text-stone-600">
                      Lý do: {request.reason}
                    </p>
                    {request.decisionReason && (
                      <p className="mt-1 text-stone-600">
                        Phản hồi: {request.decisionReason}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={panelClass}>
            <h2 className="text-lg font-medium">Thông tin buổi chụp</h2>
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-stone-500">Thời gian</dt>
                <dd className="mt-1 font-medium">
                  {formatVietnamDateTime(booking.startAt)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Địa điểm</dt>
                <dd className="mt-1 font-medium">{booking.location}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Khách hàng</dt>
                <dd className="mt-1 font-medium">{booking.customerName}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Email</dt>
                <dd className="mt-1 font-medium">{booking.customerEmail}</dd>
              </div>
              {booking.note && (
                <div className="sm:col-span-2">
                  <dt className="text-stone-500">Yêu cầu riêng</dt>
                  <dd className="mt-1 whitespace-pre-wrap">{booking.note}</dd>
                </div>
              )}
            </dl>
          </section>
          <section className={panelClass}>
            <h2 className="text-lg font-medium">
              Giá và nội dung gói tại thời điểm đặt
            </h2>
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-stone-500">Giá gói</dt>
                <dd className="mt-1 text-lg font-semibold">
                  {vnd(
                    booking.basePriceSnapshotVnd ??
                      booking.priceSnapshotVnd ??
                      0,
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Tiền cọc</dt>
                <dd className="mt-1 text-lg font-semibold">
                  {vnd(booking.depositSnapshotVnd ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Thời lượng</dt>
                <dd className="mt-1">{booking.durationSnapshotMinutes} phút</dd>
              </div>
              <div>
                <dt className="text-stone-500">Số ảnh</dt>
                <dd className="mt-1">
                  {booking.deliveredPhotoSnapshotCount} ảnh bàn giao ·{" "}
                  {booking.editedPhotoSnapshotCount} ảnh chỉnh sửa
                </dd>
              </div>
              {booking.addOns.map((addOn) => (
                <div key={addOn.id}>
                  <dt className="text-stone-500">{addOn.nameSnapshot}</dt>
                  <dd className="mt-1">+{vnd(addOn.priceSnapshotVnd)}</dd>
                </div>
              ))}
              <div className="border-t border-stone-200 pt-4 sm:col-span-2">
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
              <h2 className="text-lg font-medium">Chính sách áp dụng</h2>
              <dl className="mt-4 space-y-4 text-sm leading-6">
                {booking.depositPolicySnapshot && (
                  <div>
                    <dt className="font-medium">Đặt cọc</dt>
                    <dd className="text-stone-600">
                      {booking.depositPolicySnapshot}
                    </dd>
                  </div>
                )}
                {booking.reschedulePolicySnapshot && (
                  <div>
                    <dt className="font-medium">Đổi lịch</dt>
                    <dd className="text-stone-600">
                      {booking.reschedulePolicySnapshot}
                    </dd>
                  </div>
                )}
                {(booking.cancellationPolicySnapshot ||
                  policyLines.length > 0) && (
                  <div>
                    <dt className="font-medium">Hủy lịch</dt>
                    {booking.cancellationPolicySnapshot && (
                      <dd className="text-stone-600">
                        {booking.cancellationPolicySnapshot}
                      </dd>
                    )}
                    {policyLines.length > 0 && (
                      <dd>
                        <ul className="mt-1 list-disc pl-5 text-stone-600">
                          {policyLines.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                        <p className="mt-1 text-xs text-stone-500">
                          Phí hủy chỉ tính trên tiền cọc; khoản thanh toán thêm
                          được hoàn đủ. Nếu studio hủy, bạn được hoàn 100%.
                        </p>
                      </dd>
                    )}
                  </div>
                )}
              </dl>
            </section>
          )}
          {!["PENDING_DEPOSIT", "EXPIRED"].includes(booking.status) && (
            <section className={panelClass}>
              <AdminWorkspaceSection
                id={booking.id}
                mode="customer"
                version={booking.status}
                title="Ảnh & trao đổi"
                description="Chọn ảnh để hậu kỳ, xem ảnh bàn giao, yêu cầu chỉnh sửa và nhắn tin với studio."
              />
            </section>
          )}
          <section className={panelClass}>
            <h2 className="text-lg font-medium">Lịch sử trạng thái</h2>
            <ol className="mt-4 space-y-4 border-l border-stone-200 pl-5 text-sm">
              {booking.history.map((entry) => (
                <li
                  key={entry.id}
                  className="relative before:absolute before:-left-[25px] before:top-1.5 before:size-2 before:rounded-full before:bg-amber-700"
                >
                  <p className="font-medium">
                    {bookingStatusLabels[entry.toStatus] ?? entry.toStatus}
                  </p>
                  <p className="mt-1 text-stone-500">
                    {formatVietnamDateTime(entry.createdAt)}
                    {entry.reason ? ` · ${entry.reason}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </div>
  );
}
