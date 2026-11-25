"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  Clock3,
  ExternalLink,
  ImageIcon,
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { api } from "@/lib/api";
import type { Category, ServicePackage } from "@/lib/types";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminMessage } from "@/components/admin-message";
import { AdminPackageAddOns } from "@/components/admin-package-add-ons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const schema = z
  .object({
    categoryId: z.string().min(1, "Vui lòng chọn danh mục."),
    name: z.string().trim().min(2, "Tên cần ít nhất 2 ký tự.").max(150),
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug chỉ gồm chữ thường, số và dấu gạch ngang.",
      ),
    summary: z.string().max(300),
    description: z.string().max(5000),
    priceVnd: z.number().int().min(1, "Giá phải lớn hơn 0."),
    durationMinutes: z.number().int().min(15).max(1440),
    deliveredPhotoCount: z.number().int().min(1).max(10000),
    editedPhotoCount: z.number().int().min(0).max(10000),
    depositPercent: z.number().int().min(1).max(100),
    deliveryDays: z.number().int().min(1).max(90),
    styleTagsText: z
      .string()
      .refine(
        (value) => value.split(",").filter((tag) => tag.trim()).length <= 20,
        "Chỉ được tối đa 20 phong cách.",
      ),
    coverImageUrl: z.union([z.url("URL ảnh không hợp lệ."), z.literal("")]),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  })
  .refine((value) => value.editedPhotoCount <= value.deliveredPhotoCount, {
    path: ["editedPhotoCount"],
    message: "Số ảnh chỉnh sửa không thể vượt số ảnh bàn giao.",
  });

type Values = z.infer<typeof schema>;
type FieldName =
  | "name"
  | "slug"
  | "summary"
  | "priceVnd"
  | "durationMinutes"
  | "depositPercent"
  | "deliveryDays"
  | "deliveredPhotoCount"
  | "editedPhotoCount"
  | "styleTagsText"
  | "coverImageUrl";

const empty: Values = {
  categoryId: "",
  name: "",
  slug: "",
  summary: "",
  description: "",
  priceVnd: 0,
  durationMinutes: 60,
  deliveredPhotoCount: 10,
  editedPhotoCount: 5,
  depositPercent: 30,
  deliveryDays: 7,
  styleTagsText: "",
  coverImageUrl: "",
  status: "DRAFT",
};

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-1">
      <h2 className="text-base font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {description && (
        <p className="text-sm leading-5 text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

function ImagePreview({ url }: { url: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const validUrl = /^https?:\/\//i.test(url);
  const showImage = validUrl && failedUrl !== url;

  return (
    <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/35">
      {showImage ? (
        // Dùng img vì URL ảnh do người dùng nhập, chưa biết trước domain.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt="Ảnh bìa gói chụp"
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <div className="flex flex-col items-center gap-2 px-4 text-center text-muted-foreground">
          <ImageIcon className="size-7 stroke-[1.5] opacity-50" />
          <span className="text-xs">
            {validUrl && failedUrl === url
              ? "Không thể tải ảnh từ URL này"
              : "Chưa có ảnh bìa"}
          </span>
        </div>
      )}
    </div>
  );
}

function PackageForm({
  item,
  categories,
}: {
  item: ServicePackage | null;
  categories: Category[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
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
          categoryId: item.categoryId,
          name: item.name,
          slug: item.slug,
          summary: item.summary ?? "",
          description: item.description ?? "",
          priceVnd: item.priceVnd,
          durationMinutes: item.durationMinutes,
          deliveredPhotoCount: item.deliveredPhotoCount,
          editedPhotoCount: item.editedPhotoCount,
          depositPercent: item.depositPercent,
          deliveryDays: item.deliveryDays ?? 7,
          styleTagsText: item.styleTags.join(", "),
          coverImageUrl: item.coverImageUrl ?? "",
          status: item.status,
        }
      : empty,
  });

  const coverImageUrl = useWatch({ control, name: "coverImageUrl" });
  const packageName = useWatch({ control, name: "name" });
  const status = useWatch({ control, name: "status" });
  const canLeave = useUnsavedChanges(isDirty && !isSubmitting && !saved);

  async function submit(values: Values) {
    setError("");
    try {
      const { styleTagsText, coverImageUrl, ...fields } = values;
      await api(item ? `/admin/packages/${item.id}` : "/admin/packages", {
        method: item ? "PATCH" : "POST",
        body: JSON.stringify({
          ...fields,
          summary: fields.summary.trim(),
          description: fields.description.trim(),
          styleTags: styleTagsText
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          coverImageUrl: coverImageUrl || null,
        }),
      });
      reset(values);
      setSaved(true);
      toast.success(item ? "Đã cập nhật gói chụp." : "Đã tạo gói chụp.");
      router.push("/admin/services");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu gói chụp.",
      );
    }
  }

  function leavePage() {
    if (canLeave()) router.push("/admin/services");
  }

  function field(
    key: FieldName,
    label: string,
    options?: {
      type?: "text" | "number";
      placeholder?: string;
      suffix?: string;
    },
  ) {
    const type = options?.type ?? "text";
    return (
      <div className="min-w-0 space-y-2">
        <Label htmlFor={`package-${key}`} className="text-sm font-medium">
          {label}
        </Label>
        <div className="relative">
          <Input
            id={`package-${key}`}
            type={type}
            step={type === "number" ? "1" : undefined}
            placeholder={options?.placeholder}
            className={`h-10 ${options?.suffix ? "pr-16" : ""}`}
            aria-invalid={!!errors[key]}
            {...register(
              key,
              type === "number" ? { valueAsNumber: true } : undefined,
            )}
          />
          {options?.suffix && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
              {options.suffix}
            </span>
          )}
        </div>
        {errors[key] && (
          <p className="text-xs text-destructive">{errors[key]?.message}</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-7 pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="min-w-0 space-y-3">
          <button
            type="button"
            onClick={leavePage}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Quay lại gói chụp
          </button>
          <div className="space-y-1.5">
            <h1 className="break-words text-2xl font-semibold tracking-tight sm:text-[28px]">
              {item
                ? packageName?.trim() || "Chỉnh sửa gói chụp"
                : "Thêm gói chụp"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {item
                ? "Cập nhật thông tin, giá và cách hiển thị gói chụp."
                : "Thiết lập thông tin cho gói chụp mới."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 pt-1">
          {isDirty && !isSubmitting && !saved && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Chưa lưu thay đổi
            </span>
          )}
          <Button type="button" variant="outline" onClick={leavePage}>
            Hủy
          </Button>
          <Button type="submit" disabled={isSubmitting || saved}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : saved ? (
              <Check className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            {isSubmitting
              ? "Đang lưu..."
              : saved
                ? "Đã lưu"
                : item
                  ? "Lưu thay đổi"
                  : "Tạo gói chụp"}
          </Button>
        </div>
      </div>

      <AdminMessage error={error} />

      <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-10">
        <div className="min-w-0 space-y-9">
          <section className="space-y-5">
            <SectionHeading
              title="Thông tin cơ bản"
              description="Tên, danh mục và nội dung khách hàng sẽ nhìn thấy."
            />
            <div className="space-y-5">
              {field("name", "Tên gói chụp", {
                placeholder: "Ví dụ: Chân dung cơ bản",
              })}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="package-category">Danh mục</Label>
                  <Controller
                    name="categoryId"
                    control={control}
                    render={({ field: selectField }) => (
                      <Select
                        value={selectField.value}
                        onValueChange={selectField.onChange}
                      >
                        <SelectTrigger
                          id="package-category"
                          className="h-10 w-full"
                          aria-invalid={!!errors.categoryId}
                        >
                          <SelectValue placeholder="Chọn danh mục" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.categoryId && (
                    <p className="text-xs text-destructive">
                      {errors.categoryId.message}
                    </p>
                  )}
                </div>
                {field("slug", "Slug", { placeholder: "chan-dung-co-ban" })}
              </div>
              {field("summary", "Tóm tắt", {
                placeholder: "Mô tả ngắn gọn giá trị của gói chụp",
              })}
              <div className="space-y-2">
                <Label htmlFor="package-description">Mô tả chi tiết</Label>
                <Textarea
                  id="package-description"
                  rows={6}
                  placeholder="Mô tả trải nghiệm, quy trình, quyền lợi của khách hàng..."
                  className="min-h-32 resize-y"
                  aria-invalid={!!errors.description}
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-xs text-destructive">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-5">
            <SectionHeading
              title="Giá & thời lượng"
              description="Thông tin hiển thị khi khách chọn và đặt gói chụp."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              {field("priceVnd", "Giá gói chụp", {
                type: "number",
                suffix: "VNĐ",
              })}
              {field("durationMinutes", "Thời lượng", {
                type: "number",
                suffix: "phút",
              })}
              {field("depositPercent", "Đặt cọc", {
                type: "number",
                suffix: "%",
              })}
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-5">
            <SectionHeading
              title="Sản phẩm bàn giao"
              description="Số lượng ảnh khách hàng nhận được sau buổi chụp."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              {field("deliveryDays", "Hạn bàn giao", {
                type: "number",
                suffix: "ngày sau buổi chụp",
              })}
              {field("deliveredPhotoCount", "Số ảnh bàn giao", {
                type: "number",
                suffix: "ảnh",
              })}
              {field("editedPhotoCount", "Số ảnh chỉnh sửa", {
                type: "number",
                suffix: "ảnh",
              })}
            </div>
          </section>

          <div className="border-t" />

          <section className="space-y-5">
            <SectionHeading
              title="Phong cách chụp"
              description="Các từ khóa mô tả concept và phong cách của gói."
            />
            {field("styleTagsText", "Phong cách", {
              placeholder: "Ví dụ: Tự nhiên, Tối giản, Hàn Quốc",
            })}
            <p className="-mt-3 text-xs text-muted-foreground">
              Ngăn cách các phong cách bằng dấu phẩy, tối đa 20 mục.
            </p>
          </section>
        </div>

        <aside className="min-w-0 space-y-6 lg:sticky lg:top-6">
          <div className="rounded-xl border bg-card p-5 shadow-sm shadow-black/[0.02]">
            <SectionHeading
              title="Xuất bản"
              description="Kiểm soát trạng thái hiển thị."
            />
            <div className="mt-5 space-y-3">
              <Label htmlFor="package-status">Trạng thái</Label>
              <Controller
                name="status"
                control={control}
                render={({ field: selectField }) => (
                  <Select
                    value={selectField.value}
                    onValueChange={selectField.onChange}
                  >
                    <SelectTrigger id="package-status" className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DRAFT">Bản nháp</SelectItem>
                      <SelectItem value="PUBLISHED">Công khai</SelectItem>
                      <SelectItem value="ARCHIVED">Lưu trữ</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                {status === "PUBLISHED"
                  ? "Gói chụp được phép hiển thị công khai."
                  : status === "ARCHIVED"
                    ? "Gói chụp được đưa vào trạng thái lưu trữ."
                    : "Gói chụp đang ở trạng thái bản nháp."}
              </p>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm shadow-black/[0.02]">
            <SectionHeading
              title="Ảnh bìa"
              description="Ảnh đại diện cho gói chụp."
            />
            <div className="mt-4 space-y-4">
              <ImagePreview url={coverImageUrl ?? ""} />
              {field("coverImageUrl", "URL ảnh bìa", {
                placeholder: "https://example.com/cover.jpg",
              })}
              {coverImageUrl && /^https?:\/\//i.test(coverImageUrl) && (
                <a
                  href={coverImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Xem ảnh gốc <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-muted/30 p-5">
            <div className="flex items-start gap-3">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Lưu ý khi chỉnh sửa</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Các thay đổi chỉ có hiệu lực sau khi lưu thành công. Kiểm tra
                  lại giá, thời lượng và trạng thái trước khi xuất bản.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex items-center justify-end gap-2 border-t pt-5">
        <Button type="button" variant="outline" onClick={leavePage}>
          Hủy
        </Button>
        <Button type="submit" disabled={isSubmitting || saved}>
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isSubmitting
            ? "Đang lưu..."
            : item
              ? "Lưu thay đổi"
              : "Tạo gói chụp"}
        </Button>
      </div>
    </form>
  );
}

export function AdminPackageEditor({ packageId }: { packageId?: string }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [item, setItem] = useState<ServicePackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    // Reset the editor while loading a different package.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError("");
    Promise.all([
      api<Category[]>("/admin/categories"),
      packageId
        ? api<ServicePackage>(`/admin/packages/${packageId}`)
        : Promise.resolve(null),
    ])
      .then(([loadedCategories, loadedItem]) => {
        if (!active) return;
        setCategories(loadedCategories);
        setItem(loadedItem);
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : "Không tải được gói chụp.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [packageId]);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-1 py-2 sm:px-3 lg:py-5">
      {loading ? (
        <div className="space-y-7">
          <Skeleton className="h-24 w-full rounded-xl" />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <Skeleton className="h-[520px] w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </div>
      ) : error ? (
        <div className="space-y-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/services">
              <ArrowLeft className="size-4" />
              Quay lại
            </Link>
          </Button>
          <AdminMessage error={error} />
        </div>
      ) : (
        <>
          <PackageForm
            key={packageId ?? "new"}
            item={item}
            categories={categories}
          />
          {item && <AdminPackageAddOns packageId={item.id} />}
        </>
      )}
    </div>
  );
}
