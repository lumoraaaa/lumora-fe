"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  CircleCheck,
  CircleMinus,
  Clock3,
  ShieldCheck,
} from "lucide-react";
import {
  memberRoleLabels,
  memberStatusLabels,
  type MemberRole,
  type MemberStatus,
} from "@/lib/members";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/admin/members", label: "Thành viên" },
  { href: "/admin/members/permissions", label: "Ma trận quyền" },
  { href: "/admin/members/activity", label: "Nhật ký thay đổi" },
] as const;

/** Sub-navigation shared by the members, permissions and activity screens. */
export function MembersTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Thành viên & phân quyền"
      className="flex gap-1 overflow-x-auto border-b border-slate-200"
    >
      {tabs.map((tab) => {
        const active =
          tab.href === "/admin/members"
            ? pathname === tab.href ||
              (pathname.startsWith("/admin/members/") &&
                !tabs.some(
                  (other) =>
                    other.href !== "/admin/members" &&
                    pathname.startsWith(other.href),
                ))
            : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-muted-foreground hover:text-slate-900",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MemberRoleBadge({ role }: { role: MemberRole }) {
  const Icon = role === "ADMIN" ? ShieldCheck : Camera;
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 py-1",
        role === "ADMIN"
          ? "border-indigo-200 bg-indigo-50 text-indigo-800"
          : "border-amber-200 bg-amber-50 text-amber-900",
      )}
    >
      <Icon className="size-3.5" />
      {memberRoleLabels[role]}
    </Badge>
  );
}

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const Icon =
    status === "ACTIVE"
      ? CircleCheck
      : status === "INVITED"
        ? Clock3
        : CircleMinus;
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 py-1",
        status === "SUSPENDED"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-slate-200",
      )}
    >
      <Icon
        className={cn(
          "size-3.5",
          status === "ACTIVE" ? "text-emerald-600" : "text-slate-500",
        )}
      />
      {memberStatusLabels[status]}
    </Badge>
  );
}

export function MemberAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700",
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}
