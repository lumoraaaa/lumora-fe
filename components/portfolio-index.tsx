"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, EyeOff, Pencil, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { Portfolio, portfolioPage, portfolioPath } from "@/lib/portfolio";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { PrivateArea } from "@/components/private-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const labels = { DRAFT: "Bản nháp", APPROVED: "Đã duyệt", HIDDEN: "Đã ẩn" };

export function PortfolioIndex({ mode }: { mode: "admin" | "staff" }) {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } = useAdminTableData<Portfolio>(
    portfolioPath(mode),
    query,
  );
  const [pending, setPending] = useState<{
    item: Portfolio;
    status?: Portfolio["status"];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const base = portfolioPage(mode);

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    try {
      if (pending.status) {
        await api(`${portfolioPath(mode)}/${pending.item.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: pending.status }),
        });
      } else {
        await api(`${portfolioPath(mode)}/${pending.item.id}`, {
          method: "DELETE",
        });
      }
      toast.success(
        pending.status ? "Đã cập nhật trạng thái bộ ảnh." : "Đã xóa bộ ảnh.",
      );
      setPending(null);
      refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Không thực hiện được thao tác.",
      );
    } finally {
      setBusy(false);
    }
  }

  const columns = useMemo<ColumnDef<Portfolio>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Bộ ảnh",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="size-12 overflow-hidden rounded-md bg-muted">
              {row.original.photos[0]?.url && (
                <Image
                  src={row.original.photos[0].url}
                  alt=""
                  width={48}
                  height={48}
                  unoptimized
                  className="size-full object-cover"
                />
              )}
            </div>
            <div>
              <p className="font-semibold">{row.original.title}</p>
              <p className="text-xs text-muted-foreground">
                /{row.original.slug}
              </p>
            </div>
          </div>
        ),
      },
      {
        id: "photographer",
        header: "Tác giả",
        cell: ({ row }) => row.original.photographer?.displayName ?? "Studio",
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge variant="outline">{labels[row.original.status]}</Badge>
        ),
      },
      {
        id: "photos",
        header: "Ảnh",
        cell: ({ row }) =>
          row.original.photoCount ??
          row.original.photos.filter((photo) => photo.status === "READY")
            .length,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <AdminRowActions
            actions={[
              {
                label: "Chỉnh sửa",
                icon: Pencil,
                href: `${base}/${row.original.id}/edit`,
              },
              ...(row.original.status === "APPROVED"
                ? [
                    {
                      label: "Xem công khai",
                      icon: Eye,
                      href: `/portfolio/${row.original.slug}`,
                    },
                  ]
                : []),
              ...(mode === "admin"
                ? [
                    ...(row.original.status !== "APPROVED"
                      ? [
                          {
                            label: "Duyệt",
                            icon: CheckCircle2,
                            onSelect: () =>
                              setPending({
                                item: row.original,
                                status: "APPROVED" as const,
                              }),
                          },
                        ]
                      : []),
                    ...(row.original.status !== "HIDDEN"
                      ? [
                          {
                            label: "Ẩn",
                            icon: EyeOff,
                            onSelect: () =>
                              setPending({
                                item: row.original,
                                status: "HIDDEN" as const,
                              }),
                          },
                        ]
                      : []),
                  ]
                : []),
              ...(mode === "admin" || row.original.status === "DRAFT"
                ? [
                    {
                      label: "Xóa",
                      icon: Trash2,
                      danger: true,
                      separator: true,
                      onSelect: () => setPending({ item: row.original }),
                    },
                  ]
                : []),
            ]}
          />
        ),
      },
    ],
    [mode, base],
  );

  const content = (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <AdminPageHeader
        title="Portfolio"
        description={
          mode === "admin"
            ? "Duyệt và quản lý bộ ảnh của studio, nhiếp ảnh gia."
            : "Quản lý bộ ảnh cá nhân. Bộ ảnh chỉ công khai sau khi được duyệt."
        }
        actions={
          <Button asChild>
            <Link href={`${base}/new`}>
              <Plus className="size-4" /> Thêm bộ ảnh
            </Link>
          </Button>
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
        searchPlaceholder="Tìm tên hoặc đường dẫn..."
        filterOptions={
          mode === "admin"
            ? Object.entries(labels).map(([value, label]) => ({ value, label }))
            : undefined
        }
        emptyMessage="Chưa có bộ ảnh nào. Hãy tạo bộ ảnh đầu tiên."
        onRowClick={(item) => router.push(`${base}/${item.id}/edit`)}
      />
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.status
            ? `Chuyển sang ${labels[pending.status]}?`
            : "Xóa bộ ảnh?"
        }
        description={
          pending?.status === "APPROVED"
            ? "Bộ ảnh và ảnh đã xác thực sẽ xuất hiện công khai."
            : "Thao tác này sẽ cập nhật nội dung hiển thị."
        }
        confirmLabel={pending?.status ? "Xác nhận" : "Xóa bộ ảnh"}
        busy={busy}
        onConfirm={confirm}
      />
    </div>
  );
  return mode === "staff" ? (
    <PrivateArea role="PHOTOGRAPHER" title="Portfolio của tôi">
      {content}
    </PrivateArea>
  ) : (
    content
  );
}
