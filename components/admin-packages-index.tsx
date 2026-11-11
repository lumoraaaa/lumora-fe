"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Archive,
  CircleCheck,
  CircleMinus,
  Eye,
  FilePenLine,
  Pencil,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import type { Category, ServicePackage } from "@/lib/types";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const packageStatuses = [
  { value: "DRAFT", label: "Bản nháp" },
  { value: "PUBLISHED", label: "Công khai" },
  { value: "ARCHIVED", label: "Lưu trữ" },
];
const statusLabel = (status: ServicePackage["status"]) =>
  packageStatuses.find((item) => item.value === status)?.label ?? status;

export function AdminPackagesIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } =
    useAdminTableData<ServicePackage>("/admin/packages/table", query);
  const [categories, setCategories] = useState<Category[]>([]);
  const [viewing, setViewing] = useState<ServicePackage | null>(null);
  const [pending, setPending] = useState<{
    item: ServicePackage;
    status: ServicePackage["status"];
  } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<Category[]>("/admin/categories")
      .then(setCategories)
      .catch(() => {});
  }, []);
  const columns = useMemo<ColumnDef<ServicePackage>[]>(
    () => [
      {
        accessorKey: "slug",
        header: "Mã",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="font-medium text-slate-600">
            /{row.original.slug}
          </span>
        ),
      },
      {
        accessorKey: "name",
        header: "Gói chụp",
        cell: ({ row }) => (
          <p className="max-w-72 truncate font-semibold text-slate-900">
            {row.original.name}
          </p>
        ),
      },
      {
        id: "category",
        header: "Danh mục",
        enableSorting: false,
        cell: ({ row }) => row.original.category.name,
      },
      {
        accessorKey: "priceVnd",
        header: "Giá",
        cell: ({ row }) => (
          <span className="font-medium">{vnd(row.original.priceVnd)}</span>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge variant="outline" className="gap-1.5 border-slate-200 py-1">
            {row.original.status === "PUBLISHED" ? (
              <CircleCheck className="size-3.5 text-slate-500" />
            ) : (
              <CircleMinus className="size-3.5 text-slate-500" />
            )}
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-right">
            <AdminRowActions
              actions={[
                {
                  label: "Xem chi tiết",
                  icon: Eye,
                  onSelect: () => setViewing(row.original),
                },
                {
                  label: "Chỉnh sửa",
                  icon: Pencil,
                  href: `/admin/services/packages/${row.original.id}/edit`,
                },
                ...packageStatuses
                  .filter(({ value }) => value !== row.original.status)
                  .map(({ value, label }) => ({
                    label: `Chuyển sang ${label.toLowerCase()}`,
                    icon:
                      value === "ARCHIVED"
                        ? Archive
                        : value === "PUBLISHED"
                          ? CircleCheck
                          : FilePenLine,
                    danger: value === "ARCHIVED",
                    separator: value === "ARCHIVED",
                    onSelect: () =>
                      setPending({
                        item: row.original,
                        status: value as ServicePackage["status"],
                      }),
                  })),
              ]}
            />
          </div>
        ),
      },
    ],
    [],
  );

  async function changeStatus() {
    if (!pending) return;
    setBusy(true);
    try {
      await api(`/admin/packages/${pending.item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: pending.status }),
      });
      toast.success(
        `Đã chuyển gói sang ${statusLabel(pending.status).toLowerCase()}.`,
      );
      setPending(null);
      refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không đổi được trạng thái.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <AdminPageHeader
        title="Gói chụp"
        description="Quản lý giá và trạng thái các gói chụp."
        actions={
          <Button asChild>
            <Link href="/admin/services/packages/new">
              <Plus className="size-4" />
              Thêm gói chụp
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
        onRowClick={(item) =>
          router.push(`/admin/services/packages/${encodeURIComponent(item.id)}/edit`)
        }
        searchPlaceholder="Tìm tên, slug hoặc mô tả..."
        filterOptions={packageStatuses}
        additionalFilters={[
          {
            key: "category",
            label: "Danh mục",
            options: categories.map((item) => ({
              label: item.name,
              value: item.id,
            })),
          },
        ]}
      />
      <Dialog
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewing?.name}</DialogTitle>
            <DialogDescription>
              {viewing?.category.name} · {viewing && vnd(viewing.priceVnd)}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {viewing?.description || viewing?.summary || "Chưa có mô tả."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {viewing && statusLabel(viewing.status)}
            </Badge>
            <Badge variant="outline">{viewing?.durationMinutes} phút</Badge>
            <Badge variant="outline">
              {viewing?.deliveredPhotoCount} ảnh bàn giao
            </Badge>
          </div>
          {viewing && (
            <Button asChild variant="outline">
              <Link href={`/admin/services/packages/${viewing.id}/edit`}>
                Chỉnh sửa gói
              </Link>
            </Button>
          )}
        </DialogContent>
      </Dialog>
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title="Đổi trạng thái gói chụp?"
        description={
          pending
            ? `Gói “${pending.item.name}” sẽ chuyển sang ${statusLabel(pending.status).toLowerCase()}. Trạng thái này ảnh hưởng đến việc hiển thị trên website.`
            : ""
        }
        confirmLabel="Xác nhận"
        busy={busy}
        onConfirm={changeStatus}
      />
    </div>
  );
}
