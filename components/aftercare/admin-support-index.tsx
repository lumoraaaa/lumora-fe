"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import {
  supportCategoryLabels,
  supportStatusLabels,
  type SupportTicket,
} from "@/lib/aftercare";
import { formatVietnamDateTime } from "@/lib/customer-bookings";

export function AdminSupportIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error } = useAdminTableData<SupportTicket>(
    "/admin/support",
    query,
  );
  const columns = useMemo<ColumnDef<SupportTicket>[]>(
    () => [
      {
        id: "code",
        header: "Yêu cầu",
        enableSorting: false,
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{row.original.code}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.customer?.name}
            </p>
          </div>
        ),
      },
      {
        id: "subject",
        header: "Tiêu đề",
        enableSorting: false,
        cell: ({ row }) => (
          <p
            className="max-w-80 truncate font-medium"
            title={row.original.subject}
          >
            {row.original.subject}
          </p>
        ),
      },
      {
        accessorKey: "category",
        header: "Chủ đề",
        enableSorting: false,
        cell: ({ row }) => supportCategoryLabels[row.original.category],
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline">
            {supportStatusLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Cập nhật",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatVietnamDateTime(row.original.updatedAt)}
          </span>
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
                label: "Xử lý yêu cầu",
                icon: Eye,
                href: `/admin/support/${row.original.id}`,
              },
            ]}
          />
        ),
      },
    ],
    [],
  );
  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Hỗ trợ khách hàng"
        description="Phân loại, trao đổi và xử lý các yêu cầu của khách."
      />
      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm mã, tiêu đề hoặc khách hàng..."
        filterOptions={Object.entries(supportStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        additionalFilters={[
          {
            key: "category",
            label: "Chủ đề",
            options: Object.entries(supportCategoryLabels).map(
              ([value, label]) => ({ value, label }),
            ),
          },
        ]}
        emptyMessage="Chưa có yêu cầu hỗ trợ nào."
        onRowClick={(ticket) => router.push(`/admin/support/${ticket.id}`)}
      />
    </div>
  );
}
