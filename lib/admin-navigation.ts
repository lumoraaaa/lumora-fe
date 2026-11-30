import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BookOpen,
  Bot,
  CalendarDays,
  CalendarRange,
  Camera,
  ChartNoAxesCombined,
  ClipboardList,
  ContactRound,
  CreditCard,
  FileText,
  FlaskConical,
  GalleryHorizontal,
  Globe2,
  LayoutDashboard,
  MailCheck,
  LifeBuoy,
  Star,
  Images,
  Megaphone,
  Settings2,
  ShieldCheck,
  Sparkles,
  Tags,
  UsersRound,
  WalletCards,
  Workflow,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

export type StudioNavigationRole = "owner" | "staff" | "photographer";
export type NavigationStatus = "active" | "beta" | "planned";

export type NavigationItem = {
  title: string;
  icon: LucideIcon;
  href?: string;
  status: NavigationStatus;
  permissions: readonly StudioNavigationRole[];
  children?: readonly NavigationItem[];
  activePrefixes?: readonly string[];
  defaultQuery?: boolean;
  exact?: boolean;
};

export type NavigationGroup = {
  title: string;
  defaultOpen?: boolean;
  items: readonly NavigationItem[];
};

const owner = ["owner"] as const;
const ownerStaff = ["owner", "staff"] as const;
const everyone = ["owner", "staff", "photographer"] as const;

export const adminNavigation: readonly NavigationGroup[] = [
  {
    title: "Tổng quan",
    defaultOpen: true,
    items: [
      {
        title: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin",
        status: "active",
        permissions: owner,
        exact: true,
      },
      {
        title: "Không gian nhiếp ảnh gia",
        icon: Camera,
        href: "/staff",
        status: "active",
        permissions: ["photographer"],
        exact: true,
      },
      {
        title: "Hoạt động gần đây",
        icon: ChartNoAxesCombined,
        status: "planned",
        permissions: ownerStaff,
      },
    ],
  },
  {
    title: "Vận hành",
    defaultOpen: true,
    items: [
      {
        title: "Lịch đặt chụp",
        icon: CalendarRange,
        href: "/admin/bookings",
        status: "active",
        permissions: owner,
      },
      {
        title: "Xem trang đặt lịch",
        icon: CalendarDays,
        href: "/booking",
        status: "active",
        permissions: ownerStaff,
      },
      {
        title: "Khách hàng",
        icon: ContactRound,
        href: "/admin/customers",
        status: "active",
        permissions: owner,
      },
      {
        title: "Công việc của tôi",
        icon: ClipboardList,
        href: "/staff/bookings",
        status: "active",
        permissions: ["photographer"],
      },
      {
        title: "Lịch làm việc",
        icon: CalendarDays,
        href: "/staff/schedule",
        status: "active",
        permissions: ["photographer"],
      },
      {
        title: "Hồ sơ của tôi",
        icon: ContactRound,
        href: "/staff/profile",
        status: "active",
        permissions: ["photographer"],
      },
    ],
  },
  {
    title: "Dịch vụ",
    defaultOpen: true,
    items: [
      {
        title: "Gói chụp",
        icon: GalleryHorizontal,
        href: "/admin/services",
        status: "active",
        permissions: owner,
        activePrefixes: ["/admin/services/packages"],
        exact: true,
      },
      {
        title: "Danh mục",
        icon: Tags,
        href: "/admin/services/categories",
        status: "active",
        permissions: owner,
      },
      {
        title: "Ưu đãi",
        icon: Megaphone,
        status: "planned",
        permissions: ownerStaff,
      },
    ],
  },
  {
    title: "Nội dung",
    items: [
      {
        title: "Website Builder",
        icon: Globe2,
        href: "/admin/website-builder/home",
        status: "active",
        permissions: owner,
      },
      {
        title: "Xem website",
        icon: Globe2,
        href: "/",
        status: "active",
        permissions: everyone,
      },
      {
        title: "Portfolio",
        icon: GalleryHorizontal,
        href: "/admin/portfolio",
        status: "active",
        permissions: owner,
      },
      {
        title: "Media",
        icon: Images,
        href: "/admin/media",
        status: "active",
        permissions: owner,
      },
      {
        title: "Media của tôi",
        icon: Images,
        href: "/staff/media",
        status: "active",
        permissions: ["photographer"],
      },
      {
        title: "Portfolio của tôi",
        icon: GalleryHorizontal,
        href: "/staff/portfolio",
        status: "active",
        permissions: ["photographer"],
      },
      {
        title: "Bài viết",
        icon: FileText,
        href: "/admin/articles",
        status: "active",
        permissions: ownerStaff,
      },
    ],
  },
  {
    title: "Tài chính",
    items: [
      {
        title: "Thanh toán",
        icon: CreditCard,
        href: "/admin/payments",
        status: "active",
        permissions: owner,
      },
      {
        title: "Doanh thu",
        icon: WalletCards,
        href: "/admin/revenue",
        status: "active",
        permissions: owner,
      },
      {
        title: "Hóa đơn",
        icon: CreditCard,
        href: "/admin/invoices",
        status: "active",
        permissions: owner,
      },
    ],
  },
  {
    title: "Chăm sóc khách hàng",
    items: [
      {
        title: "Đánh giá",
        icon: Star,
        href: "/admin/reviews",
        status: "active",
        permissions: owner,
      },
      {
        title: "Hỗ trợ",
        icon: LifeBuoy,
        href: "/admin/support",
        status: "active",
        permissions: owner,
      },
    ],
  },
  {
    title: "AI & Tự động hóa",
    items: [
      {
        title: "Trợ lý AI",
        icon: Bot,
        href: "/admin/ai/settings",
        status: "active",
        permissions: owner,
        children: [
          {
            title: "Cấu hình",
            icon: Settings2,
            href: "/admin/ai/settings",
            status: "active",
            permissions: owner,
          },
          {
            title: "Kho tri thức",
            icon: BookOpen,
            href: "/admin/ai/knowledge",
            status: "active",
            permissions: owner,
          },
          {
            title: "Retrieval Playground",
            icon: FlaskConical,
            href: "/admin/ai/playground",
            status: "active",
            permissions: owner,
          },
          {
            title: "Giám sát tri thức",
            icon: Activity,
            href: "/admin/ai/monitoring",
            status: "active",
            permissions: owner,
          },
        ],
      },
      {
        title: "Gợi ý nội dung",
        icon: Sparkles,
        status: "planned",
        permissions: ownerStaff,
      },
      {
        title: "Nhắc lịch tự động",
        icon: MailCheck,
        status: "planned",
        permissions: ownerStaff,
      },
      {
        title: "Luồng công việc",
        icon: Workflow,
        status: "planned",
        permissions: ownerStaff,
      },
    ],
  },
  {
    title: "Quản trị",
    defaultOpen: true,
    items: [
      {
        title: "Nhiếp ảnh gia",
        icon: UsersRound,
        href: "/admin/photographers",
        status: "active",
        permissions: owner,
      },
      {
        title: "Thông tin studio",
        icon: Settings2,
        href: "/admin/settings",
        status: "active",
        permissions: owner,
      },
      {
        title: "Thành viên & phân quyền",
        icon: ShieldCheck,
        href: "/admin/members",
        status: "active",
        permissions: owner,
      },
    ],
  },
];

export function navigationRoleFromUser(
  role: UserRole,
): StudioNavigationRole | null {
  if (role === "ADMIN") return "owner";
  if (role === "PHOTOGRAPHER") return "photographer";
  return null;
}

function filterItem(
  item: NavigationItem,
  role: StudioNavigationRole,
): NavigationItem | null {
  if (!item.permissions.includes(role)) return null;
  const children = item.children
    ?.map((child) => filterItem(child, role))
    .filter((child): child is NavigationItem => child !== null);
  return { ...item, ...(children ? { children } : {}) };
}

export function navigationForRole(
  role: StudioNavigationRole,
): NavigationGroup[] {
  return adminNavigation
    .map((group) => ({
      ...group,
      items: group.items
        .map((item) => filterItem(item, role))
        .filter((item): item is NavigationItem => item !== null),
    }))
    .filter((group) => group.items.length > 0);
}

export function isNavigable(
  item: NavigationItem,
): item is NavigationItem & { href: string } {
  return item.status !== "planned" && !!item.href;
}

function pathMatches(pathname: string, target: string) {
  return (
    pathname === target || (target !== "/" && pathname.startsWith(`${target}/`))
  );
}

export function isNavigationItemActive(
  item: NavigationItem,
  pathname: string,
  search: string,
): boolean {
  if (!isNavigable(item)) return false;
  if (item.activePrefixes?.some((prefix) => pathMatches(pathname, prefix)))
    return true;
  const url = new URL(item.href, "http://lumora.local");
  if (
    item.exact
      ? pathname !== url.pathname
      : !pathMatches(pathname, url.pathname)
  )
    return false;
  if (!url.search) return true;
  if (pathname !== url.pathname) return false;
  const actual = new URLSearchParams(search);
  return [...url.searchParams].every(
    ([key, value]) =>
      actual.get(key) === value || (item.defaultQuery && !actual.has(key)),
  );
}

export function findActiveNavigationItem(
  groups: readonly NavigationGroup[],
  pathname: string,
  search: string,
): NavigationItem | null {
  for (const group of groups) {
    for (const item of group.items) {
      const child = item.children?.find((entry) =>
        isNavigationItemActive(entry, pathname, search),
      );
      if (child) return child;
      if (isNavigationItemActive(item, pathname, search)) return item;
    }
  }
  return null;
}

export function navigableItems(groups: readonly NavigationGroup[]) {
  return groups.flatMap((group) =>
    group.items.flatMap((item) =>
      [item, ...(item.children ?? [])].filter(isNavigable),
    ),
  );
}
