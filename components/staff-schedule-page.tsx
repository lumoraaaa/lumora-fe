"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarOff, Clock, Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  parseVietnamDateTimeLocal,
  shootLabels,
  weekdayLabels,
  type StaffSchedule,
  type TimeBlock,
  type WeeklySlot,
} from "@/lib/shoots";
import { dayKey, errorMessage, formatDate, formatTime } from "@/lib/workspace";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import {
  currentMonth,
  MonthCalendar,
  monthGrid,
  type CalendarEvent,
} from "@/components/workspace/month-calendar";
import {
  ErrorState,
  LoadingState,
  StateBlock,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const asTime = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const fromTime = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const plain = (slots: WeeklySlot[]) =>
  JSON.stringify(
    [...slots]
      .sort((a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute)
      .map(({ weekday, startMinute, endMinute }) => ({
        weekday,
        startMinute,
        endMinute,
      })),
  );
// Monday first, like the calendar.
const weekOrder = [1, 2, 3, 4, 5, 6, 0];

type BlockForm = {
  kind: "PERSONAL" | "DAY_OFF";
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  reason: string;
};

function emptyForm(day = dayKey(new Date())): BlockForm {
  return {
    kind: "PERSONAL",
    startDate: day,
    endDate: day,
    startTime: "09:00",
    endTime: "12:00",
    reason: "",
  };
}

export function StaffSchedulePage() {
  const [month, setMonth] = useState(currentMonth());
  const [schedule, setSchedule] = useState<StaffSchedule | null>(null);
  const [upcoming, setUpcoming] = useState<TimeBlock[]>([]);
  const [slots, setSlots] = useState<WeeklySlot[]>([]);
  const [saved, setSaved] = useState("[]");
  const [error, setError] = useState("");
  const [loadedMonth, setLoadedMonth] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<BlockForm | null>(null);
  const [formError, setFormError] = useState("");
  const [removing, setRemoving] = useState<TimeBlock | null>(null);
  const [capacity, setCapacity] = useState<{
    isAvailable: boolean;
    maxShootsPerDay: number;
  } | null>(null);
  const dirty = plain(slots) !== saved;
  useUnsavedChanges(dirty && !busy);

  const fetchMonth = useCallback(async (value: string) => {
    const { from, to } = monthGrid(value);
    const [monthData, current] = await Promise.all([
      api<StaffSchedule>(
        `/staff/schedule?from=${from.toISOString()}&to=${to.toISOString()}`,
      ),
      api<StaffSchedule>("/staff/schedule"),
    ]);
    return { monthData, current };
  }, []);

  const load = useCallback(
    (value: string, resetSlots: boolean) =>
      fetchMonth(value)
        .then(({ monthData, current }) => {
          setSchedule(monthData);
          setUpcoming(current.blocks);
          setCapacity({
            isAvailable: monthData.isAvailable,
            maxShootsPerDay: monthData.maxShootsPerDay,
          });
          if (resetSlots) {
            setSlots(monthData.slots);
            setSaved(plain(monthData.slots));
          }
          setError("");
        })
        .catch((cause) =>
          setError(errorMessage(cause, "Không tải được lịch làm việc.")),
        )
        .finally(() => setLoadedMonth(value)),
    [fetchMonth],
  );

  useEffect(() => {
    void load(month, loadedMonth === "");
    // Only refetch when the visible month changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const workingDays = useMemo(
    () => new Set((schedule?.slots ?? []).map((slot) => slot.weekday)),
    [schedule],
  );

  const events = useMemo<CalendarEvent[]>(() => {
    if (!schedule) return [];
    const list: CalendarEvent[] = schedule.bookings.map((booking) => ({
      id: booking.id,
      day: dayKey(booking.startAt),
      label: `${formatTime(booking.startAt)} ${booking.customerName}`,
      title: `${shootLabels[booking.status]} · ${booking.location}`,
      tone: ["DELIVERED", "COMPLETED"].includes(booking.status)
        ? "done"
        : "shoot",
      href: `/staff/bookings/${booking.id}`,
    }));
    for (const block of schedule.blocks) {
      if (block.kind === "DAY_OFF") {
        for (
          let t = new Date(block.startAt).getTime();
          t < new Date(block.endAt).getTime();
          t += 86_400_000
        )
          list.push({
            id: `${block.id}-${t}`,
            day: dayKey(new Date(t)),
            label: block.reason ? `Nghỉ · ${block.reason}` : "Ngày nghỉ",
            tone: "dayoff",
          });
      } else
        list.push({
          id: block.id,
          day: dayKey(block.startAt),
          label: `${formatTime(block.startAt)}–${formatTime(block.endAt)} Bận`,
          title: block.reason ?? undefined,
          tone: "personal",
        });
    }
    return list;
  }, [schedule]);

  async function saveWeekly() {
    const ordered = [...slots].sort(
      (a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute,
    );
    const invalid = ordered.some(
      (slot, index) =>
        slot.endMinute <= slot.startMinute ||
        (index > 0 &&
          ordered[index - 1].weekday === slot.weekday &&
          ordered[index - 1].endMinute > slot.startMinute),
    );
    if (invalid) {
      toast.error(
        "Giờ kết thúc phải sau giờ bắt đầu và các ca cùng ngày không được trùng nhau.",
      );
      return;
    }
    setBusy(true);
    try {
      const data = await api<StaffSchedule>("/staff/schedule/weekly", {
        method: "PATCH",
        body: JSON.stringify({ slots: JSON.parse(plain(slots)) }),
      });
      setSlots(data.slots);
      setSaved(plain(data.slots));
      toast.success("Đã lưu giờ nhận lịch.");
      void load(month, false);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không lưu được giờ nhận lịch."));
    } finally {
      setBusy(false);
    }
  }

  async function saveCapacity(patch: Partial<NonNullable<typeof capacity>>) {
    if (!capacity) return;
    const next = { ...capacity, ...patch };
    setCapacity(next);
    try {
      await api("/staff/profile", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      toast.success(
        patch.isAvailable === undefined
          ? `Nhận tối đa ${next.maxShootsPerDay} buổi mỗi ngày.`
          : next.isAvailable
            ? "Đã bật nhận lịch mới."
            : "Đã tạm ngưng nhận lịch mới.",
      );
    } catch (cause) {
      setCapacity(capacity);
      toast.error(errorMessage(cause, "Không cập nhật được."));
    }
  }

  async function submitBlock() {
    if (!form) return;
    setFormError("");
    const body =
      form.kind === "DAY_OFF"
        ? {
            kind: "DAY_OFF",
            startAt: form.startDate,
            endAt: form.endDate || form.startDate,
            reason: form.reason.trim() || undefined,
          }
        : {
            kind: "PERSONAL",
            startAt: parseVietnamDateTimeLocal(
              `${form.startDate}T${form.startTime}`,
            ).toISOString(),
            endAt: parseVietnamDateTimeLocal(
              `${form.endDate || form.startDate}T${form.endTime}`,
            ).toISOString(),
            reason: form.reason.trim() || undefined,
          };
    if (
      form.kind === "DAY_OFF" &&
      (form.endDate || form.startDate) < form.startDate
    ) {
      setFormError("Ngày kết thúc phải từ ngày bắt đầu trở đi.");
      return;
    }
    setBusy(true);
    try {
      await api("/staff/schedule/blocks", {
        method: "POST",
        body: JSON.stringify(body),
      });
      toast.success(
        form.kind === "DAY_OFF"
          ? "Đã đăng ký ngày nghỉ."
          : "Đã thêm thời gian bận.",
      );
      setForm(null);
      void load(month, false);
    } catch (cause) {
      setFormError(errorMessage(cause, "Không thêm được."));
    } finally {
      setBusy(false);
    }
  }

  async function removeBlock() {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/staff/schedule/blocks/${removing.id}`, { method: "DELETE" });
      toast.success("Đã xóa.");
      setRemoving(null);
      void load(month, false);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không xóa được."));
    } finally {
      setBusy(false);
    }
  }

  function addSlot(weekday: number) {
    const existing = slots
      .filter((slot) => slot.weekday === weekday)
      .sort((a, b) => b.endMinute - a.endMinute)[0];
    const start = existing
      ? Math.min(existing.endMinute + 60, 20 * 60)
      : 9 * 60;
    setSlots([
      ...slots,
      {
        weekday,
        startMinute: start,
        endMinute: Math.min(start + 4 * 60, 23 * 60),
      },
    ]);
  }

  function copyToWeekdays(weekday: number) {
    const source = slots.filter((slot) => slot.weekday === weekday);
    setSlots([
      ...slots.filter(
        (slot) =>
          slot.weekday === weekday || slot.weekday === 0 || slot.weekday === 6,
      ),
      ...[1, 2, 3, 4, 5]
        .filter((day) => day !== weekday)
        .flatMap((day) =>
          source.map((slot) => ({ ...slot, id: undefined, weekday: day })),
        ),
    ]);
    toast.message("Đã sao chép sang thứ Hai – thứ Sáu. Nhớ bấm Lưu.");
  }

  if (error && !schedule)
    return (
      <ErrorState message={error} onRetry={() => void load(month, true)} />
    );
  if (!schedule || !capacity) return <LoadingState />;

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Lịch làm việc"
        title="Lịch & thời gian nhận việc"
        description="Khách chỉ đặt được những khung giờ nằm trong ca nhận lịch, không trùng thời gian bận, ngày nghỉ và chưa vượt số buổi tối đa mỗi ngày."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => setForm({ ...emptyForm(), kind: "DAY_OFF" })}
            >
              <CalendarOff className="size-4" /> Đăng ký nghỉ
            </Button>
            <Button onClick={() => setForm(emptyForm())}>
              <Plus className="size-4" /> Thêm giờ bận
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-[18px] border border-[#ded3bf] bg-[#fffaf0] p-5">
          <div>
            <p className="font-semibold">Nhận lịch mới</p>
            <p className="text-sm text-muted-foreground">
              Tắt khi bạn tạm ngưng nhận việc; lịch đã nhận vẫn giữ nguyên.
            </p>
          </div>
          <Switch
            checked={capacity.isAvailable}
            onCheckedChange={(value) =>
              void saveCapacity({ isAvailable: value })
            }
            aria-label="Nhận lịch mới"
          />
        </div>
        <div className="flex items-center justify-between gap-4 rounded-[18px] border border-[#ded3bf] bg-[#fffaf0] p-5">
          <div>
            <p className="font-semibold">Số buổi tối đa mỗi ngày</p>
            <p className="text-sm text-muted-foreground">
              Áp dụng cho cả khách tự đặt và quản trị viên phân công.
            </p>
          </div>
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Số buổi tối đa mỗi ngày"
          >
            {[1, 2, 3, 4, 5, 6].map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={capacity.maxShootsPerDay === value}
                onClick={() => void saveCapacity({ maxShootsPerDay: value })}
                className={cn(
                  "grid size-9 place-items-center rounded-full border text-sm font-semibold",
                  capacity.maxShootsPerDay === value
                    ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                    : "border-[#ded3bf] hover:border-[#ba9e69]",
                )}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Tabs defaultValue="calendar" className="gap-5">
        <TabsList className="h-11 rounded-full bg-[#f3ecdc] p-1">
          <TabsTrigger
            value="calendar"
            className="rounded-full px-4 data-[state=active]:bg-[#fffaf0]"
          >
            Lịch tháng
          </TabsTrigger>
          <TabsTrigger
            value="hours"
            className="rounded-full px-4 data-[state=active]:bg-[#fffaf0]"
          >
            Giờ nhận lịch{dirty ? " •" : ""}
          </TabsTrigger>
          <TabsTrigger
            value="blocks"
            className="rounded-full px-4 data-[state=active]:bg-[#fffaf0]"
          >
            Ngày nghỉ & giờ bận ({upcoming.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="space-y-3">
          <MonthCalendar
            month={month}
            events={events}
            loading={loadedMonth !== month}
            onMonthChange={setMonth}
            onDayClick={(day) => setForm(emptyForm(day))}
            dayDecoration={(day) =>
              workingDays.has(new Date(`${day}T00:00:00Z`).getUTCDay())
                ? undefined
                : "bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,#f3ecdc_6px,#f3ecdc_7px)]"
            }
          />
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded border border-[#c9a774] bg-[#f6ecdf]" />{" "}
              Buổi chụp
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded border border-[#cfd8e6] bg-[#eef1f6]" />{" "}
              Giờ bận
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded border border-[#e3c4bd] bg-[#fbeceb]" />{" "}
              Ngày nghỉ
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded border border-[#ded3bf] bg-[repeating-linear-gradient(135deg,transparent,transparent_2px,#ded3bf_2px,#ded3bf_3px)]" />{" "}
              Không có ca
            </span>
            <span>Bấm vào ngày để thêm giờ bận.</span>
          </div>
        </TabsContent>

        <TabsContent value="hours">
          <Card>
            <CardHeader>
              <CardTitle>Ca nhận lịch hằng tuần</CardTitle>
              <CardDescription>
                Theo giờ Việt Nam. Hệ thống không cho lưu nếu ca mới làm lỡ buổi
                chụp đã nhận.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {weekOrder.map((weekday) => {
                const daySlots = slots
                  .map((slot, index) => ({ slot, index }))
                  .filter(({ slot }) => slot.weekday === weekday);
                return (
                  <div
                    key={weekday}
                    className="grid gap-3 border-b border-[#ded3bf]/70 py-3 last:border-b-0 sm:grid-cols-[140px_1fr_auto] sm:items-start"
                  >
                    <p className="pt-2 font-medium">{weekdayLabels[weekday]}</p>
                    <div className="space-y-2">
                      {daySlots.length === 0 && (
                        <p className="pt-2 text-sm text-muted-foreground">
                          Nghỉ
                        </p>
                      )}
                      {daySlots.map(({ slot, index }) => (
                        <div key={index} className="flex items-center gap-2">
                          <Input
                            type="time"
                            step={1800}
                            aria-label={`${weekdayLabels[weekday]} bắt đầu`}
                            value={asTime(slot.startMinute)}
                            onChange={(event) =>
                              setSlots(
                                slots.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        startMinute: fromTime(
                                          event.target.value,
                                        ),
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-32"
                          />
                          <span className="text-muted-foreground">–</span>
                          <Input
                            type="time"
                            step={1800}
                            aria-label={`${weekdayLabels[weekday]} kết thúc`}
                            value={asTime(slot.endMinute)}
                            onChange={(event) =>
                              setSlots(
                                slots.map((item, i) =>
                                  i === index
                                    ? {
                                        ...item,
                                        endMinute: fromTime(event.target.value),
                                      }
                                    : item,
                                ),
                              )
                            }
                            className="w-32"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Xóa ca"
                            onClick={() =>
                              setSlots(slots.filter((_, i) => i !== index))
                            }
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addSlot(weekday)}
                      >
                        <Plus className="size-3.5" /> Ca
                      </Button>
                      {daySlots.length > 0 && weekday >= 1 && weekday <= 5 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToWeekdays(weekday)}
                          title="Sao chép sang thứ Hai – thứ Sáu"
                        >
                          <Copy className="size-3.5" />
                          <span className="sr-only">
                            Sao chép sang ngày thường
                          </span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  disabled={!dirty || busy}
                  onClick={() => setSlots(JSON.parse(saved))}
                >
                  Hoàn tác
                </Button>
                <Button
                  disabled={!dirty || busy}
                  onClick={() => void saveWeekly()}
                >
                  {busy ? "Đang lưu…" : "Lưu giờ nhận lịch"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blocks">
          {upcoming.length === 0 ? (
            <StateBlock
              icon={Clock}
              title="Chưa có ngày nghỉ hay giờ bận"
              description="Đăng ký trước để khách không đặt vào thời gian bạn bận."
              action={
                <Button onClick={() => setForm(emptyForm())}>
                  Thêm giờ bận
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-[#ded3bf]/70 rounded-[20px] border border-[#ded3bf] bg-[#fffaf0]">
              {upcoming.map((block) => (
                <li
                  key={block.id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-medium">
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                          block.kind === "DAY_OFF"
                            ? "border-[#e3c4bd] bg-[#fbeceb] text-[#9b2c22]"
                            : "border-[#cfd8e6] bg-[#eef1f6] text-[#3b4a63]",
                        )}
                      >
                        {block.kind === "DAY_OFF" ? "Nghỉ" : "Bận"}
                      </span>
                      {block.kind === "DAY_OFF"
                        ? `${formatDate(block.startAt)}${
                            new Date(block.endAt).getTime() -
                              new Date(block.startAt).getTime() >
                            86_400_000
                              ? ` – ${formatDate(new Date(new Date(block.endAt).getTime() - 1))}`
                              : ""
                          }`
                        : `${formatDate(block.startAt)} · ${formatTime(block.startAt)}–${formatTime(block.endAt)}`}
                    </p>
                    {block.reason && (
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {block.reason}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Xóa"
                    onClick={() => setRemoving(block)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <Dialog
        open={form !== null}
        onOpenChange={(open) => !open && setForm(null)}
      >
        <DialogContent>
          {form && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void submitBlock();
              }}
              className="space-y-4"
            >
              <DialogHeader>
                <DialogTitle>
                  {form.kind === "DAY_OFF"
                    ? "Đăng ký ngày nghỉ"
                    : "Thêm thời gian bận"}
                </DialogTitle>
                <DialogDescription>
                  Hệ thống kiểm tra trùng với buổi chụp và lượt giữ chỗ của
                  khách trước khi lưu.
                </DialogDescription>
              </DialogHeader>
              <RadioGroup
                value={form.kind}
                onValueChange={(value) =>
                  setForm({ ...form, kind: value as BlockForm["kind"] })
                }
                className="grid grid-cols-2 gap-2"
              >
                {(
                  [
                    ["PERSONAL", "Bận vài giờ"],
                    ["DAY_OFF", "Nghỉ cả ngày"],
                  ] as const
                ).map(([value, label]) => (
                  <Label
                    key={value}
                    htmlFor={`kind-${value}`}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-xl border p-3",
                      form.kind === value
                        ? "border-[#8e6126] bg-[#f3ecdc]"
                        : "border-[#ded3bf]",
                    )}
                  >
                    <RadioGroupItem id={`kind-${value}`} value={value} />{" "}
                    {label}
                  </Label>
                ))}
              </RadioGroup>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="block-start-date">Từ ngày</Label>
                  <Input
                    id="block-start-date"
                    type="date"
                    required
                    min={dayKey(new Date())}
                    value={form.startDate}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        startDate: event.target.value,
                        endDate:
                          form.endDate < event.target.value
                            ? event.target.value
                            : form.endDate,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="block-end-date">Đến ngày</Label>
                  <Input
                    id="block-end-date"
                    type="date"
                    required
                    min={form.startDate}
                    value={form.endDate}
                    onChange={(event) =>
                      setForm({ ...form, endDate: event.target.value })
                    }
                  />
                </div>
                {form.kind === "PERSONAL" && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="block-start-time">Từ giờ</Label>
                      <Input
                        id="block-start-time"
                        type="time"
                        required
                        value={form.startTime}
                        onChange={(event) =>
                          setForm({ ...form, startTime: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="block-end-time">Đến giờ</Label>
                      <Input
                        id="block-end-time"
                        type="time"
                        required
                        value={form.endTime}
                        onChange={(event) =>
                          setForm({ ...form, endTime: event.target.value })
                        }
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="block-reason">
                  Lý do (chỉ bạn và studio thấy)
                </Label>
                <Input
                  id="block-reason"
                  maxLength={300}
                  value={form.reason}
                  onChange={(event) =>
                    setForm({ ...form, reason: event.target.value })
                  }
                  placeholder="Ví dụ: Khám sức khỏe, việc gia đình…"
                />
              </div>
              {formError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#fbeceb] p-3 text-sm text-[#9b2c22]"
                >
                  {formError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setForm(null)}
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={busy}>
                  {busy ? "Đang lưu…" : "Lưu"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AdminConfirmAction
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        busy={busy}
        title="Xóa khoảng thời gian này?"
        description="Khách hàng sẽ có thể đặt lịch vào khoảng này nếu nằm trong ca nhận lịch."
        confirmLabel="Xóa"
        onConfirm={() => void removeBlock()}
      />
    </div>
  );
}
