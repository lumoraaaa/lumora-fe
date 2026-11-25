"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlarmClock,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ListTodo,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { api } from "@/lib/api";
import { shootLabels, type ShootStatus } from "@/lib/shoots";
import {
  actionLabels,
  dayKey,
  errorMessage,
  formatDate,
  formatTime,
  type DashboardBooking,
  type StaffDashboardV2,
} from "@/lib/workspace";
import {
  DeadlineBadge,
  ErrorState,
  LoadingState,
  StatCard,
  StateBlock,
  StatusBadge,
  WorkspaceHeader,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const pipelineOrder: ShootStatus[] = [
  "ASSIGNED",
  "CONFIRMED",
  "IN_PROGRESS",
  "SHOT",
  "PHOTO_SELECTION",
  "EDITING",
  "DELIVERED",
];

function weekdayLabel(key: string) {
  const today = dayKey(new Date());
  const tomorrow = dayKey(new Date(Date.now() + 86_400_000));
  if (key === today) return "Hôm nay";
  if (key === tomorrow) return "Ngày mai";
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${key}T00:00:00Z`));
}

function BookingLine({ item }: { item: DashboardBooking }) {
  return (
    <Link
      href={`/staff/bookings/${item.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-transparent p-3 transition hover:border-[#ded3bf] hover:bg-[#fffaf0]"
    >
      <span className="w-14 shrink-0 text-center">
        <span className="block font-[family-name:var(--font-cormorant)] text-2xl font-semibold leading-none">
          {formatTime(item.startAt)}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {formatTime(item.endAt)}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">
          {item.customerName}
        </span>
        <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0" aria-hidden />
          {item.location}
          {(item.packageNameSnapshot ?? item.package?.name) &&
            ` · ${item.packageNameSnapshot ?? item.package?.name}`}
        </span>
      </span>
      <StatusBadge status={item.status} />
      <ArrowRight
        className="size-4 shrink-0 text-[#ba9e69] opacity-0 transition group-hover:opacity-100"
        aria-hidden
      />
    </Link>
  );
}

export function StaffOverview() {
  const [data, setData] = useState<StaffDashboardV2 | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api<StaffDashboardV2>("/staff/dashboard")
      .then((value) => {
        setData(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được tổng quan.")),
      );
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <LoadingState />;

  const { stats, deadlines } = data;
  const byDay = new Map<string, DashboardBooking[]>();
  for (const item of data.week) {
    const key = dayKey(item.startAt);
    byDay.set(key, [...(byDay.get(key) ?? []), item]);
  }
  const pipelineMax = Math.max(
    1,
    ...pipelineOrder.map((status) => data.pipeline[status] ?? 0),
  );
  const greeting = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date());

  return (
    <div className="space-y-8">
      <WorkspaceHeader
        eyebrow={greeting}
        title={
          <>
            Chào {data.profile.displayName},{" "}
            <em className="text-[#8e6126]">hôm nay có gì?</em>
          </>
        }
        description={
          data.profile.isAvailable ? (
            <>
              Bạn đang nhận lịch mới · tối đa {data.profile.maxShootsPerDay}{" "}
              buổi/ngày.
            </>
          ) : (
            <>
              Bạn đang <strong>tạm ngưng nhận lịch</strong>. Bật lại trong{" "}
              <Link href="/staff/profile" className="underline">
                hồ sơ
              </Link>
              .
            </>
          )
        }
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/staff/schedule">
                <CalendarDays className="size-4" /> Lịch làm việc
              </Link>
            </Button>
            <Button asChild>
              <Link href="/staff/bookings?view=board">
                <ListTodo className="size-4" /> Bảng công việc
              </Link>
            </Button>
          </>
        }
      />

      <section
        aria-label="Chỉ số nhanh"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Hôm nay"
          value={data.today.length}
          hint={
            data.today[0]
              ? `Buổi đầu tiên lúc ${formatTime(data.today[0].startAt)}`
              : "Không có buổi chụp"
          }
          icon={CalendarClock}
        />
        <StatCard
          label="7 ngày tới"
          value={data.week.length}
          hint="Buổi chụp đã lên lịch"
          icon={CalendarDays}
        />
        <StatCard
          label="Cần xử lý"
          value={data.actions.length}
          hint={
            data.recentMessages
              ? `${data.recentMessages} tin nhắn mới trong 48 giờ`
              : "Không có tin nhắn mới"
          }
          icon={ListTodo}
          tone={data.actions.length ? "warning" : "default"}
        />
        <StatCard
          label="Quá hạn bàn giao"
          value={deadlines.overdue.length}
          hint={`${deadlines.dueSoon.length} buổi sắp đến hạn trong 48 giờ`}
          icon={AlarmClock}
          tone={deadlines.overdue.length ? "danger" : "default"}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Việc cần làm</CardTitle>
              <CardDescription>
                Bước tiếp theo của từng buổi chụp, ưu tiên theo hạn bàn giao.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.actions.length === 0 ? (
                <StateBlock
                  compact
                  icon={CheckCircle2}
                  title="Không có việc tồn đọng"
                  description="Mọi buổi chụp đều đang chờ khách hoặc đã hoàn tất."
                />
              ) : (
                <ul className="divide-y divide-[#ded3bf]/70">
                  {data.actions.map((item) => (
                    <li
                      key={`${item.id}-${item.action}`}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">
                          {actionLabels[item.action]}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {item.customerName} · {formatDate(item.startAt)}
                          {item.action === "RESOLVE_REVISIONS" &&
                            ` · ${item.revisions} ảnh cần sửa`}
                          {item.action === "SEND_SELECTION" &&
                            ` · ${item.previews} ảnh preview`}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        <DeadlineBadge
                          deliveryDueAt={item.deliveryDueAt}
                          status={item.status}
                        />
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/staff/bookings/${item.id}`}>
                            Mở <ArrowRight className="size-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lịch 7 ngày tới</CardTitle>
              <CardDescription>
                Buổi chụp đã xác nhận, theo giờ Việt Nam.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {byDay.size === 0 ? (
                <StateBlock
                  compact
                  icon={CalendarDays}
                  title="Tuần này còn trống"
                  description="Cập nhật ca làm việc để khách dễ đặt lịch hơn."
                  action={
                    <Button asChild variant="outline">
                      <Link href="/staff/schedule">Mở lịch làm việc</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-5">
                  {[...byDay.entries()].map(([key, items]) => (
                    <section key={key} aria-label={weekdayLabel(key)}>
                      <h3 className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#8e6126]">
                        {weekdayLabel(key)}
                      </h3>
                      <div className="space-y-1">
                        {items.map((item) => (
                          <BookingLine key={item.id} item={item} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hạn bàn giao</CardTitle>
              <CardDescription>
                Tính từ ngày chụp theo số ngày của từng gói.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...deadlines.overdue, ...deadlines.dueSoon].length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Không có buổi nào sắp đến hạn hoặc quá hạn.
                </p>
              ) : (
                [...deadlines.overdue, ...deadlines.dueSoon].map((item) => (
                  <Link
                    key={item.id}
                    href={`/staff/bookings/${item.id}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#ded3bf] bg-[#fffaf0] p-3 hover:border-[#ba9e69]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {item.customerName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {shootLabels[item.status]}
                      </span>
                    </span>
                    <DeadlineBadge
                      deliveryDueAt={item.deliveryDueAt}
                      status={item.status}
                    />
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tiến độ công việc</CardTitle>
              <CardDescription>Số buổi chụp ở từng giai đoạn.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {pipelineOrder.map((status) => {
                const count = data.pipeline[status] ?? 0;
                return (
                  <Link
                    key={status}
                    href={`/staff/bookings?view=list&statuses=${status}`}
                    className="grid grid-cols-[120px_1fr_28px] items-center gap-3 rounded-lg text-sm hover:text-[#8e6126]"
                  >
                    <span className="truncate">{shootLabels[status]}</span>
                    <span
                      className="h-2 overflow-hidden rounded-full bg-[#f3ecdc]"
                      aria-hidden
                    >
                      <span
                        className="block h-full rounded-full bg-[#8e6126]"
                        style={{ width: `${(count / pipelineMax) * 100}%` }}
                      />
                    </span>
                    <span className="text-right font-semibold tabular-nums">
                      {count}
                    </span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Hiệu suất</CardTitle>
              <CardDescription>
                Từ các buổi đã bàn giao trong 90 ngày gần nhất.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                {[
                  [
                    "Đúng hạn",
                    stats.onTimeRate === null ? "—" : `${stats.onTimeRate}%`,
                  ],
                  [
                    "Thời gian bàn giao",
                    stats.averageTurnaroundDays === null
                      ? "—"
                      : `${stats.averageTurnaroundDays} ngày`,
                  ],
                  [
                    "Tỉ lệ phải sửa",
                    stats.revisionRate === null
                      ? "—"
                      : `${stats.revisionRate}%`,
                  ],
                  ["Hoàn tất tháng này", String(stats.completedThisMonth)],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[#ded3bf] bg-[#fffaf0] p-3"
                  >
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              {stats.deliveredLast90Days === 0 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Chưa có buổi bàn giao nào để tính chỉ số.
                </p>
              )}
              {data.recentMessages > 0 && (
                <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <MessageSquare className="size-3.5" aria-hidden />
                  {data.recentMessages} tin nhắn mới trong các dự án
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
