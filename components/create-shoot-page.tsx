"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Photographer, ServicePackage } from "@/lib/types";
import { parseVietnamDateTimeLocal, type ShootBooking } from "@/lib/shoots";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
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
import { Textarea } from "@/components/ui/textarea";

const schema = z
  .object({
    photographerId: z.uuid("Chọn nhiếp ảnh gia."),
    packageId: z.string(),
    customerName: z.string().trim().min(2, "Nhập tên khách hàng."),
    customerEmail: z.union([z.email(), z.literal("")]),
    location: z.string().trim().min(2, "Nhập địa điểm."),
    startAt: z.string().min(1, "Chọn giờ bắt đầu."),
    endAt: z.string().min(1, "Chọn giờ kết thúc."),
    note: z.string().max(3000),
  })
  .superRefine((value, context) => {
    if (!value.startAt || !value.endAt) return;
    const start = parseVietnamDateTimeLocal(value.startAt);
    const end = parseVietnamDateTimeLocal(value.endAt);
    if (start <= new Date())
      context.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "Chọn thời gian trong tương lai.",
      });
    if (end <= start || end.getTime() - start.getTime() > 12 * 3600000)
      context.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "Kết thúc phải sau bắt đầu, tối đa 12 giờ.",
      });
  });
type Values = z.infer<typeof schema>;

export function CreateShootPage() {
  const router = useRouter();
  const [people, setPeople] = useState<Photographer[]>([]);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      photographerId: "",
      packageId: "",
      customerName: "",
      customerEmail: "",
      location: "",
      startAt: "",
      endAt: "",
      note: "",
    },
  });
  useUnsavedChanges(isDirty && !isSubmitting);
  useEffect(() => {
    Promise.all([
      api<Photographer[]>("/admin/photographers"),
      api<ServicePackage[]>("/admin/packages"),
    ])
      .then(([a, b]) => {
        setPeople(a);
        setPackages(b);
      })
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Không tải được danh sách."),
      );
  }, []);
  async function submit(values: Values) {
    setError("");
    try {
      const item = await api<ShootBooking>("/admin/bookings", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          packageId: values.packageId || undefined,
          customerEmail: values.customerEmail || undefined,
          startAt: parseVietnamDateTimeLocal(values.startAt).toISOString(),
          endAt: parseVietnamDateTimeLocal(values.endAt).toISOString(),
        }),
      });
      reset(values);
      toast.success("Đã tạo và phân công lịch chụp.");
      router.push(`/admin/bookings/${item.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tạo được lịch chụp.");
    }
  }
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/bookings">
          <ArrowLeft className="size-4" /> Lịch đặt chụp
        </Link>
      </Button>
      <AdminPageHeader
        title="Tạo lịch chụp"
        description="Phân công một buổi chụp thực tế cho nhiếp ảnh gia."
      />
      <AdminMessage error={error} />
      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Khách hàng và dịch vụ</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customer-name">Tên khách hàng</Label>
              <Input
                id="customer-name"
                {...register("customerName")}
                aria-invalid={!!errors.customerName}
              />
              {errors.customerName && (
                <p className="text-xs text-destructive">
                  {errors.customerName.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-email">Email (tùy chọn)</Label>
              <Input
                id="customer-email"
                type="email"
                {...register("customerEmail")}
              />
              {errors.customerEmail && (
                <p className="text-xs text-destructive">Email không hợp lệ.</p>
              )}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="package">Gói chụp (tùy chọn)</Label>
              <NativeSelect
                id="package"
                className="w-full"
                {...register("packageId")}
              >
                <NativeSelectOption value="">
                  Buổi chụp riêng
                </NativeSelectOption>
                {packages.map((item) => (
                  <NativeSelectOption key={item.id} value={item.id}>
                    {item.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Thời gian và phân công</CardTitle>
            <CardDescription>
              Nhiếp ảnh gia cần có tài khoản hoạt động, bật nhận lịch và khai
              báo ca làm việc phù hợp.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="photographer">Nhiếp ảnh gia</Label>
              <NativeSelect
                id="photographer"
                className="w-full"
                {...register("photographerId")}
              >
                <NativeSelectOption value="">
                  Chọn người phụ trách
                </NativeSelectOption>
                {people
                  .filter((p) => p.user.status === "ACTIVE" && p.isAvailable)
                  .map((p) => (
                    <NativeSelectOption key={p.id} value={p.id}>
                      {p.displayName}
                    </NativeSelectOption>
                  ))}
              </NativeSelect>
              {errors.photographerId && (
                <p className="text-xs text-destructive">
                  {errors.photographerId.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="start">Bắt đầu</Label>
              <Input
                id="start"
                type="datetime-local"
                {...register("startAt")}
              />
              {errors.startAt && (
                <p className="text-xs text-destructive">
                  {errors.startAt.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">Kết thúc</Label>
              <Input id="end" type="datetime-local" {...register("endAt")} />
              {errors.endAt && (
                <p className="text-xs text-destructive">
                  {errors.endAt.message}
                </p>
              )}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="location">Địa điểm</Label>
              <Input id="location" {...register("location")} />
              {errors.location && (
                <p className="text-xs text-destructive">
                  {errors.location.message}
                </p>
              )}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="note">Ghi chú</Label>
              <Textarea id="note" rows={4} {...register("note")} />
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Button asChild type="button" variant="outline">
            <Link href="/admin/bookings">Hủy</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Đang tạo..." : "Tạo lịch chụp"}
          </Button>
        </div>
      </form>
    </div>
  );
}
