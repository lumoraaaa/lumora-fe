"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, FilePlus2 } from "lucide-react";
import { toast } from "sonner";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { api, vnd } from "@/lib/api";
import type { Invoice, InvoiceEligibleBooking } from "@/lib/finance";

const dateTime = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });

export function AdminInvoicesIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } = useAdminTableData<Invoice>("/admin/invoices", query);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [eligible, setEligible] = useState<InvoiceEligibleBooking[]>([]);
  const [eligibleLoading, setEligibleLoading] = useState(false);
  const [eligibleError, setEligibleError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setEligibleLoading(true);
      api<InvoiceEligibleBooking[]>(`/admin/invoices/eligible?q=${encodeURIComponent(search.trim())}`, { signal: controller.signal })
        .then((data) => { setEligible(data); setEligibleError(""); })
        .catch((cause) => { if (!controller.signal.aborted) setEligibleError(cause instanceof Error ? cause.message : "Không tải được danh sách lịch đặt."); })
        .finally(() => { if (!controller.signal.aborted) setEligibleLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [open, search]);

  async function issue(bookingId: string) {
    setBusyId(bookingId);
    try {
      const result = await api<Invoice>(`/admin/invoices/bookings/${bookingId}`, { method: "POST" });
      toast.success(`Đã lập ${result.number}.`);
      setOpen(false);
      refresh();
      router.push(`/admin/invoices/${result.id}`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không lập được hóa đơn.");
    } finally { setBusyId(null); }
  }

  const columns = useMemo<ColumnDef<Invoice>[]>(() => [
    { accessorKey: "sequence", header: "Số chứng từ", cell: ({ row }) => <div><p className="font-semibold">{row.original.number}</p><p className="text-xs text-muted-foreground">{row.original.booking.code ?? "Đơn không có mã"}</p></div> },
    { accessorKey: "customerName", header: "Khách hàng", cell: ({ row }) => <div><p className="font-medium">{row.original.customerName}</p><p className="text-xs text-muted-foreground">{row.original.customerEmail ?? "—"}</p></div> },
    { accessorKey: "totalVnd", header: "Giá trị", cell: ({ row }) => <span className="font-semibold tabular-nums">{vnd(row.original.totalVnd)}</span> },
    { accessorKey: "issuedAt", header: "Ngày lập", cell: ({ row }) => <span className="whitespace-nowrap">{dateTime.format(new Date(row.original.issuedAt))}</span> },
    { accessorKey: "status", header: "Trạng thái", cell: ({ row }) => <Badge variant={row.original.status === "ISSUED" ? "outline" : "secondary"} className={row.original.status === "ISSUED" ? "border-emerald-200 bg-emerald-50 text-emerald-700" : ""}>{row.original.status === "ISSUED" ? "Đã lập" : "Đã hủy"}</Badge> },
    { id: "actions", header: "", enableSorting: false, cell: ({ row }) => <AdminRowActions actions={[{ label: "Xem hóa đơn", icon: Eye, href: `/admin/invoices/${row.original.id}` }]} /> },
  ], []);

  return <div className="mx-auto max-w-[1440px] space-y-5">
    <AdminPageHeader title="Hóa đơn" description="Chứng từ nội bộ cho lịch đặt đã thanh toán đủ." actions={<Button size="sm" onClick={() => setOpen(true)}><FilePlus2 className="size-4" /> Lập hóa đơn</Button>} />
    <AdminMessage error={error} />
    <AdminDataTable columns={columns} rows={rows} total={total} query={query} update={update} loading={loading} searchPlaceholder="Tìm số chứng từ, mã đơn hoặc khách..." filterOptions={[{ value: "ISSUED", label: "Đã lập" }, { value: "VOID", label: "Đã hủy" }]} emptyMessage="Chưa có hóa đơn phù hợp." onRowClick={(invoice) => router.push(`/admin/invoices/${invoice.id}`)} />
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="sm:max-w-xl"><DialogHeader><DialogTitle>Lập hóa đơn</DialogTitle><DialogDescription>Chọn lịch đặt đã nhận đủ tiền. Thông tin sẽ được lưu theo giá và dữ liệu tại thời điểm lập.</DialogDescription></DialogHeader>
      <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm mã đơn hoặc tên khách hàng..." aria-label="Tìm lịch đặt" />
      {eligibleError && <p role="alert" className="text-sm text-destructive">{eligibleError}</p>}
      <div className="max-h-[360px] space-y-2 overflow-y-auto">{eligibleLoading ? <Skeleton className="h-32" /> : eligible.length ? eligible.map((booking) => <div key={booking.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"><div><p className="font-semibold">{booking.code ?? booking.customerName}</p><p className="text-xs text-muted-foreground">{booking.customerName} · {booking.packageName ?? "Dịch vụ chụp ảnh"}</p><p className="mt-1 text-xs text-muted-foreground">Đã nhận {vnd(booking.paidVnd)} / {vnd(booking.priceVnd)}</p></div><Button size="sm" disabled={busyId !== null} onClick={() => void issue(booking.id)}>{busyId === booking.id ? "Đang lập..." : "Lập hóa đơn"}</Button></div>) : <p className="py-8 text-center text-sm text-muted-foreground">Không có lịch đặt đủ điều kiện. Hãy kiểm tra khoản thanh toán trước.</p>}</div>
    </DialogContent></Dialog>
  </div>;
}
