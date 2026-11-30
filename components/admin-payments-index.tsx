"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminRowActions } from "@/components/admin-row-actions";
import { AdminPaymentReconciliation } from "@/components/admin-payment-reconciliation";
import { Badge } from "@/components/ui/badge";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { vnd } from "@/lib/api";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  type Payment,
} from "@/lib/payments";

export function AdminPaymentsIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error } = useAdminTableData<Payment>(
    "/admin/payments",
    query,
  );
  const columns = useMemo<ColumnDef<Payment>[]>(
    () => [
      {
        id: "booking",
        header: "Đơn đặt lịch",
        enableSorting: false,
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{row.original.booking?.code ?? "—"}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.booking?.customerName}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "amountVnd",
        header: "Số tiền",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{vnd(row.original.amountVnd)}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.kind === "PREPAY"
                ? "Thanh toán ngay khi đặt"
                : "Thanh toán sau buổi chụp"}
            </p>
          </div>
        ),
      },
      {
        id: "method",
        header: "Phương thức",
        enableSorting: false,
        cell: ({ row }) => paymentMethodLabels[row.original.method],
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge variant="outline">
            {paymentStatusLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Thời gian",
        cell: ({ row }) => (
          <span className="whitespace-nowrap">
            {formatVietnamDateTime(row.original.createdAt)}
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
                label: "Xem giao dịch",
                icon: Eye,
                href: `/admin/payments/${row.original.id}`,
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
        title="Thanh toán"
        description="Theo dõi chuyển khoản QR sau buổi chụp và giao dịch cần đối soát."
      />
      <AdminMessage error={error} />
      <AdminPaymentReconciliation />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm mã đơn hoặc khách hàng..."
        filterOptions={Object.entries(paymentStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        emptyMessage="Chưa có khoản thanh toán nào."
        onRowClick={(payment) => router.push(`/admin/payments/${payment.id}`)}
      />
    </div>
  );
}
