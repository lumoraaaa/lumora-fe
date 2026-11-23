"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, vnd } from "@/lib/api";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import {
  bankOutcomeLabels,
  type BankTransaction,
  type Refund,
} from "@/lib/payments";

type PendingRefund = Refund & {
  payment: {
    id: string;
    kind: "DEPOSIT" | "FINAL";
    booking: { id: string; code: string | null; customerName: string };
  };
};

/** Work queue: refunds to pay out and bank movements SePay could not match. */
export function AdminPaymentReconciliation() {
  const [refunds, setRefunds] = useState<PendingRefund[]>([]);
  const [review, setReview] = useState<BankTransaction[]>([]);
  const [unmatched, setUnmatched] = useState<BankTransaction[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      api<{ rows: PendingRefund[] }>(
        "/admin/payments/refunds?status=PENDING&perPage=20",
        options,
      ),
      api<{ rows: BankTransaction[] }>(
        "/admin/payments/bank-transactions?outcome=NEEDS_REVIEW&perPage=10",
        options,
      ),
      api<{ rows: BankTransaction[] }>(
        "/admin/payments/bank-transactions?outcome=UNMATCHED&perPage=10",
        options,
      ),
    ])
      .then(([pending, needsReview, notMatched]) => {
        setRefunds(pending.rows);
        setReview(needsReview.rows);
        setUnmatched(notMatched.rows);
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được đối soát.",
          );
      });
    return () => controller.abort();
  }, []);

  if (error) return <p className="text-sm text-destructive">{error}</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Hoàn tiền chờ chuyển
            <Badge variant="secondary">{refunds.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {refunds.length === 0 && (
            <p className="text-muted-foreground">Không có khoản nào.</p>
          )}
          {refunds.map((refund) => (
            <Link
              key={refund.id}
              href={`/admin/payments/${refund.payment.id}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 hover:bg-muted"
            >
              <span>
                <span className="font-medium">
                  {refund.payment.booking.code ?? "—"}
                </span>{" "}
                · {refund.payment.booking.customerName}
                <span className="block text-xs text-muted-foreground">
                  {refund.transferCode} ·{" "}
                  {refund.recipientAccountNumber
                    ? `${refund.recipientBankCode} ${refund.recipientAccountNumber}`
                    : "chưa có tài khoản nhận"}{" "}
                  · {formatVietnamDateTime(refund.createdAt)}
                </span>
              </span>
              <span className="font-semibold">{vnd(refund.amountVnd)}</span>
            </Link>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Giao dịch ngân hàng cần xem
            <Badge variant="secondary">
              {review.length + unmatched.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {review.length + unmatched.length === 0 && (
            <p className="text-muted-foreground">
              Mọi giao dịch SePay đã khớp tự động.
            </p>
          )}
          {[...review, ...unmatched].map((row) => {
            const body = (
              <>
                <span>
                  <span className="font-medium">
                    {row.transferType === "in" ? "Tiền vào" : "Tiền ra"} ·{" "}
                    {bankOutcomeLabels[row.outcome]}
                  </span>
                  <span className="block break-all text-xs text-muted-foreground">
                    {row.content} · {row.referenceCode ?? row.providerTxnId}
                  </span>
                  {row.note && (
                    <span className="block text-xs">{row.note}</span>
                  )}
                </span>
                <span className="font-semibold">{vnd(row.amountVnd)}</span>
              </>
            );
            const className =
              "flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3";
            return row.paymentId ? (
              <Link
                key={row.id}
                href={`/admin/payments/${row.paymentId}`}
                className={`${className} hover:bg-muted`}
              >
                {body}
              </Link>
            ) : (
              <div key={row.id} className={className}>
                {body}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
