"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Ban,
  Eye,
  FilePenLine,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import {
  AdminRowActions,
  type RowAction,
} from "@/components/admin-row-actions";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  dateTime,
  indexLabel,
  indexStates,
  indexTone,
  knowledgeApi,
  knowledgeStatuses,
  sourceTypeLabels,
  statusLabel,
  statusTone,
  type KnowledgeCategory,
  type KnowledgeDocumentRow,
  type KnowledgeStats,
  type KnowledgeStatus,
} from "@/lib/ai-knowledge";

const SYNCED = ["WEBSITE_PAGE", "STUDIO_SETTINGS", "ARTICLE"];

type Pending =
  | { kind: "status"; item: KnowledgeDocumentRow; status: KnowledgeStatus }
  | { kind: "delete"; item: KnowledgeDocumentRow };

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function KnowledgeIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } =
    useAdminTableData<KnowledgeDocumentRow>(
      "/admin/ai/knowledge/documents",
      query,
    );
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [working, setWorking] = useState("");

  useEffect(() => {
    knowledgeApi
      .categories()
      .then(setCategories)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (loading) return;
    knowledgeApi
      .stats()
      .then(setStats)
      .catch(() => undefined);
  }, [loading]);

  // Indexing runs in the background: refresh while something is in progress.
  const indexing = rows.some((row) =>
    ["PENDING", "PROCESSING"].includes(row.indexStatus),
  );
  useEffect(() => {
    if (!indexing) return;
    const timer = window.setTimeout(refresh, 4000);
    return () => window.clearTimeout(timer);
  }, [indexing, rows, refresh]);

  const run = useCallback(
    async (label: string, action: () => Promise<string>) => {
      setWorking(label);
      try {
        toast.success(await action());
        refresh();
      } catch (cause) {
        toast.error(
          cause instanceof Error ? cause.message : "Không thực hiện được.",
        );
      } finally {
        setWorking("");
      }
    },
    [refresh],
  );

  async function confirmAction() {
    if (!pending) return;
    setBusy(true);
    try {
      if (pending.kind === "status") {
        await knowledgeApi.setStatus(pending.item.id, pending.status);
        toast.success(
          pending.status === "PUBLISHED"
            ? "Đã xuất bản; tài liệu sẽ được lập chỉ mục trong giây lát."
            : `Đã chuyển sang ${statusLabel(pending.status).toLowerCase()}.`,
        );
      } else {
        await knowledgeApi.remove(pending.item.id);
        toast.success("Đã xóa tài liệu.");
      }
      setPending(null);
      refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không thực hiện được.",
      );
    } finally {
      setBusy(false);
    }
  }

  const columns = useMemo<ColumnDef<KnowledgeDocumentRow>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Tài liệu",
        cell: ({ row }) => (
          <div className="min-w-[260px] space-y-1">
            <p className="max-w-[420px] truncate text-sm font-semibold text-slate-900">
              {row.original.title}
            </p>
            <p className="max-w-[420px] truncate text-xs text-slate-500">
              {sourceTypeLabels[row.original.sourceType]}
              {row.original.sourceUrl
                ? ` · ${row.original.sourceUrl}${row.original.sourcePublic ? "" : " (không công khai)"}`
                : ""}
            </p>
          </div>
        ),
      },
      {
        id: "category",
        header: "Danh mục",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm text-slate-700">
            {row.original.category.name}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Xuất bản",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={`whitespace-nowrap rounded-full ${statusTone[row.original.status]}`}
          >
            {statusLabel(row.original.status)}
          </Badge>
        ),
      },
      {
        accessorKey: "indexStatus",
        header: "Chỉ mục",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={`whitespace-nowrap rounded-full ${indexTone[row.original.indexStatus]}`}
          >
            {indexLabel(row.original.indexStatus)}
          </Badge>
        ),
      },
      {
        id: "chunks",
        header: "Chunk · phiên bản",
        enableSorting: false,
        cell: ({ row }) => {
          const active = row.original.activeVersion;
          return (
            <div className="whitespace-nowrap text-sm tabular-nums text-slate-700">
              <p>{active ? `${active.chunkCount} chunk` : "—"}</p>
              <p className="text-xs text-slate-500">
                {active ? `v${active.version} đang dùng` : "chưa có"}
                {row.original.latestVersion !== active?.version
                  ? ` · mới nhất v${row.original.latestVersion}`
                  : ""}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: "updatedAt",
        header: "Cập nhật",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-sm tabular-nums text-slate-700">
            {dateTime.format(new Date(row.original.updatedAt))}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => {
          const item = row.original;
          const synced = SYNCED.includes(item.sourceType);
          const actions: RowAction[] = [
            {
              label: "Xem chi tiết",
              icon: Eye,
              href: `/admin/ai/knowledge/${item.id}`,
            },
          ];
          if (!synced)
            actions.push({
              label: "Chỉnh sửa",
              icon: Pencil,
              href: `/admin/ai/knowledge/${item.id}/edit`,
            });
          if (item.status !== "PUBLISHED")
            actions.push({
              label: "Xuất bản",
              icon: Send,
              onSelect: () =>
                setPending({ kind: "status", item, status: "PUBLISHED" }),
            });
          if (item.status === "PUBLISHED" && !synced)
            actions.push({
              label: "Chuyển về bản nháp",
              icon: FilePenLine,
              onSelect: () =>
                setPending({ kind: "status", item, status: "DRAFT" }),
            });
          if (item.status !== "DISABLED")
            actions.push({
              label: "Vô hiệu hóa",
              icon: Ban,
              danger: true,
              onSelect: () =>
                setPending({ kind: "status", item, status: "DISABLED" }),
            });
          if (item.indexStatus !== "PROCESSING")
            actions.push({
              label: "Lập chỉ mục lại",
              icon: RefreshCw,
              onSelect: () =>
                run("reindex", async () => {
                  await knowledgeApi.reindex(item.id);
                  return "Đã đưa tài liệu vào hàng chờ lập chỉ mục.";
                }),
            });
          if (!synced)
            actions.push({
              label: "Xóa tài liệu",
              icon: Trash2,
              danger: true,
              separator: true,
              onSelect: () => setPending({ kind: "delete", item }),
            });
          return <AdminRowActions actions={actions} />;
        },
      },
    ],
    [run],
  );

  const chat = stats?.retrieval.chat;
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Kho tri thức"
        description="Tài liệu chính sách, quy trình và hỏi đáp mà trợ lý AI dùng để trả lời. Giá, lịch trống và dữ liệu khách hàng không nằm ở đây."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={!!working}
              onClick={() =>
                run("sync", async () => {
                  const result = await knowledgeApi.syncWebsite();
                  return `Đồng bộ website: ${result.created} mới, ${result.updated} cập nhật, ${result.disabled} vô hiệu hóa, ${result.unchanged} không đổi.`;
                })
              }
            >
              <RefreshCw
                className={`size-4 ${working === "sync" ? "animate-spin" : ""}`}
              />
              Đồng bộ từ website
            </Button>
            <Button asChild>
              <Link href="/admin/ai/knowledge/new">
                <Plus className="size-4" />
                Thêm tài liệu
              </Link>
            </Button>
          </div>
        }
      />
      {stats && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            label="Tài liệu đang xuất bản"
            value={stats.documents.published}
            hint={`${stats.documents.draft} nháp · ${stats.documents.disabled} vô hiệu hóa`}
          />
          <Stat
            label="Chunk đang phục vụ"
            value={stats.chunks.total}
            hint={`≈ ${stats.chunks.estimatedTokens.toLocaleString("vi-VN")} token`}
          />
          <Stat
            label="Lập chỉ mục"
            value={`${stats.indexing.indexed} xong`}
            hint={`${stats.indexing.waiting} đang chờ · ${stats.indexing.failed} lỗi`}
          />
          <Stat
            label={`Tra cứu từ chat (${stats.days} ngày)`}
            value={chat?.total ?? 0}
            hint={
              chat?.emptyRate != null
                ? `${Math.round(chat.emptyRate * 100)}% không có kết quả`
                : "Chưa có lượt tra cứu"
            }
          />
        </div>
      )}
      {stats && stats.indexing.otherModel > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>
            {stats.indexing.otherModel} tài liệu được lập chỉ mục bằng model
            embedding khác ({stats.embedding.model},{" "}
            {stats.embedding.dimensions} chiều đang dùng) nên chưa được tra cứu.
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={!!working}
            onClick={() =>
              run("reindex-all", async () => {
                const result = await knowledgeApi.reindexAll();
                return `Đã đưa ${result.queued} tài liệu vào hàng chờ.`;
              })
            }
          >
            Lập chỉ mục lại tất cả
          </Button>
        </div>
      )}
      {stats && !stats.embedding.configured && (
        <AdminMessage
          error={`Chưa cấu hình API key cho embedding (${stats.embedding.provider}). Tài liệu xuất bản sẽ không lập chỉ mục được cho tới khi có key.`}
        />
      )}
      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm tiêu đề, đường dẫn nguồn..."
        filterLabel="Xuất bản"
        filterOptions={knowledgeStatuses}
        additionalFilters={[
          {
            key: "category",
            label: "Danh mục",
            options: categories.map((item) => ({
              label: item.name,
              value: item.slug,
            })),
          },
          { key: "state", label: "Chỉ mục", options: indexStates },
        ]}
        emptyMessage="Chưa có tài liệu nào. Hãy đồng bộ từ website hoặc thêm tài liệu."
        onRowClick={(item) => router.push(`/admin/ai/knowledge/${item.id}`)}
      />
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.kind === "status"
            ? `Chuyển sang ${statusLabel(pending.status).toLowerCase()}?`
            : "Xóa tài liệu?"
        }
        description={
          pending?.kind === "delete"
            ? "Tài liệu, mọi phiên bản và chunk sẽ bị xóa vĩnh viễn. Trợ lý không còn dùng được nội dung này."
            : pending?.status === "PUBLISHED"
              ? "Tài liệu sẽ được lập chỉ mục và trợ lý bắt đầu dùng nó khi lập chỉ mục xong."
              : "Trợ lý sẽ ngừng dùng tài liệu này ngay."
        }
        confirmLabel={pending?.kind === "delete" ? "Xóa tài liệu" : "Xác nhận"}
        busy={busy}
        onConfirm={confirmAction}
      />
    </div>
  );
}
