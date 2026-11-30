export type MemberRole = "ADMIN" | "PHOTOGRAPHER";
export type MemberStatus = "ACTIVE" | "INVITED" | "SUSPENDED";
export type MemberAuditAction =
  | "INVITED"
  | "INVITE_RESENT"
  | "INVITE_CANCELLED"
  | "ROLE_CHANGED"
  | "SUSPENDED"
  | "REACTIVATED"
  | "SESSIONS_REVOKED";

export type MemberRow = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: MemberRole;
  status: MemberStatus;
  createdAt: string;
  updatedAt: string;
  photographer: {
    id: string;
    displayName: string;
    isAvailable: boolean;
  } | null;
  lastActiveAt: string | null;
  activeSessions: number;
};

export type MemberList = {
  rows: MemberRow[];
  total: number;
  summary: {
    admins: number;
    photographers: number;
    invited: number;
    suspended: number;
  };
};

export type MemberSession = {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
};

export type MemberAuditEvent = {
  id: string;
  action: MemberAuditAction;
  detail: string | null;
  targetId: string | null;
  targetEmail: string;
  targetName: string;
  createdAt: string;
  actor: { id: string; name: string } | null;
};

export type MemberDetail = MemberRow & {
  sessions: MemberSession[];
  invite: { createdAt: string; expiresAt: string; expired: boolean } | null;
  events: MemberAuditEvent[];
  openBookings: number;
};

export type Audience = "GUEST" | "CUSTOMER" | "PHOTOGRAPHER" | "ADMIN";

export type RouteAccess = {
  method: string;
  path: string;
  kind: "PUBLIC" | "SIGNED_IN" | "ROLES";
  audiences: Audience[];
};

export type PermissionMatrix = {
  audiences: Audience[];
  modules: {
    key: string;
    routes: RouteAccess[];
    access: Record<Audience, number>;
  }[];
  totals: Record<Audience, number> & { routes: number };
};

export const memberRoleLabels: Record<MemberRole, string> = {
  ADMIN: "Quản trị viên",
  PHOTOGRAPHER: "Nhiếp ảnh gia",
};

export const memberRoleDescriptions: Record<MemberRole, string> = {
  ADMIN:
    "Toàn quyền vận hành studio: dịch vụ, lịch chụp, thanh toán, khách hàng, nội dung, tài chính, trợ lý AI và thành viên.",
  PHOTOGRAPHER:
    "Chỉ làm việc trên lịch chụp được giao, lịch cá nhân, hồ sơ, portfolio và media của chính mình.",
};

export const memberStatusLabels: Record<MemberStatus, string> = {
  ACTIVE: "Hoạt động",
  INVITED: "Chờ nhận lời mời",
  SUSPENDED: "Đã khoá",
};

export const audienceLabels: Record<Audience, string> = {
  GUEST: "Khách vãng lai",
  CUSTOMER: "Khách hàng",
  PHOTOGRAPHER: "Nhiếp ảnh gia",
  ADMIN: "Quản trị viên",
};

export const auditActionLabels: Record<MemberAuditAction, string> = {
  INVITED: "Gửi lời mời",
  INVITE_RESENT: "Gửi lại lời mời",
  INVITE_CANCELLED: "Huỷ lời mời",
  ROLE_CHANGED: "Đổi vai trò",
  SUSPENDED: "Khoá tài khoản",
  REACTIVATED: "Mở khoá tài khoản",
  SESSIONS_REVOKED: "Đăng xuất thiết bị",
};

/** Vietnamese names for the API modules shown in the permission matrix. */
export const moduleLabels: Record<string, string> = {
  account: "Tài khoản của tôi",
  "admin-availability": "Lịch trống (quản trị)",
  "admin-booking-reschedule": "Duyệt đổi lịch",
  "admin-customers": "Khách hàng (CRM)",
  "admin-dashboard": "Bảng điều khiển",
  "admin-finance": "Doanh thu",
  "admin-invoices": "Hoá đơn",
  "admin-payments": "Thanh toán (quản trị)",
  "admin-reviews": "Duyệt đánh giá",
  "admin-shoots": "Lịch chụp (quản trị)",
  "admin-support": "Hỗ trợ khách hàng",
  ai: "Trợ lý AI",
  "ai-admin": "Cấu hình trợ lý AI",
  "ai-knowledge": "Kho tri thức AI",
  "ai-playground": "Retrieval Playground",
  articles: "Bài viết công khai",
  "articles-admin": "Quản lý bài viết",
  auth: "Đăng nhập & xác thực",
  availability: "Lịch trống công khai",
  catalog: "Dịch vụ công khai",
  "catalog-admin": "Quản lý dịch vụ & gói",
  "customer-albums": "Album của khách",
  "customer-bookings": "Đặt lịch của khách",
  "customer-payments": "Thanh toán của khách",
  "customer-reviews": "Đánh giá của khách",
  "customer-support": "Yêu cầu hỗ trợ của khách",
  health: "Tình trạng hệ thống",
  "media-admin": "Thư viện media",
  "media-staff": "Media của nhiếp ảnh gia",
  members: "Thành viên & phân quyền",
  notifications: "Thông báo",
  "payment-banks": "Danh sách ngân hàng",
  "payment-sandbox": "Thanh toán thử",
  "payment-webhooks": "Webhook thanh toán",
  "photographer-payments": "QR thanh toán (nhiếp ảnh gia)",
  "photographer-workspace": "Workspace nhiếp ảnh gia",
  photographers: "Nhiếp ảnh gia",
  portfolio: "Portfolio công khai",
  "portfolio-admin": "Duyệt portfolio",
  "portfolio-staff": "Portfolio của nhiếp ảnh gia",
  "public-reviews": "Đánh giá công khai",
  "shoot-workspace": "Workspace buổi chụp",
  studio: "Thông tin studio",
};

export function moduleLabel(key: string) {
  return moduleLabels[key] ?? key.replace(/[-_]/g, " ");
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function relativeTime(value: string | null | undefined) {
  if (!value) return "Chưa đăng nhập";
  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return formatDateTime(value);
}

/** Short device label from a stored User-Agent. */
export function deviceLabel(userAgent: string | null) {
  if (!userAgent) return "Thiết bị không xác định";
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Chrome\//.test(userAgent)
      ? "Chrome"
      : /Firefox\//.test(userAgent)
        ? "Firefox"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : null;
  const os = /iPhone|iPad/.test(userAgent)
    ? "iOS"
    : /Android/.test(userAgent)
      ? "Android"
      : /Mac OS X/.test(userAgent)
        ? "macOS"
        : /Windows/.test(userAgent)
          ? "Windows"
          : /Linux/.test(userAgent)
            ? "Linux"
            : null;
  return [browser, os].filter(Boolean).join(" · ") || userAgent.slice(0, 40);
}
