"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from "react";
import {
  Eye,
  GripVertical,
  ImageUp,
  Loader2,
  Save,
  Send,
  Star,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import {
  portfolioPage,
  portfolioPath,
  uploadPortfolioPhoto,
  type Portfolio,
  type PortfolioPhoto,
} from "@/lib/portfolio";
import { errorMessage, formatDate } from "@/lib/workspace";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { AdminPageHeader } from "@/components/admin-page-header";
import { PortfolioStatusBadge } from "@/components/workspace/portfolio-gallery-index";
import {
  ErrorState,
  LoadingState,
  StateBlock,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Form = {
  title: string;
  slug: string;
  description: string;
  photographerId: string;
  sortOrder: number;
};
const empty: Form = {
  title: "",
  slug: "",
  description: "",
  photographerId: "",
  sortOrder: 0,
};
type Upload = {
  key: string;
  name: string;
  state: "queued" | "uploading" | "done" | "error";
  error?: string;
};

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function toForm(value: Portfolio): Form {
  return {
    title: value.title,
    slug: value.slug,
    description: value.description ?? "",
    photographerId: value.photographerId ?? "",
    sortOrder: value.sortOrder,
  };
}

/**
 * Portfolio set editor shared by photographers and admins: details, a gallery
 * with bulk upload, drag-to-reorder and cover selection, and the review flow.
 */
export function PortfolioEditor({
  mode,
  id,
}: {
  mode: "admin" | "staff";
  id?: string;
}) {
  const router = useRouter();
  const [item, setItem] = useState<Portfolio | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [original, setOriginal] = useState<Form>(empty);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [order, setOrder] = useState<PortfolioPhoto[]>([]);
  const [preview, setPreview] = useState<PortfolioPhoto | null>(null);
  const [deleting, setDeleting] = useState<PortfolioPhoto | null>(null);
  const [review, setReview] = useState<"REJECTED" | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(original);
  const base = portfolioPage(mode);
  const path = portfolioPath(mode);

  const apply = useCallback((value: Portfolio, resetForm: boolean) => {
    setItem(value);
    setOrder(value.photos);
    if (resetForm) {
      setForm(toForm(value));
      setOriginal(toForm(value));
    }
  }, []);

  const load = useCallback(
    (resetForm: boolean) => {
      if (!id) return Promise.resolve();
      return api<Portfolio>(`${path}/${id}`)
        .then((value) => {
          apply(value, resetForm);
          setLoadError("");
        })
        .catch((cause) =>
          setLoadError(errorMessage(cause, "Không tải được bộ ảnh.")),
        );
    },
    [id, path, apply],
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  useEffect(() => {
    if (mode === "admin")
      api<Photographer[]>("/admin/photographers")
        .then(setPhotographers)
        .catch(() => undefined);
  }, [mode]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const data = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        sortOrder: form.sortOrder,
        ...(mode === "admin"
          ? { photographerId: form.photographerId || null }
          : {}),
      };
      const result = await api<Portfolio>(id ? `${path}/${id}` : path, {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(data),
      });
      setOriginal(form);
      toast.success(
        id ? "Đã lưu thông tin bộ ảnh." : "Đã tạo bộ ảnh. Hãy tải ảnh lên.",
      );
      if (!id) router.replace(`${base}/${result.id}/edit`);
      else apply(result, false);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không lưu được bộ ảnh."));
    } finally {
      setSaving(false);
    }
  }

  async function act(
    action: () => Promise<unknown>,
    success: string,
    after?: () => void,
  ) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      after?.();
      await load(false);
    } catch (cause) {
      toast.error(errorMessage(cause, "Thao tác không thành công."));
    } finally {
      setBusy(false);
    }
  }

  async function runUploads(files: File[]) {
    if (!id || !files.length) return;
    const queue = files.map((file, index) => ({
      file,
      upload: {
        key: `${Date.now()}-${index}`,
        name: file.name,
        state: "queued" as const,
      } satisfies Upload,
    }));
    setUploads((current) =>
      [...queue.map((entry) => entry.upload), ...current].slice(0, 60),
    );
    let cursor = 0;
    let done = 0;
    const update = (key: string, patch: Partial<Upload>) =>
      setUploads((current) =>
        current.map((upload) =>
          upload.key === key ? { ...upload, ...patch } : upload,
        ),
      );
    async function worker() {
      while (cursor < queue.length) {
        const { file, upload } = queue[cursor++];
        update(upload.key, { state: "uploading" });
        try {
          await uploadPortfolioPhoto(mode, id!, file);
          done++;
          update(upload.key, { state: "done" });
        } catch (cause) {
          update(upload.key, {
            state: "error",
            error: errorMessage(cause, "Tải lên thất bại"),
          });
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (done) {
      toast.success(`Đã tải lên ${done} ảnh.`);
      await load(false);
    }
  }

  async function saveOrder(next: PortfolioPhoto[]) {
    if (!id) return;
    const previous = order;
    setOrder(next);
    try {
      const result = await api<Portfolio>(`${path}/${id}/photos/order`, {
        method: "PUT",
        body: JSON.stringify({ photoIds: next.map((photo) => photo.id) }),
      });
      apply(result, false);
    } catch (cause) {
      setOrder(previous);
      toast.error(errorMessage(cause, "Không lưu được thứ tự ảnh."));
    }
  }

  function dropOn(targetId: string) {
    if (!dragging || dragging === targetId) return;
    const next = [...order];
    const from = next.findIndex((photo) => photo.id === dragging);
    const to = next.findIndex((photo) => photo.id === targetId);
    next.splice(to, 0, ...next.splice(from, 1));
    setDragging(null);
    void saveOrder(next);
  }

  function nudge(photo: PortfolioPhoto, delta: number) {
    const next = [...order];
    const from = next.findIndex((entry) => entry.id === photo.id);
    const to = Math.max(0, Math.min(next.length - 1, from + delta));
    if (from === to) return;
    next.splice(to, 0, ...next.splice(from, 1));
    void saveOrder(next);
  }

  if (loadError)
    return <ErrorState message={loadError} onRetry={() => void load(true)} />;
  if (id && !item) return <LoadingState />;

  const status = item?.status;
  const readyCount = order.filter((photo) => photo.status === "READY").length;
  const canSubmit =
    mode === "staff" && (status === "DRAFT" || status === "REJECTED");

  return (
    <div className="space-y-5">
      <AdminPageHeader
        breadcrumbs={[
          {
            label: "Portfolio",
            href: base,
            onClick: (event) => {
              if (dirty && !window.confirm("Có thay đổi chưa lưu. Rời trang?"))
                event.preventDefault();
            },
          },
        ]}
        title={item ? item.title : "Tạo bộ ảnh mới"}
        badge={status && <PortfolioStatusBadge status={status} />}
        description={
          item
            ? `${readyCount} ảnh · ${item.photographer?.displayName ?? "Studio"}`
            : "Đặt tên bộ ảnh trước, sau đó tải ảnh và gửi duyệt."
        }
        metadata={
          item?.submittedAt && status === "PENDING_REVIEW"
            ? `Gửi duyệt ${formatDate(item.submittedAt)}`
            : undefined
        }
        actions={
          <>
            <Button
              type="submit"
              form="portfolio-form"
              disabled={saving || (Boolean(id) && !dirty)}
            >
              <Save className="size-4" />
              {saving ? "Đang lưu…" : id ? "Lưu thông tin" : "Tạo bộ ảnh"}
            </Button>
            {item && (
              <>
                {status === "APPROVED" && (
                  <Button asChild variant="outline">
                    <Link href={`/portfolio/${item.slug}`} target="_blank">
                      <Eye className="size-4" /> Xem công khai
                    </Link>
                  </Button>
                )}
                {canSubmit && (
                  <Button
                    disabled={busy || !readyCount || dirty}
                    title={
                      !readyCount
                        ? "Cần ít nhất một ảnh"
                        : dirty
                          ? "Hãy lưu thay đổi trước"
                          : undefined
                    }
                    onClick={() =>
                      void act(
                        () => api(`${path}/${id}/submit`, { method: "POST" }),
                        "Đã gửi bộ ảnh cho studio duyệt.",
                      )
                    }
                  >
                    <Send className="size-4" /> Gửi duyệt
                  </Button>
                )}
                {mode === "admin" && status !== "APPROVED" && (
                  <Button
                    variant="outline"
                    disabled={busy || !readyCount}
                    onClick={() =>
                      void act(
                        () =>
                          api(`${path}/${id}/status`, {
                            method: "PATCH",
                            body: JSON.stringify({ status: "APPROVED" }),
                          }),
                        "Đã duyệt và công khai bộ ảnh.",
                      )
                    }
                  >
                    Duyệt & công khai
                  </Button>
                )}
              </>
            )}
          </>
        }
        moreActions={
          item
            ? [
                ...(mode === "staff" && status === "PENDING_REVIEW"
                  ? [
                      {
                        label: "Rút lại yêu cầu",
                        icon: Undo2,
                        onSelect: () =>
                          void act(
                            () =>
                              api(`${path}/${id}/withdraw`, { method: "POST" }),
                            "Đã rút lại yêu cầu duyệt.",
                          ),
                      },
                    ]
                  : []),
                ...(mode === "admin" && status === "PENDING_REVIEW"
                  ? [
                      {
                        label: "Yêu cầu chỉnh sửa",
                        icon: Undo2,
                        onSelect: () => {
                          setReviewNote("");
                          setReview("REJECTED");
                        },
                      },
                    ]
                  : []),
                ...(mode === "admin" && status === "APPROVED"
                  ? [
                      {
                        label: "Ẩn bộ ảnh",
                        icon: Eye,
                        danger: true,
                        onSelect: () =>
                          void act(
                            () =>
                              api(`${path}/${id}/status`, {
                                method: "PATCH",
                                body: JSON.stringify({ status: "HIDDEN" }),
                              }),
                            "Đã ẩn bộ ảnh khỏi trang công khai.",
                          ),
                      },
                    ]
                  : []),
              ]
            : undefined
        }
      />

      {status === "REJECTED" && item?.reviewNote && (
        <div
          role="status"
          className="rounded-[18px] border border-[#efc5c0] bg-[#fbeceb] p-4 text-sm text-[#9b2c22]"
        >
          <p className="font-semibold">Studio yêu cầu chỉnh sửa</p>
          <p className="mt-1 whitespace-pre-wrap">{item.reviewNote}</p>
        </div>
      )}
      {mode === "staff" && status === "APPROVED" && (
        <p className="rounded-[18px] border border-[#f1cf9b] bg-[#fff1dc] p-4 text-sm text-[#8a4b08]">
          Bộ ảnh đang công khai. Đổi tên, mô tả, thêm hoặc xóa ảnh sẽ đưa bộ ảnh
          về bản nháp và cần gửi duyệt lại. Đổi thứ tự và ảnh bìa không ảnh
          hưởng.
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Thông tin</CardTitle>
          </CardHeader>
          <CardContent>
            <form id="portfolio-form" onSubmit={save} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="portfolio-title">Tên bộ ảnh</Label>
                <Input
                  id="portfolio-title"
                  required
                  minLength={2}
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value,
                      ...(slugTouched
                        ? {}
                        : { slug: slugify(event.target.value) }),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="portfolio-slug">Đường dẫn</Label>
                <Input
                  id="portfolio-slug"
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={80}
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm({ ...form, slug: event.target.value });
                  }}
                  placeholder="chan-dung-mua-thu"
                  aria-describedby="slug-hint"
                />
                <p id="slug-hint" className="text-xs text-muted-foreground">
                  lumora.vn/portfolio/{form.slug || "…"}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="portfolio-description">Câu chuyện bộ ảnh</Label>
                <Textarea
                  id="portfolio-description"
                  rows={5}
                  maxLength={5000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </div>
              {mode === "admin" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="portfolio-order">Thứ tự hiển thị</Label>
                    <Input
                      id="portfolio-order"
                      type="number"
                      min={0}
                      value={form.sortOrder}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          sortOrder: Number(event.target.value),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Tác giả</Label>
                    <Select
                      value={form.photographerId || "studio"}
                      onValueChange={(value) =>
                        setForm({
                          ...form,
                          photographerId: value === "studio" ? "" : value,
                        })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Studio" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="studio">Studio</SelectItem>
                        {photographers.map((person) => (
                          <SelectItem key={person.id} value={person.id}>
                            {person.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thư viện ảnh</CardTitle>
            <CardDescription>
              Kéo thả để sắp xếp, bấm ngôi sao để chọn ảnh bìa. Ảnh đầu tiên là
              ảnh bìa nếu chưa chọn.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {!id ? (
              <StateBlock
                compact
                icon={ImageUp}
                title="Lưu thông tin trước"
                description="Sau khi tạo bộ ảnh bạn có thể tải nhiều ảnh cùng lúc."
              />
            ) : (
              <div
                onDragOver={(event: DragEvent) => {
                  if (event.dataTransfer.types.includes("Files")) {
                    event.preventDefault();
                    setDragOver(true);
                  }
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event: DragEvent) => {
                  if (!event.dataTransfer.files.length) return;
                  event.preventDefault();
                  setDragOver(false);
                  void runUploads([...event.dataTransfer.files]);
                }}
                className={cn(
                  "rounded-[18px] border-2 border-dashed p-5 text-center transition",
                  dragOver
                    ? "border-[#8e6126] bg-[#f3ecdc]"
                    : "border-[#ded3bf]",
                )}
              >
                <p className="text-sm font-medium">
                  Kéo thả nhiều ảnh vào đây hoặc{" "}
                  <button
                    type="button"
                    className="font-semibold text-[#8e6126] underline"
                    onClick={() => inputRef.current?.click()}
                  >
                    chọn từ máy
                  </button>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPEG, PNG, WebP, AVIF · tối đa 10 MB/ảnh · 200 ảnh/bộ
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  aria-label="Chọn ảnh để tải lên"
                  onChange={(event) => {
                    void runUploads([...(event.target.files ?? [])]);
                    event.target.value = "";
                  }}
                />
                {uploads.length > 0 && (
                  <ul
                    aria-live="polite"
                    className="mx-auto mt-4 max-h-36 max-w-md space-y-1 overflow-y-auto text-left text-xs"
                  >
                    {uploads.map((upload) => (
                      <li
                        key={upload.key}
                        className="flex justify-between gap-3 rounded-lg bg-[#f9f7f1] px-3 py-1.5"
                      >
                        <span className="truncate">{upload.name}</span>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1",
                            upload.state === "error" && "text-destructive",
                            upload.state === "done" && "text-[#21613f]",
                          )}
                        >
                          {upload.state === "uploading" && (
                            <Loader2 className="size-3 animate-spin" />
                          )}
                          {upload.state === "queued"
                            ? "Đang chờ"
                            : upload.state === "uploading"
                              ? "Đang tải"
                              : upload.state === "done"
                                ? "Xong"
                                : upload.error}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {id && order.length === 0 && (
              <p className="text-center text-sm text-muted-foreground">
                Chưa có ảnh trong bộ này.
              </p>
            )}
            {order.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {order.map((photo, index) => {
                  const isCover =
                    item?.coverPhotoId === photo.id ||
                    (!item?.coverPhotoId && index === 0);
                  return (
                    <li
                      key={photo.id}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        setDragging(photo.id);
                      }}
                      onDragEnd={() => setDragging(null)}
                      onDragOver={(event) => {
                        if (dragging) event.preventDefault();
                      }}
                      onDrop={(event) => {
                        if (!dragging) return;
                        event.preventDefault();
                        event.stopPropagation();
                        dropOn(photo.id);
                      }}
                      className={cn(
                        "group overflow-hidden rounded-2xl border bg-[#fffaf0]",
                        dragging === photo.id && "opacity-40",
                        isCover ? "border-[#8e6126]" : "border-[#ded3bf]",
                      )}
                    >
                      <div className="relative aspect-square bg-[#f3ecdc]">
                        {photo.url ? (
                          <button
                            type="button"
                            className="absolute inset-0"
                            onClick={() => setPreview(photo)}
                            aria-label={`Xem ảnh ${photo.originalName}`}
                          >
                            <Image
                              src={photo.url}
                              alt={photo.alt ?? photo.originalName}
                              fill
                              unoptimized
                              sizes="(min-width:1024px) 20vw, 45vw"
                              className="object-cover"
                            />
                          </button>
                        ) : (
                          <span className="grid h-full place-items-center p-2 text-center text-xs text-muted-foreground">
                            Đang chờ xác thực
                          </span>
                        )}
                        <span
                          className="absolute left-2 top-2 grid size-7 cursor-grab place-items-center rounded-full bg-black/45 text-white"
                          aria-hidden
                        >
                          <GripVertical className="size-4" />
                        </span>
                        {photo.status === "READY" && (
                          <button
                            type="button"
                            aria-pressed={isCover}
                            aria-label={isCover ? "Ảnh bìa" : "Đặt làm ảnh bìa"}
                            title={isCover ? "Ảnh bìa" : "Đặt làm ảnh bìa"}
                            onClick={() =>
                              void act(
                                () =>
                                  api(`${path}/${id}/cover`, {
                                    method: "PATCH",
                                    body: JSON.stringify({ photoId: photo.id }),
                                  }),
                                "Đã đặt ảnh bìa.",
                              )
                            }
                            className={cn(
                              "absolute right-2 top-2 grid size-8 place-items-center rounded-full",
                              isCover
                                ? "bg-[#8e6126] text-white"
                                : "bg-black/45 text-white hover:bg-black/60",
                            )}
                          >
                            <Star
                              className={cn(
                                "size-4",
                                isCover && "fill-current",
                              )}
                            />
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 p-2">
                        <Input
                          aria-label={`Mô tả ảnh ${index + 1}`}
                          defaultValue={photo.alt ?? ""}
                          placeholder="Mô tả ảnh (alt)"
                          className="h-8 text-xs"
                          maxLength={200}
                          onBlur={(event) => {
                            if (event.target.value !== (photo.alt ?? ""))
                              void act(
                                () =>
                                  api(`${path}/${id}/photos/${photo.id}`, {
                                    method: "PATCH",
                                    body: JSON.stringify({
                                      alt: event.target.value,
                                    }),
                                  }),
                                "Đã lưu mô tả ảnh.",
                              );
                          }}
                        />
                        <div className="flex items-center justify-between">
                          <div className="flex">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              aria-label="Đưa lên trước"
                              disabled={index === 0}
                              onClick={() => nudge(photo, -1)}
                            >
                              ‹
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              aria-label="Đưa ra sau"
                              disabled={index === order.length - 1}
                              onClick={() => nudge(photo, 1)}
                            >
                              ›
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-destructive"
                            aria-label={`Xóa ảnh ${photo.originalName}`}
                            onClick={() => setDeleting(photo)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={preview !== null}
        onOpenChange={(open) => !open && setPreview(null)}
      >
        <DialogContent className="max-w-4xl bg-[#1d1510] p-3 text-[#f9f7f1] sm:max-w-4xl">
          <DialogHeader className="px-2">
            <DialogTitle className="text-[#f9f7f1]">
              {preview?.originalName}
            </DialogTitle>
            <DialogDescription className="text-[#f9f7f1]/60">
              {preview?.alt || "Chưa có mô tả ảnh"}
            </DialogDescription>
          </DialogHeader>
          {preview?.url && (
            <div className="relative h-[70vh]">
              <Image
                src={preview.url}
                alt={preview.alt ?? preview.originalName}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={review !== null}
        onOpenChange={(open) => !open && setReview(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yêu cầu chỉnh sửa bộ ảnh</DialogTitle>
            <DialogDescription>
              Nhiếp ảnh gia sẽ nhận thông báo kèm ghi chú này.
            </DialogDescription>
          </DialogHeader>
          <Label htmlFor="review-note">Cần chỉnh sửa gì?</Label>
          <Textarea
            id="review-note"
            rows={4}
            maxLength={1000}
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReview(null)}>
              Hủy
            </Button>
            <Button
              disabled={busy || reviewNote.trim().length < 2}
              onClick={() =>
                void act(
                  () =>
                    api(`${path}/${id}/status`, {
                      method: "PATCH",
                      body: JSON.stringify({
                        status: "REJECTED",
                        note: reviewNote.trim(),
                      }),
                    }),
                  "Đã gửi yêu cầu chỉnh sửa.",
                  () => setReview(null),
                )
              }
            >
              Gửi yêu cầu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AdminConfirmAction
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        busy={busy}
        title="Xóa ảnh?"
        description="Ảnh sẽ bị xóa khỏi bộ ảnh và kho lưu trữ."
        confirmLabel="Xóa ảnh"
        onConfirm={() =>
          deleting &&
          void act(
            () =>
              api(`${path}/${id}/photos/${deleting.id}`, { method: "DELETE" }),
            "Đã xóa ảnh.",
            () => setDeleting(null),
          )
        }
      />
    </div>
  );
}
