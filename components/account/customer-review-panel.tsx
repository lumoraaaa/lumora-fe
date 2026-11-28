"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import {
  aftercareApi,
  reviewStatusLabels,
  type BookingReview,
} from "@/lib/aftercare";
import { panelClass } from "@/components/account/account-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function CustomerReviewPanel({ bookingId }: { bookingId: string }) {
  const [review, setReview] = useState<BookingReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void aftercareApi
      .myReviews(bookingId)
      .then((result) => {
        if (active) {
          setReview(result.rows[0] ?? null);
          setError("");
        }
      })
      .catch((cause) => {
        if (active)
          setError(
            cause instanceof Error ? cause.message : "Không tải được đánh giá.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1 || body.trim().length < 10 || busy) return;
    setBusy(true);
    try {
      const created = await aftercareApi.createReview({
        bookingId,
        rating,
        title: title.trim() || undefined,
        body: body.trim(),
      });
      setReview(created);
      toast.success("Cảm ơn bạn. Đánh giá đã được gửi để duyệt.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không gửi được đánh giá.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={panelClass} aria-labelledby="review-heading">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e6126]">
        Sau buổi chụp
      </p>
      <h2 id="review-heading" className="mt-2 text-xl font-semibold">
        Đánh giá trải nghiệm
      </h2>
      {loading ? (
        <p className="mt-3 text-sm text-[#2f2117]/65">Đang tải đánh giá…</p>
      ) : error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      ) : review ? (
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span
              aria-label={`${review.rating} trên 5 sao`}
              className="text-[#8e6126]"
            >
              {"★".repeat(review.rating)}
              {"☆".repeat(5 - review.rating)}
            </span>
            <span className="rounded-full bg-[#f3ecdc] px-3 py-1 text-xs font-medium">
              {reviewStatusLabels[review.status]}
            </span>
          </div>
          {review.title && <p className="font-semibold">{review.title}</p>}
          <p className="whitespace-pre-wrap text-[#2f2117]/75">{review.body}</p>
          {review.adminResponse && (
            <div className="rounded-xl bg-[#f3ecdc] p-4">
              <p className="font-semibold">Phản hồi từ Lumora</p>
              <p className="mt-1 whitespace-pre-wrap">{review.adminResponse}</p>
            </div>
          )}
          <p className="text-xs text-[#2f2117]/55">
            Mỗi buổi chụp chỉ nhận một đánh giá chính thức.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <p className="text-sm text-[#2f2117]/70">
            Chia sẻ trải nghiệm của bạn sau khi nhận ảnh. Đánh giá sẽ được kiểm
            duyệt trước khi hiển thị công khai.
          </p>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Mức độ hài lòng *
            </legend>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} sao`}
                  aria-pressed={rating === value}
                  onClick={() => setRating(value)}
                  className="rounded-md p-1 focus-visible:outline-2 focus-visible:outline-[#8e6126]"
                >
                  <Star
                    className={`size-7 ${value <= rating ? "fill-[#b78b48] text-[#b78b48]" : "text-[#b8aa95]"}`}
                  />
                </button>
              ))}
            </div>
          </fieldset>
          <Input
            aria-label="Tiêu đề đánh giá"
            placeholder="Tiêu đề (không bắt buộc)"
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="border-[#ded3bf]"
          />
          <Textarea
            aria-label="Nội dung đánh giá"
            placeholder="Điều bạn hài lòng hoặc muốn chúng tôi cải thiện…"
            minLength={10}
            maxLength={2000}
            required
            value={body}
            onChange={(event) => setBody(event.target.value)}
            className="min-h-28 border-[#ded3bf]"
          />
          <Button
            disabled={busy || rating < 1 || body.trim().length < 10}
            className="bg-[#8e6126] text-white hover:bg-[#7a5220]"
          >
            {busy ? "Đang gửi…" : "Gửi đánh giá"}
          </Button>
        </form>
      )}
    </section>
  );
}
