export type PaymentStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "EXPIRED"
  | "NEEDS_REVIEW"
  | "LATE_PAID"
  | "REFUND_PENDING"
  | "REFUNDED";

export type Payment = {
  id: string;
  bookingId: string;
  kind: "DEPOSIT" | "FINAL";
  method: "SANDBOX" | "CASH" | "BANK_TRANSFER";
  status: PaymentStatus;
  amountVnd: number;
  receivedVnd: number;
  evidenceReference: string | null;
  checkoutExpiresAt: string | null;
  createdAt: string;
  booking?: {
    id: string;
    code: string | null;
    customerName: string;
    status: string;
    priceSnapshotVnd?: number | null;
  };
  transactions?: {
    id: string;
    providerEventId: string;
    amountVnd: number;
    outcome: string;
    reason: string | null;
    createdAt: string;
  }[];
  refunds: {
    id: string;
    amountVnd: number;
    method: string;
    evidenceReference: string;
    reason: string;
    createdAt: string;
  }[];
};

export type PaymentSummary = { payments: Payment[]; remainingVnd: number };
export type DepositCheckout = Payment & {
  checkoutUrl: string;
  qrDataUrl: string;
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  PENDING: "Chờ thanh toán",
  SUCCEEDED: "Đã nhận tiền",
  FAILED: "Thất bại",
  EXPIRED: "Hết hạn",
  NEEDS_REVIEW: "Cần đối soát",
  LATE_PAID: "Tiền đến muộn",
  REFUND_PENDING: "Chờ hoàn tiền",
  REFUNDED: "Đã hoàn tiền",
};

export const paymentMethodLabels: Record<Payment["method"], string> = {
  SANDBOX: "Sandbox",
  CASH: "Tiền mặt",
  BANK_TRANSFER: "Chuyển khoản",
};
