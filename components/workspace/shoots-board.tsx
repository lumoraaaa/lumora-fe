"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent,
} from "react";
import {
  ArrowRight,
  CalendarDays,
  Columns3,
  List,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  shootLabels,
  type ShootBookingSummary,
  type ShootStatus,
} from "@/lib/shoots";
import { dayKey, errorMessage, formatDate, formatTime } from "@/lib/workspace";
import {
  currentMonth,
  MonthCalendar,
  monthGrid,
  type CalendarEvent,
} from "@/components/workspace/month-calendar";
import {
  DeadlineBadge,
  ErrorState,
  LoadingState,
  StateBlock,
  StatusBadge,
  WorkspaceHeader,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { cn } from "@/lib/utils";

type Row = ShootBookingSummary & {
  deliveryDueAt: string | null;
  _count?: { photos: number; checklist: number };
};
type View = "list" | "board" | "calendar";

const filters: { key: string; label: string; statuses: ShootStatus[] }[] = [
  {
    key: "upcoming",
    label: "Sắp chụp",
    statuses: ["ASSIGNED", "CONFIRMED", "IN_PROGRESS"],
  },
  {
    key: "production",
    label: "Hậu kỳ",
    statuses: ["SHOT", "PHOTO_SELECTION", "EDITING"],
  },
  { key: "delivered", label: "Đã bàn giao", statuses: ["DELIVERED"] },
  { key: "done", label: "Hoàn tất", statuses: ["COMPLETED"] },
];

const columns: { status: ShootStatus[]; title: string; key: string }[] = [
  { key: "upcoming", title: "Sắp chụp", status: ["ASSIGNED", "CONFIRMED"] },
  { key: "IN_PROGRESS", title: "Đang chụp", status: ["IN_PROGRESS"] },
  { key: "SHOT", title: "Đã chụp", status: ["SHOT"] },
  {
    key: "PHOTO_SELECTION",
    title: "Khách chọn ảnh",
    status: ["PHOTO_SELECTION"],
  },
  { key: "EDITING", title: "Hậu kỳ", status: ["EDITING"] },
  { key: "DELIVERED", title: "Đã bàn giao", status: ["DELIVERED"] },
];

/** Moves a photographer may make, same rules as the API. */
const nextStatus: Partial<Record<ShootStatus, ShootStatus[]>> = {
  ASSIGNED: ["IN_PROGRESS"],
  CONFIRMED: ["IN_PROGRESS"],
  IN_PROGRESS: ["SHOT"],
  SHOT: ["PHOTO_SELECTION", "EDITING"],
  PHOTO_SELECTION: ["EDITING"],
  EDITING: ["DELIVERED"],
};

function useQueryState() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const set = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch))
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );
  return { params, set };
}

export function ShootsBoard() {
  const { params, set } = useQueryState();
  const view = (params.get("view") as View) || "list";
  const statuses = params.get("statuses") ?? "";
  const deadline = params.get("deadline") ?? "";
  const month = params.get("month") ?? currentMonth();
  const page = Number(params.get("page") ?? 1) || 1;
  const [q, setQ] = useState(params.get("q") ?? "");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [blocks, setBlocks] = useState<
    {
      id: string;
      kind: "PERSONAL" | "DAY_OFF";
      startAt: string;
      endAt: string;
      reason: string | null;
    }[]
  >([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [loadedFor, setLoadedFor] = useState("");
  const [dragging, setDragging] = useState<Row | null>(null);
  const perPage = 20;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if ((params.get("q") ?? "") !== q.trim())
        set({ q: q.trim() || null, page: null });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [q, params, set]);

  const requestKey = `${view}|${params.toString()}`;
  const loading = loadedFor !== requestKey;
  /** Fetches the rows for the current view without touching state. */
  const fetchView = useCallback(async () => {
    const search = new URLSearchParams();
    if (params.get("q")) search.set("q", params.get("q")!);
    if (view === "calendar") {
      const { from, to } = monthGrid(month);
      const schedule = await api<{ bookings: Row[]; blocks: typeof blocks }>(
        `/staff/schedule?from=${from.toISOString()}&to=${to.toISOString()}`,
      );
      return {
        rows: schedule.bookings,
        total: schedule.bookings.length,
        blocks: schedule.blocks,
      };
    }
    if (view === "board") {
      search.set(
        "statuses",
        columns.flatMap((column) => column.status).join(","),
      );
      search.set("perPage", "200");
      search.set("sort", "startAt");
    } else {
      if (statuses) search.set("statuses", statuses);
      if (deadline) search.set("deadline", deadline);
      search.set("page", String(page));
      search.set("perPage", String(perPage));
      search.set("sort", deadline ? "deliveryDueAt" : "startAt");
      search.set(
        "order",
        statuses.includes("COMPLETED") || statuses.includes("DELIVERED")
          ? "desc"
          : "asc",
      );
    }
    const result = await api<{ rows: Row[]; total: number }>(
      `/staff/bookings?${search.toString()}`,
    );
    return { rows: result.rows, total: result.total, blocks: [] };
  }, [params, view, month, statuses, deadline, page]);

  const load = useCallback(() => {
    const key = requestKey;
    return fetchView()
      .then((result) => {
        setRows(result.rows);
        setTotal(result.total);
        setBlocks(result.blocks);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được danh sách buổi chụp.")),
      )
      .finally(() => setLoadedFor(key));
  }, [fetchView, requestKey]);

  useEffect(() => {
    void load();
  }, [load]);

  async function move(row: Row, status: ShootStatus) {
    if (!(nextStatus[row.status] ?? []).includes(status)) {
      toast.error(
        `Không thể chuyển từ “${shootLabels[row.status]}” sang “${shootLabels[status]}”.`,
      );
      return;
    }
    const previous = rows;
    setRows(
      (current) =>
        current?.map((item) =>
          item.id === row.id ? { ...item, status } : item,
        ) ?? null,
    );
    try {
      await api(`/staff/bookings/${row.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Đã chuyển sang “${shootLabels[status]}”.`);
      window.dispatchEvent(new Event("lumora-notifications"));
    } catch (cause) {
      setRows(previous);
      toast.error(errorMessage(cause, "Không chuyển được trạng thái."));
    }
  }

  const events = useMemo<CalendarEvent[]>(() => {
    if (view !== "calendar" || !rows) return [];
    const list: CalendarEvent[] = rows.map((row) => ({
      id: row.id,
      day: dayKey(row.startAt),
      label: `${formatTime(row.startAt)} ${row.customerName}`,
      title: `${shootLabels[row.status]} · ${row.location}`,
      tone: ["DELIVERED", "COMPLETED"].includes(row.status) ? "done" : "shoot",
      href: `/staff/bookings/${row.id}`,
    }));
    for (const block of blocks) {
      const start = new Date(block.startAt).getTime();
      const end = new Date(block.endAt).getTime();
      for (let t = start; t < end; t += 86_400_000) {
        list.push({
          id: `${block.id}-${t}`,
          day: dayKey(new Date(t)),
          label:
            block.kind === "DAY_OFF"
              ? "Nghỉ"
              : `${formatTime(block.startAt)} Bận`,
          title: block.reason ?? undefined,
          tone: block.kind === "DAY_OFF" ? "dayoff" : "personal",
        });
        if (block.kind !== "DAY_OFF") break;
      }
    }
    return list;
  }, [rows, blocks, view]);

  const activeFilter = filters.find(
    (filter) => filter.statuses.join(",") === statuses,
  );

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Công việc"
        title="Buổi chụp của tôi"
        description="Theo dõi mọi buổi chụp từ lúc được phân công tới khi khách duyệt ảnh."
        actions={
          <div
            role="tablist"
            aria-label="Chế độ xem"
            className="inline-flex rounded-full border border-[#ded3bf] bg-[#fffaf0] p-1"
          >
            {(
              [
                ["list", "Danh sách", List],
                ["board", "Kanban", Columns3],
                ["calendar", "Lịch", CalendarDays],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={view === key}
                onClick={() => set({ view: key, page: null })}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                  view === key
                    ? "bg-[#8e6126] text-[#f9f7f1]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative lg:w-80">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Tìm theo mã, khách, địa điểm"
            aria-label="Tìm buổi chụp"
            className="rounded-full pl-9"
          />
        </div>
        {view === "list" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={!statuses}
              onClick={() => set({ statuses: null, page: null })}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-sm",
                !statuses
                  ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                  : "border-[#ded3bf] bg-[#fffaf0]",
              )}
            >
              Tất cả
            </button>
            {filters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                aria-pressed={activeFilter?.key === filter.key}
                onClick={() =>
                  set({ statuses: filter.statuses.join(","), page: null })
                }
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm",
                  activeFilter?.key === filter.key
                    ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                    : "border-[#ded3bf] bg-[#fffaf0]",
                )}
              >
                {filter.label}
              </button>
            ))}
            {statuses && !activeFilter && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#8e6126] px-3 py-1.5 text-sm">
                {statuses
                  .split(",")
                  .map((status) => shootLabels[status as ShootStatus])
                  .join(", ")}
                <button
                  type="button"
                  aria-label="Bỏ lọc trạng thái"
                  onClick={() => set({ statuses: null })}
                >
                  <X className="size-3.5" />
                </button>
              </span>
            )}
            <NativeSelect
              aria-label="Lọc theo hạn bàn giao"
              value={deadline}
              onChange={(event) =>
                set({ deadline: event.target.value || null, page: null })
              }
              className="rounded-full"
            >
              <NativeSelectOption value="">Mọi hạn bàn giao</NativeSelectOption>
              <NativeSelectOption value="dueSoon">
                Sắp đến hạn (48 giờ)
              </NativeSelectOption>
              <NativeSelectOption value="overdue">Quá hạn</NativeSelectOption>
            </NativeSelect>
          </div>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : rows === null ? (
        <LoadingState variant={view === "board" ? "cards" : "list"} />
      ) : view === "calendar" ? (
        <MonthCalendar
          month={month}
          events={events}
          loading={loading}
          onMonthChange={(value) => set({ month: value })}
        />
      ) : view === "board" ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <div className="grid min-w-[1080px] grid-cols-6 gap-3">
            {columns.map((column) => {
              const items = rows.filter((row) =>
                column.status.includes(row.status),
              );
              const target = column.status[column.status.length - 1];
              const droppable =
                dragging &&
                (nextStatus[dragging.status] ?? []).includes(target);
              return (
                <section
                  key={column.key}
                  aria-label={column.title}
                  onDragOver={(event: DragEvent) => {
                    if (droppable) event.preventDefault();
                  }}
                  onDrop={(event: DragEvent) => {
                    event.preventDefault();
                    if (dragging) void move(dragging, target);
                    setDragging(null);
                  }}
                  className={cn(
                    "flex min-h-80 flex-col rounded-[18px] border bg-[#f3ecdc]/50 p-2 transition",
                    droppable
                      ? "border-[#8e6126] bg-[#f3ecdc]"
                      : "border-[#ded3bf]",
                  )}
                >
                  <header className="flex items-center justify-between px-2 py-1.5">
                    <h2 className="text-sm font-semibold">{column.title}</h2>
                    <span className="rounded-full bg-[#fffaf0] px-2 text-xs font-semibold tabular-nums">
                      {items.length}
                    </span>
                  </header>
                  <ul className="flex flex-1 flex-col gap-2">
                    {items.map((row) => {
                      const next = (nextStatus[row.status] ?? [])[0];
                      return (
                        <li
                          key={row.id}
                          draggable
                          onDragStart={() => setDragging(row)}
                          onDragEnd={() => setDragging(null)}
                          className="cursor-grab rounded-xl border border-[#ded3bf] bg-[#fffaf0] p-3 shadow-[0_10px_22px_-20px_rgba(47,33,23,.7)] active:cursor-grabbing"
                        >
                          <Link
                            href={`/staff/bookings/${row.id}`}
                            className="block font-semibold leading-snug hover:text-[#8e6126]"
                          >
                            {row.customerName}
                          </Link>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDate(row.startAt)} ·{" "}
                            {formatTime(row.startAt)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <MapPin className="size-3" aria-hidden />
                            {row.location}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {column.status.length > 1 && (
                              <StatusBadge status={row.status} />
                            )}
                            <DeadlineBadge
                              deliveryDueAt={row.deliveryDueAt}
                              status={row.status}
                            />
                          </div>
                          {next && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="mt-2 h-7 w-full justify-between px-2 text-xs"
                              onClick={() => void move(row, next)}
                            >
                              Chuyển: {shootLabels[next]}
                              <ArrowRight className="size-3" />
                            </Button>
                          )}
                        </li>
                      );
                    })}
                    {items.length === 0 && (
                      <li className="rounded-xl border border-dashed border-[#ded3bf] p-4 text-center text-xs text-muted-foreground">
                        Trống
                      </li>
                    )}
                  </ul>
                </section>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Kéo thẻ sang cột kế tiếp hoặc dùng nút “Chuyển” để cập nhật trạng
            thái. Hệ thống kiểm tra điều kiện (ảnh preview, lựa chọn của khách,
            ảnh thành phẩm) trước khi chuyển.
          </p>
        </div>
      ) : rows.length === 0 ? (
        <StateBlock
          icon={CalendarDays}
          title="Không có buổi chụp phù hợp"
          description={
            params.get("q") || statuses || deadline
              ? "Thử bỏ bớt bộ lọc hoặc đổi từ khóa tìm kiếm."
              : "Khi quản trị viên phân công hoặc khách đặt lịch với bạn, buổi chụp sẽ hiện ở đây."
          }
          action={
            (params.get("q") || statuses || deadline) && (
              <Button
                variant="outline"
                onClick={() => {
                  setQ("");
                  set({ q: null, statuses: null, deadline: null, page: null });
                }}
              >
                Xóa bộ lọc
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-[20px] border border-[#ded3bf] bg-[#fffaf0]">
            <table className="w-full text-sm">
              <caption className="sr-only">Danh sách buổi chụp</caption>
              <thead className="hidden bg-[#f3ecdc]/60 text-left text-xs uppercase tracking-[0.14em] text-muted-foreground md:table-header-group">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Thời gian
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Khách hàng
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Trạng thái
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Hạn bàn giao
                  </th>
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Mở</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ded3bf]/70">
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 p-4 md:table-row md:p-0"
                  >
                    <td className="md:px-4 md:py-3">
                      <span className="font-semibold">
                        {formatDate(row.startAt)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {formatTime(row.startAt)} – {formatTime(row.endAt)}
                      </span>
                    </td>
                    <td className="col-span-2 row-start-2 min-w-0 md:px-4 md:py-3">
                      <Link
                        href={`/staff/bookings/${row.id}`}
                        className="font-medium hover:text-[#8e6126]"
                      >
                        {row.customerName}
                      </Link>
                      <span className="block truncate text-xs text-muted-foreground">
                        {row.code ? `${row.code} · ` : ""}
                        {row.location}
                      </span>
                    </td>
                    <td className="row-start-1 md:px-4 md:py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="col-span-2 md:px-4 md:py-3">
                      <DeadlineBadge
                        deliveryDueAt={row.deliveryDueAt}
                        status={row.status}
                      />
                      {!["SHOT", "PHOTO_SELECTION", "EDITING"].includes(
                        row.status,
                      ) && (
                        <span className="text-xs text-muted-foreground">
                          {row.deliveryDueAt
                            ? formatDate(row.deliveryDueAt)
                            : "—"}
                        </span>
                      )}
                    </td>
                    <td className="hidden text-right md:table-cell md:px-4 md:py-3">
                      <Button asChild size="sm" variant="ghost">
                        <Link
                          href={`/staff/bookings/${row.id}`}
                          aria-label={`Mở buổi chụp ${row.customerName}`}
                        >
                          <ArrowRight className="size-4" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {total > perPage && (
            <nav
              aria-label="Phân trang"
              className="flex items-center justify-between text-sm"
            >
              <span className="text-muted-foreground">
                {(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} /{" "}
                {total} buổi chụp
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => set({ page: String(page - 1) })}
                >
                  Trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page * perPage >= total}
                  onClick={() => set({ page: String(page + 1) })}
                >
                  Sau
                </Button>
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
