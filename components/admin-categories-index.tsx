"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CircleCheck,
  CircleMinus,
  Eye,
  EyeOff,
  Pencil,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminCategoryDialog } from "@/components/admin-category-dialog";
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

export function AdminCategoriesIndex() {
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } = useAdminTableData<Category>(
    "/admin/categories/table",
    query,
  );
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [viewing, setViewing] = useState<Category | null>(null);
  const [pending, setPending] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const columns = useMemo<ColumnDef<Category>[]>(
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
        header: "Danh mục",
        cell: ({ row }) => (
          <p className="font-semibold text-slate-900">{row.original.name}</p>
        ),
      },
      { accessorKey: "sortOrder", header: "Thứ tự" },
      {
        id: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline" className="gap-1.5 border-slate-200 py-1">
            {row.original.isActive ? (
              <CircleCheck className="size-3.5 text-slate-500" />
            ) : (
              <CircleMinus className="size-3.5 text-slate-500" />
            )}
            {row.original.isActive ? "Đang hiển thị" : "Đã ẩn"}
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
                  onSelect: () => {
                    setEditing(row.original);
                    setEditorOpen(true);
                  },
                },
                {
                  label: row.original.isActive
                    ? "Ẩn danh mục"
                    : "Hiển thị danh mục",
                  icon: row.original.isActive ? EyeOff : Eye,
                  danger: row.original.isActive,
                  separator: true,
                  onSelect: () => setPending(row.original),
                },
              ]}
            />
          </div>
        ),
      },
    ],
    [],
  );

  async function toggle() {
    if (!pending) return;
    setBusy(true);
    try {
      await api(`/admin/categories/${pending.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !pending.isActive }),
      });
      toast.success(
        pending.isActive ? "Đã ẩn danh mục." : "Đã hiển thị danh mục.",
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
        title="Danh mục"
        description="Quản lý nhóm dịch vụ hiển thị trên website."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            <Plus className="size-4" />
            Thêm danh mục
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
        onRowClick={(category) => {
          setEditing(category);
          setEditorOpen(true);
        }}
        searchPlaceholder="Tìm tên hoặc slug danh mục..."
        filterOptions={[
          { label: "Đang hiển thị", value: "active" },
          { label: "Đã ẩn", value: "inactive" },
        ]}
      />
      <AdminCategoryDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        category={editing}
        onSaved={refresh}
      />
      <Dialog
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewing?.name}</DialogTitle>
            <DialogDescription>/{viewing?.slug}</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {viewing?.description || "Chưa có mô tả."}
          </p>
          <div className="flex gap-3 text-sm">
            <Badge variant="outline">Thứ tự {viewing?.sortOrder}</Badge>
            <Badge variant="secondary">
              {viewing?.isActive ? "Đang hiển thị" : "Đã ẩn"}
            </Badge>
          </div>
        </DialogContent>
      </Dialog>
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending?.isActive ? "Ẩn danh mục?" : "Hiển thị danh mục?"}
        description={
          pending?.isActive
            ? "Danh mục sẽ biến mất khỏi website. Những gói đã công khai trong danh mục này cũng không hiển thị."
            : "Danh mục sẽ hiển thị trở lại trên website."
        }
        confirmLabel={pending?.isActive ? "Ẩn danh mục" : "Hiển thị"}
        busy={busy}
        onConfirm={toggle}
      />
    </div>
  );
}
