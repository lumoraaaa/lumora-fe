"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  displayName: z.string().trim().min(2).max(100),
  bio: z.string().max(2000),
  styles: z
    .string()
    .refine(
      (value) => value.split(",").filter((item) => item.trim()).length <= 12,
      "Tối đa 12 phong cách.",
    ),
  experienceYears: z.number().int().min(0).max(60),
  isAvailable: z.boolean(),
});
type Values = z.infer<typeof schema>;
function valuesOf(item: Photographer): Values {
  return {
    displayName: item.displayName,
    bio: item.bio ?? "",
    styles: item.styles.join(", "),
    experienceYears: item.experienceYears,
    isAvailable: item.isAvailable,
  };
}

export function StaffProfile() {
  const [profile, setProfile] = useState<Photographer | null>(null);
  const [error, setError] = useState("");
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: "",
      bio: "",
      styles: "",
      experienceYears: 0,
      isAvailable: false,
    },
  });
  useUnsavedChanges(isDirty && !isSubmitting);
  useEffect(() => {
    api<Photographer>("/staff/profile")
      .then((item) => {
        setProfile(item);
        reset(valuesOf(item));
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Không tải được hồ sơ."),
      );
  }, [reset]);
  async function save(values: Values) {
    setError("");
    try {
      const updated = await api<Photographer>("/staff/profile", {
        method: "PATCH",
        body: JSON.stringify({
          ...values,
          bio: values.bio.trim(),
          styles: [
            ...new Set(
              values.styles
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            ),
          ],
        }),
      });
      setProfile(updated);
      reset(valuesOf(updated));
      toast.success("Đã lưu hồ sơ.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được hồ sơ.");
    }
  }
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AdminPageHeader
        title="Hồ sơ của tôi"
        description="Thông tin chuyên môn và trạng thái nhận lịch."
      />
      <AdminMessage error={error} />
      {!profile && !error ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        profile && (
          <form onSubmit={handleSubmit(save)} className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cá nhân</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Họ tên</Label>
                  <Input value={profile.user.name} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={profile.user.email} disabled />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="display-name">Tên hiển thị</Label>
                  <Input
                    id="display-name"
                    {...register("displayName")}
                    aria-invalid={!!errors.displayName}
                  />
                  {errors.displayName && (
                    <p className="text-xs text-destructive">
                      Tên hiển thị cần từ 2 đến 100 ký tự.
                    </p>
                  )}
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="bio">Giới thiệu</Label>
                  <Textarea id="bio" rows={5} {...register("bio")} />
                  {errors.bio && (
                    <p className="text-xs text-destructive">
                      Tối đa 2000 ký tự.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Chuyên môn và nhận lịch</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="styles">Phong cách chụp</Label>
                  <Input
                    id="styles"
                    placeholder="Chân dung, Gia đình..."
                    {...register("styles")}
                  />
                  {errors.styles && (
                    <p className="text-xs text-destructive">
                      {errors.styles.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="years">Năm kinh nghiệm</Label>
                  <Input
                    id="years"
                    type="number"
                    min={0}
                    max={60}
                    {...register("experienceYears", { valueAsNumber: true })}
                  />
                  {errors.experienceYears && (
                    <p className="text-xs text-destructive">
                      Nhập từ 0 đến 60 năm.
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-4 rounded-lg border p-4 sm:col-span-2">
                  <div>
                    <Label>Nhận lịch mới</Label>
                    <p className="text-xs text-muted-foreground">
                      Tắt khi bạn tạm nghỉ; lịch đã phân công vẫn được giữ.
                    </p>
                  </div>
                  <Controller
                    name="isAvailable"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !isDirty}>
                {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        )
      )}
    </div>
  );
}
