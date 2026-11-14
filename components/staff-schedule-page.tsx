"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  formatShootTime,
  parseVietnamDateTimeLocal,
  weekdayLabels,
  type StaffSchedule,
  type WeeklySlot,
} from "@/lib/shoots";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

const asTime = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const fromTime = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function StaffSchedulePage() {
  const [schedule, setSchedule] = useState<StaffSchedule | null>(null);
  const [slots, setSlots] = useState<WeeklySlot[]>([]);
  const [saved, setSaved] = useState("[]");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [block, setBlock] = useState({ startAt: "", endAt: "", reason: "" });
  const [removing, setRemoving] = useState<string | null>(null);
  const dirty =
    JSON.stringify(
      slots.map(({ weekday, startMinute, endMinute }) => ({
        weekday,
        startMinute,
        endMinute,
      })),
    ) !== saved;
  useUnsavedChanges(
    (dirty || !!block.startAt || !!block.endAt || !!block.reason) && !busy,
  );
  useEffect(() => {
    api<StaffSchedule>("/staff/schedule")
      .then((data) => {
        setSchedule(data);
        setSlots(data.slots);
        setSaved(
          JSON.stringify(
            data.slots.map(({ weekday, startMinute, endMinute }) => ({
              weekday,
              startMinute,
              endMinute,
            })),
          ),
        );
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Không tải được lịch."),
      );
  }, []);
  function edit(index: number, patch: Partial<WeeklySlot>) {
    setSlots((items) =>
      items.map((slot, i) => (i === index ? { ...slot, ...patch } : slot)),
    );
  }
  async function saveWeekly() {
    const ordered = [...slots].sort(
      (a, b) => a.weekday - b.weekday || a.startMinute - b.startMinute,
    );
    if (
      ordered.some(
        (slot, index) =>
          slot.endMinute <= slot.startMinute ||
          (index > 0 &&
            ordered[index - 1].weekday === slot.weekday &&
            ordered[index - 1].endMinute > slot.startMinute),
      )
    ) {
      setError(
        "Giờ kết thúc phải sau giờ bắt đầu và các ca cùng ngày không được trùng nhau.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await api<StaffSchedule>("/staff/schedule/weekly", {
        method: "PATCH",
        body: JSON.stringify({
          slots: slots.map(({ weekday, startMinute, endMinute }) => ({
            weekday,
            startMinute,
            endMinute,
          })),
        }),
      });
      setSchedule(data);
      setSlots(data.slots);
      setSaved(
        JSON.stringify(
          data.slots.map(({ weekday, startMinute, endMinute }) => ({
            weekday,
            startMinute,
            endMinute,
          })),
        ),
      );
      toast.success("Đã lưu lịch làm việc.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được lịch.");
    } finally {
      setBusy(false);
    }
  }
  async function addBlock(event: React.FormEvent) {
    event.preventDefault();
    const start = parseVietnamDateTimeLocal(block.startAt);
    const end = parseVietnamDateTimeLocal(block.endAt);
    if (
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      start < new Date() ||
      end <= start ||
      end.getTime() - start.getTime() > 30 * 86400000
    ) {
      setError(
        "Khoảng bận phải ở tương lai, kết thúc sau bắt đầu và dài tối đa 30 ngày.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await api<StaffSchedule>("/staff/schedule/blocks", {
        method: "POST",
        body: JSON.stringify({
          startAt: start.toISOString(),
          endAt: end.toISOString(),
          reason: block.reason,
        }),
      });
      setSchedule(data);
      setBlock({ startAt: "", endAt: "", reason: "" });
      toast.success("Đã thêm thời gian bận.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Không thêm được thời gian bận.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function removeBlock() {
    if (!removing) return;
    setBusy(true);
    try {
      await api(`/staff/schedule/blocks/${removing}`, { method: "DELETE" });
      setSchedule(
        (data) =>
          data && {
            ...data,
            blocks: data.blocks.filter((item) => item.id !== removing),
          },
      );
      setRemoving(null);
      toast.success("Đã xóa thời gian bận.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xóa được.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <AdminPageHeader
        title="Lịch làm việc"
        description="Đặt ca làm việc hằng tuần và những lúc bạn không thể nhận lịch."
      />
      <AdminMessage error={error} />
      {!schedule && !error ? (
        <Skeleton className="h-80 w-full" />
      ) : (
        schedule && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Ca làm việc hằng tuần</CardTitle>
                <CardDescription>
                  Giờ theo múi giờ Việt Nam. Lịch đã phân công được giữ và không
                  thể bị ghi đè bởi ca mới.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {weekdayLabels.map((day, weekday) => (
                  <div
                    key={day}
                    className="grid gap-3 border-b pb-4 sm:grid-cols-[130px_1fr] sm:items-start"
                  >
                    <p className="pt-2 text-sm font-semibold">{day}</p>
                    <div className="space-y-2">
                      {slots.map(
                        (slot, index) =>
                          slot.weekday === weekday && (
                            <div
                              key={slot.id ?? `new-${index}`}
                              className="flex items-center gap-2"
                            >
                              <Input
                                aria-label={`Bắt đầu ${day}`}
                                type="time"
                                value={asTime(slot.startMinute)}
                                onChange={(e) =>
                                  edit(index, {
                                    startMinute: fromTime(e.target.value),
                                  })
                                }
                                className="w-32"
                              />
                              <span>–</span>
                              <Input
                                aria-label={`Kết thúc ${day}`}
                                type="time"
                                value={asTime(slot.endMinute)}
                                onChange={(e) =>
                                  edit(index, {
                                    endMinute: fromTime(e.target.value),
                                  })
                                }
                                className="w-32"
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Xóa ca ${day}`}
                                onClick={() =>
                                  setSlots((items) =>
                                    items.filter((_, i) => i !== index),
                                  )
                                }
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          ),
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setSlots((items) => [
                            ...items,
                            {
                              weekday,
                              startMinute: 9 * 60,
                              endMinute: 17 * 60,
                            },
                          ])
                        }
                      >
                        <Plus className="size-4" /> Thêm ca
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end">
                  <Button disabled={!dirty || busy} onClick={saveWeekly}>
                    {busy ? "Đang lưu..." : "Lưu lịch tuần"}
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Ngày nghỉ và thời gian bận</CardTitle>
                <CardDescription>
                  Thêm khoảng bận để admin không phân công chụp vào thời gian
                  đó.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <form
                  onSubmit={addBlock}
                  className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
                >
                  <div className="space-y-2">
                    <Label htmlFor="block-start">Từ</Label>
                    <Input
                      required
                      id="block-start"
                      type="datetime-local"
                      value={block.startAt}
                      onChange={(e) =>
                        setBlock({ ...block, startAt: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="block-end">Đến</Label>
                    <Input
                      required
                      id="block-end"
                      type="datetime-local"
                      value={block.endAt}
                      onChange={(e) =>
                        setBlock({ ...block, endAt: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="block-reason">Lý do</Label>
                    <Input
                      id="block-reason"
                      maxLength={300}
                      value={block.reason}
                      onChange={(e) =>
                        setBlock({ ...block, reason: e.target.value })
                      }
                    />
                  </div>
                  <Button type="submit" disabled={busy}>
                    <Plus className="size-4" /> Thêm
                  </Button>
                </form>
                {schedule.blocks.length ? (
                  <div className="divide-y rounded-lg border">
                    {schedule.blocks.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-3"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {formatShootTime(item.startAt)} –{" "}
                            {formatShootTime(item.endAt)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.reason || "Không ghi lý do"}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Xóa thời gian bận"
                          onClick={() => setRemoving(item.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Chưa có thời gian bận.
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )
      )}
      <AdminConfirmAction
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Xóa khoảng bận?"
        description="Khoảng thời gian này sẽ lại có thể được phân công."
        confirmLabel="Xóa"
        busy={busy}
        onConfirm={removeBlock}
      />
    </div>
  );
}
