import { api } from "@/lib/api";
import type { CustomerBookingStatus } from "@/lib/customer-bookings";

export type BookingGroup = "upcoming" | "production" | "done" | "closed";

export const bookingGroupLabels: Record<BookingGroup, string> = {
  upcoming: "Sắp tới",
  production: "Đang xử lý ảnh",
  done: "Hoàn tất",
  closed: "Đã hủy / hết hạn",
};

export type OverviewBooking = {
  id: string;
  code: string;
  status: CustomerBookingStatus;
  startAt: string;
  endAt: string;
  location: string;
  packageNameSnapshot: string | null;
  priceSnapshotVnd: number | null;
  paymentOption: "PAY_NOW" | "PAY_LATER";
  holdExpiresAt: string | null;
  selectionSubmittedAt: string | null;
  deliveryDueAt: string | null;
  photographer: { displayName: string };
};

export type AccountAction =
  | { type: "PAY_NOW"; booking: OverviewBooking }
  | { type: "REFUND_ACCOUNT"; booking: OverviewBooking; amountVnd: number }
  | { type: "SELECT_PHOTOS"; booking: OverviewBooking }
  | { type: "REVIEW_DELIVERY"; booking: OverviewBooking };

export type AccountOverview = {
  nextShoot: OverviewBooking | null;
  actions: AccountAction[];
  counts: Record<BookingGroup, number>;
  paidVnd: number;
};

export type AccountProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  emailNotifications: boolean;
  createdAt: string;
};

export type AccountSession = {
  id: string;
  device: string;
  ipAddress: string | null;
  signedInAt: string;
  lastActiveAt: string;
  expiresAt: string;
  current: boolean;
};

export const accountApi = {
  overview: () => api<AccountOverview>("/me/account/overview"),
  profile: () => api<AccountProfile>("/me/account"),
  update: (
    body: Partial<
      Pick<AccountProfile, "name" | "phone" | "emailNotifications">
    >,
  ) =>
    api<AccountProfile>("/me/account", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<{ ok: true; signedOutSessions: number }>("/me/account/password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  sessions: () => api<AccountSession[]>("/me/account/sessions"),
  revokeSession: (id: string) =>
    api<AccountSession[]>(`/me/account/sessions/${id}`, { method: "DELETE" }),
  revokeOthers: () =>
    api<AccountSession[]>("/me/account/sessions/revoke-others", {
      method: "POST",
    }),
};
