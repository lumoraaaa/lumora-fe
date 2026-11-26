"use client";

import type { ReactNode } from "react";
import {
  AlertTriangle,
  Clock3,
  Inbox,
  Lock,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { shootLabels, type ShootStatus } from "@/lib/shoots";
import { deadlineState, formatDate } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Page title block used by every workspace screen. */
export function WorkspaceHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-[#ded3bf]/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8e6126]">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
        {description && (
          <div className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {description}
          </div>
        )}
        {children}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}

export function LoadingState({
  variant = "page",
  label = "Đang tải dữ liệu",
}: {
  variant?: "page" | "cards" | "list" | "grid";
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="space-y-4"
    >
      <span className="sr-only">{label}…</span>
      {variant === "page" && (
        <>
          <Skeleton className="h-10 w-72" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </>
      )}
      {variant === "cards" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      )}
      {variant === "list" &&
        Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      {variant === "grid" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      )}
    </div>
  );
}

export function StateBlock({
  icon: Icon = Inbox,
  title,
  description,
  action,
  tone = "neutral",
  compact = false,
}: {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: "neutral" | "danger";
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[20px] border border-dashed text-center",
        tone === "danger"
          ? "border-[#e6b8a8] bg-[#fdf3ef]"
          : "border-[#ded3bf] bg-[#fffaf0]/70",
        compact ? "px-5 py-8" : "px-6 py-14",
      )}
    >
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full",
          tone === "danger"
            ? "bg-[#f7ddd3] text-[#b42318]"
            : "bg-[#f3ecdc] text-[#8e6126]",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-4 font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
        {title}
      </p>
      {description && (
        <div className="mt-2 max-w-md text-sm text-muted-foreground">
          {description}
        </div>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert">
      <StateBlock
        icon={AlertTriangle}
        tone="danger"
        title="Không tải được dữ liệu"
        description={message}
        action={
          onRetry && (
            <Button variant="outline" onClick={onRetry}>
              <RefreshCw className="size-4" /> Thử lại
            </Button>
          )
        }
      />
    </div>
  );
}

export function PermissionState({ message }: { message?: string }) {
  return (
    <StateBlock
      icon={Lock}
      title="Bạn không có quyền xem mục này"
      description={
        message ??
        "Mục này chỉ dành cho người được phân công hoặc quản trị viên."
      }
    />
  );
}

const statusTone: Partial<Record<ShootStatus, string>> = {
  PENDING_DEPOSIT: "bg-[#f3ecdc] text-[#7d6b5c] border-[#ded3bf]",
  DEPOSIT_PAID: "bg-[#efe5cf] text-[#6d4a1d] border-[#d8c39a]",
  ASSIGNED: "bg-[#eef1f6] text-[#3b4a63] border-[#cfd8e6]",
  CONFIRMED: "bg-[#eef1f6] text-[#3b4a63] border-[#cfd8e6]",
  IN_PROGRESS: "bg-[#fff1dc] text-[#8a4b08] border-[#f1cf9b]",
  SHOT: "bg-[#f6ecdf] text-[#7a5220] border-[#e3c9a3]",
  PHOTO_SELECTION: "bg-[#f3e9f6] text-[#6b3d7a] border-[#dcc6e4]",
  EDITING: "bg-[#e9f1f8] text-[#245377] border-[#c4d8ea]",
  DELIVERED: "bg-[#e8f4ee] text-[#21613f] border-[#bfdccb]",
  COMPLETED: "bg-[#2f2117] text-[#f9f7f1] border-[#2f2117]",
  RESCHEDULE_REQUESTED: "bg-[#fff1dc] text-[#8a4b08] border-[#f1cf9b]",
  CANCELLED: "bg-[#fbeceb] text-[#9b2c22] border-[#efc5c0]",
  EXPIRED: "bg-[#f1efeb] text-[#7d7366] border-[#ddd6cb]",
};

export function StatusBadge({
  status,
  className,
  label,
}: {
  status: ShootStatus;
  className?: string;
  /** Overrides the staff wording, e.g. customer-facing labels. */
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        statusTone[status] ?? "bg-muted",
        className,
      )}
    >
      {label ?? shootLabels[status]}
    </span>
  );
}

export function DeadlineBadge({
  deliveryDueAt,
  status,
}: {
  deliveryDueAt: string | null;
  status: ShootStatus;
}) {
  const state = deadlineState(deliveryDueAt, status);
  if (!state || !deliveryDueAt) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        state === "overdue"
          ? "border-[#efc5c0] bg-[#fbeceb] text-[#9b2c22]"
          : state === "soon"
            ? "border-[#f1cf9b] bg-[#fff1dc] text-[#8a4b08]"
            : "border-[#ded3bf] bg-[#fffaf0] text-[#7d6b5c]",
      )}
    >
      <Clock3 className="size-3" aria-hidden />
      {state === "overdue" ? "Quá hạn" : "Hạn"} {formatDate(deliveryDueAt)}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
  tone?: "default" | "warning" | "danger";
}) {
  return (
    <div
      className={cn(
        "rounded-[18px] border bg-[#fffaf0] p-5",
        tone === "danger"
          ? "border-[#efc5c0]"
          : tone === "warning"
            ? "border-[#f1cf9b]"
            : "border-[#ded3bf]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          {label}
        </p>
        {Icon && <Icon className="size-4 text-[#ba9e69]" aria-hidden />}
      </div>
      <p className="mt-3 font-[family-name:var(--font-cormorant)] text-4xl font-semibold leading-none">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
