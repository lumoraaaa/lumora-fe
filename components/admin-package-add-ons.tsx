"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { api, vnd } from "@/lib/api";
import type { ServiceAddOn } from "@/lib/types";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Tên cần ít nhất 2 ký tự.").max(150),
  description: z.string().max(1000),
  priceVnd: z.number().int().min(1, "Giá phải lớn hơn 0.").max(100_000_000),
  sortOrder: z.number().int().min(0),
});
type Values = z.infer<typeof schema>;
const empty: Values = { name: "", description: "", priceVnd: 0, sortOrder: 0 };

export function AdminPackageAddOns({ packageId }: { packageId: string }) {
  const [items, setItems] = useState<ServiceAddOn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<ServiceAddOn | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: empty });

  useEffect(() => {
    const controller = new AbortController();
    void api<ServiceAddOn[]>(`/admin/packages/${packageId}/add-ons`, {
      signal: controller.signal,
    })
      .then(setItems)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được dịch vụ bổ sung.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [packageId]);

  function open(item: ServiceAddOn | null) {
    setEditing(item);
    reset(
      item
        ? {
            name: item.name,
            description: item.description ?? "",
            priceVnd: item.priceVnd,
            sortOrder: item.sortOrder,
          }
        : empty,
    );
    setError("");
    setDialogOpen(true);
  }

  async function save(values: Values) {
    setError("");
    try {
      const result = await api<ServiceAddOn>(
        `/admin/packages/${packageId}/add-ons${editing ? `/${editing.id}` : ""}`,
        {
          method: editing ? "PATCH" : "POST",
          body: JSON.stringify({
            ...values,
            description: values.description.trim(),
          }),
        },
      );
      setItems((current) =>
        [...current.filter((item) => item.id !== result.id), result].sort(
          (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
        ),
      );
      setDialogOpen(false);
      toast.success(
        editing ? "Đã cập nhật dịch vụ bổ sung." : "Đã thêm dịch vụ bổ sung.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không lưu được dịch vụ bổ sung.",
      );
    }
  }

  async function toggle(item: ServiceAddOn) {
    setUpdatingId(item.id);
    setError("");
    try {
      const result = await api<ServiceAddOn>(
        `/admin/packages/${packageId}/add-ons/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !item.isActive }),
        },
      );
      setItems((current) =>
        current.map((value) => (value.id === result.id ? result : value)),
      );
      toast.success(
        result.isActive
          ? "Dịch vụ bổ sung đã hiển thị."
          : "Dịch vụ bổ sung đã ẩn.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không đổi được trạng thái.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="mt-10 rounded-xl border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">Dịch vụ bổ sung</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Khách có thể chọn thêm khi đặt gói. Giá của từng mục được lưu vào
            đơn.
          </p>
        </div>
        <Button type="button" onClick={() => open(null)}>
          <Plus className="size-4" /> Thêm dịch vụ
        </Button>
      </div>
      {loading && (
        <p role="status" className="mt-6 text-sm text-muted-foreground">
          Đang tải…
        </p>
      )}
      {error && !dialogOpen && (
        <p role="alert" className="mt-5 text-sm text-destructive">
          {error}
        </p>
      )}
      {!loading && items.length === 0 && (
        <p className="mt-6 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Gói này chưa có dịch vụ bổ sung.
        </p>
      )}
      {!loading && items.length > 0 && (
        <div className="mt-6 divide-y rounded-lg border">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div>
                <p className="font-medium">
                  {item.name}{" "}
                  <span
                    className={`ml-2 text-xs ${item.isActive ? "text-emerald-700" : "text-muted-foreground"}`}
                  >
                    {item.isActive ? "Đang hiển thị" : "Đang ẩn"}
                  </span>
                </p>
                {item.description && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                )}
                <p className="mt-1 text-sm font-medium">
                  +{vnd(item.priceVnd)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => open(item)}
                >
                  <Pencil className="size-3.5" /> Sửa
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={updatingId === item.id}
                  onClick={() => void toggle(item)}
                >
                  {item.isActive ? "Ẩn" : "Hiển thị"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Chỉnh sửa dịch vụ bổ sung" : "Thêm dịch vụ bổ sung"}
            </DialogTitle>
            <DialogDescription>
              Giá mới chỉ áp dụng cho đơn tạo sau khi lưu.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(save)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="add-on-name">Tên dịch vụ</Label>
              <Input
                id="add-on-name"
                {...register("name")}
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="add-on-description">Mô tả</Label>
              <Textarea id="add-on-description" {...register("description")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="add-on-price">Giá (VNĐ)</Label>
                <Input
                  id="add-on-price"
                  type="number"
                  min={1}
                  step={1}
                  {...register("priceVnd", { valueAsNumber: true })}
                  aria-invalid={!!errors.priceVnd}
                />
                {errors.priceVnd && (
                  <p className="text-xs text-destructive">
                    {errors.priceVnd.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="add-on-order">Thứ tự</Label>
                <Input
                  id="add-on-order"
                  type="number"
                  min={0}
                  step={1}
                  {...register("sortOrder", { valueAsNumber: true })}
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Đóng
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Đang lưu…" : "Lưu dịch vụ"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
