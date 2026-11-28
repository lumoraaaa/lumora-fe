"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Camera, Eye, MapPin, Plus } from "lucide-react";
import { vnd } from "@/lib/api";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import {
  shootLabels,
  type ShootBookingSummary,
  type ShootStatus,
} from "@/lib/shoots";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  weekday: "short",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
});

const statusTone: Record<ShootStatus, string> = {
  PENDING_DEPOSIT: "border-amber-200 bg-amber-50 text-amber-700",
  DEPOSIT_PAID: "border-sky-200 bg-sky-50 text-sky-700",
  CONFIRMED: "border-sky-200 bg-sky-50 text-sky-700",
  ASSIGNED: "border-sky-200 bg-sky-50 text-sky-700",
  IN_PROGRESS: "border-violet-200 bg-violet-50 text-violet-700",
  SHOT: "border-violet-200 bg-violet-50 text-violet-700",
  PHOTO_SELECTION: "border-violet-200 bg-violet-50 text-violet-700",
  EDITING: "border-violet-200 bg-violet-50 text-violet-700",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  RESCHEDULE_REQUESTED: "border-amber-200 bg-amber-50 text-amber-700",
  EXPIRED: "border-slate-200 bg-slate-50 text-slate-500",
  CANCELLED: "border-slate-200 bg-slate-50 text-slate-500",
};
const statusDot: Record<ShootStatus, string> = {
  PENDING_DEPOSIT: "bg-amber-500",
  DEPOSIT_PAID: "bg-sky-500",
  CONFIRMED: "bg-sky-500",
  ASSIGNED: "bg-sky-500",
  IN_PROGRESS: "bg-violet-500",
  SHOT: "bg-violet-500",
  PHOTO_SELECTION: "bg-violet-500",
  EDITING: "bg-violet-500",
  DELIVERED: "bg-emerald-500",
  COMPLETED: "bg-emerald-500",
  RESCHEDULE_REQUESTED: "bg-amber-500",
  EXPIRED: "bg-slate-400",
  CANCELLED: "bg-slate-400",
};

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");
}

function BookingCustomer({ item }: { item: ShootBookingSummary }) {
  return (
    <div className="flex min-w-[220px] items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
        {initials(item.customerName)}
      </span>
      <div className="min-w-0 space-y-1">
        <p className="max-w-[220px] truncate text-sm font-semibold leading-5 text-slate-900">
          {item.customerName}
        </p>
        <p className="max-w-[220px] truncate text-xs text-slate-500">
          <span className="font-mono text-[11px] tracking-tight">
            {item.code ?? `#${item.id.slice(0, 8)}`}
          </span>
          {item.customerPhone && <span> · {item.customerPhone}</span>}
        </p>
      </div>
    </div>
  );
}

function BookingService({ item }: { item: ShootBookingSummary }) {
  return (
    <div className="min-w-[190px] space-y-1">
      <p className="max-w-[260px] truncate text-sm font-medium leading-5 text-slate-900">
        {item.packageNameSnapshot ?? item.package?.name ?? "Buổi chụp riêng"}
      </p>
      <div className="flex max-w-[260px] items-center gap-1.5 text-xs text-slate-500">
        {item.priceSnapshotVnd !== null && (
          <span className="shrink-0 font-medium tabular-nums text-slate-700">
            {vnd(item.priceSnapshotVnd)}
          </span>
        )}
        {item.priceSnapshotVnd !== null && <span aria-hidden>·</span>}
        <MapPin className="size-3 shrink-0" aria-hidden />
        <span className="truncate" title={item.location}>
          {item.location}
        </span>
      </div>
    </div>
  );
}

function BookingSchedule({ item }: { item: ShootBookingSummary }) {
  return (
    <div className="min-w-[145px] space-y-1 whitespace-nowrap">
      <p className="text-sm font-medium leading-5 text-slate-900">
        {dateFormatter.format(new Date(item.startAt))}
      </p>
      <p className="text-xs tabular-nums text-slate-500">
        {timeFormatter.format(new Date(item.startAt))} –{" "}
        {timeFormatter.format(new Date(item.endAt))}
      </p>
    </div>
  );
}

export function ShootsIndex({ mode }: { mode: "staff" | "admin" }) {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const base = mode === "staff" ? "/staff/bookings" : "/admin/bookings";
  const { rows, total, loading, error } =
    useAdminTableData<ShootBookingSummary>(base, query);
  const columns = useMemo<ColumnDef<ShootBookingSummary>[]>(
    () => [
      {
        accessorKey: "customerName",
        header: "Khách hàng",
        cell: ({ row }) => <BookingCustomer item={row.original} />,
      },
      {
        id: "service",
        header: "Gói chụp & địa điểm",
        enableSorting: false,
        cell: ({ row }) => <BookingService item={row.original} />,
      },
      {
        accessorKey: "startAt",
        header: "Lịch chụp",
        cell: ({ row }) => <BookingSchedule item={row.original} />,
      },
      ...(mode === "admin"
        ? ([
            {
              id: "photographer",
              header: "Nhiếp ảnh gia",
              enableSorting: false,
              cell: ({ row }: { row: { original: ShootBookingSummary } }) => (
                <div className="flex min-w-[150px] items-center gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Camera className="size-4" aria-hidden />
                  </span>
                  <span className="max-w-[145px] truncate text-sm font-medium text-slate-700">
                    {row.original.photographer.displayName}
                  </span>
                </div>
              ),
            },
          ] as ColumnDef<ShootBookingSummary>[])
        : []),
      {
        accessorKey: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={`gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${statusTone[row.original.status]}`}
          >
            <span
              className={`size-1.5 rounded-full ${statusDot[row.original.status]}`}
              aria-hidden
            />
            {shootLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <AdminRowActions
            actions={[
              {
                label: "Xem chi tiết",
                icon: Eye,
                href: `${base}/${row.original.id}`,
              },
            ]}
          />
        ),
      },
    ],
    [mode, base],
  );
  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title={mode === "admin" ? "Lịch đặt chụp" : "Công việc của tôi"}
        description={
          mode === "admin"
            ? "Tạo và phân công buổi chụp cho nhiếp ảnh gia."
            : "Các buổi chụp đã được phân công và tiến độ bàn giao."
        }
        actions={
          mode === "admin" ? (
            <Button asChild>
              <Link href="/admin/bookings/new">
                <Plus className="size-4" /> Tạo lịch chụp
              </Link>
            </Button>
          ) : undefined
        }
      />
      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm khách hàng, địa điểm..."
        emptyMessage={
          mode === "admin"
            ? "Chưa có lịch chụp nào."
            : "Bạn chưa được phân công buổi chụp nào."
        }
        filterOptions={Object.entries(shootLabels).map(([value, label]) => ({
          value,
          label,
        }))}
        onRowClick={(item) => router.push(`${base}/${item.id}`)}
      />
    </div>
  );
}
