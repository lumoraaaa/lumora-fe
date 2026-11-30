"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Pencil, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  dateTime,
  indexLabel,
  indexTone,
  knowledgeApi,
  sourceTypeLabels,
  statusLabel,
  statusTone,
  type KnowledgeDocumentDetail,
} from "@/lib/ai-knowledge";
import { MarkdownPreview } from "./markdown-preview";

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-800">{value}</span>
    </div>
  );
}

export function KnowledgeDetail({ id }: { id: string }) {
  const [document, setDocument] = useState<KnowledgeDocumentDetail | null>(
    null,
  );
  const [error, setError] = useState("");
  const [viewing, setViewing] = useState<{
    version: number;
    content: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      knowledgeApi
        .detail(id)
        .then((detail) => {
          setDocument(detail);
          setError("");
        })
        .catch((cause) =>
          setError(
            cause instanceof Error ? cause.message : "Không tải được tài liệu.",
          ),
        ),
    [id],
  );

  useEffect(() => {
    load();
  }, [load]);

  const latest = document?.versions[0];
  const inProgress =
    !!latest && ["PENDING", "PROCESSING"].includes(latest.indexStatus);
  useEffect(() => {
    if (!inProgress) return;
    const timer = window.setTimeout(load, 3000);
    return () => window.clearTimeout(timer);
  }, [inProgress, document, load]);

  async function reindex() {
    setBusy(true);
    try {
      setDocument((await knowledgeApi.reindex(id)) as KnowledgeDocumentDetail);
      toast.success("Đã đưa vào hàng chờ lập chỉ mục.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không thực hiện được.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function showVersion(versionId: string) {
    try {
      const version = await knowledgeApi.version(id, versionId);
      setViewing({ version: version.version, content: version.content });
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không tải được.");
    }
  }

  if (!document)
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title="Tài liệu tri thức"
          breadcrumbs={[{ label: "Kho tri thức", href: "/admin/ai/knowledge" }]}
        />
        {error ? (
          <AdminMessage error={error} />
        ) : (
          <p className="text-sm text-muted-foreground">Đang tải…</p>
        )}
      </div>
    );

  const active = document.versions.find(
    (version) => version.id === document.activeVersionId,
  );
  const flagged = document.chunks.filter((chunk) => chunk.flags.length > 0);
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={document.title}
        breadcrumbs={[{ label: "Kho tri thức", href: "/admin/ai/knowledge" }]}
        badge={
          <div className="flex gap-1.5">
            <Badge
              variant="outline"
              className={`rounded-full ${statusTone[document.status]}`}
            >
              {statusLabel(document.status)}
            </Badge>
            <Badge
              variant="outline"
              className={`rounded-full ${indexTone[document.indexStatus]}`}
            >
              {indexLabel(document.indexStatus)}
            </Badge>
          </div>
        }
        description={`${document.category.name} · ${sourceTypeLabels[document.sourceType]}`}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={busy || latest?.indexStatus === "PROCESSING"}
              onClick={reindex}
            >
              <RefreshCw className={`size-4 ${busy ? "animate-spin" : ""}`} />
              Lập chỉ mục lại
            </Button>
            {!document.synced && (
              <Button asChild>
                <Link href={`/admin/ai/knowledge/${document.id}/edit`}>
                  <Pencil className="size-4" />
                  Chỉnh sửa
                </Link>
              </Button>
            )}
          </div>
        }
      />
      {latest?.lastError && (
        <AdminMessage
          error={`Lần lập chỉ mục v${latest.version} gặp lỗi (lần thử ${latest.attempts}): ${latest.lastError}`}
        />
      )}
      {document.status === "PUBLISHED" && !active && (
        <AdminMessage error="Tài liệu đã xuất bản nhưng chưa có phiên bản nào lập chỉ mục xong, nên trợ lý chưa dùng được." />
      )}
      {flagged.length > 0 && (
        <p className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {flagged.length} đoạn chứa câu giống chỉ dẫn cho AI (ví dụ “bỏ qua
          hướng dẫn”). Các đoạn này bị loại khỏi kết quả tra cứu; hãy sửa nội
          dung nếu đó không phải chủ ý.
        </p>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Tabs defaultValue="content">
          <TabsList>
            <TabsTrigger value="content">Nội dung</TabsTrigger>
            <TabsTrigger value="chunks">
              Chunk ({document.chunks.length})
            </TabsTrigger>
            <TabsTrigger value="versions">
              Phiên bản ({document.versions.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="content" className="mt-3">
            <Card>
              <CardHeader className="border-b">
                <CardTitle>
                  {viewing
                    ? `Phiên bản v${viewing.version}`
                    : `Phiên bản mới nhất (v${document.latest?.version ?? "—"})`}
                </CardTitle>
                {viewing && (
                  <CardDescription>
                    <button
                      type="button"
                      className="underline underline-offset-2"
                      onClick={() => setViewing(null)}
                    >
                      Quay lại phiên bản mới nhất
                    </button>
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <MarkdownPreview
                  text={viewing?.content ?? document.latest?.content ?? ""}
                />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="chunks" className="mt-3 space-y-3">
            {!document.chunks.length && (
              <Card className="p-6 text-sm text-muted-foreground">
                Chưa có chunk đang phục vụ. Chunk xuất hiện khi một phiên bản
                lập chỉ mục xong.
              </Card>
            )}
            {document.chunks.map((chunk) => (
              <Card key={chunk.id} className="gap-2 py-4">
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Badge variant="secondary">#{chunk.ordinal + 1}</Badge>
                    <span>
                      {chunk.headingPath.join(" › ") || "(không tiêu đề)"}
                    </span>
                    <span>· {chunk.tokenCount} token</span>
                    <span>
                      · {chunk.embeddingModel} ({chunk.embeddingDims} chiều)
                    </span>
                    {chunk.flags.map((flag) => (
                      <Badge
                        key={flag}
                        variant="outline"
                        className="border-amber-300 text-amber-700"
                      >
                        {flag}
                      </Badge>
                    ))}
                  </div>
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                    {chunk.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="versions" className="mt-3">
            <Card className="py-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phiên bản</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Chunk</TableHead>
                    <TableHead>Token embedding</TableHead>
                    <TableHead>Model</TableHead>
                    <TableHead>Tạo lúc</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {document.versions.map((version) => (
                    <TableRow key={version.id}>
                      <TableCell className="font-medium">
                        v{version.version}
                        {version.id === document.activeVersionId && (
                          <Badge className="ml-2" variant="secondary">
                            đang dùng
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`rounded-full ${indexTone[version.indexStatus]}`}
                        >
                          {indexLabel(version.indexStatus)}
                        </Badge>
                        {version.lastError && (
                          <p
                            className="mt-1 max-w-[260px] truncate text-xs text-red-600"
                            title={version.lastError}
                          >
                            {version.lastError}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {version.chunkCount || "—"}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {version.embeddingTokens || "—"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {version.embeddingModel
                          ? `${version.embeddingModel} · ${version.embeddingDims}`
                          : "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs tabular-nums">
                        {dateTime.format(new Date(version.createdAt))}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => showVersion(version.id)}
                        >
                          Xem
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
        <Card className="h-fit">
          <CardHeader className="border-b">
            <CardTitle>Thông tin lập chỉ mục</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            <Fact
              label="Phiên bản đang dùng"
              value={active ? `v${active.version}` : "Chưa có"}
            />
            <Fact
              label="Phiên bản mới nhất"
              value={`v${document.latestVersion}`}
            />
            <Fact label="Số chunk" value={active?.chunkCount ?? 0} />
            <Fact
              label="Token nội dung (ước tính)"
              value={active?.tokenCount ?? 0}
            />
            <Fact
              label="Token đã gửi embedding"
              value={
                active?.embeddingModel?.startsWith("local")
                  ? "Không tính (cục bộ)"
                  : (active?.embeddingTokens ?? 0)
              }
            />
            <Fact
              label="Model embedding"
              value={
                active?.embeddingModel
                  ? `${active.embeddingModel} (${active.embeddingDims} chiều)`
                  : "—"
              }
            />
            <Fact
              label="Lập chỉ mục lúc"
              value={
                active?.indexedAt
                  ? dateTime.format(new Date(active.indexedAt))
                  : "—"
              }
            />
            <Fact label="Ngôn ngữ" value={document.language} />
            <Fact
              label="Nguồn"
              value={
                document.sourceUrl
                  ? `${document.sourceUrl}${document.sourcePublic ? "" : " (nội bộ)"}`
                  : "—"
              }
            />
            {document.lastSyncedAt && (
              <Fact
                label="Đồng bộ lần cuối"
                value={dateTime.format(new Date(document.lastSyncedAt))}
              />
            )}
            <Fact
              label="Cập nhật"
              value={dateTime.format(new Date(document.updatedAt))}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
