"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Availability = {
  packageId: string;
  date: string;
  durationMinutes: number;
  bookingBufferMinutes: number;
  slots: {
    startAt: string;
    endAt: string;
    availablePhotographers: number;
  }[];
};

function vietnamDate(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86_400_000);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}

const subscribe = () => () => {};
const serverDate = () => "";
const clientToday = () => vietnamDate();
const clientTomorrow = () => vietnamDate(1);

function time(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function PackageAvailability({ packageId }: { packageId: string }) {
  const today = useSyncExternalStore(subscribe, clientToday, serverDate);
  const tomorrow = useSyncExternalStore(subscribe, clientTomorrow, serverDate);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const date = chosenDate ?? tomorrow;
  const requestKey = `${packageId}:${date}`;
  const [result, setResult] = useState<{
    key: string;
    data: Availability | null;
    error: string;
  } | null>(null);
  const loading = Boolean(date) && result?.key !== requestKey;
  const data = result?.key === requestKey ? result.data : null;
  const error = result?.key === requestKey ? result.error : "";

  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    void api<Availability>(
      `/availability?packageId=${encodeURIComponent(packageId)}&date=${encodeURIComponent(date)}`,
      { signal: controller.signal },
    )
      .then((data) => setResult({ key: requestKey, data, error: "" }))
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          key: requestKey,
          data: null,
          error:
            cause instanceof Error
              ? cause.message
              : "Không thể tải lịch trống.",
        });
      });
    return () => controller.abort();
  }, [packageId, date, requestKey]);

  return (
    <div className="mt-8 border-t border-[#ded3bf] pt-7">
      <h3 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
        Lịch trống tham khảo
      </h3>
      <p className="mt-2 text-xs leading-5 text-[#2f2117]/60">
        Dựa trên giờ mở cửa và lịch nhiếp ảnh gia đang nhận việc.
      </p>
      <Label className="mt-5 block text-xs text-[#2f2117]/75">
        Ngày chụp
        <Input
          type="date"
          min={today || undefined}
          value={date}
          onChange={(event) => setChosenDate(event.target.value)}
          className="mt-2 h-11 w-full rounded-xl border-[#ded3bf] bg-[#fffdf8] text-[#2f2117]"
        />
      </Label>
      <div className="mt-4 min-h-12" aria-live="polite">
        {loading && (
          <p className="text-sm text-[#2f2117]/60">Đang kiểm tra lịch…</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {!loading && data && data.slots.length === 0 && (
          <p className="text-sm text-[#2f2117]/60">
            Ngày này chưa có khung giờ trống. Hãy thử ngày khác.
          </p>
        )}
        {!loading && data && data.slots.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {data.slots.map((slot) => (
              <div
                key={slot.startAt}
                className="rounded-full border border-[#ded3bf] bg-[#f9f7f1] px-3 py-2 text-center"
                title={`${slot.availablePhotographers} nhiếp ảnh gia còn trống`}
              >
                <span className="text-sm font-medium">
                  {time(slot.startAt)}
                </span>
                <span className="ml-1 text-xs text-[#2f2117]/50">
                  – {time(slot.endAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="mt-3 text-xs leading-5 text-[#2f2117]/50">
        Giờ trống có thể thay đổi. Khung giờ chỉ được giữ khi tạo đơn đặt lịch
        thành công.
      </p>
    </div>
  );
}
