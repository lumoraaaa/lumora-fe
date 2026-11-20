"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, vnd } from "@/lib/api";
import {
  bookingStatusLabels,
  formatVietnamDateTime,
  type CustomerBooking,
} from "@/lib/customer-bookings";
import { panelClass } from "@/components/private-area";

type BookingPage = { rows: CustomerBooking[]; total: number };
const PER_PAGE = 10;

export function CustomerBookingList() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<BookingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void api<BookingPage>(`/me/bookings?page=${page}&perPage=${PER_PAGE}`, {
      signal: controller.signal,
    })
      .then((data) => {
        setResult(data);
        setError("");
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được đơn đặt lịch.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page]);

  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / PER_PAGE));
  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-medium">Lịch sử đặt lịch</h2>
          <p className="mt-2 text-sm text-stone-600">
            Theo dõi trạng thái và thông tin các buổi chụp của bạn.
          </p>
        </div>
        <Link
          href="/booking"
          className="rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-700"
        >
          Đặt lịch mới
        </Link>
      </div>
      {loading && (
        <p role="status" className="mt-8 text-sm text-stone-500">
          Đang tải đơn đặt lịch…
        </p>
      )}
      {error && (
        <p role="alert" className="mt-8 text-sm text-red-700">
          {error}
        </p>
      )}
      {!loading && !error && result?.rows.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed border-stone-300 p-8 text-center text-stone-600">
          Bạn chưa có đơn đặt lịch nào.
        </div>
      )}
      {!loading && !error && Boolean(result?.rows.length) && (
        <div className="mt-7 divide-y divide-stone-200 border-y border-stone-200">
          {result?.rows.map((booking) => (
            <Link
              href={`/account/bookings/${booking.id}`}
              key={booking.id}
              className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-stone-50 sm:px-3"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                  {booking.code}
                </p>
                <h3 className="mt-1 font-medium text-stone-900">
                  {booking.packageNameSnapshot || "Gói chụp"}
                </h3>
                <p className="mt-1 text-sm text-stone-600">
                  {formatVietnamDateTime(booking.startAt)} · {booking.location}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-medium">
                  {vnd(booking.priceSnapshotVnd ?? 0)}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {bookingStatusLabels[booking.status] ?? booking.status}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
      {!loading && !error && totalPages > 1 && (
        <nav
          aria-label="Phân trang đơn đặt lịch"
          className="mt-6 flex items-center justify-end gap-3 text-sm"
        >
          <button
            disabled={page === 1}
            onClick={() => {
              setLoading(true);
              setPage((value) => value - 1);
            }}
            className="rounded-md border border-stone-300 px-3 py-2 disabled:opacity-40"
          >
            Trước
          </button>
          <span>
            Trang {page}/{totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => {
              setLoading(true);
              setPage((value) => value + 1);
            }}
            className="rounded-md border border-stone-300 px-3 py-2 disabled:opacity-40"
          >
            Sau
          </button>
        </nav>
      )}
    </section>
  );
}
