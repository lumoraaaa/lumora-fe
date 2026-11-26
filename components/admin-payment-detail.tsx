"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { RotateCcw, Wallet } from "lucide-react";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { api, vnd } from "@/lib/api";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import {
  bankOutcomeLabels,
  paymentMethodLabels,
  paymentStatusLabels,
  refundStatusLabels,
  type Payment,
  type Refund,
  type RefundAccount,
} from "@/lib/payments";
import { TransferInstructions } from "@/components/transfer-instructions";
import {
  emptyRefundAccount,
  isRefundAccountComplete,
  RefundAccountFields,
} from "@/components/refund-account-fields";

type PaymentDetail = Payment & { remainingVnd: number };

export function AdminPaymentDetail({ id }: { id: string }) {
  const [payment, setPayment] = useState<PaymentDetail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState<
    "final" | "refund" | "refund-request" | null
  >(null);
  const [completing, setCompleting] = useState<Refund | null>(null);
  const [account, setAccount] = useState<RefundAccount>(emptyRefundAccount);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"CASH" | "BANK_TRANSFER">(
    "BANK_TRANSFER",
  );
  const [reference, setReference] = useState("");
  const [reason, setReason] = useState("");
  const refresh = useCallback(async () => {
    try {
      setPayment(await api<PaymentDetail>(`/admin/payments/${id}`));
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không tải được thanh toán.",
      );
    }
  }, [id]);
  useEffect(() => {
    const controller = new AbortController();
    void api<PaymentDetail>(`/admin/payments/${id}`, {
      signal: controller.signal,
    })
      .then(setPayment)
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được thanh toán.",
          );
      });
    return () => controller.abort();
  }, [id]);

  const refundable = payment
    ? Math.max(
        0,
        payment.receivedVnd -
          payment.refunds.reduce((sum, refund) => sum + refund.amountVnd, 0),
      )
    : 0;
  const canRefund =
    !!payment &&
    refundable > 0 &&
    (["CANCELLED", "EXPIRED"].includes(payment.booking?.status ?? "") ||
      ["LATE_PAID", "NEEDS_REVIEW"].includes(payment.status));
  const canRecordFinal =
    !!payment &&
    payment.booking?.depositSnapshotVnd !== 0 &&
    payment.remainingVnd > 0 &&
    [
      "DEPOSIT_PAID",
      "CONFIRMED",
      "IN_PROGRESS",
      "SHOT",
      "PHOTO_SELECTION",
      "EDITING",
      "DELIVERED",
      "COMPLETED",
    ].includes(payment.booking?.status ?? "");

  function open(next: "final" | "refund" | "refund-request") {
    setAction(next);
    setAccount(emptyRefundAccount);
    setAmount(
      String(next === "final" ? (payment?.remainingVnd ?? 0) : refundable),
    );
    setMethod("BANK_TRANSFER");
    setReference("");
    setReason("");
    setError("");
  }

  async function submit() {
    if (!payment || !action || busy) return;
    const value = Number(amount);
    if (
      !Number.isInteger(value) ||
      value <= 0 ||
      (action !== "refund-request" && reference.trim().length < 2) ||
      (action !== "final" && reason.trim().length < 2)
    )
      return;
    setBusy(true);
    setError("");
    try {
      if (action === "refund-request") {
        await api(`/admin/payments/${payment.id}/refund-requests`, {
          method: "POST",
          body: JSON.stringify({
            amountVnd: value,
            reason: reason.trim(),
            ...(isRefundAccountComplete(account)
              ? { refundAccount: account }
              : {}),
          }),
        });
      } else {
        const path =
          action === "final"
            ? `/admin/payments/bookings/${payment.bookingId}/final`
            : `/admin/payments/${payment.id}/refunds`;
        await api(path, {
          method: "POST",
          body: JSON.stringify({
            amountVnd: value,
            method,
            evidenceReference: reference.trim(),
            ...(action === "refund" ? { reason: reason.trim() } : {}),
          }),
        });
      }
      toast.success(
        action === "final"
          ? "Đã ghi nhận khoản thanh toán."
          : action === "refund-request"
            ? "Đã tạo yêu cầu hoàn tiền."
            : "Đã ghi nhận hoàn tiền.",
      );
      setAction(null);
      await refresh();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không lưu được giao dịch.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function completeRefund() {
    if (!completing || busy || reference.trim().length < 2) return;
    setBusy(true);
    setError("");
    try {
      await api(`/admin/payments/refunds/${completing.id}/complete`, {
        method: "POST",
        body: JSON.stringify({
          method,
          evidenceReference: reference.trim(),
        }),
      });
      toast.success("Đã xác nhận hoàn tiền.");
      setCompleting(null);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không xác nhận được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <AdminPageHeader
        breadcrumbs={[{ label: "Thanh toán", href: "/admin/payments" }]}
        title={
          payment?.booking?.code
            ? `Thanh toán · ${payment.booking.code}`
            : "Chi tiết thanh toán"
        }
        description="Đối chiếu khoản đã nhận, chứng từ và tiền còn lại của đơn."
        badge={
          payment && (
            <Badge variant="outline">
              {paymentStatusLabels[payment.status]}
            </Badge>
          )
        }
        actions={
          canRecordFinal && (
            <Button onClick={() => open("final")}>Ghi nhận tiền còn lại</Button>
          )
        }
        moreActions={
          canRefund
            ? [
                {
                  label: "Tạo yêu cầu hoàn tiền",
                  icon: RotateCcw,
                  onSelect: () => open("refund-request"),
                },
                {
                  label: "Ghi nhận đã hoàn",
                  icon: Wallet,
                  danger: true,
                  separator: true,
                  onSelect: () => open("refund"),
                },
              ]
            : undefined
        }
      />
      <AdminMessage error={error} />
      {!payment && !error && (
        <Card className="p-6 text-sm text-muted-foreground">
          Đang tải giao dịch…
        </Card>
      )}
      {payment && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Số tiền yêu cầu
                </CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">
                {vnd(payment.amountVnd)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Đã nhận
                </CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">
                {vnd(payment.receivedVnd)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Còn lại của đơn
                </CardTitle>
              </CardHeader>
              <CardContent className="text-2xl font-semibold">
                {vnd(payment.remainingVnd)}
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Thông tin giao dịch</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Khách hàng</p>
                <p className="mt-1 font-medium">
                  {payment.booking?.customerName}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Đơn đặt lịch</p>
                <Link
                  href={`/admin/bookings/${payment.bookingId}`}
                  className="mt-1 inline-flex font-medium underline underline-offset-4"
                >
                  {payment.booking?.code ?? payment.bookingId}
                </Link>
              </div>
              <div>
                <p className="text-muted-foreground">Loại / phương thức</p>
                <p className="mt-1 font-medium">
                  {payment.kind === "DEPOSIT"
                    ? "Tiền cọc (đơn cũ)"
                    : "Thanh toán buổi chụp"}{" "}
                  · {paymentMethodLabels[payment.method]}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Trạng thái</p>
                <Badge className="mt-1" variant="outline">
                  {paymentStatusLabels[payment.status]}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Tạo lúc</p>
                <p className="mt-1 font-medium">
                  {formatVietnamDateTime(payment.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Chứng từ</p>
                <p className="mt-1 font-medium">
                  {payment.evidenceReference ?? "—"}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Lịch sử đối soát</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {payment.transactions?.length ? (
                payment.transactions.map((entry) => (
                  <div key={entry.id} className="rounded-lg border p-4">
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-medium">
                        {entry.outcome} · {vnd(entry.amountVnd)}
                      </p>
                      <p className="text-muted-foreground">
                        {formatVietnamDateTime(entry.createdAt)}
                      </p>
                    </div>
                    <p className="mt-1 break-all text-xs text-muted-foreground">
                      {entry.providerEventId}
                    </p>
                    {entry.reason && <p className="mt-2">{entry.reason}</p>}
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">
                  Chưa có sự kiện thanh toán.
                </p>
              )}
              {payment.refunds.map((refund) => (
                <div
                  key={refund.id}
                  className="space-y-3 rounded-lg border border-red-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">
                      Hoàn tiền · {vnd(refund.amountVnd)}{" "}
                      <Badge
                        variant={
                          refund.status === "PENDING" ? "secondary" : "outline"
                        }
                      >
                        {refundStatusLabels[refund.status]}
                      </Badge>
                    </p>
                    <p className="text-muted-foreground">
                      {formatVietnamDateTime(refund.createdAt)}
                    </p>
                  </div>
                  <p>{refund.reason}</p>
                  {refund.status === "COMPLETED" ? (
                    <p className="text-xs text-muted-foreground">
                      {paymentMethodLabels[refund.method]} · Chứng từ:{" "}
                      {refund.evidenceReference ?? "—"}
                      {refund.completedAt
                        ? ` · ${formatVietnamDateTime(refund.completedAt)}`
                        : ""}
                    </p>
                  ) : (
                    <>
                      {refund.transfer ? (
                        <TransferInstructions
                          transfer={refund.transfer}
                          title="Quét bằng app ngân hàng của tài khoản đã liên kết SePay"
                          note="Giữ nguyên nội dung chuyển khoản. SePay báo tiền ra có mã này thì khoản hoàn tự chuyển sang Đã hoàn."
                        />
                      ) : (
                        <p className="text-amber-700">
                          Đang chờ khách cung cấp tài khoản nhận hoàn tiền (mã{" "}
                          {refund.transferCode}).
                        </p>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCompleting(refund);
                          setMethod("BANK_TRANSFER");
                          setReference("");
                          setError("");
                        }}
                      >
                        Xác nhận đã chuyển thủ công
                      </Button>
                    </>
                  )}
                </div>
              ))}
              {payment.bankTransactions?.map((row) => (
                <div key={row.id} className="rounded-lg border p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-medium">
                      Ngân hàng{" "}
                      {row.transferType === "in" ? "báo có" : "báo nợ"} ·{" "}
                      {vnd(row.amountVnd)} · {bankOutcomeLabels[row.outcome]}
                    </p>
                    <p className="text-muted-foreground">
                      {row.transactionDate ??
                        formatVietnamDateTime(row.createdAt)}
                    </p>
                  </div>
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    SePay #{row.providerTxnId} · {row.gateway} ·{" "}
                    {row.referenceCode} · {row.content}
                  </p>
                  {row.note && <p className="mt-2">{row.note}</p>}
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
      <Dialog
        open={!!action}
        onOpenChange={(value) => {
          if (!value && !busy) setAction(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {action === "refund"
                ? "Ghi nhận khoản đã hoàn"
                : action === "refund-request"
                  ? "Tạo yêu cầu hoàn tiền"
                  : "Ghi nhận khoản thanh toán còn lại"}
            </DialogTitle>
            <DialogDescription>
              Giao dịch được lưu cùng chứng từ và người thực hiện. Hãy kiểm tra
              số tiền thực tế trước khi xác nhận.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="payment-amount">Số tiền (VND)</Label>
              <Input
                id="payment-amount"
                type="number"
                min={1}
                max={action === "final" ? payment?.remainingVnd : refundable}
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-2"
              />
            </div>
            {action !== "refund-request" && (
              <div>
                <Label htmlFor="payment-method">Phương thức</Label>
                <NativeSelect
                  id="payment-method"
                  value={method}
                  onChange={(event) =>
                    setMethod(event.target.value as "CASH" | "BANK_TRANSFER")
                  }
                  className="mt-2"
                >
                  <NativeSelectOption value="BANK_TRANSFER">
                    Chuyển khoản
                  </NativeSelectOption>
                  <NativeSelectOption value="CASH">Tiền mặt</NativeSelectOption>
                </NativeSelect>
              </div>
            )}
            {action !== "refund-request" && (
              <div>
                <Label htmlFor="payment-reference">
                  Mã chứng từ / tham chiếu
                </Label>
                <Input
                  id="payment-reference"
                  maxLength={200}
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  className="mt-2"
                />
              </div>
            )}
            {action === "refund-request" && (
              <RefundAccountFields
                idPrefix="admin-refund"
                value={account}
                onChange={setAccount}
              />
            )}
            {action !== "final" && (
              <div>
                <Label htmlFor="payment-reason">Lý do hoàn tiền</Label>
                <Textarea
                  id="payment-reason"
                  maxLength={500}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-2"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setAction(null)}
            >
              Đóng
            </Button>
            <Button
              variant={action === "final" ? "default" : "destructive"}
              disabled={
                busy ||
                !Number.isInteger(Number(amount)) ||
                Number(amount) <= 0 ||
                Number(amount) >
                  (action === "final"
                    ? (payment?.remainingVnd ?? 0)
                    : refundable) ||
                (action !== "refund-request" && reference.trim().length < 2) ||
                (action !== "final" && reason.trim().length < 2) ||
                (action === "refund-request" &&
                  (account.bankCode !== "" ||
                    account.accountNumber !== "" ||
                    account.accountName !== "") &&
                  !isRefundAccountComplete(account))
              }
              onClick={() => void submit()}
            >
              {busy ? "Đang lưu…" : "Xác nhận"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!completing}
        onOpenChange={(value) => {
          if (!value && !busy) setCompleting(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận đã hoàn tiền thủ công</DialogTitle>
            <DialogDescription>
              Chỉ dùng khi đã chuyển{" "}
              {completing ? vnd(completing.amountVnd) : ""} ngoài tài khoản liên
              kết SePay. Chuyển từ tài khoản liên kết với nội dung{" "}
              {completing?.transferCode} sẽ được xác nhận tự động.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="complete-method">Phương thức</Label>
              <NativeSelect
                id="complete-method"
                value={method}
                onChange={(event) =>
                  setMethod(event.target.value as "CASH" | "BANK_TRANSFER")
                }
                className="mt-2"
              >
                <NativeSelectOption value="BANK_TRANSFER">
                  Chuyển khoản
                </NativeSelectOption>
                <NativeSelectOption value="CASH">Tiền mặt</NativeSelectOption>
              </NativeSelect>
            </div>
            <div>
              <Label htmlFor="complete-reference">
                Mã giao dịch / chứng từ
              </Label>
              <Input
                id="complete-reference"
                maxLength={200}
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setCompleting(null)}
            >
              Đóng
            </Button>
            <Button
              disabled={busy || reference.trim().length < 2}
              onClick={() => void completeRefund()}
            >
              {busy ? "Đang lưu…" : "Xác nhận đã hoàn"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
