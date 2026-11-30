"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  dateTime,
  knowledgeApi,
  type KnowledgeStats,
  type RetrievalSourceStats,
} from "@/lib/ai-knowledge";

const SOURCES: { key: keyof KnowledgeStats["retrieval"]; label: string }[] = [
  { key: "chat", label: "Chat trên website" },
  { key: "playground", label: "Playground" },
  { key: "eval", label: "Bộ đánh giá" },
];

const pct = (value: number | null) =>
  value == null ? "—" : `${(value * 100).toFixed(1)}%`;
const ms = (value: number | null) => (value == null ? "—" : `${value} ms`);

function Tile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="gap-1 py-4">
      <CardContent>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
          {value}
        </p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </CardContent>
    </Card>
  );
}

function SourceRow({
  label,
  stats,
}: {
  label: string;
  stats: RetrievalSourceStats | null;
}) {
  return (
    <TableRow>
      <TableCell className="font-medium">{label}</TableCell>
      <TableCell className="tabular-nums">{stats?.total ?? 0}</TableCell>
      <TableCell className="tabular-nums">
        {stats ? `${stats.empty} (${pct(stats.emptyRate)})` : "—"}
      </TableCell>
      <TableCell className="tabular-nums">{stats?.errors ?? "—"}</TableCell>
      <TableCell className="tabular-nums">
        {ms(stats?.avgLatencyMs ?? null)}
      </TableCell>
      <TableCell className="tabular-nums">
        {ms(stats?.p95LatencyMs ?? null)}
      </TableCell>
      <TableCell className="tabular-nums">
        {stats?.embeddingTokens.toLocaleString("vi-VN") ?? "—"}
      </TableCell>
    </TableRow>
  );
}

export function KnowledgeMonitoring() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    knowledgeApi
      .stats(days)
      .then((data) => {
        setStats(data);
        setError("");
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được số liệu.",
        ),
      );
  }, [days]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Giám sát tri thức"
        description="Số liệu thật từ nhật ký tra cứu và hàng đợi lập chỉ mục. Ô trống nghĩa là chưa có dữ liệu."
        actions={
          <NativeSelect
            aria-label="Khoảng thời gian"
            value={String(days)}
            onChange={(event) => setDays(Number(event.target.value))}
          >
            {[7, 30, 90].map((value) => (
              <NativeSelectOption key={value} value={String(value)}>
                {value} ngày gần đây
              </NativeSelectOption>
            ))}
          </NativeSelect>
        }
      />
      <AdminMessage error={error} />
      {!stats && !error && (
        <p className="text-sm text-muted-foreground">Đang tải…</p>
      )}
      {stats && (
        <>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">
              Embedding: {stats.embedding.provider} / {stats.embedding.model} (
              {stats.embedding.dimensions} chiều)
            </Badge>
            <Badge
              variant={stats.embedding.configured ? "outline" : "destructive"}
            >
              {stats.embedding.configured
                ? "Đã cấu hình"
                : "Chưa cấu hình API key"}
            </Badge>
            {!stats.embedding.semantic && (
              <Badge variant="secondary">
                Embedding cục bộ — không hiểu ngữ nghĩa
              </Badge>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Tile
              label="Tài liệu đang xuất bản"
              value={stats.documents.published}
              hint={`${stats.documents.total} tổng · ${stats.documents.draft} nháp · ${stats.documents.disabled} vô hiệu hóa`}
            />
            <Tile
              label="Chunk đang phục vụ"
              value={stats.chunks.total}
              hint={`≈ ${stats.chunks.estimatedTokens.toLocaleString("vi-VN")} token`}
            />
            <Tile
              label="Lập chỉ mục"
              value={`${stats.indexing.indexed} xong`}
              hint={`${stats.indexing.waiting} đang chờ · ${stats.indexing.failed} lỗi · ${stats.indexing.otherModel} khác model`}
            />
            <Tile
              label={`Token embedding (${stats.days} ngày)`}
              value={
                stats.embedding.semantic
                  ? (
                      stats.usage.indexingTokens + stats.usage.queryTokens
                    ).toLocaleString("vi-VN")
                  : "Không tính"
              }
              hint={`${stats.usage.indexingTokens.toLocaleString("vi-VN")} lập chỉ mục · ${stats.usage.queryTokens.toLocaleString("vi-VN")} câu hỏi${
                stats.usage.costMicroUsd != null
                  ? ` · ≈ $${(stats.usage.costMicroUsd / 1_000_000).toFixed(4)}`
                  : " · chưa có bảng giá cho model này"
              }`}
            />
          </div>
          <Card className="py-0">
            <CardHeader className="border-b pt-6">
              <CardTitle>Tra cứu theo nguồn</CardTitle>
              <CardDescription>
                Tỉ lệ “không có kết quả” cao ở chat là dấu hiệu thiếu tài liệu
                hoặc ngưỡng quá cao.
              </CardDescription>
            </CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nguồn</TableHead>
                  <TableHead>Lượt</TableHead>
                  <TableHead>Không kết quả</TableHead>
                  <TableHead>Lỗi</TableHead>
                  <TableHead>Trễ TB</TableHead>
                  <TableHead>Trễ p95</TableHead>
                  <TableHead>Token câu hỏi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SOURCES.map((source) => (
                  <SourceRow
                    key={source.key}
                    label={source.label}
                    stats={stats.retrieval[source.key]}
                  />
                ))}
              </TableBody>
            </Table>
          </Card>
          <div className="grid gap-5 xl:grid-cols-2">
            <Card className="py-0">
              <CardHeader className="border-b pt-6">
                <CardTitle>Câu hỏi từ chat không tìm thấy tri thức</CardTitle>
                <CardDescription>
                  Gợi ý tài liệu cần bổ sung (câu hỏi đã che thông tin cá nhân).
                </CardDescription>
              </CardHeader>
              {stats.topMisses.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Truy vấn</TableHead>
                      <TableHead>Số lần</TableHead>
                      <TableHead>Gần nhất</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.topMisses.map((row) => (
                      <TableRow key={row.query}>
                        <TableCell className="max-w-[320px] whitespace-normal">
                          {row.query}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {row.total}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs tabular-nums">
                          {dateTime.format(new Date(row.lastAt))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="p-6 text-sm text-muted-foreground">
                  Chưa có câu hỏi nào bị trả rỗng trong khoảng này.
                </p>
              )}
            </Card>
            <Card className="py-0">
              <CardHeader className="border-b pt-6">
                <CardTitle>Lỗi lập chỉ mục gần đây</CardTitle>
              </CardHeader>
              {stats.indexing.recentFailures.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tài liệu</TableHead>
                      <TableHead>Lần thử</TableHead>
                      <TableHead>Lỗi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.indexing.recentFailures.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          <Link
                            href={`/admin/ai/knowledge/${row.document.id}`}
                            className="underline underline-offset-2"
                          >
                            {row.document.title}
                          </Link>{" "}
                          <span className="text-xs text-slate-500">
                            v{row.version}
                          </span>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {row.attempts}
                        </TableCell>
                        <TableCell className="max-w-[280px] whitespace-normal text-xs text-red-700">
                          {row.lastError}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="p-6 text-sm text-muted-foreground">
                  Không có lỗi lập chỉ mục.
                </p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
