"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Archive,
  Eye,
  FilePenLine,
  FileText,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  articleCoverUrl,
  type Article,
  type ArticleStatus,
} from "@/lib/articles";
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
const statusTone: Record<ArticleStatus, string> = {
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
  ARCHIVED: "border-slate-200 bg-slate-50 text-slate-500",
};
const statusDot: Record<ArticleStatus, string> = {
  PUBLISHED: "bg-emerald-500",
  DRAFT: "bg-amber-500",
  ARCHIVED: "bg-slate-400",
};
const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
});

function ArticleThumbnail({ article }: { article: Article }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
      {article.coverAssetId && !failed ? (
        <Image
          src={articleCoverUrl(article.coverAssetId)}
          alt=""
          fill
          unoptimized
          sizes="56px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <FileText className="size-5" aria-hidden />
      )}
    </span>
  );
}

function authorInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");
}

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
          <div className="flex min-w-[280px] items-center gap-3">
            <ArticleThumbnail
              key={row.original.coverAssetId ?? row.original.id}
              article={row.original}
            />
            <div className="min-w-0 space-y-1">
              <p className="max-w-[420px] truncate text-sm font-semibold leading-5 text-slate-900">
                {row.original.title}
              </p>
              <p className="max-w-[420px] truncate text-xs leading-4 text-slate-500">
                {row.original.excerpt || `/${row.original.slug}`}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={`gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-medium ${statusTone[row.original.status]}`}
          >
            <span
              className={`size-1.5 rounded-full ${statusDot[row.original.status]}`}
              aria-hidden
            />
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        id: "author",
        header: "Tác giả",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex min-w-[140px] items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-[10px] font-semibold text-slate-600">
              {authorInitials(row.original.author.name)}
            </span>
            <span className="max-w-[160px] truncate text-sm font-medium text-slate-700">
              {row.original.author.name}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => (
          <div className="min-w-[130px] space-y-1 whitespace-nowrap">
            <p className="text-sm font-medium tabular-nums text-slate-800">
              {dateFormatter.format(new Date(row.original.createdAt))}
            </p>
            <p className="text-xs tabular-nums text-slate-500">
              {row.original.publishedAt &&
              dateFormatter.format(new Date(row.original.publishedAt)) !==
                dateFormatter.format(new Date(row.original.createdAt))
                ? `Đăng ${dateFormatter.format(new Date(row.original.publishedAt))}`
                : timeFormatter.format(new Date(row.original.createdAt))}
            </p>
          </div>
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
    <div className="space-y-5">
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
