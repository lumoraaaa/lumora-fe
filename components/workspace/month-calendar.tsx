"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayKey } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CalendarEvent = {
  id: string;
  /** Local day key (YYYY-MM-DD). */
  day: string;
  label: ReactNode;
  tone: "shoot" | "personal" | "dayoff" | "done" | "warning";
  href?: string;
  title?: string;
};

const tones: Record<CalendarEvent["tone"], string> = {
  shoot: "border-[#c9a774] bg-[#f6ecdf] text-[#5c3d1e]",
  personal: "border-[#cfd8e6] bg-[#eef1f6] text-[#3b4a63]",
  dayoff: "border-[#e3c4bd] bg-[#fbeceb] text-[#9b2c22]",
  done: "border-[#bfdccb] bg-[#e8f4ee] text-[#21613f]",
  warning: "border-[#f1cf9b] bg-[#fff1dc] text-[#8a4b08]",
};
const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** First and last day keys of the 6-week grid that shows `month` (YYYY-MM). */
export function monthGrid(month: string) {
  const [year, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, m - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday first
  const start = new Date(first.getTime() - offset * 86_400_000);
  const days = Array.from({ length: 42 }, (_, i) =>
    new Date(start.getTime() + i * 86_400_000).toISOString().slice(0, 10),
  );
  return {
    days,
    /** UTC instants covering the grid in Vietnam time. */
    from: new Date(`${days[0]}T00:00:00+07:00`),
    to: new Date(new Date(`${days[41]}T00:00:00+07:00`).getTime() + 86_400_000),
  };
}

export function shiftMonth(month: string, delta: number) {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, m - 1 + delta, 1));
  return date.toISOString().slice(0, 7);
}

export function currentMonth() {
  return dayKey(new Date()).slice(0, 7);
}

export function MonthCalendar({
  month,
  events,
  onMonthChange,
  onDayClick,
  dayDecoration,
  loading = false,
}: {
  month: string;
  events: CalendarEvent[];
  onMonthChange: (month: string) => void;
  onDayClick?: (day: string) => void;
  dayDecoration?: (day: string) => string | undefined;
  loading?: boolean;
}) {
  const { days } = monthGrid(month);
  const today = dayKey(new Date());
  const byDay = new Map<string, CalendarEvent[]>();
  for (const event of events)
    byDay.set(event.day, [...(byDay.get(event.day) ?? []), event]);
  const title = new Intl.DateTimeFormat("vi-VN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));

  return (
    <div className="overflow-hidden rounded-[20px] border border-[#ded3bf] bg-[#fffaf0]">
      <div className="flex items-center justify-between gap-3 border-b border-[#ded3bf] px-4 py-3">
        <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold capitalize">
          {title}
        </p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tháng trước"
            onClick={() => onMonthChange(shiftMonth(month, -1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMonthChange(currentMonth())}
          >
            Hôm nay
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Tháng sau"
            onClick={() => onMonthChange(shiftMonth(month, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <div
        className={cn(
          "grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground",
        )}
      >
        {weekdays.map((day) => (
          <div key={day} className="border-b border-[#ded3bf]/70 py-2">
            {day}
          </div>
        ))}
      </div>
      <div
        className={cn("grid grid-cols-7", loading && "opacity-60")}
        aria-busy={loading}
      >
        {days.map((day) => {
          const inMonth = day.startsWith(month);
          const items = byDay.get(day) ?? [];
          const label = new Intl.DateTimeFormat("vi-VN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          }).format(new Date(`${day}T00:00:00Z`));
          return (
            <div
              key={day}
              className={cn(
                "min-h-24 border-b border-r border-[#ded3bf]/60 p-1.5 text-left sm:min-h-28",
                !inMonth && "bg-[#f9f7f1] text-muted-foreground/70",
                dayDecoration?.(day),
              )}
            >
              <div className="flex items-center justify-between">
                {onDayClick ? (
                  <button
                    type="button"
                    onClick={() => onDayClick(day)}
                    aria-label={`${label}, ${items.length} mục`}
                    className={cn(
                      "grid size-7 place-items-center rounded-full text-xs font-semibold hover:bg-[#f3ecdc]",
                      day === today &&
                        "bg-[#8e6126] text-[#f9f7f1] hover:bg-[#7a5220]",
                    )}
                  >
                    {Number(day.slice(8))}
                  </button>
                ) : (
                  <span
                    aria-label={label}
                    className={cn(
                      "grid size-7 place-items-center rounded-full text-xs font-semibold",
                      day === today && "bg-[#8e6126] text-[#f9f7f1]",
                    )}
                  >
                    {Number(day.slice(8))}
                  </span>
                )}
              </div>
              <ul className="mt-1 space-y-1">
                {items.slice(0, 3).map((event) => {
                  const chip = (
                    <span
                      className={cn(
                        "block truncate rounded-md border px-1.5 py-0.5 text-[11px] leading-4",
                        tones[event.tone],
                      )}
                      title={event.title}
                    >
                      {event.label}
                    </span>
                  );
                  return (
                    <li key={event.id}>
                      {event.href ? (
                        <Link
                          href={event.href}
                          className="block hover:opacity-80"
                        >
                          {chip}
                        </Link>
                      ) : (
                        chip
                      )}
                    </li>
                  );
                })}
                {items.length > 3 && (
                  <li className="px-1 text-[11px] text-muted-foreground">
                    +{items.length - 3} mục khác
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
