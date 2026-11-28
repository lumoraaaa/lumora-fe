"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Send } from "lucide-react";
import {
  aftercareApi,
  supportCategoryLabels,
  supportStatusLabels,
  type SupportCategory,
  type SupportStatus,
  type SupportTicket,
} from "@/lib/aftercare";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import { AccountHeader, panelClass } from "@/components/account/account-ui";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ErrorState, LoadingState } from "@/components/workspace/states";

export function SupportThread({
  id,
  admin = false,
}: {
  id: string;
  admin?: boolean;
}) {
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [error, setError] = useState("");
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      aftercareApi
        .ticket(id, admin)
        .then((value) => {
          setTicket(value);
          setError("");
        })
        .catch((cause) =>
          setError(
            cause instanceof Error ? cause.message : "Không tải được yêu cầu.",
          ),
        ),
    [id, admin],
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (body.trim().length < 2 || busy) return;
    setBusy(true);
    try {
      const next = await aftercareApi.reply(id, body.trim(), admin, internal);
      setTicket(next);
      setBody("");
      setInternal(false);
      toast.success(internal ? "Đã lưu ghi chú nội bộ." : "Đã gửi phản hồi.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không gửi được phản hồi.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function update(patch: {
    status?: SupportStatus;
    category?: SupportCategory;
  }) {
    if (busy) return;
    setBusy(true);
    try {
      setTicket(await aftercareApi.updateTicket(id, patch));
      toast.success("Đã cập nhật yêu cầu.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không cập nhật được yêu cầu.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!ticket) return <LoadingState />;
  return (
    <div className={admin ? "mx-auto max-w-[1200px] space-y-5" : "space-y-6"}>
      {!admin && (
        <Link
          href={admin ? "/admin/support" : "/account/support"}
          className={`inline-flex items-center gap-1.5 text-sm font-medium hover:underline ${admin ? "text-muted-foreground" : "text-[#8e6126]"}`}
        >
          <ArrowLeft className="size-4" /> Tất cả yêu cầu
        </Link>
      )}
      {admin ? (
        <AdminPageHeader
          breadcrumbs={[{ label: "Hỗ trợ", href: "/admin/support" }]}
          title={ticket.subject}
          description={`${ticket.code} · ${ticket.customer?.name ?? "Khách hàng"} · ${formatVietnamDateTime(ticket.createdAt)}`}
          badge={
            <Badge variant="outline">
              {supportStatusLabels[ticket.status]}
            </Badge>
          }
        />
      ) : (
        <AccountHeader
          eyebrow={ticket.code}
          title={ticket.subject}
          description={`Tạo lúc ${formatVietnamDateTime(ticket.createdAt)}`}
        />
      )}
      <div className={admin ? "rounded-xl border bg-card p-5" : panelClass}>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {!admin && (
            <Badge variant="outline">
              {supportStatusLabels[ticket.status]}
            </Badge>
          )}
          <Badge variant="secondary">
            {supportCategoryLabels[ticket.category]}
          </Badge>
          {ticket.booking && (
            <Link
              href={
                admin
                  ? `/admin/bookings/${ticket.booking.id}`
                  : `/account/bookings/${ticket.booking.id}`
              }
              className="font-medium underline underline-offset-2"
            >
              Đơn {ticket.booking.code ?? ticket.booking.id.slice(0, 8)}
            </Link>
          )}
        </div>
        {admin && (
          <div className="mt-5 flex flex-wrap gap-4 border-t pt-5">
            <div>
              <p className="mb-2 text-sm font-medium">Phân loại</p>
              <Select
                value={ticket.category}
                disabled={busy}
                onValueChange={(value) =>
                  void update({ category: value as SupportCategory })
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(supportCategoryLabels).map(
                    ([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Trạng thái</p>
              <Select
                value={ticket.status}
                disabled={busy}
                onValueChange={(value) =>
                  void update({ status: value as SupportStatus })
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(supportStatusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>
      <section
        className={admin ? "rounded-xl border bg-card p-5 sm:p-6" : panelClass}
        aria-label="Lịch sử trao đổi"
      >
        <h2 className="mb-5 text-lg font-semibold">Trao đổi</h2>
        <ol className="space-y-4">
          {ticket.messages?.map((message) => (
            <li
              key={message.id}
              className={`rounded-xl border p-4 ${message.internal ? "border-amber-200 bg-amber-50" : "bg-background"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  {message.author.name}{" "}
                  {message.internal
                    ? "· Ghi chú nội bộ"
                    : message.author.role === "ADMIN"
                      ? "· Lumora"
                      : ""}
                </span>
                <time>{formatVietnamDateTime(message.createdAt)}</time>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">
                {message.body}
              </p>
            </li>
          ))}
        </ol>
        {ticket.status === "CLOSED" ? (
          <p className="mt-5 rounded-lg bg-muted p-4 text-sm">
            Yêu cầu đã đóng.{" "}
            {admin
              ? "Chuyển trạng thái sang Đang xử lý để tiếp tục phản hồi."
              : "Bạn có thể mở yêu cầu hỗ trợ mới."}
          </p>
        ) : (
          <form onSubmit={reply} className="mt-6 space-y-3 border-t pt-5">
            <label htmlFor="support-reply" className="text-sm font-semibold">
              {admin ? "Phản hồi khách hàng" : "Gửi thêm thông tin"}
            </label>
            <Textarea
              id="support-reply"
              required
              minLength={2}
              maxLength={5000}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              className="min-h-28"
              placeholder="Nhập nội dung…"
            />
            {admin && (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={internal}
                  onCheckedChange={(value) => setInternal(value === true)}
                />{" "}
                Ghi chú nội bộ (khách không thấy)
              </label>
            )}
            {!admin && ticket.status === "RESOLVED" && (
              <p className="text-xs text-muted-foreground">
                Phản hồi của bạn sẽ mở lại yêu cầu.
              </p>
            )}
            <Button disabled={busy || body.trim().length < 2}>
              <Send className="size-4" />{" "}
              {busy ? "Đang gửi…" : internal ? "Lưu ghi chú" : "Gửi phản hồi"}
            </Button>
          </form>
        )}
      </section>
      {admin && !!ticket.events?.length && (
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Lịch sử xử lý</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {ticket.events.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap justify-between gap-2 border-b py-2 last:border-0"
              >
                <span>
                  {event.actor.name} · {event.action}
                  {event.detail ? ` · ${event.detail}` : ""}
                </span>
                <time className="text-muted-foreground">
                  {formatVietnamDateTime(event.createdAt)}
                </time>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
