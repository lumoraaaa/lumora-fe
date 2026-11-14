"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Plus } from "lucide-react";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import {
  formatShootTime,
  shootLabels,
  type ShootBookingSummary,
} from "@/lib/shoots";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{row.original.customerName}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.package?.name ?? "Buổi chụp riêng"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "startAt",
        header: "Thời gian",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatShootTime(row.original.startAt)}
          </span>
        ),
      },
      { accessorKey: "location", header: "Địa điểm" },
      ...(mode === "admin"
        ? ([
            {
              id: "photographer",
              header: "Nhiếp ảnh gia",
              enableSorting: false,
              cell: ({ row }: { row: { original: ShootBookingSummary } }) =>
                row.original.photographer.displayName,
            },
          ] as ColumnDef<ShootBookingSummary>[])
        : []),
      {
        accessorKey: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline">{shootLabels[row.original.status]}</Badge>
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
                label: "Xem công việc",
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
    <div className="mx-auto max-w-[1440px] space-y-6">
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
