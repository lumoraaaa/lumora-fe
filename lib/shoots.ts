import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";

export type ShootStatus =
  | "PENDING_DEPOSIT"
  | "DEPOSIT_PAID"
  | "CONFIRMED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "SHOT"
  | "PHOTO_SELECTION"
  | "EDITING"
  | "DELIVERED"
  | "COMPLETED"
  | "EXPIRED"
  | "RESCHEDULE_REQUESTED"
  | "CANCELLED";
export type ShootPhoto = {
  id: string;
  originalName: string;
  kind: "PREVIEW" | "FINAL";
  contentType: string;
  sizeBytes: number;
  revisionNote: string | null;
  revisionDoneAt: string | null;
  createdAt: string;
};
export type ShootBooking = {
  id: string;
  code: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  priceSnapshotVnd: number | null;
  basePriceSnapshotVnd: number | null;
  depositSnapshotVnd: number | null;
  location: string;
  note: string | null;
  startAt: string;
  endAt: string;
  status: ShootStatus;
  photographer: Pick<Photographer, "id" | "displayName" | "userId">;
  createdBy?: { role: "ADMIN" | "CUSTOMER" | "PHOTOGRAPHER" };
  package: { id: string; name: string } | null;
  packageNameSnapshot: string | null;
  photos: ShootPhoto[];
  history: {
    id: string;
    fromStatus: ShootStatus | null;
    toStatus: ShootStatus;
    reason: string | null;
    createdAt: string;
  }[];
  rescheduleRequests: {
    id: string;
    previousStatus: ShootStatus;
    requestedStartAt: string;
    requestedEndAt: string;
    reason: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED" | "CANCELLED";
    decisionReason: string | null;
    createdAt: string;
  }[];
};
export type ShootBookingSummary = Omit<
  ShootBooking,
  "photos" | "history" | "rescheduleRequests"
>;
export type WeeklySlot = {
  id?: string;
  weekday: number;
  startMinute: number;
  endMinute: number;
};
export type TimeBlock = {
  id: string;
  kind: "PERSONAL" | "DAY_OFF";
  startAt: string;
  endAt: string;
  reason: string | null;
};
export type StaffSchedule = {
  slots: WeeklySlot[];
  blocks: TimeBlock[];
  bookings: {
    id: string;
    code: string | null;
    status: ShootStatus;
    customerName: string;
    location: string;
    startAt: string;
    endAt: string;
  }[];
  maxShootsPerDay: number;
  isAvailable: boolean;
};
export type StaffDashboard = {
  profile: Photographer;
  upcoming: number;
  active: number;
  delivered: number;
  next: ShootBookingSummary | null;
};

export const shootLabels: Record<ShootStatus, string> = {
  PENDING_DEPOSIT: "Chờ thanh toán cọc",
  DEPOSIT_PAID: "Đã thanh toán cọc",
  CONFIRMED: "Đã xác nhận",
  ASSIGNED: "Đã phân công",
  IN_PROGRESS: "Đang chụp",
  SHOT: "Đã chụp",
  PHOTO_SELECTION: "Chọn ảnh",
  EDITING: "Đang hậu kỳ",
  DELIVERED: "Đã bàn giao",
  COMPLETED: "Hoàn tất",
  EXPIRED: "Hết hạn giữ chỗ",
  RESCHEDULE_REQUESTED: "Yêu cầu đổi lịch",
  CANCELLED: "Đã hủy",
};
export const weekdayLabels = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];
export function formatShootTime(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(value));
}

export function parseVietnamDateTimeLocal(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))
    return new Date(Number.NaN);
  return new Date(`${value}+07:00`);
}

export async function uploadShootPhoto(
  bookingId: string,
  file: File,
  kind: "PREVIEW" | "FINAL",
) {
  if (file.size > 10 * 1024 * 1024) throw new Error("Ảnh phải nhỏ hơn 10 MB.");
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  )
    throw new Error("Chỉ nhận JPEG, PNG, WebP hoặc AVIF.");
  const { photoId, uploadUrl } = await api<{
    photoId: string;
    uploadUrl: string;
  }>(`/staff/bookings/${bookingId}/photos/upload-url`, {
    method: "POST",
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type,
      sizeBytes: file.size,
      kind,
    }),
  });
  const uploaded = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!uploaded.ok) throw new Error("Không tải được ảnh lên kho lưu trữ.");
  return api<ShootBooking>(
    `/staff/bookings/${bookingId}/photos/${photoId}/complete`,
    { method: "POST" },
  );
}
