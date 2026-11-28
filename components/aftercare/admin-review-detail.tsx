"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Ban } from "lucide-react";
import {
  aftercareApi,
  reviewStatusLabels,
  type BookingReview,
  type ReviewStatus,
} from "@/lib/aftercare";
import { formatVietnamDateTime } from "@/lib/customer-bookings";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ErrorState, LoadingState } from "@/components/workspace/states";

export function AdminReviewDetail({ id }: { id: string }) {
  const [review, setReview] = useState<BookingReview | null>(null);
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const load = useCallback(
    () =>
      aftercareApi
        .review(id)
        .then((value) => {
          setReview(value);
          setResponse(value.adminResponse ?? "");
          setError("");
        })
        .catch((cause) =>
          setError(
            cause instanceof Error ? cause.message : "Không tải được đánh giá.",
          ),
        ),
    [id],
  );
  useEffect(() => {
    void load();
  }, [load]);
  async function moderate(status: ReviewStatus) {
    if (busy || (status === "REJECTED" && response.trim().length < 2)) return;
    setBusy(true);
    try {
      await aftercareApi.moderate(id, {
        status,
        adminResponse: response.trim() || undefined,
      });
      await load();
      toast.success(
        status === "APPROVED" ? "Đã duyệt đánh giá." : "Đã từ chối đánh giá.",
      );
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không xử lý được đánh giá.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!review) return <LoadingState />;
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <AdminPageHeader
        breadcrumbs={[{ label: "Đánh giá", href: "/admin/reviews" }]}
        title={`Đánh giá của ${review.customer?.name ?? "khách hàng"}`}
        description={`Đơn ${review.booking.code ?? "—"} · ${formatVietnamDateTime(review.createdAt)}`}
        badge={
          <Badge variant="outline">{reviewStatusLabels[review.status]}</Badge>
        }
        actions={
          <Button disabled={busy} onClick={() => void moderate("APPROVED")}>
            {busy
              ? "Đang lưu…"
              : review.status === "APPROVED"
                ? "Lưu phản hồi"
                : "Duyệt đánh giá"}
          </Button>
        }
        moreActions={[
          {
            label: "Từ chối đánh giá",
            icon: Ban,
            danger: true,
            onSelect: () => setRejectOpen(true),
          },
        ]}
      />
      <section className="rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{review.customer?.name}</p>
            <p className="text-sm text-muted-foreground">
              {review.customer?.email}
            </p>
          </div>
          <Link
            href={`/admin/bookings/${review.bookingId}`}
            className="text-sm font-medium underline"
          >
            Xem buổi chụp →
          </Link>
        </div>
        <p
          className="mt-5 text-2xl text-amber-600"
          aria-label={`${review.rating} trên 5 sao`}
        >
          {"★".repeat(review.rating)}
          {"☆".repeat(5 - review.rating)}
        </p>
        {review.title && (
          <h2 className="mt-3 text-xl font-semibold">{review.title}</h2>
        )}
        <p className="mt-3 whitespace-pre-wrap leading-relaxed">
          {review.body}
        </p>
      </section>
      <section className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold">Kiểm duyệt & phản hồi</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Chỉ đánh giá được duyệt mới xuất hiện công khai. Lý do từ chối được
          gửi cho khách.
        </p>
        <Textarea
          aria-label="Phản hồi của Lumora"
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          maxLength={2000}
          className="mt-4 min-h-32"
          placeholder="Phản hồi hoặc lý do từ chối…"
        />
        <AlertDialog open={rejectOpen} onOpenChange={setRejectOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Từ chối đánh giá?</AlertDialogTitle>
              <AlertDialogDescription>
                Đánh giá sẽ không hiển thị công khai và khách sẽ nhận được lý do
                bạn đã nhập.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Textarea
              aria-label="Lý do từ chối"
              value={response}
              onChange={(event) => setResponse(event.target.value)}
              minLength={2}
              maxLength={2000}
              placeholder="Nêu lý do cho khách hàng…"
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Quay lại</AlertDialogCancel>
              <AlertDialogAction
                disabled={busy || response.trim().length < 2}
                onClick={() => void moderate("REJECTED")}
              >
                Xác nhận từ chối
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
      {!!review.events?.length && (
        <section className="rounded-xl border bg-card p-6">
          <h2 className="font-semibold">Lịch sử xử lý</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {review.events.map((event) => (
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
