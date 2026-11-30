/** PAY_NOW: pay the whole price by QR right after booking; PAY_LATER: after the shoot. */
export type PaymentOption = "PAY_NOW" | "PAY_LATER";

export const paymentOptionLabels: Record<PaymentOption, string> = {
  PAY_NOW: "Thanh toán ngay",
  PAY_LATER: "Thanh toán sau buổi chụp",
};

/** Minutes a PAY_NOW booking holds its slot while waiting for payment. */
export const PAYMENT_WINDOW_MINUTES = 30;

export type CustomerBookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "SHOT"
  | "PHOTO_SELECTION"
  | "EDITING"
  | "DELIVERED"
  | "COMPLETED"
  | "EXPIRED"
  | "RESCHEDULE_REQUESTED"
  | "CANCELLED";

export type CustomerBooking = {
  id: string;
  code: string;
  status: CustomerBookingStatus;
  packageId: string;
  packageNameSnapshot: string;
  priceSnapshotVnd: number;
  basePriceSnapshotVnd: number | null;
  paymentOption: PaymentOption;
  durationSnapshotMinutes: number;
  deliveredPhotoSnapshotCount: number;
  editedPhotoSnapshotCount: number;
  reschedulePolicySnapshot: string | null;
  rescheduleCutoffHoursSnapshot: number | null;
  cancellationPolicySnapshot: string | null;
  cancellationTiersSnapshot:
    | { minHoursBefore: number; refundPercent: number }[]
    | null;
  cancelledAt: string | null;
  cancelledBy: "CUSTOMER" | "STUDIO" | null;
  cancellationReason: string | null;
  cancellationRefundPercent: number | null;
  cancellationFeeVnd: number | null;
  cancellationRefundVnd: number | null;
  customerName: string;
  customerEmail: string;
  location: string;
  note: string | null;
  startAt: string;
  endAt: string;
  holdExpiresAt: string | null;
  createdAt: string;
  history: {
    id: string;
    fromStatus: CustomerBookingStatus | null;
    toStatus: CustomerBookingStatus;
    reason: string | null;
    createdAt: string;
  }[];
  addOns: {
    id: string;
    addOnId: string;
    nameSnapshot: string;
    priceSnapshotVnd: number;
  }[];
  rescheduleRequests: {
    id: string;
    previousStatus: CustomerBookingStatus;
    requestedStartAt: string;
    requestedEndAt: string;
    reason: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "CANCELLED";
    decisionReason: string | null;
    decidedAt: string | null;
    createdAt: string;
  }[];
};

export const bookingStatusLabels: Record<CustomerBookingStatus, string> = {
  PENDING_PAYMENT: "Chờ thanh toán",
  CONFIRMED: "Đã xác nhận",
  IN_PROGRESS: "Đang chụp",
  SHOT: "Đã chụp xong",
  PHOTO_SELECTION: "Chọn ảnh",
  EDITING: "Đang hậu kỳ",
  DELIVERED: "Đã bàn giao",
  COMPLETED: "Hoàn tất",
  EXPIRED: "Hết hạn thanh toán",
  RESCHEDULE_REQUESTED: "Đang yêu cầu đổi lịch",
  CANCELLED: "Đã hủy",
};

/** e.g. "Thứ Tư, 25/11/2026 · 20:41" in Vietnam time. */
export function formatVietnamDateTime(value: string) {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
  const time = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
  return `${day} · ${time}`;
}

export function formatVietnamTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
  }).format(new Date(value));
}
