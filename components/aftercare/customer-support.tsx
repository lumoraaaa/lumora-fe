"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LifeBuoy, Plus } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  aftercareApi,
  supportCategoryLabels,
  supportStatusLabels,
  type Page,
  type SupportCategory,
  type SupportTicket,
} from "@/lib/aftercare";
import type { CustomerBooking } from "@/lib/customer-bookings";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import { AccountHeader, panelClass } from "@/components/account/account-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";

export function CustomerSupportList() {
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const q = params.get("q") ?? "";
  const [search, setSearch] = useState(q);
  const [data, setData] = useState<Page<SupportTicket> | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ page: String(page), perPage: "10" });
    if (q) query.set("q", q);
    void aftercareApi
      .myTickets(query.toString())
      .then((result) => {
        if (active) {
          setData(result);
          setError("");
        }
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được yêu cầu hỗ trợ.",
          );
      });
    return () => {
      active = false;
    };
  }, [page, q, version]);
  const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams();
    if (search.trim()) query.set("q", search.trim());
    router.push(`/account/support${query.size ? `?${query}` : ""}`);
  }
  const pageHref = (next: number) => {
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    query.set("page", String(next));
    return `/account/support?${query}`;
  };
  return (
    <div className="space-y-6">
      <AccountHeader
        eyebrow="Chăm sóc khách hàng"
        title={
          <>
            Yêu cầu <em>hỗ trợ</em>
          </>
        }
        description="Trao đổi với Lumora về lịch chụp, thanh toán, ảnh hoặc trải nghiệm của bạn."
        actions={
          <Link
            href="/account/support/new"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#8e6126] px-5 text-sm font-medium text-white"
          >
            <Plus className="size-4" /> Tạo yêu cầu
          </Link>
        }
      />
      <form onSubmit={submit} className="flex max-w-lg gap-2">
        <Input
          aria-label="Tìm yêu cầu"
          placeholder="Tìm mã hoặc tiêu đề…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="border-[#ded3bf]"
        />
        <Button type="submit" variant="outline">
          Tìm
        </Button>
      </form>
      {error ? (
        <ErrorState
          message={error}
          onRetry={() => setVersion((value) => value + 1)}
        />
      ) : !data ? (
        <LoadingState variant="list" />
      ) : data.rows.length === 0 ? (
        <StateBlock
          icon={LifeBuoy}
          title={q ? "Không tìm thấy yêu cầu" : "Chưa có yêu cầu hỗ trợ"}
          description={
            q
              ? "Thử mã hoặc tiêu đề khác."
              : "Nếu bạn cần giúp đỡ, hãy gửi yêu cầu cho studio."
          }
        />
      ) : (
        <div className="space-y-3">
          {data.rows.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/account/support/${ticket.id}`}
              className={`${panelClass} group flex items-center justify-between gap-4 transition hover:border-[#ba9e69] hover:shadow-sm`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8e6126]">
                  {ticket.code} · {formatVietnamDateTime(ticket.createdAt)}
                </p>
                <h2 className="mt-2 truncate font-semibold">
                  {ticket.subject}
                </h2>
                <p className="mt-1 text-xs text-[#2f2117]/65">
                  {supportCategoryLabels[ticket.category]} ·{" "}
                  {supportStatusLabels[ticket.status]} ·{" "}
                  {ticket._count?.messages ?? 0} tin nhắn
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0 text-[#8e6126] group-hover:translate-x-1" />
            </Link>
          ))}
          {data.total > 10 && (
            <nav
              aria-label="Phân trang hỗ trợ"
              className="flex items-center justify-center gap-4 text-sm"
            >
              {page > 1 && (
                <Link href={pageHref(page - 1)} className="underline">
                  Trước
                </Link>
              )}
              <span>
                Trang {page}/{Math.ceil(data.total / 10)}
              </span>
              {page * 10 < data.total && (
                <Link href={pageHref(page + 1)} className="underline">
                  Sau
                </Link>
              )}
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

export function CustomerSupportNew() {
  const params = useSearchParams();
  const preset = params.get("bookingId") ?? "";
  const router = useRouter();
  const [bookings, setBookings] = useState<
    Pick<CustomerBooking, "id" | "code" | "packageNameSnapshot">[]
  >([]);
  const [bookingId, setBookingId] = useState(preset);
  const [category, setCategory] = useState<SupportCategory>("GENERAL");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void api<Page<CustomerBooking>>("/me/bookings?page=1&perPage=50")
      .then(async (result) => {
        let rows = result.rows;
        if (preset && !rows.some((item) => item.id === preset)) {
          const selected = await api<CustomerBooking>(
            `/bookings/${preset}`,
          ).catch(() => null);
          if (selected) rows = [selected, ...rows];
        }
        if (active) setBookings(rows);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [preset]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subject.trim().length < 4 || body.trim().length < 10 || busy) return;
    setBusy(true);
    try {
      const ticket = await aftercareApi.createTicket({
        subject: subject.trim(),
        body: body.trim(),
        category,
        ...(bookingId ? { bookingId } : {}),
      });
      toast.success("Đã gửi yêu cầu hỗ trợ.");
      router.push(`/account/support/${ticket.id}`);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không tạo được yêu cầu.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <Link
        href="/account/support"
        className="text-sm font-medium text-[#8e6126] hover:underline"
      >
        ← Tất cả yêu cầu
      </Link>
      <AccountHeader
        eyebrow="Chăm sóc khách hàng"
        title={
          <>
            Gửi yêu cầu <em>hỗ trợ</em>
          </>
        }
        description="Mô tả vấn đề rõ ràng để Lumora hỗ trợ bạn nhanh hơn."
      />
      <form onSubmit={submit} className={`${panelClass} max-w-2xl space-y-5`}>
        <div>
          <label className="mb-2 block text-sm font-medium">
            Liên quan đến buổi chụp (không bắt buộc)
          </label>
          <Select
            value={bookingId || "none"}
            onValueChange={(value) =>
              setBookingId(value === "none" ? "" : value)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn buổi chụp" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Không gắn buổi chụp</SelectItem>
              {bookings.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.code} · {item.packageNameSnapshot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium">Chủ đề *</label>
          <Select
            value={category}
            onValueChange={(value) => setCategory(value as SupportCategory)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(supportCategoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label
            htmlFor="support-subject"
            className="mb-2 block text-sm font-medium"
          >
            Tiêu đề *
          </label>
          <Input
            id="support-subject"
            required
            minLength={4}
            maxLength={120}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Ví dụ: Cần hỗ trợ về ảnh bàn giao"
          />
        </div>
        <div>
          <label
            htmlFor="support-body"
            className="mb-2 block text-sm font-medium"
          >
            Nội dung *
          </label>
          <Textarea
            id="support-body"
            required
            minLength={10}
            maxLength={5000}
            className="min-h-40"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Mô tả vấn đề, thời điểm và mong muốn của bạn…"
          />
        </div>
        <Button
          disabled={
            busy || subject.trim().length < 4 || body.trim().length < 10
          }
          className="bg-[#8e6126] text-white hover:bg-[#7a5220]"
        >
          {busy ? "Đang gửi…" : "Gửi yêu cầu"}
        </Button>
      </form>
    </div>
  );
}
