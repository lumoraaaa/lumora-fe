"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CalendarClock,
  Download,
  Repeat2,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import {
  customerStatusLabels,
  downloadCustomersCsv,
  segmentLabels,
  type CustomerList,
  type CustomerRow,
} from "@/lib/customers";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});
const formatDate = (value: string | null) =>
  value ? dateFormat.format(new Date(value)) : "—";

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.at(-1)?.[0] ?? "")).toUpperCase();
}

export function CustomerStatusBadge({
  status,
}: {
  status: CustomerRow["status"];
}) {
  return (
    <Badge
      variant={status === "SUSPENDED" ? "destructive" : "outline"}
      className={
        status === "ACTIVE"
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : undefined
      }
    >
      {customerStatusLabels[status]}
    </Badge>
  );
}

export function AdminCustomersIndex() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { query, update } = useAdminTableQuery();
  const tag = params.get("tag") ?? "";
  const [data, setData] = useState<CustomerList | null>(null);
  const [settledKey, setSettledKey] = useState("");
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  const search = useMemo(() => {
    const value = new URLSearchParams({
      page: String(query.page),
      perPage: String(query.perPage),
      sort: query.sort || "createdAt",
      order: query.sort ? query.order : "desc",
    });
    if (query.q) value.set("q", query.q);
    if (query.status) value.set("status", query.status);
    if (query.category) value.set("segment", query.category);
    if (tag) value.set("tag", tag);
    return value;
  }, [query, tag]);
  const key = search.toString();
  const loading = settledKey !== key;

  useEffect(() => {
    const controller = new AbortController();
    api<CustomerList>(`/admin/customers?${key}`, { signal: controller.signal })
      .then((value) => {
        setData(value);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được danh sách khách hàng.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setSettledKey(key);
      });
    return () => controller.abort();
  }, [key]);

  function setTag(value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set("tag", value);
    else next.delete("tag");
    next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const filters = new URLSearchParams(search);
      filters.delete("page");
      filters.delete("perPage");
      await downloadCustomersCsv(filters);
      toast.success("Đã xuất danh sách khách hàng.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không xuất được tệp.",
      );
    } finally {
      setExporting(false);
    }
  }

  const columns = useMemo<ColumnDef<CustomerRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Khách hàng",
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-9">
              <AvatarFallback className="bg-amber-50 text-xs font-semibold text-amber-800">
                {initials(row.original.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-semibold">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.original.email}
                {row.original.phone ? ` · ${row.original.phone}` : ""}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        enableSorting: false,
        cell: ({ row }) => <CustomerStatusBadge status={row.original.status} />,
      },
      {
        id: "tags",
        header: "Nhãn",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.tags.length ? (
            <div className="flex max-w-52 flex-wrap gap-1">
              {row.original.tags.slice(0, 3).map((value) => (
                <Badge key={value} variant="secondary" className="font-normal">
                  {value}
                </Badge>
              ))}
              {row.original.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{row.original.tags.length - 3}
                </span>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: "bookings",
        header: "Đơn",
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.bookings}
            <span className="text-xs text-muted-foreground">
              {" "}
              · {row.original.completed} hoàn tất
            </span>
          </span>
        ),
      },
      {
        accessorKey: "nextBookingAt",
        header: "Lịch sắp tới",
        cell: ({ row }) =>
          row.original.nextBookingAt ? (
            <span className="font-medium text-amber-800">
              {formatDate(row.original.nextBookingAt)}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: "lastBookingAt",
        header: "Lần chụp gần nhất",
        cell: ({ row }) => formatDate(row.original.lastBookingAt),
      },
      {
        accessorKey: "netPaidVnd",
        header: "Thực thu",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {vnd(row.original.netPaidVnd)}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày đăng ký",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
    ],
    [],
  );

  const summary = data?.summary;
  const cards = summary
    ? [
        {
          label: "Tổng khách hàng",
          value: summary.total.toLocaleString("vi-VN"),
          hint: `${summary.active} hoạt động · ${summary.suspended} đã khóa`,
          icon: Users,
        },
        {
          label: "Khách mới 30 ngày",
          value: summary.newLast30Days.toLocaleString("vi-VN"),
          hint: "Tài khoản đăng ký gần đây",
          icon: UserPlus,
        },
        {
          label: "Có lịch sắp tới",
          value: summary.withUpcoming.toLocaleString("vi-VN"),
          hint: "Đã xác nhận hoặc chờ thanh toán",
          icon: CalendarClock,
        },
        {
          label: "Tỉ lệ quay lại",
          value: summary.repeatRate === null ? "—" : `${summary.repeatRate}%`,
          hint: `Thực thu ${vnd(summary.netPaidVnd)}`,
          icon: summary.repeatRate === null ? Wallet : Repeat2,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Khách hàng"
        description="Hồ sơ, lịch sử đặt chụp, thanh toán và ghi chú chăm sóc từng khách hàng."
        actions={
          <Button
            variant="outline"
            onClick={() => void exportCsv()}
            disabled={exporting}
          >
            <Download className="size-4" />
            {exporting ? "Đang xuất…" : "Xuất CSV"}
          </Button>
        }
      />

      <section
        aria-label="Tổng quan khách hàng"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summary
          ? cards.map((card) => (
              <Card key={card.label} className="py-0">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {card.label}
                    </p>
                    <card.icon className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {card.hint}
                  </p>
                </CardContent>
              </Card>
            ))
          : Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
      </section>

      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={data?.rows ?? []}
        total={data?.total ?? 0}
        query={query}
        update={update}
        loading={loading}
        searchPlaceholder="Tìm tên, email hoặc số điện thoại…"
        filterOptions={[
          { value: "ACTIVE", label: customerStatusLabels.ACTIVE },
          { value: "SUSPENDED", label: customerStatusLabels.SUSPENDED },
        ]}
        additionalFilters={[
          {
            key: "category",
            label: "Nhóm khách",
            options: Object.entries(segmentLabels).map(([value, label]) => ({
              value,
              label,
            })),
          },
        ]}
        toolbar={
          data && data.tags.length > 0 ? (
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Lọc theo nhãn"
            >
              {data.tags.slice(0, 8).map((item) => (
                <Button
                  key={item.tag}
                  size="sm"
                  variant={tag === item.tag ? "default" : "outline"}
                  className="h-8 rounded-full"
                  aria-pressed={tag === item.tag}
                  onClick={() => setTag(tag === item.tag ? "" : item.tag)}
                >
                  {item.tag}
                  <span className="text-xs opacity-70">{item.count}</span>
                  {tag === item.tag && <X className="size-3" />}
                </Button>
              ))}
            </div>
          ) : undefined
        }
        emptyMessage={
          query.q || query.status || query.category || tag
            ? "Không có khách hàng phù hợp với bộ lọc."
            : "Chưa có khách hàng nào đăng ký."
        }
        onRowClick={(item) => router.push(`/admin/customers/${item.id}`)}
      />
    </div>
  );
}
