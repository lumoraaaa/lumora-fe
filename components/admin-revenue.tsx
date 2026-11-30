"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { FileText, RefreshCw } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { api, vnd } from "@/lib/api";
import { tableQueryString } from "@/lib/admin-table";
import type { RevenueEntry, RevenuePeriod, RevenueReport } from "@/lib/finance";

const periodLabels: Record<RevenuePeriod, string> = {
  "7d": "7 ngày qua", "30d": "30 ngày qua", "90d": "90 ngày qua",
};
const kindLabels: Record<RevenueEntry["kind"], string> = {
  PREPAY: "Trả trước", FINAL: "Trả sau buổi chụp", REFUND: "Hoàn tiền",
};
const dateTime = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

function Metric({ title, value, note }: { title: string; value: number; note?: string }) {
  return <div className="rounded-xl border bg-card px-4 py-4 sm:px-5">
    <p className="text-xs font-medium text-muted-foreground">{title}</p>
    <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{vnd(value)}</p>
    {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
  </div>;
}

export function AdminRevenue() {
  const router = useRouter();
  const params = useSearchParams();
  const { query, update } = useAdminTableQuery();
  const period = (["7d", "30d", "90d"].includes(params.get("period") ?? "")
    ? params.get("period") : "30d") as RevenuePeriod;
  const [data, setData] = useState<RevenueReport | null>(null);
  const [error, setError] = useState("");
  const [settledRequest, setSettledRequest] = useState("");
  const [version, setVersion] = useState(0);
  const request = `/admin/revenue?${tableQueryString(query)}&period=${period}`;
  const requestKey = `${request}#${version}`;
  const loading = settledRequest !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    api<RevenueReport>(request, { signal: controller.signal })
      .then((result) => { setData(result); setError(""); })
      .catch((cause) => { if (!controller.signal.aborted) { setData(null); setError(cause instanceof Error ? cause.message : "Không tải được báo cáo."); } })
      .finally(() => { if (!controller.signal.aborted) setSettledRequest(requestKey); });
    return () => controller.abort();
  }, [request, requestKey]);

  const columns = useMemo<ColumnDef<RevenueEntry>[]>(() => [
    { accessorKey: "occurredAt", header: "Thời điểm", cell: ({ row }) => <span className="whitespace-nowrap">{dateTime.format(new Date(row.original.occurredAt))}</span> },
    { id: "booking", header: "Đơn đặt lịch", enableSorting: false, cell: ({ row }) => <div><p className="font-medium">{row.original.bookingCode ?? "—"}</p><p className="text-xs text-muted-foreground">{row.original.customerName}</p></div> },
    { id: "kind", header: "Loại giao dịch", enableSorting: false, cell: ({ row }) => kindLabels[row.original.kind] },
    { accessorKey: "amountVnd", header: "Dòng tiền", cell: ({ row }) => <span className={`font-semibold tabular-nums ${row.original.amountVnd < 0 ? "text-rose-700" : "text-emerald-700"}`}>{row.original.amountVnd > 0 ? "+" : "−"}{vnd(Math.abs(row.original.amountVnd))}</span> },
  ], []);

  const summary = data?.summary;
  const delta = summary && summary.previousNetVnd !== 0
    ? (summary.netVnd - summary.previousNetVnd) / Math.abs(summary.previousNetVnd) * 100 : null;

  return <div className="mx-auto max-w-[1440px] space-y-5">
    <AdminPageHeader title="Doanh thu" metadata="Dòng tiền đã xác nhận, sau khi trừ các khoản hoàn tất."
      actions={<><Select value={period} onValueChange={(value) => { const next = new URLSearchParams(params.toString()); next.set("period", value); next.set("page", "1"); router.replace(`/admin/revenue?${next.toString()}`, { scroll: false }); }}>
        <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
        <SelectContent>{Object.entries(periodLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
      </Select>
      <Button variant="outline" size="sm" onClick={() => setVersion((n) => n + 1)} aria-label="Tải lại báo cáo"><RefreshCw className="size-4" /></Button>
      <Button asChild size="sm"><Link href="/admin/invoices"><FileText className="size-4" /> Hóa đơn</Link></Button></>} />
    <AdminMessage error={error} />
    {loading && (!data || data.period.key !== period) ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div> : data && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric title="Doanh thu thuần" value={summary!.netVnd} note={delta === null ? "Chưa có kỳ trước để so sánh" : `${delta >= 0 ? "+" : ""}${delta.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}% so với kỳ trước`} />
        <Metric title="Tiền đã nhận" value={summary!.receiptsVnd} note={`${summary!.events} bút toán trong kỳ`} />
        <Metric title="Tiền thanh toán" value={summary!.prepaidVnd + summary!.finalPaymentsVnd} note={`Trả trước ${vnd(summary!.prepaidVnd)} · trả sau ${vnd(summary!.finalPaymentsVnd)}`} />
        <Metric title="Đã hoàn" value={summary!.refundsVnd} note="Chỉ tính khoản hoàn đã hoàn tất" />
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <Card className="gap-2 shadow-none xl:col-span-8"><CardHeader><CardTitle className="text-base">Dòng tiền theo ngày</CardTitle></CardHeader><CardContent>
          {data.trend.some((item) => item.receiptsVnd || item.refundsVnd) ? <ChartContainer config={{ receiptsVnd: { label: "Tiền nhận", color: "#11182f" }, refundsVnd: { label: "Tiền hoàn", color: "#c56d5f" } }} className="h-64 w-full">
            <AreaChart data={data.trend} accessibilityLayer><CartesianGrid vertical={false} strokeDasharray="3 3" /><XAxis dataKey="date" tickFormatter={(value: string) => value.slice(5).split("-").reverse().join("/")} tickLine={false} axisLine={false} minTickGap={24} /><YAxis tickFormatter={(value: number) => `${Math.round(value / 1_000_000)}tr`} tickLine={false} axisLine={false} width={40} /><ChartTooltip content={<ChartTooltipContent formatter={(value) => vnd(Number(value))} />} /><Area type="monotone" dataKey="receiptsVnd" stroke="var(--color-receiptsVnd)" fill="var(--color-receiptsVnd)" fillOpacity={0.1} /><Area type="monotone" dataKey="refundsVnd" stroke="var(--color-refundsVnd)" fill="var(--color-refundsVnd)" fillOpacity={0.08} /></AreaChart>
          </ChartContainer> : <p className="py-20 text-center text-sm text-muted-foreground">Chưa có dòng tiền trong kỳ này.</p>}
        </CardContent></Card>
        <Card className="gap-2 shadow-none xl:col-span-4"><CardHeader><CardTitle className="text-base">Theo danh mục dịch vụ</CardTitle></CardHeader><CardContent>
          {data.categories.length ? <div className="space-y-3">{data.categories.map((item) => <div key={item.id ?? "none"} className="flex items-start justify-between gap-3 border-b pb-3 last:border-0"><div><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-muted-foreground">Nhận {vnd(item.receiptsVnd)} · Hoàn {vnd(item.refundsVnd)}</p></div><span className="whitespace-nowrap text-sm font-semibold tabular-nums">{vnd(item.netVnd)}</span></div>)}</div> : <p className="py-16 text-center text-sm text-muted-foreground">Chưa có dữ liệu danh mục.</p>}
        </CardContent></Card>
      </div>
      <div className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-base font-semibold">Sổ giao dịch</h2><span className="text-xs text-muted-foreground">Bấm vào dòng để xem khoản thanh toán</span></div>
        <AdminDataTable columns={columns} rows={data.ledger.rows} total={data.ledger.total} query={query} update={update} loading={loading} searchPlaceholder="Tìm mã đơn hoặc khách hàng..." filterLabel="Loại giao dịch" filterOptions={Object.entries(kindLabels).map(([value, label]) => ({ value, label }))} emptyMessage="Không có giao dịch trong kỳ và bộ lọc này." onRowClick={(row) => router.push(`/admin/payments/${row.paymentId}`)} />
      </div>
    </>}
  </div>;
}
