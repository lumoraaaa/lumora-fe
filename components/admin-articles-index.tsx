"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Archive,
  Eye,
  FilePenLine,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Article, ArticleStatus } from "@/lib/articles";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statuses: { value: ArticleStatus; label: string }[] = [
  { value: "DRAFT", label: "Bản nháp" },
  { value: "PUBLISHED", label: "Công khai" },
  { value: "ARCHIVED", label: "Lưu trữ" },
];
const statusLabel = (value: ArticleStatus) =>
  statuses.find((entry) => entry.value === value)?.label ?? value;

export function AdminArticlesIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } = useAdminTableData<Article>(
    "/admin/articles",
    query,
  );
  const [pending, setPending] = useState<{
    item: Article;
    status?: ArticleStatus;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmAction() {
    if (!pending) return;
    setBusy(true);
    try {
      if (pending.status) {
        await api(`/admin/articles/${pending.item.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: pending.status }),
        });
        toast.success(
          `Đã chuyển bài viết sang ${statusLabel(pending.status).toLowerCase()}.`,
        );
      } else {
        await api(`/admin/articles/${pending.item.id}`, { method: "DELETE" });
        toast.success("Đã xóa bài viết.");
      }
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

  const columns = useMemo<ColumnDef<Article>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Bài viết",
        cell: ({ row }) => (
          <div className="min-w-52">
            <p className="max-w-96 truncate font-semibold">
              {row.original.title}
            </p>
            <p className="max-w-96 truncate text-xs text-muted-foreground">
              /{row.original.slug}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge variant="outline" className="whitespace-nowrap">
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "author",
        header: "Tác giả",
        enableSorting: false,
        cell: ({ row }) => row.original.author.name,
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) =>
          new Intl.DateTimeFormat("vi-VN", {
            dateStyle: "medium",
            timeZone: "Asia/Ho_Chi_Minh",
          }).format(new Date(row.original.createdAt)),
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
                href: `/admin/articles/${row.original.id}/edit`,
              },
              ...(row.original.status === "PUBLISHED"
                ? [
                    {
                      label: "Xem bài viết",
                      icon: Eye,
                      href: `/blog/${row.original.slug}`,
                    },
                  ]
                : []),
              ...statuses
                .filter((status) => status.value !== row.original.status)
                .map((status) => ({
                  label: `Chuyển sang ${status.label.toLowerCase()}`,
                  icon:
                    status.value === "PUBLISHED"
                      ? Send
                      : status.value === "ARCHIVED"
                        ? Archive
                        : FilePenLine,
                  danger: status.value === "ARCHIVED",
                  onSelect: () =>
                    setPending({ item: row.original, status: status.value }),
                })),
              {
                label: "Xóa bài viết",
                icon: Trash2,
                danger: true,
                separator: true,
                onSelect: () => setPending({ item: row.original }),
              },
            ]}
          />
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Bài viết"
        description="Viết, xuất bản và quản lý nội dung của Lumora Studio."
        actions={
          <Button asChild>
            <Link href="/admin/articles/new">
              <Plus className="size-4" />
              Viết bài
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
        searchPlaceholder="Tìm tiêu đề, đường dẫn..."
        filterOptions={statuses}
        emptyMessage="Chưa có bài viết nào. Hãy tạo bài viết đầu tiên."
        onRowClick={(item) => router.push(`/admin/articles/${item.id}/edit`)}
      />
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.status
            ? `Chuyển sang ${statusLabel(pending.status)}?`
            : "Xóa bài viết?"
        }
        description={
          pending?.status === "PUBLISHED"
            ? "Bài viết sẽ hiển thị công khai ngay sau khi xác nhận."
            : pending?.status
              ? "Trạng thái hiển thị của bài viết sẽ thay đổi."
              : "Bài viết cùng ảnh đã tải lên sẽ bị xóa vĩnh viễn."
        }
        confirmLabel={pending?.status ? "Xác nhận" : "Xóa bài viết"}
        busy={busy}
        onConfirm={confirmAction}
      />
    </div>
  );
}
