"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { api, vnd } from "@/lib/api";
import type {
  DashboardBooking,
  DashboardData,
  DashboardPeriod,
} from "@/lib/dashboard";
import { shootLabels, type ShootStatus } from "@/lib/shoots";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const number = new Intl.NumberFormat("vi-VN");
const compact = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const dateTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const time = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
});
const periodLabels: Record<DashboardPeriod, string> = {
  "7d": "7 ngày qua",
  "30d": "30 ngày qua",
  "90d": "90 ngày qua",
};

function shortDay(value: string) {
  const [, month, day] = value.split("-");
  return `${day}/${month}`;
}

function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="text-[17px] font-semibold tracking-tight text-slate-900"
    >
      {children}
    </h2>
  );
}

function Panel({
  title,
  className = "",
  children,
  action,
}: {
  title: string;
  className?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className={`min-w-0 gap-0 shadow-none ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <CardTitle className="text-sm font-semibold text-slate-900">
          {title}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="min-w-0 pt-4">{children}</CardContent>
    </Card>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-32 items-center justify-center py-8 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

function Delta({
  current,
  previous,
  inverse = false,
}: {
  current: number | null;
  previous: number | null;
  inverse?: boolean;
}) {
  if (current === null || previous === null)
    return <span className="text-xs text-slate-500">Chưa có kỳ đối chiếu</span>;
  if (previous === 0)
    return (
      <span className="text-xs text-slate-500">
        Kỳ trước: {number.format(previous)}
      </span>
    );
  const change = ((current - previous) / Math.abs(previous)) * 100;
  const improved = inverse ? change <= 0 : change >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium ${improved ? "text-emerald-700" : "text-rose-700"}`}
    >
      {change >= 0 ? (
        <ArrowUpRight className="size-3.5" aria-hidden />
      ) : (
        <ArrowDownRight className="size-3.5" aria-hidden />
      )}
      {Math.abs(change).toLocaleString("vi-VN", {
        maximumFractionDigits: 1,
      })}
      % so với kỳ trước
    </span>
  );
}

function Kpi({
  label,
  value,
  current,
  previous,
  compare,
  note,
  inverse,
  prominent,
  className,
}: {
  label: string;
  value: ReactNode;
  current?: number | null;
  previous?: number | null;
  compare: boolean;
  note?: ReactNode;
  inverse?: boolean;
  prominent?: boolean;
  className: string;
}) {
  return (
    <div
      className={`flex min-h-32 flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 ${className}`}
    >
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div>
        <p
          className={`font-semibold tracking-tight tabular-nums text-slate-950 ${prominent ? "text-[28px] leading-9" : "text-[23px] leading-8"}`}
        >
          {value}
        </p>
        <div className="mt-1 min-h-4 text-xs text-slate-500">
          {compare && current !== undefined && previous !== undefined ? (
            <Delta current={current} previous={previous} inverse={inverse} />
          ) : (
            note
          )}
        </div>
      </div>
    </div>
  );
}

function ScheduleList({ rows }: { rows: DashboardBooking[] }) {
  if (!rows.length) return <Empty>Không có lịch chụp trong khoảng này.</Empty>;
  return (
    <div className="divide-y divide-slate-100">
      {rows.map((item) => (
        <Link
          href={`/admin/bookings/${item.id}`}
          key={item.id}
          className="flex items-start gap-3 py-3 first:pt-0 last:pb-0 hover:text-primary"
        >
          <div className="w-12 shrink-0 rounded-md bg-slate-100 px-1.5 py-1 text-center text-[11px] font-semibold tabular-nums text-slate-700">
            {time.format(new Date(item.startAt))}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {item.customerName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {dateTime.format(new Date(item.startAt))} ·{" "}
              {item.photographerName}
            </p>
          </div>
          <span className="hidden max-w-24 truncate text-[11px] text-slate-500 sm:block">
            {shootLabels[item.status as ShootStatus] ?? item.status}
          </span>
        </Link>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Đang tải Dashboard">
      <div className="grid grid-cols-12 gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton
            key={index}
            className={`h-32 rounded-xl ${index === 0 ? "col-span-12 xl:col-span-6" : index < 3 ? "col-span-6 xl:col-span-3" : "col-span-6 xl:col-span-4"}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-12 gap-4">
        <Skeleton className="col-span-12 h-80 rounded-xl xl:col-span-8" />
        <Skeleton className="col-span-12 h-80 rounded-xl xl:col-span-4" />
      </div>
      <Skeleton className="h-56 rounded-xl" />
    </div>
  );
}

export function AdminDashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("30d");
  const [compare, setCompare] = useState(true);
  const [reload, setReload] = useState(0);
  const [snapshot, setSnapshot] = useState<{
    key: string;
    data: DashboardData | null;
    error: string;
  } | null>(null);
  const requestKey = `${period}:${reload}`;

  useEffect(() => {
    let active = true;
    const key = `${period}:${reload}`;
    api<DashboardData>(`/admin/dashboard?period=${period}`)
      .then((result) => {
        if (active) setSnapshot({ key, data: result, error: "" });
      })
      .catch((cause) => {
        if (active)
          setSnapshot({
            key,
            data: null,
            error:
              cause instanceof Error
                ? cause.message
                : "Không tải được số liệu Dashboard.",
          });
      });
    return () => {
      active = false;
    };
  }, [period, reload]);

  const loading = snapshot?.key !== requestKey;
  const data = loading ? null : (snapshot?.data ?? null);
  const error = loading ? "" : (snapshot?.error ?? "");
  const k = data?.kpis;
  const hasRevenue = data?.trend.some((point) => point.revenueVnd !== 0);
  const hasBookings = data?.trend.some((point) => point.bookings > 0);
  const categoryTotal = data?.services.categories.reduce(
    (sum, category) => sum + Math.max(0, category.revenueVnd),
    0,
  );

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 pb-8">
      <AdminPageHeader
        title="Dashboard"
        actions={
          <>
            <Select
              value={period}
              onValueChange={(value) => setPeriod(value as DashboardPeriod)}
            >
              <SelectTrigger
                aria-label="Khoảng thời gian"
                className="h-9 min-w-32 bg-white"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(periodLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <label className="flex items-center gap-2 whitespace-nowrap px-1 text-xs font-medium text-slate-600">
              <Switch
                size="sm"
                checked={compare}
                onCheckedChange={setCompare}
                aria-label="So với kỳ trước"
              />
              So với kỳ trước
            </label>
            <Button asChild size="sm">
              <Link href="/admin/bookings/new">
                <CalendarPlus className="size-4" aria-hidden />
                Tạo lịch đặt
              </Link>
            </Button>
          </>
        }
      />
      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <AdminMessage error={error} />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setReload((value) => value + 1)}
          >
            <RefreshCw className="size-4" aria-hidden /> Thử lại
          </Button>
        </div>
      )}
      {loading && <DashboardSkeleton />}
      {!loading && data && k && (
        <>
          <section className="space-y-3" aria-labelledby="dashboard-kpis">
            <SectionTitle id="dashboard-kpis">KPI kinh doanh</SectionTitle>
            <div className="grid grid-cols-12 gap-3">
              <Kpi
                label="Doanh thu thuần"
                value={vnd(k.revenueVnd)}
                current={k.revenueVnd}
                previous={k.previousRevenueVnd}
                compare={compare}
                note={`Thu ${vnd(k.grossReceiptsVnd)} · hoàn ${vnd(k.refundsVnd)}`}
                prominent
                className="col-span-12 sm:col-span-6 xl:col-span-6"
              />
              <Kpi
                label="Lịch đặt"
                value={number.format(k.bookings)}
                current={k.bookings}
                previous={k.previousBookings}
                compare={compare}
                note="Không gồm lịch hết hạn"
                className="col-span-6 sm:col-span-3 xl:col-span-3"
              />
              <Kpi
                label="Khách hàng mới"
                value={number.format(k.newCustomers)}
                current={k.newCustomers}
                previous={k.previousNewCustomers}
                compare={compare}
                note="Tài khoản mới đăng ký"
                className="col-span-6 sm:col-span-3 xl:col-span-3"
              />
              <Kpi
                label="Giá trị TB / lịch"
                value={
                  k.averageBookingVnd === null ? "—" : vnd(k.averageBookingVnd)
                }
                current={k.averageBookingVnd}
                previous={k.previousAverageBookingVnd}
                compare={compare}
                note="Lịch có giá, chưa hủy"
                className="col-span-12 sm:col-span-6 xl:col-span-4"
              />
              <Kpi
                label="Công nợ đến hạn"
                value={vnd(k.receivablesVnd)}
                compare={compare}
                note="Đã chụp, chưa thu đủ"
                className="col-span-6 sm:col-span-3 xl:col-span-4"
              />
              <Kpi
                label="Tỷ lệ hủy"
                value={
                  k.cancellationRate === null ? "—" : `${k.cancellationRate}%`
                }
                current={k.cancellationRate}
                previous={k.previousCancellationRate}
                compare={compare}
                inverse
                note="Trên lịch tạo trong kỳ"
                className="col-span-6 sm:col-span-3 xl:col-span-4"
              />
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-analytics">
            <SectionTitle id="dashboard-analytics">
              Phân tích kinh doanh
            </SectionTitle>
            <div className="grid grid-cols-12 gap-4">
              <Panel
                title="Doanh thu thuần theo ngày"
                className="col-span-12 xl:col-span-8"
              >
                {hasRevenue ? (
                  <ChartContainer
                    config={{
                      revenueVnd: { label: "Doanh thu", color: "#11182f" },
                    }}
                    className="h-64 w-full aspect-auto"
                  >
                    <AreaChart
                      data={data.trend}
                      margin={{ top: 8, right: 10, bottom: 0, left: -12 }}
                    >
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={shortDay}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={26}
                      />
                      <YAxis
                        tickFormatter={(value: number) => compact.format(value)}
                        tickLine={false}
                        axisLine={false}
                        width={52}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) => shortDay(String(value))}
                            formatter={(value) => (
                              <span className="font-medium tabular-nums">
                                {vnd(Number(value))}
                              </span>
                            )}
                          />
                        }
                      />
                      <Area
                        dataKey="revenueVnd"
                        type="monotone"
                        stroke="var(--color-revenueVnd)"
                        fill="var(--color-revenueVnd)"
                        fillOpacity={0.08}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ChartContainer>
                ) : (
                  <Empty>Chưa có khoản thu được ghi nhận trong kỳ.</Empty>
                )}
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>
                    Tiền thu:{" "}
                    <strong className="text-slate-800">
                      {vnd(k.grossReceiptsVnd)}
                    </strong>
                  </span>
                  <span>
                    Hoàn tiền:{" "}
                    <strong className="text-slate-800">
                      {vnd(k.refundsVnd)}
                    </strong>
                  </span>
                  <span>
                    Gồm tiền trả trước và trả sau buổi chụp; đã trừ hoàn tiền.
                  </span>
                </div>
              </Panel>
              <Panel
                title="Xu hướng đặt lịch"
                className="col-span-12 xl:col-span-4"
              >
                {hasBookings ? (
                  <ChartContainer
                    config={{
                      bookings: { label: "Lịch đặt", color: "#11182f" },
                    }}
                    className="h-64 w-full aspect-auto"
                  >
                    <BarChart
                      data={data.trend}
                      margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
                    >
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={shortDay}
                        tickLine={false}
                        axisLine={false}
                        minTickGap={26}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        width={30}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            labelFormatter={(value) => shortDay(String(value))}
                          />
                        }
                      />
                      <Bar
                        dataKey="bookings"
                        fill="var(--color-bookings)"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={24}
                      />
                    </BarChart>
                  </ChartContainer>
                ) : (
                  <Empty>Chưa có lịch đặt trong kỳ.</Empty>
                )}
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  {number.format(k.bookings)} lịch đặt · không tính lượt giữ chỗ
                  hết hạn
                </p>
              </Panel>
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-operations">
            <SectionTitle id="dashboard-operations">Vận hành</SectionTitle>
            <div className="grid grid-cols-12 gap-4">
              <Panel
                title="Lịch chụp hôm nay"
                className="col-span-12 md:col-span-6 xl:col-span-4"
              >
                <ScheduleList rows={data.operations.today} />
              </Panel>
              <Panel
                title="Lịch sắp tới · 7 ngày"
                className="col-span-12 md:col-span-6 xl:col-span-4"
              >
                <ScheduleList rows={data.operations.upcoming} />
              </Panel>
              <Panel title="Cần xử lý" className="col-span-12 xl:col-span-4">
                <div className="divide-y divide-slate-100">
                  {data.operations.tasks.map((task) => (
                    <Link
                      href={task.href}
                      key={task.label}
                      className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 hover:text-primary"
                    >
                      <span className="min-w-0 truncate text-sm text-slate-700">
                        {task.label}
                      </span>
                      <span
                        className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${task.count ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}
                      >
                        {task.count}
                      </span>
                    </Link>
                  ))}
                </div>
              </Panel>
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-services">
            <SectionTitle id="dashboard-services">
              Hiệu quả dịch vụ
            </SectionTitle>
            <div className="grid grid-cols-12 gap-4">
              <Panel
                title="Gói chụp được đặt nhiều"
                className="col-span-12 xl:col-span-7"
              >
                {data.services.packages.length ? (
                  <div className="divide-y divide-slate-100">
                    {data.services.packages.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <span className="w-5 shrink-0 text-xs font-semibold tabular-nums text-slate-400">
                          {index + 1}
                        </span>
                        <Link
                          href={`/admin/services/packages/${item.id}/edit`}
                          className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 hover:underline"
                        >
                          {item.name}
                        </Link>
                        <span className="shrink-0 text-xs tabular-nums text-slate-500">
                          {item.bookings} lịch
                        </span>
                        <span className="hidden w-32 shrink-0 text-right text-sm font-medium tabular-nums text-slate-800 sm:block">
                          {vnd(item.bookedValueVnd)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty>Chưa có gói chụp được đặt trong kỳ.</Empty>
                )}
              </Panel>
              <Panel
                title="Doanh thu theo danh mục"
                className="col-span-12 xl:col-span-5"
              >
                {data.services.categories.length ? (
                  <div className="space-y-4">
                    {data.services.categories.map((item) => (
                      <div key={item.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="truncate text-slate-700">
                            {item.name}
                          </span>
                          <span className="shrink-0 font-medium tabular-nums text-slate-900">
                            {vnd(item.revenueVnd)}
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-slate-800"
                            style={{
                              width: `${categoryTotal ? (Math.max(0, item.revenueVnd) / categoryTotal) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty>Chưa có doanh thu theo danh mục.</Empty>
                )}
              </Panel>
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-staff">
            <SectionTitle id="dashboard-staff">Nhân sự</SectionTitle>
            <Panel title="Khối lượng và tiến độ nhiếp ảnh gia">
              {data.staff.length ? (
                <div className="overflow-x-auto">
                  <Table className="min-w-[640px] text-sm">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nhiếp ảnh gia</TableHead>
                        <TableHead className="text-right">
                          Buổi trong kỳ
                        </TableHead>
                        <TableHead className="text-right">Hoàn tất</TableHead>
                        <TableHead className="text-right">Sắp tới</TableHead>
                        <TableHead className="text-right">
                          Bàn giao đúng hạn
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.staff.map((person) => (
                        <TableRow key={person.id}>
                          <TableCell>
                            <Link
                              href={`/admin/photographers/${person.id}/edit`}
                              className="font-medium text-slate-900 hover:underline"
                            >
                              {person.name}
                            </Link>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {person.shoots}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {person.completed}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {person.upcoming}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {person.onTimeRate === null
                              ? "—"
                              : `${person.onTimeRate}%`}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <Empty>Chưa có nhiếp ảnh gia đang hoạt động.</Empty>
              )}
            </Panel>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-customers">
            <SectionTitle id="dashboard-customers">Khách hàng</SectionTitle>
            <div className="grid grid-cols-12 gap-4">
              <Panel
                title="Tăng trưởng khách hàng"
                className="col-span-12 xl:col-span-4"
              >
                <div className="grid grid-cols-2 divide-x divide-slate-100">
                  <div className="pr-4">
                    <p className="text-2xl font-semibold tabular-nums text-slate-950">
                      {data.customers.new}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Tài khoản mới</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-2xl font-semibold tabular-nums text-slate-950">
                      {data.customers.repeat}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Khách quay lại đặt lịch
                    </p>
                  </div>
                </div>
              </Panel>
              <Panel
                title="Khách hàng có giá trị cao"
                className="col-span-12 xl:col-span-8"
              >
                {data.customers.top.length ? (
                  <div className="divide-y divide-slate-100">
                    {data.customers.top.map((customer) => (
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        key={customer.id}
                        className="flex items-center gap-3 py-2 first:pt-0 last:pb-0 hover:text-primary"
                      >
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
                          {customer.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {customer.bookings} lịch
                        </span>
                        <span className="w-32 text-right text-sm font-semibold tabular-nums text-slate-900">
                          {vnd(customer.netPaidVnd)}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Empty>Chưa có khách hàng đã thanh toán.</Empty>
                )}
              </Panel>
            </div>
          </section>

          <section className="space-y-3" aria-labelledby="dashboard-activity">
            <SectionTitle id="dashboard-activity">
              Hoạt động gần đây
            </SectionTitle>
            <Panel title="Giao dịch và cập nhật lịch đặt">
              {data.activity.length ? (
                <div className="overflow-x-auto">
                  <Table className="min-w-[680px] text-sm">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Hoạt động</TableHead>
                        <TableHead>Khách hàng</TableHead>
                        <TableHead>Mã lịch</TableHead>
                        <TableHead className="text-right">Số tiền</TableHead>
                        <TableHead className="text-right">Thời gian</TableHead>
                        <TableHead className="w-8" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.activity.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-slate-800">
                            {item.kind === "PREPAY"
                              ? "Thanh toán ngay khi đặt"
                              : item.kind === "FINAL"
                                ? "Thanh toán sau buổi chụp"
                                : item.kind === "REFUND"
                                  ? "Hoàn tiền"
                                  : (shootLabels[item.status as ShootStatus] ??
                                    "Cập nhật lịch")}
                          </TableCell>
                          <TableCell className="max-w-44 truncate">
                            {item.customerName}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-slate-500">
                            {item.code ?? `#${item.bookingId.slice(0, 8)}`}
                          </TableCell>
                          <TableCell
                            className={`text-right font-medium tabular-nums ${item.amountVnd < 0 ? "text-rose-700" : "text-slate-900"}`}
                          >
                            {item.kind === "STATUS" ? "—" : vnd(item.amountVnd)}
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-right text-xs tabular-nums text-slate-500">
                            {dateTime.format(new Date(item.occurredAt))}
                          </TableCell>
                          <TableCell>
                            <Link
                              href={item.href}
                              aria-label="Xem hoạt động"
                              className="inline-flex size-7 items-center justify-center rounded-md hover:bg-slate-100"
                            >
                              <ArrowRight className="size-4" />
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <Empty>Chưa có giao dịch hoặc hoạt động nghiệp vụ.</Empty>
              )}
            </Panel>
          </section>
        </>
      )}
    </div>
  );
}
