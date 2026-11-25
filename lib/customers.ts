import { API_BASE, ApiError } from "@/lib/api";
import type { ShootStatus } from "@/lib/shoots";

export type CustomerStatus = "ACTIVE" | "INVITED" | "SUSPENDED";
export type CustomerSegment = "new" | "upcoming" | "repeat" | "inactive";

export type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: CustomerStatus;
  tags: string[];
  createdAt: string;
  bookings: number;
  completed: number;
  cancelled: number;
  lastBookingAt: string | null;
  nextBookingAt: string | null;
  paidVnd: number;
  refundedVnd: number;
  netPaidVnd: number;
};

export type CustomerList = {
  rows: CustomerRow[];
  total: number;
  page: number;
  perPage: number;
  summary: {
    total: number;
    active: number;
    suspended: number;
    newLast30Days: number;
    withUpcoming: number;
    repeatRate: number | null;
    netPaidVnd: number;
  };
  tags: { tag: string; count: number }[];
};

export type CustomerNote = {
  id: string;
  body: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  author: { id: string; name: string } | null;
};

export type CustomerDetail = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: CustomerStatus;
  tags: string[];
  createdAt: string;
  lastSignInAt: string | null;
  stats: CustomerRow & {
    averageOrderVnd: number | null;
    openBookings: number;
  };
  bookings: {
    id: string;
    code: string | null;
    status: ShootStatus;
    startAt: string;
    endAt: string;
    location: string;
    priceSnapshotVnd: number | null;
    packageNameSnapshot: string | null;
    deliveryDueAt: string | null;
    createdAt: string;
    photographer: { id: string; displayName: string };
    paidVnd: number;
    refundedVnd: number;
  }[];
  payments: {
    id: string;
    kind: "DEPOSIT" | "FINAL";
    method: "SANDBOX" | "CASH" | "BANK_TRANSFER" | "SEPAY";
    status: string;
    amountVnd: number;
    receivedVnd: number;
    createdAt: string;
    booking: { id: string; code: string | null };
    refunds: {
      id: string;
      amountVnd: number;
      status: "PENDING" | "COMPLETED";
      createdAt: string;
      completedAt: string | null;
    }[];
  }[];
  notes: CustomerNote[];
};

export const segmentLabels: Record<CustomerSegment, string> = {
  new: "Mới (30 ngày)",
  upcoming: "Có lịch sắp tới",
  repeat: "Khách quay lại",
  inactive: "Lâu chưa quay lại",
};

export const customerStatusLabels: Record<CustomerStatus, string> = {
  ACTIVE: "Hoạt động",
  INVITED: "Chưa kích hoạt",
  SUSPENDED: "Đã khóa",
};

/** Downloads the filtered customer list as CSV using the session cookie. */
export async function downloadCustomersCsv(query: URLSearchParams) {
  const response = await fetch(
    `${API_BASE}/admin/customers/export?${query.toString()}`,
    { credentials: "include" },
  );
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      body.message ?? "Không xuất được danh sách khách hàng.",
    );
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `khach-hang-lumora-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
