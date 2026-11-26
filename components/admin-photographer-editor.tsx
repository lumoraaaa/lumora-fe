"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Tên cần ít nhất 2 ký tự.").max(100),
  email: z.email("Email không hợp lệ."),
  displayName: z
    .string()
    .trim()
    .min(2, "Tên hiển thị cần ít nhất 2 ký tự.")
    .max(100),
  bio: z.string().max(2000),
  stylesText: z
    .string()
    .refine(
      (value) => value.split(",").filter((style) => style.trim()).length <= 12,
      "Chỉ được tối đa 12 phong cách.",
    ),
  experienceYears: z.number().int().min(0).max(60),
  isAvailable: z.boolean(),
});
type Values = z.infer<typeof schema>;
const empty: Values = {
  name: "",
  email: "",
  displayName: "",
  bio: "",
  stylesText: "",
  experienceYears: 0,
  isAvailable: true,
};

function PhotographerForm({ item }: { item: Photographer | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: item
      ? {
          name: item.user.name,
          email: item.user.email,
          displayName: item.displayName,
          bio: item.bio ?? "",
          stylesText: item.styles.join(", "),
          experienceYears: item.experienceYears,
          isAvailable: item.isAvailable,
        }
      : empty,
  });
  const canLeave = useUnsavedChanges(isDirty && !isSubmitting);

  async function submit(values: Values) {
    setError("");
    try {
      const styles = values.stylesText
        .split(",")
        .map((style) => style.trim())
        .filter(Boolean);
      await api(
        item ? `/admin/photographers/${item.id}` : "/admin/photographers",
        {
          method: item ? "PATCH" : "POST",
          body: JSON.stringify(
            item
              ? {
                  displayName: values.displayName,
                  bio: values.bio.trim(),
                  styles,
                  experienceYears: values.experienceYears,
                  isAvailable: values.isAvailable,
                }
              : {
                  name: values.name,
                  email: values.email,
                  displayName: values.displayName,
                  bio: values.bio.trim(),
                  styles,
                  experienceYears: values.experienceYears,
                },
          ),
        },
      );
      reset(values);
      toast.success(
        item ? "Đã cập nhật hồ sơ." : "Đã tạo hồ sơ và gửi lời mời qua email.",
      );
      router.push("/admin/photographers");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể lưu hồ sơ.");
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      <AdminPageHeader
        breadcrumbs={[
          {
            label: "Nhiếp ảnh gia",
            href: "/admin/photographers",
            onClick: (event) => {
              if (!canLeave()) event.preventDefault();
            },
          },
        ]}
        title={item ? item.displayName : "Mời nhiếp ảnh gia"}
        description={
          item
            ? "Cập nhật thông tin chuyên môn của nhân sự."
            : "Tạo tài khoản nhân sự và gửi lời mời đặt mật khẩu."
        }
        badge={item && <Badge variant="secondary">{item.user.status}</Badge>}
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => canLeave() && router.push("/admin/photographers")}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Đang lưu..."
                : item
                  ? "Lưu hồ sơ"
                  : "Gửi lời mời"}
            </Button>
          </>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>Thông tin nhân sự</CardTitle>
          <CardDescription>
            {item
              ? "Thông tin tài khoản sau khi đã mời không thể đổi tại đây."
              : "Một email mời đặt mật khẩu sẽ được gửi khi tạo hồ sơ."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="staff-name">Họ tên</Label>
            <Input
              id="staff-name"
              disabled={!!item}
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="staff-email">Email</Label>
            <Input
              id="staff-email"
              type="email"
              disabled={!!item}
              {...register("email")}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="staff-display-name">Tên hiển thị</Label>
            <Input
              id="staff-display-name"
              {...register("displayName")}
              aria-invalid={!!errors.displayName}
            />
            {errors.displayName && (
              <p className="text-xs text-destructive">
                {errors.displayName.message}
              </p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="staff-bio">Giới thiệu</Label>
            <Textarea id="staff-bio" rows={5} {...register("bio")} />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Chuyên môn & lịch chụp</CardTitle>
          <CardDescription>
            Phong cách và khả năng nhận lịch của nhiếp ảnh gia.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="staff-styles">
              Phong cách (cách nhau bằng dấu phẩy)
            </Label>
            <Input id="staff-styles" {...register("stylesText")} />
            {errors.stylesText && (
              <p className="text-xs text-destructive">
                {errors.stylesText.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="staff-experience">Năm kinh nghiệm</Label>
            <Input
              id="staff-experience"
              type="number"
              min={0}
              max={60}
              {...register("experienceYears", { valueAsNumber: true })}
            />
            {errors.experienceYears && (
              <p className="text-xs text-destructive">
                {errors.experienceYears.message}
              </p>
            )}
          </div>
          {item && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-4 sm:col-span-2">
              <div>
                <p className="text-sm font-medium">Sẵn sàng nhận lịch</p>
                <p className="text-xs text-muted-foreground">
                  Chỉ thay đổi trạng thái hiển thị trong hồ sơ.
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
          )}
        </CardContent>
      </Card>
      <AdminMessage error={error} />
    </form>
  );
}

export function AdminPhotographerEditor({
  photographerId,
}: {
  photographerId?: string;
}) {
  const [item, setItem] = useState<Photographer | null>(null);
  const [loading, setLoading] = useState(!!photographerId);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!photographerId) return;
    api<Photographer>(`/admin/photographers/${photographerId}`)
      .then(setItem)
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được hồ sơ.",
        ),
      )
      .finally(() => setLoading(false));
  }, [photographerId]);
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {(loading || error) && (
        <AdminPageHeader
          breadcrumbs={[
            { label: "Nhiếp ảnh gia", href: "/admin/photographers" },
          ]}
          title={photographerId ? "Chỉnh sửa hồ sơ" : "Mời nhiếp ảnh gia"}
        />
      )}
      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : error ? (
        <AdminMessage error={error} />
      ) : (
        <PhotographerForm item={item} />
      )}
    </div>
  );
}
