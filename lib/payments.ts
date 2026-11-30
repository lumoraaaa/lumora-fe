export type PaymentStatus =
  | "PENDING"
  | "SUCCEEDED"
  | "FAILED"
  | "EXPIRED"
  | "NEEDS_REVIEW"
  | "LATE_PAID"
  | "REFUND_PENDING"
  | "REFUNDED";

export type PaymentMethod = "SANDBOX" | "CASH" | "BANK_TRANSFER" | "SEPAY";

export type TransferInstructions = {
  bankCode: string;
  bankName?: string;
  accountNumber: string;
  accountName: string;
  amountVnd: number;
  content: string;
  qrImageUrl: string;
};

export type Refund = {
  id: string;
  status: "PENDING" | "COMPLETED";
  amountVnd: number;
  method: PaymentMethod;
  evidenceReference: string | null;
  reason: string;
  transferCode: string | null;
  recipientBankCode: string | null;
  recipientAccountNumber: string | null;
  recipientAccountName: string | null;
  completedAt: string | null;
  createdAt: string;
  transfer?: TransferInstructions | null;
};

export type BankTransaction = {
  id: string;
  providerTxnId: string;
  gateway: string | null;
  accountNumber: string | null;
  transactionDate: string | null;
  transferType: "in" | "out";
  amountVnd: number;
  code: string | null;
  content: string;
  referenceCode: string | null;
  outcome:
    | "MATCHED_PAYMENT"
    | "MATCHED_REFUND"
    | "NEEDS_REVIEW"
    | "UNMATCHED"
    | "IGNORED";
  note: string | null;
  paymentId: string | null;
  refundId: string | null;
  createdAt: string;
};

export type Payment = {
  id: string;
  bookingId: string;
  kind: "PREPAY" | "FINAL";
  method: PaymentMethod;
  status: PaymentStatus;
  amountVnd: number;
  receivedVnd: number;
  evidenceReference: string | null;
  providerReference?: string | null;
  checkoutExpiresAt: string | null;
  createdAt: string;
  provider?: "SEPAY" | "SANDBOX";
  transfer?: TransferInstructions | null;
  checkoutUrl?: string;
  qrDataUrl?: string;
  booking?: {
    id: string;
    code: string | null;
    customerName: string;
    status: string;
    priceSnapshotVnd?: number | null;
    paymentOption?: "PAY_NOW" | "PAY_LATER";
  };
  transactions?: {
    id: string;
    providerEventId: string;
    amountVnd: number;
    outcome: string;
    reason: string | null;
    createdAt: string;
  }[];
  refunds: Refund[];
  bankTransactions?: BankTransaction[];
};

export type PaymentSummary = {
  provider: "SEPAY" | "SANDBOX";
  payments: Payment[];
  remainingVnd: number;
};
export type PaymentCheckout = Payment & {
  checkoutUrl?: string;
  qrDataUrl?: string;
};

export type RefundAccount = {
  bankCode: string;
  accountNumber: string;
  accountName: string;
};

export type CancellationTier = {
  minHoursBefore: number;
  refundPercent: number;
};

export type CancellationQuote = {
  initiator: "CUSTOMER" | "STUDIO";
  allowed: boolean;
  blockedReason: string | null;
  hoursBefore: number;
  tier: CancellationTier | null;
  refundPercent: number;
  depositVnd: number;
  paidVnd: number;
  feeVnd: number;
  refundVnd: number;
  requiresRefundAccount: boolean;
  tiers: CancellationTier[];
  policyLines: string[];
};

export const refundStatusLabels: Record<Refund["status"], string> = {
  PENDING: "Đang chờ chuyển",
  COMPLETED: "Đã hoàn",
};

export const bankOutcomeLabels: Record<BankTransaction["outcome"], string> = {
  MATCHED_PAYMENT: "Khớp khoản thanh toán",
  MATCHED_REFUND: "Khớp khoản hoàn",
  NEEDS_REVIEW: "Cần đối soát",
  UNMATCHED: "Không khớp",
  IGNORED: "Bỏ qua",
};

export function describeTiers(tiers: CancellationTier[]) {
  const sorted = [...tiers].sort((a, b) => b.minHoursBefore - a.minHoursBefore);
  return sorted.map((tier, index) => {
    const upper = index > 0 ? sorted[index - 1].minHoursBefore : null;
    const when =
      upper === null
        ? `Hủy trước từ ${tier.minHoursBefore} giờ trở lên`
        : tier.minHoursBefore === 0
          ? `Hủy trong vòng ${upper} giờ trước buổi chụp`
          : `Hủy trước ${tier.minHoursBefore}–${upper} giờ`;
    return `${when}: hoàn ${tier.refundPercent}% số tiền đã thanh toán`;
  });
}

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

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  SANDBOX: "Sandbox",
  CASH: "Tiền mặt",
  BANK_TRANSFER: "Chuyển khoản",
  SEPAY: "Chuyển khoản (SePay)",
};
