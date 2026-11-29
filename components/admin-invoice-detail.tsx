"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Ban, Printer } from "lucide-react";
import { toast } from "sonner";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api, vnd } from "@/lib/api";
import type { Invoice } from "@/lib/finance";

const dateTime = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "long", timeStyle: "short" });

export function AdminInvoiceDetail({ id }: { id: string }) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [voidOpen, setVoidOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<Invoice>(`/admin/invoices/${id}`, { signal: controller.signal })
      .then((result) => { setInvoice(result); setError(""); })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Không tải được hóa đơn."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);

  async function voidInvoice() {
    if (reason.trim().length < 5) return;
    setBusy(true);
    try {
      const result = await api<Invoice>(`/admin/invoices/${id}/void`, { method: "PATCH", body: JSON.stringify({ reason: reason.trim() }) });
      setInvoice(result);
      setVoidOpen(false);
      toast.success("Đã hủy hóa đơn. Giao dịch thanh toán vẫn được giữ nguyên.");
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Không thể hủy hóa đơn."); }
    finally { setBusy(false); }
  }

  return <div className="mx-auto max-w-[1100px] space-y-5">
    <style jsx global>{`@media print { body * { visibility: hidden !important; } .invoice-print, .invoice-print * { visibility: visible !important; } .invoice-print { position: absolute !important; inset: 0 auto auto 0 !important; width: 100% !important; padding: 24px !important; border: 0 !important; box-shadow: none !important; } }`}</style>
    <AdminPageHeader title={invoice?.number ?? "Hóa đơn"} breadcrumbs={[{ label: "Hóa đơn", href: "/admin/invoices" }]} badge={invoice && <Badge variant={invoice.status === "ISSUED" ? "outline" : "secondary"}>{invoice.status === "ISSUED" ? "Đã lập" : "Đã hủy"}</Badge>}
      metadata={invoice ? `Lập ${dateTime.format(new Date(invoice.issuedAt))} · Đơn ${invoice.booking.code ?? "—"}` : undefined}
      actions={invoice && <><Button size="sm" variant="outline" onClick={() => window.print()}><Printer className="size-4" /> In / Lưu PDF</Button>{invoice.status === "ISSUED" && <Button size="sm" variant="outline" onClick={() => setVoidOpen(true)}><Ban className="size-4" /> Hủy hóa đơn</Button>}</>} />
    <AdminMessage error={error} />
    {loading ? <Skeleton className="h-[540px] w-full" /> : invoice && <>
      {invoice.currentNetPaidVnd !== undefined && invoice.currentNetPaidVnd < invoice.totalVnd && <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Đã có thay đổi thanh toán sau khi lập hóa đơn. Dòng tiền hiện tại: {vnd(invoice.currentNetPaidVnd)}.</div>}
      <div className="invoice-print rounded-xl border bg-white p-6 text-slate-900 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-5 border-b pb-7"><div><p className="text-2xl font-semibold tracking-tight">{invoice.studioName}</p><div className="mt-2 space-y-0.5 text-sm text-slate-600">{invoice.studioAddress && <p>{invoice.studioAddress}</p>}{invoice.studioEmail && <p>{invoice.studioEmail}</p>}{invoice.studioPhone && <p>{invoice.studioPhone}</p>}</div></div><div className="text-left sm:text-right"><p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Hóa đơn nội bộ</p><p className="mt-1 text-xl font-semibold tabular-nums">{invoice.number}</p><p className="mt-1 text-sm text-slate-500">{dateTime.format(new Date(invoice.issuedAt))}</p></div></div>
        {invoice.status === "VOID" && <div className="my-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><strong>ĐÃ HỦY</strong> · {invoice.voidReason}{invoice.voidedAt && ` · ${dateTime.format(new Date(invoice.voidedAt))}`}</div>}
        <div className="grid gap-6 py-7 sm:grid-cols-2"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Khách hàng</p><p className="mt-2 font-semibold">{invoice.customerName}</p>{invoice.customerEmail && <p className="text-sm text-slate-600">{invoice.customerEmail}</p>}{invoice.customerPhone && <p className="text-sm text-slate-600">{invoice.customerPhone}</p>}</div><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Lịch đặt</p><p className="mt-2 font-semibold">{invoice.booking.code ?? "—"}</p><Link className="text-sm text-primary underline underline-offset-4 print:hidden" href={`/admin/bookings/${invoice.bookingId}`}>Xem lịch đặt</Link></div></div>
        <div className="overflow-x-auto"><table className="w-full border-collapse text-sm"><thead><tr className="border-b bg-slate-50 text-left"><th className="px-3 py-3 font-medium">Dịch vụ</th><th className="px-3 py-3 text-right font-medium">Thành tiền</th></tr></thead><tbody>{invoice.items.map((item, index) => <tr key={`${item.name}-${index}`} className="border-b"><td className="px-3 py-4">{item.name}</td><td className="px-3 py-4 text-right tabular-nums">{vnd(item.amountVnd)}</td></tr>)}</tbody></table></div>
        <div className="ml-auto mt-6 max-w-xs space-y-2 text-sm"><div className="flex justify-between gap-4"><span className="text-slate-500">Tổng giá trị</span><strong className="tabular-nums">{vnd(invoice.totalVnd)}</strong></div><div className="flex justify-between gap-4"><span className="text-slate-500">Đã nhận lúc lập</span><span className="tabular-nums">{vnd(invoice.receivedAtIssueVnd)}</span></div></div>
        <p className="mt-14 border-t pt-4 text-xs text-slate-500">Chứng từ thanh toán nội bộ của studio. Không thay thế hóa đơn điện tử hoặc chứng từ thuế.</p>
      </div>
    </>}
    <Dialog open={voidOpen} onOpenChange={setVoidOpen}><DialogContent><DialogHeader><DialogTitle>Hủy hóa đơn?</DialogTitle><DialogDescription>Hóa đơn sẽ được đánh dấu đã hủy và giữ lại để tra cứu. Khoản thanh toán và lịch đặt không thay đổi.</DialogDescription></DialogHeader><Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Nhập lý do hủy (ít nhất 5 ký tự)" aria-label="Lý do hủy hóa đơn" /><div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setVoidOpen(false)}>Giữ hóa đơn</Button><Button variant="destructive" disabled={busy || reason.trim().length < 5} onClick={() => void voidInvoice()}>{busy ? "Đang hủy..." : "Xác nhận hủy"}</Button></div></DialogContent></Dialog>
  </div>;
}
