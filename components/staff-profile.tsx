"use client";

import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Aperture,
  CalendarCheck,
  Camera,
  Clock3,
  Plus,
  Repeat2,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type {
  EquipmentCategory,
  Photographer,
  PhotographerEquipment,
} from "@/lib/types";
import { errorMessage, type PhotographerStats } from "@/lib/workspace";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import {
  ErrorState,
  LoadingState,
  StatCard,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const tagList = z
  .array(z.string().trim().min(1).max(60))
  .max(12, "Tối đa 12 mục.");
const schema = z.object({
  displayName: z.string().trim().min(2, "Tối thiểu 2 ký tự").max(100),
  headline: z.string().max(160),
  bio: z.string().max(2000),
  experienceYears: z.number().int().min(0).max(60),
  styles: tagList,
  specialties: tagList,
  serviceAreas: tagList,
  isAvailable: z.boolean(),
  maxShootsPerDay: z.number().int().min(1).max(6),
});
type Values = z.infer<typeof schema>;

const categoryLabels: Record<EquipmentCategory, string> = {
  CAMERA: "Máy ảnh",
  LENS: "Ống kính",
  LIGHTING: "Ánh sáng",
  DRONE: "Flycam",
  OTHER: "Khác",
};

function valuesOf(item: Photographer): Values {
  return {
    displayName: item.displayName,
    headline: item.headline ?? "",
    bio: item.bio ?? "",
    experienceYears: item.experienceYears,
    styles: item.styles,
    specialties: item.specialties ?? [],
    serviceAreas: item.serviceAreas ?? [],
    isAvailable: item.isAvailable,
    maxShootsPerDay: item.maxShootsPerDay ?? 3,
  };
}

/** Free-text tag input: Enter or comma adds, Backspace removes the last. */
function TagInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");
  function commit() {
    const next = draft.trim();
    if (next && !value.includes(next) && value.length < 12)
      onChange([...value, next]);
    setDraft("");
  }
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border border-input bg-[#fffdf8] px-2 py-1.5 focus-within:border-[#ba9e69]">
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-[#f3ecdc] px-2.5 py-1 text-xs font-medium"
        >
          {tag}
          <button
            type="button"
            aria-label={`Bỏ ${tag}`}
            onClick={() => onChange(value.filter((item) => item !== tag))}
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        maxLength={60}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            commit();
          } else if (event.key === "Backspace" && !draft && value.length)
            onChange(value.slice(0, -1));
        }}
        placeholder={value.length ? "" : placeholder}
        className="min-w-32 flex-1 bg-transparent px-1 py-1 text-sm outline-none"
      />
    </div>
  );
}

function EquipmentSection({
  items,
  onChange,
}: {
  items: PhotographerEquipment[];
  onChange: (profile: Photographer) => void;
}) {
  const [category, setCategory] = useState<EquipmentCategory>("CAMERA");
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<Photographer>, success: string) {
    setBusy(true);
    try {
      onChange(await action());
      toast.success(success);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không cập nhật được thiết bị."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thiết bị</CardTitle>
        <CardDescription>
          Giúp studio phân công đúng người cho từng loại buổi chụp.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Chưa khai báo thiết bị.
          </p>
        ) : (
          <ul className="divide-y divide-[#ded3bf]/70 rounded-2xl border border-[#ded3bf]">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                <span className="rounded-full bg-[#f3ecdc] px-2.5 py-0.5 text-[11px] font-semibold">
                  {categoryLabels[item.category]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {item.name}
                  </span>
                  {item.notes && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.notes}
                    </span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Xóa ${item.name}`}
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () =>
                        api<Photographer>(
                          `/staff/profile/equipment/${item.id}`,
                          {
                            method: "DELETE",
                          },
                        ),
                      "Đã xóa thiết bị.",
                    )
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="grid gap-2 sm:grid-cols-[140px_1fr_1fr_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim().length < 2) return;
            void run(async () => {
              const result = await api<Photographer>(
                "/staff/profile/equipment",
                {
                  method: "POST",
                  body: JSON.stringify({
                    category,
                    name: name.trim(),
                    notes: notes.trim() || undefined,
                  }),
                },
              );
              setName("");
              setNotes("");
              return result;
            }, "Đã thêm thiết bị.");
          }}
        >
          <NativeSelect
            aria-label="Loại thiết bị"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as EquipmentCategory)
            }
          >
            {Object.entries(categoryLabels).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <Input
            aria-label="Tên thiết bị"
            placeholder="Ví dụ: Sony A7 IV"
            value={name}
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
          />
          <Input
            aria-label="Ghi chú"
            placeholder="Ghi chú (không bắt buộc)"
            value={notes}
            maxLength={300}
            onChange={(event) => setNotes(event.target.value)}
          />
          <Button type="submit" disabled={busy || name.trim().length < 2}>
            <Plus className="size-4" /> Thêm
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function StaffProfile() {
  const [profile, setProfile] = useState<Photographer | null>(null);
  const [stats, setStats] = useState<PhotographerStats | null>(null);
  const [error, setError] = useState("");
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  useUnsavedChanges(isDirty && !isSubmitting);

  const load = useCallback(
    () =>
      Promise.all([
        api<Photographer>("/staff/profile"),
        api<PhotographerStats>("/staff/profile/stats"),
      ])
        .then(([value, statValues]) => {
          setProfile(value);
          setStats(statValues);
          reset(valuesOf(value));
          setError("");
        })
        .catch((cause) =>
          setError(errorMessage(cause, "Không tải được hồ sơ.")),
        ),
    [reset],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function save(values: Values) {
    try {
      const result = await api<Photographer>("/staff/profile", {
        method: "PATCH",
        body: JSON.stringify({
          ...values,
          headline: values.headline.trim(),
          bio: values.bio.trim(),
        }),
      });
      setProfile(result);
      reset(valuesOf(result));
      toast.success("Đã lưu hồ sơ.");
    } catch (cause) {
      toast.error(errorMessage(cause, "Không lưu được hồ sơ."));
    }
  }

  if (error && !profile)
    return <ErrorState message={error} onRetry={() => void load()} />;
  if (!profile || !stats) return <LoadingState />;

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Hồ sơ cá nhân"
        title={profile.displayName}
        description={
          profile.headline ||
          "Thêm một dòng giới thiệu ngắn để khách biết thế mạnh của bạn."
        }
      />

      <section
        aria-label="Thống kê công việc"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Đã hoàn tất"
          value={stats.completedTotal}
          hint={`${stats.completedThisMonth} buổi trong tháng này`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Buổi chụp tháng này"
          value={stats.shotsThisMonth}
          icon={Camera}
        />
        <StatCard
          label="Bàn giao đúng hạn"
          value={stats.onTimeRate === null ? "—" : `${stats.onTimeRate}%`}
          hint={
            stats.averageTurnaroundDays === null
              ? "Chưa có dữ liệu 90 ngày"
              : `Trung bình ${stats.averageTurnaroundDays} ngày sau buổi chụp`
          }
          icon={Clock3}
        />
        <StatCard
          label="Tỉ lệ phải chỉnh sửa"
          value={stats.revisionRate === null ? "—" : `${stats.revisionRate}%`}
          hint={`${stats.deliveredLast90Days} buổi bàn giao trong 90 ngày`}
          icon={Repeat2}
        />
      </section>

      <form
        onSubmit={handleSubmit(save)}
        className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"
      >
        <Card>
          <CardHeader>
            <CardTitle>Hồ sơ nghề nghiệp</CardTitle>
            <CardDescription>
              Hiển thị cho studio và khách khi chọn nhiếp ảnh gia.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">Tên hiển thị</Label>
                <Input
                  id="displayName"
                  aria-invalid={Boolean(errors.displayName)}
                  {...register("displayName")}
                />
                {errors.displayName && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors.displayName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="experienceYears">Năm kinh nghiệm</Label>
                <Input
                  id="experienceYears"
                  type="number"
                  min={0}
                  max={60}
                  {...register("experienceYears", { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="headline">Giới thiệu ngắn</Label>
              <Input
                id="headline"
                maxLength={160}
                placeholder="Ví dụ: Chân dung ánh sáng tự nhiên, gia đình và cưới"
                {...register("headline")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Tiểu sử</Label>
              <Textarea
                id="bio"
                rows={5}
                maxLength={2000}
                {...register("bio")}
              />
            </div>
            {(
              [
                ["specialties", "Chuyên môn", "Chân dung, Cưới, Sản phẩm…"],
                ["styles", "Phong cách", "Tự nhiên, Film, Tối giản…"],
                [
                  "serviceAreas",
                  "Khu vực nhận chụp",
                  "TP. Hồ Chí Minh, Đà Lạt…",
                ],
              ] as const
            ).map(([name, label, placeholder]) => (
              <div key={name} className="space-y-1.5">
                <Label htmlFor={`tag-${name}`}>{label}</Label>
                <Controller
                  control={control}
                  name={name}
                  render={({ field }) => (
                    <TagInput
                      id={`tag-${name}`}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={`${placeholder} (Enter để thêm)`}
                    />
                  )}
                />
                {errors[name] && (
                  <p role="alert" className="text-xs text-destructive">
                    {errors[name]?.message}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Trạng thái nhận việc</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <Controller
                control={control}
                name="isAvailable"
                render={({ field }) => (
                  <label className="flex items-center justify-between gap-4">
                    <span>
                      <span className="block font-medium">
                        Đang nhận lịch mới
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        Tắt khi nghỉ dài ngày hoặc đã kín lịch.
                      </span>
                    </span>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </label>
                )}
              />
              <div className="space-y-1.5">
                <Label htmlFor="maxShootsPerDay">Số buổi tối đa mỗi ngày</Label>
                <Input
                  id="maxShootsPerDay"
                  type="number"
                  min={1}
                  max={6}
                  {...register("maxShootsPerDay", { valueAsNumber: true })}
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-[#ded3bf]/70 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!isDirty || isSubmitting}
                  onClick={() => reset(valuesOf(profile))}
                >
                  Hoàn tác
                </Button>
                <Button type="submit" disabled={!isDirty || isSubmitting}>
                  {isSubmitting ? "Đang lưu…" : "Lưu hồ sơ"}
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Aperture className="size-5 text-[#ba9e69]" aria-hidden /> Tài
                khoản
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{profile.user.name}</p>
              <p className="text-muted-foreground">{profile.user.email}</p>
            </CardContent>
          </Card>
        </div>
      </form>

      <EquipmentSection items={profile.equipment ?? []} onChange={setProfile} />
    </div>
  );
}
