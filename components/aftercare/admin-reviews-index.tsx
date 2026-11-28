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
import { reviewStatusLabels, type BookingReview } from "@/lib/aftercare";
import { formatVietnamDateTime } from "@/lib/customer-bookings";

export function AdminReviewsIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error } = useAdminTableData<BookingReview>(
    "/admin/reviews",
    query,
  );
  const columns = useMemo<ColumnDef<BookingReview>[]>(
    () => [
      {
        id: "customer",
        header: "Khách hàng",
        enableSorting: false,
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{row.original.customer?.name}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.customer?.email}
            </p>
          </div>
        ),
      },
      {
        id: "booking",
        header: "Buổi chụp",
        enableSorting: false,
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.booking.code}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.booking.packageNameSnapshot}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "rating",
        header: "Sao",
        cell: ({ row }) => (
          <span
            aria-label={`${row.original.rating} trên 5 sao`}
            className="whitespace-nowrap text-amber-600"
          >
            {"★".repeat(row.original.rating)}
            {"☆".repeat(5 - row.original.rating)}
          </span>
        ),
      },
      {
        id: "body",
        header: "Nội dung",
        enableSorting: false,
        cell: ({ row }) => (
          <p className="max-w-72 truncate" title={row.original.body}>
            {row.original.body}
          </p>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline">
            {reviewStatusLabels[row.original.status]}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày gửi",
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
                label: "Xem và duyệt",
                icon: Eye,
                href: `/admin/reviews/${row.original.id}`,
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
        title="Đánh giá"
        description="Duyệt và phản hồi đánh giá từ các buổi chụp đã hoàn tất."
      />
      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm mã đơn, khách hàng hoặc nội dung..."
        filterOptions={Object.entries(reviewStatusLabels).map(
          ([value, label]) => ({ value, label }),
        )}
        emptyMessage="Chưa có đánh giá nào."
        onRowClick={(review) => router.push(`/admin/reviews/${review.id}`)}
      />
    </div>
  );
}
