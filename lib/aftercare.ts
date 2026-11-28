import { api } from "@/lib/api";

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";
export type SupportStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type SupportCategory =
  | "GENERAL"
  | "BOOKING"
  | "PAYMENT"
  | "PHOTOS"
  | "COMPLAINT"
  | "OTHER";
export type Page<T> = { rows: T[]; total: number };

export type BookingReview = {
  id: string;
  bookingId: string;
  customerId: string;
  rating: number;
  title: string | null;
  body: string;
  status: ReviewStatus;
  adminResponse: string | null;
  createdAt: string;
  reviewedAt: string | null;
  booking: {
    id: string;
    code: string | null;
    packageNameSnapshot: string | null;
    startAt: string;
  };
  customer?: { id: string; name: string; email: string };
  events?: {
    id: string;
    action: string;
    detail: string | null;
    createdAt: string;
    actor: { name: string };
  }[];
};

export type PublicReview = Pick<
  BookingReview,
  "id" | "rating" | "title" | "body" | "adminResponse" | "createdAt"
> & {
  customer: { name: string };
  booking: { packageNameSnapshot: string | null };
};

export type SupportMessage = {
  id: string;
  body: string;
  internal: boolean;
  createdAt: string;
  author: { id: string; name: string; role: string };
};

export type SupportTicket = {
  id: string;
  code: string;
  customerId: string;
  bookingId: string | null;
  subject: string;
  category: SupportCategory;
  status: SupportStatus;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  booking?: { id: string; code: string | null } | null;
  customer?: { id: string; name: string; email: string };
  messages?: SupportMessage[];
  events?: {
    id: string;
    action: string;
    detail: string | null;
    createdAt: string;
    actor: { name: string };
  }[];
  _count?: { messages: number };
};

export const reviewStatusLabels: Record<ReviewStatus, string> = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};
export const supportStatusLabels: Record<SupportStatus, string> = {
  OPEN: "Mới",
  IN_PROGRESS: "Đang xử lý",
  RESOLVED: "Đã giải quyết",
  CLOSED: "Đã đóng",
};
export const supportCategoryLabels: Record<SupportCategory, string> = {
  GENERAL: "Tư vấn chung",
  BOOKING: "Lịch chụp",
  PAYMENT: "Thanh toán",
  PHOTOS: "Ảnh & bàn giao",
  COMPLAINT: "Khiếu nại",
  OTHER: "Khác",
};

export const aftercareApi = {
  myReviews: (bookingId: string) =>
    api<Page<BookingReview>>(
      `/me/reviews?bookingId=${encodeURIComponent(bookingId)}`,
    ),
  createReview: (body: {
    bookingId: string;
    rating: number;
    title?: string;
    body: string;
  }) =>
    api<BookingReview>("/me/reviews", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  myTickets: (query = "page=1&perPage=20") =>
    api<Page<SupportTicket>>(`/me/support?${query}`),
  createTicket: (body: {
    bookingId?: string;
    subject: string;
    category: SupportCategory;
    body: string;
  }) =>
    api<SupportTicket>("/me/support", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  ticket: (id: string, admin = false) =>
    api<SupportTicket>(`${admin ? "/admin" : "/me"}/support/${id}`),
  reply: (id: string, body: string, admin = false, internal = false) =>
    api<SupportTicket>(`${admin ? "/admin" : "/me"}/support/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ body, ...(admin ? { internal } : {}) }),
    }),
  updateTicket: (
    id: string,
    body: { status?: SupportStatus; category?: SupportCategory },
  ) =>
    api<SupportTicket>(`/admin/support/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  review: (id: string) => api<BookingReview>(`/admin/reviews/${id}`),
  moderate: (
    id: string,
    body: { status: ReviewStatus; adminResponse?: string },
  ) =>
    api<BookingReview>(`/admin/reviews/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
};
