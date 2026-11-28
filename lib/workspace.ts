import { api } from "@/lib/api";
import type { ShootStatus } from "@/lib/shoots";

export type Audience = "ADMIN" | "PHOTOGRAPHER" | "CUSTOMER";
export type WorkspaceMode = "staff" | "admin" | "customer";

export type WorkspaceOverview = {
  id: string;
  code: string | null;
  status: ShootStatus;
  viewerRole: Audience;
  customerName: string;
  customerEmail?: string | null;
  location: string;
  note: string | null;
  startAt: string;
  endAt: string;
  brief: string | null;
  packageName: string | null;
  photographer: { id: string; displayName: string };
  deliveryDueAt: string | null;
  deliveryDays: number | null;
  deliveredAt: string | null;
  selectionSubmittedAt: string | null;
  selectionNote: string | null;
  customerApprovedAt: string | null;
  selectionLimit: number | null;
  deliveredPhotoCount: number | null;
  counts: {
    previews: number;
    selected: number;
    finals: number;
    openRevisions: number;
    checklistTotal: number;
    checklistDone: number;
    messages: number;
  };
  permissions: {
    editBrief: boolean;
    manageChecklist: boolean;
    viewActivity: boolean;
    internalMessages: boolean;
    sendMessage: boolean;
    selectPhotos: boolean;
    requestRevision: boolean;
    approveDelivery: boolean;
  };
};

export type WorkspacePhoto = {
  id: string;
  kind: "PREVIEW" | "FINAL";
  originalName: string;
  contentType: string;
  sizeBytes: number;
  selected: boolean;
  revisionNote: string | null;
  revisionRequestedAt: string | null;
  revisionDoneAt: string | null;
  createdAt: string;
  url: string;
};

export type ChecklistStage = "PREPARE" | "SHOOT" | "POST" | "DELIVERY";
export type ChecklistItem = {
  id: string;
  title: string;
  stage: ChecklistStage;
  isDone: boolean;
  doneAt: string | null;
  sortOrder: number;
};

export type ShootMessage = {
  id: string;
  body: string;
  internal: boolean;
  createdAt: string;
  mine: boolean;
  author: { name: string; role: Audience };
};

export type ActivityEntry = {
  id: string;
  kind: "ACTIVITY" | "STATUS";
  type: string;
  fromStatus?: ShootStatus | null;
  message: string;
  actor: { name: string; role: Audience } | null;
  createdAt: string;
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  bookingId: string | null;
  readAt: string | null;
  createdAt: string;
};

export type DashboardBooking = {
  id: string;
  code: string | null;
  status: ShootStatus;
  customerName: string;
  location: string;
  startAt: string;
  endAt: string;
  deliveryDueAt: string | null;
  selectionSubmittedAt: string | null;
  packageNameSnapshot: string | null;
  package: { name: string } | null;
};

export type DashboardAction = DashboardBooking & {
  action:
    | "START_SHOOT"
    | "MARK_SHOT"
    | "UPLOAD_PREVIEWS"
    | "SEND_SELECTION"
    | "START_EDITING"
    | "RESOLVE_REVISIONS"
    | "UPLOAD_FINALS"
    | "DELIVER";
  previews: number;
  finals: number;
  revisions: number;
};

export type PhotographerStats = {
  completedTotal: number;
  completedThisMonth: number;
  shotsThisMonth: number;
  deliveredLast90Days: number;
  onTimeRate: number | null;
  averageTurnaroundDays: number | null;
  revisionRate: number | null;
};

export type StaffDashboardV2 = {
  profile: {
    id: string;
    displayName: string;
    isAvailable: boolean;
    maxShootsPerDay: number;
  };
  today: DashboardBooking[];
  week: DashboardBooking[];
  actions: DashboardAction[];
  deadlines: { overdue: DashboardBooking[]; dueSoon: DashboardBooking[] };
  pipeline: Partial<Record<ShootStatus, number>>;
  stats: PhotographerStats;
  recentMessages: number;
};

export const actionLabels: Record<DashboardAction["action"], string> = {
  START_SHOOT: "Bắt đầu buổi chụp",
  MARK_SHOT: "Đánh dấu đã chụp xong",
  UPLOAD_PREVIEWS: "Tải ảnh preview",
  SEND_SELECTION: "Gửi khách chọn ảnh",
  START_EDITING: "Khách đã chọn — bắt đầu hậu kỳ",
  RESOLVE_REVISIONS: "Xử lý yêu cầu chỉnh sửa",
  UPLOAD_FINALS: "Tải ảnh thành phẩm",
  DELIVER: "Bàn giao cho khách",
};

export const stageLabels: Record<ChecklistStage, string> = {
  PREPARE: "Chuẩn bị",
  SHOOT: "Buổi chụp",
  POST: "Hậu kỳ",
  DELIVERY: "Bàn giao",
};

export const workspaceApi = {
  overview: (id: string) => api<WorkspaceOverview>(`/shoots/${id}`),
  photos: (id: string) => api<WorkspacePhoto[]>(`/shoots/${id}/photos`),
  downloadPhoto: (id: string, photoId: string) =>
    api<{ url: string; expiresInSeconds: number }>(
      `/shoots/${id}/photos/${photoId}/download`,
    ),
  checklist: (id: string) => api<ChecklistItem[]>(`/shoots/${id}/checklist`),
  messages: (id: string) => api<ShootMessage[]>(`/shoots/${id}/messages`),
  activity: (id: string) => api<ActivityEntry[]>(`/shoots/${id}/activity`),
  updateBrief: (id: string, brief: string) =>
    api<{ brief: string | null }>(`/shoots/${id}/brief`, {
      method: "PATCH",
      body: JSON.stringify({ brief }),
    }),
  applyTemplate: (id: string) =>
    api<ChecklistItem[]>(`/shoots/${id}/checklist/template`, {
      method: "POST",
    }),
  addChecklist: (id: string, title: string, stage: ChecklistStage) =>
    api<ChecklistItem[]>(`/shoots/${id}/checklist`, {
      method: "POST",
      body: JSON.stringify({ title, stage }),
    }),
  updateChecklist: (
    id: string,
    itemId: string,
    body: Partial<Pick<ChecklistItem, "title" | "isDone" | "stage">>,
  ) =>
    api<ChecklistItem[]>(`/shoots/${id}/checklist/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  removeChecklist: (id: string, itemId: string) =>
    api<ChecklistItem[]>(`/shoots/${id}/checklist/${itemId}`, {
      method: "DELETE",
    }),
  postMessage: (id: string, body: string, internal: boolean) =>
    api<ShootMessage[]>(`/shoots/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ body, internal }),
    }),
  submitSelection: (id: string, photoIds: string[], note: string) =>
    api<WorkspaceOverview>(`/shoots/${id}/selection`, {
      method: "PUT",
      body: JSON.stringify({ photoIds, note }),
    }),
  requestRevision: (id: string, photoId: string, note: string) =>
    api<WorkspaceOverview>(`/shoots/${id}/photos/${photoId}/revision`, {
      method: "POST",
      body: JSON.stringify({ note }),
    }),
  approve: (id: string) =>
    api<WorkspaceOverview>(`/shoots/${id}/approve`, { method: "POST" }),
};

export const notificationsApi = {
  list: (unread = false) =>
    api<{ rows: NotificationItem[]; total: number; unread: number }>(
      `/me/notifications?perPage=20${unread ? "&unread=true" : ""}`,
    ),
  unread: () => api<{ unread: number }>("/me/notifications/unread-count"),
  read: (id: string) =>
    api<{ unread: number }>(`/me/notifications/${id}/read`, {
      method: "PATCH",
    }),
  readAll: () =>
    api<{ unread: number }>("/me/notifications/read-all", { method: "POST" }),
};

const VN = "Asia/Ho_Chi_Minh";

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: VN,
  }).format(new Date(value));
}

export function formatTime(value: string | Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: VN,
  }).format(new Date(value));
}

export function formatRelative(value: string | Date, now = new Date()) {
  const diff = new Date(value).getTime() - now.getTime();
  const abs = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat("vi", { numeric: "auto" });
  if (abs < 60_000) return "vừa xong";
  if (abs < 3_600_000) return rtf.format(Math.round(diff / 60_000), "minute");
  if (abs < 86_400_000) return rtf.format(Math.round(diff / 3_600_000), "hour");
  return rtf.format(Math.round(diff / 86_400_000), "day");
}

/** Local (Vietnam) calendar day key, e.g. 2026-11-25. */
export function dayKey(value: string | Date) {
  return new Date(new Date(value).getTime() + 7 * 3_600_000)
    .toISOString()
    .slice(0, 10);
}

export function deadlineState(
  deliveryDueAt: string | null,
  status: ShootStatus,
  now = new Date(),
): "overdue" | "soon" | "ok" | null {
  if (
    !deliveryDueAt ||
    !["SHOT", "PHOTO_SELECTION", "EDITING"].includes(status)
  )
    return null;
  const due = new Date(deliveryDueAt).getTime();
  if (due < now.getTime()) return "overdue";
  if (due - now.getTime() <= 2 * 86_400_000) return "soon";
  return "ok";
}

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}
