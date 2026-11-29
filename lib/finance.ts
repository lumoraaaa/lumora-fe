export type RevenuePeriod = "7d" | "30d" | "90d";

export type RevenueEntry = {
  id: string;
  paymentId: string;
  bookingId: string;
  bookingCode: string | null;
  customerName: string;
  kind: "DEPOSIT" | "FINAL" | "REFUND";
  amountVnd: number;
  occurredAt: string;
};

export type RevenueReport = {
  period: { key: RevenuePeriod; startAt: string; endAt: string; previousStartAt: string; previousEndAt: string };
  summary: {
    netVnd: number; previousNetVnd: number; receiptsVnd: number;
    depositsVnd: number; finalPaymentsVnd: number; refundsVnd: number; events: number;
  };
  trend: { date: string; receiptsVnd: number; refundsVnd: number; netVnd: number }[];
  categories: { id: string | null; name: string; receiptsVnd: number; refundsVnd: number; netVnd: number }[];
  ledger: { rows: RevenueEntry[]; total: number };
};

export type Invoice = {
  id: string;
  number: string;
  bookingId: string;
  booking: { id: string; code: string | null; status: string };
  status: "ISSUED" | "VOID";
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  studioName: string;
  studioAddress: string | null;
  studioEmail: string | null;
  studioPhone: string | null;
  items: { name: string; amountVnd: number }[];
  totalVnd: number;
  receivedAtIssueVnd: number;
  currentNetPaidVnd?: number;
  issuedAt: string;
  voidedAt: string | null;
  voidReason: string | null;
};

export type InvoiceEligibleBooking = {
  id: string; code: string | null; customerName: string;
  packageName: string | null; priceVnd: number; paidVnd: number;
};
