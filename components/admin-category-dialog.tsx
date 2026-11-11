"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { AdminMessage } from "@/components/admin-message";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Tên cần ít nhất 2 ký tự.").max(100),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug chỉ gồm chữ thường, số và dấu gạch ngang.",
    ),
  description: z.string().max(1000),
  sortOrder: z.number().int().min(0),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;
const empty: Values = {
  name: "",
  slug: "",
  description: "",
  sortOrder: 0,
  isActive: true,
};

export function AdminCategoryDialog({
  open,
  onOpenChange,
  category,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  onSaved: () => void;
}) {
  const [error, setError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: empty });
  useEffect(() => {
    if (open) {
      reset(
        category
          ? {
              name: category.name,
              slug: category.slug,
              description: category.description ?? "",
              sortOrder: category.sortOrder,
              isActive: category.isActive,
            }
          : empty,
      );
    }
  }, [open, category, reset]);

  function close() {
    if (isSubmitting) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    setError("");
    onOpenChange(false);
  }

  async function submit(values: Values) {
    setError("");
    try {
      await api(
        category ? `/admin/categories/${category.id}` : "/admin/categories",
        {
          method: category ? "PATCH" : "POST",
          body: JSON.stringify({
            ...values,
            description: values.description.trim(),
          }),
        },
      );
      reset(values);
      onOpenChange(false);
      onSaved();
      toast.success(category ? "Đã cập nhật danh mục." : "Đã tạo danh mục.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu danh mục.",
      );
    }
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : close())}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {category ? "Chỉnh sửa danh mục" : "Thêm danh mục"}
            </DialogTitle>
            <DialogDescription>
              Thông tin này được sử dụng để nhóm các gói chụp.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category-name">Tên danh mục</Label>
                <Input
                  id="category-name"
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
                <Label htmlFor="category-slug">Slug</Label>
                <Input
                  id="category-slug"
                  {...register("slug")}
                  aria-invalid={!!errors.slug}
                />
                {errors.slug && (
                  <p className="text-xs text-destructive">
                    {errors.slug.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category-description">Mô tả</Label>
              <Textarea
                id="category-description"
                rows={3}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category-order">Thứ tự hiển thị</Label>
                <Input
                  id="category-order"
                  type="number"
                  min={0}
                  {...register("sortOrder", { valueAsNumber: true })}
                />
                {errors.sortOrder && (
                  <p className="text-xs text-destructive">
                    {errors.sortOrder.message}
                  </p>
                )}
              </div>
              <div className="flex items-end justify-between gap-3 pb-2">
                <Label htmlFor="category-active">Hiển thị danh mục</Label>
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      id="category-active"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
            <AdminMessage error={error} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={close}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Đang lưu..." : "Lưu danh mục"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AdminConfirmAction
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Bỏ thay đổi chưa lưu?"
        description="Những thay đổi trong danh mục này sẽ không được lưu."
        confirmLabel="Bỏ thay đổi"
        onConfirm={() => {
          setDiscardOpen(false);
          setError("");
          onOpenChange(false);
        }}
      />
    </>
  );
}
