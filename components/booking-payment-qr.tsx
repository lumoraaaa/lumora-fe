"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import type { DepositCheckout } from "@/lib/payments";
import { TransferInstructions } from "@/components/transfer-instructions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PaymentQr = {
  provider: "SEPAY" | "SANDBOX";
  remainingVnd: number;
  payment: DepositCheckout | null;
};

export function BookingPaymentQr({
  bookingId,
  mode,
  status,
  allowPreShootQr = false,
}: {
  bookingId: string;
  mode: "admin" | "staff";
  status: string;
  allowPreShootQr?: boolean;
}) {
  const [data, setData] = useState<PaymentQr | null>(null);
  const [busy, setBusy] = useState(false);
  const url = `/${mode}/payments/bookings/${bookingId}/qr`;
  const refresh = useCallback(async () => {
    try {
      setData(await api<PaymentQr>(url));
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không tải được thanh toán.",
      );
    }
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();
    void api<PaymentQr>(url, { signal: controller.signal })
      .then(setData)
      .catch((cause) => {
        if (!controller.signal.aborted)
          toast.error(
            cause instanceof Error
              ? cause.message
              : "Không tải được thanh toán.",
          );
      });
    return () => controller.abort();
  }, [url]);
  useEffect(() => {
    if (data?.payment?.status !== "PENDING") return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [data?.payment?.status, refresh]);

  if (!data || (!data.remainingVnd && !data.payment)) return null;
  const payment = data.payment;
  const canOpen =
    (status === "SHOT" ||
      (mode === "admin" && status === "CONFIRMED" && allowPreShootQr)) &&
    data.remainingVnd > 0 &&
    (!payment ||
      !["PENDING", "NEEDS_REVIEW", "LATE_PAID"].includes(payment.status));

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {status === "CONFIRMED"
            ? "Thanh toán tại quầy"
            : "Thanh toán sau buổi chụp"}
        </CardTitle>
        <CardDescription>
          {data.remainingVnd > 0
            ? `Cần thu ${vnd(data.remainingVnd)} bằng chuyển khoản QR.`
            : "Đã nhận đủ tiền. Có thể tiếp tục xử lý ảnh."}
          {data.provider === "SANDBOX" &&
            " Môi trường hiện tại dùng QR thanh toán thử, không chuyển tiền thật."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {canOpen && (
          <Button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                setData(await api<PaymentQr>(url, { method: "POST" }));
                toast.success("Đã mở mã thanh toán cho khách.");
              } catch (cause) {
                toast.error(
                  cause instanceof Error ? cause.message : "Không mở được QR.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy
              ? "Đang mở…"
              : payment
                ? "Tạo mã QR mới"
                : data.provider === "SANDBOX"
                  ? "Bật QR thanh toán thử"
                  : "Bật QR cho khách chuyển khoản"}
          </Button>
        )}
        {status === "SHOT" && data.remainingVnd > 0 && !payment && (
          <p className="text-sm text-muted-foreground">
            Khách không cần thanh toán trước buổi chụp. Mở QR tại đây khi đã
            chụp xong.
          </p>
        )}
        {payment?.status === "PENDING" && payment.transfer && (
          <TransferInstructions
            transfer={payment.transfer}
            title="Khách quét QR để thanh toán toàn bộ"
            note="Giữ nguyên số tiền và nội dung chuyển khoản. Hệ thống tự xác nhận khi ngân hàng báo có."
          />
        )}
        {payment?.status === "PENDING" && payment.qrDataUrl && (
          <Image
            src={payment.qrDataUrl}
            alt="Mã QR thanh toán thử sau buổi chụp"
            width={200}
            height={200}
            unoptimized
            className="rounded-lg border"
          />
        )}
        {payment?.status === "PENDING" && payment.checkoutUrl && (
          <Button asChild variant="outline">
            <Link href={payment.checkoutUrl} target="_blank">
              Mở trang thanh toán thử
            </Link>
          </Button>
        )}
        {payment?.status === "PENDING" && (
          <p role="status" className="text-sm text-muted-foreground">
            Đang chờ xác nhận thanh toán; trạng thái tự cập nhật.
          </p>
        )}
        {payment?.status === "SUCCEEDED" && (
          <p role="status" className="text-sm font-medium text-emerald-700">
            Đã nhận {vnd(payment.receivedVnd)}.
          </p>
        )}
        {payment && ["NEEDS_REVIEW", "LATE_PAID"].includes(payment.status) && (
          <p role="alert" className="text-sm text-amber-700">
            Giao dịch cần admin đối soát trước khi tiếp tục.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
