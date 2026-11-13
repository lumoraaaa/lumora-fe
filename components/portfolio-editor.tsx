"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ImagePlus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import {
  Portfolio,
  portfolioPage,
  portfolioPath,
  uploadPortfolioPhoto,
} from "@/lib/portfolio";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { PrivateArea } from "@/components/private-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [deletePhotoId, setDeletePhotoId] = useState<string | null>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(original);
  const base = portfolioPage(mode);

  useEffect(() => {
    if (!id) return;
    api<Portfolio>(`${portfolioPath(mode)}/${id}`)
      .then((value) => {
        setItem(value);
        const next = {
          title: value.title,
          slug: value.slug,
          description: value.description ?? "",
          photographerId: value.photographerId ?? "",
          sortOrder: value.sortOrder,
        };
        setForm(next);
        setOriginal(next);
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được bộ ảnh.",
        ),
      )
      .finally(() => setLoading(false));
  }, [mode, id]);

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

  async function reload() {
    if (!id) return;
    const value = await api<Portfolio>(`${portfolioPath(mode)}/${id}`);
    setItem(value);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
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
      const result = await api<Portfolio>(
        id ? `${portfolioPath(mode)}/${id}` : portfolioPath(mode),
        { method: id ? "PATCH" : "POST", body: JSON.stringify(data) },
      );
      setItem(result);
      setOriginal(form);
      toast.success("Đã lưu bộ ảnh.");
      if (!id) router.replace(`${base}/${result.id}/edit`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không lưu được bộ ảnh.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function upload(files: FileList | null) {
    if (!files || !id) return;
    setUploading(true);
    setError("");
    try {
      for (const file of Array.from(files))
        await uploadPortfolioPhoto(mode, id, file);
      await reload();
      toast.success("Đã tải ảnh lên và xác thực.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tải được ảnh.");
    } finally {
      setUploading(false);
    }
  }

  async function updatePhoto(
    photoId: string,
    data: { alt?: string; sortOrder?: number },
  ) {
    if (!id) return;
    try {
      await api(`${portfolioPath(mode)}/${id}/photos/${photoId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      await reload();
      toast.success("Đã cập nhật ảnh.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không cập nhật được ảnh.",
      );
    }
  }

  async function removePhoto() {
    if (!id || !deletePhotoId) return;
    try {
      await api(`${portfolioPath(mode)}/${id}/photos/${deletePhotoId}`, {
        method: "DELETE",
      });
      setDeletePhotoId(null);
      await reload();
      toast.success("Đã xóa ảnh.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không xóa được ảnh.",
      );
    }
  }

  const content = (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="outline" size="icon">
          <Link
            href={base}
            onClick={(event) => {
              if (dirty && !confirm("Có thay đổi chưa lưu. Rời trang?"))
                event.preventDefault();
            }}
            aria-label="Quay lại"
          >
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <AdminPageHeader
          title={id ? "Chỉnh sửa bộ ảnh" : "Tạo bộ ảnh"}
          description="Thêm nội dung và ảnh thật cho portfolio. Bộ ảnh cần được admin duyệt để công khai."
        />
      </div>
      <AdminMessage error={error} />
      {loading ? (
        <p className="text-sm text-muted-foreground">Đang tải bộ ảnh…</p>
      ) : id && !item ? (
        <p className="text-sm text-muted-foreground">Không tìm thấy bộ ảnh.</p>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Thông tin bộ ảnh</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={save} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="portfolio-title">Tên bộ ảnh</Label>
                    <Input
                      id="portfolio-title"
                      required
                      minLength={2}
                      maxLength={150}
                      value={form.title}
                      onChange={(event) =>
                        setForm({ ...form, title: event.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="portfolio-slug">Đường dẫn</Label>
                    <Input
                      id="portfolio-slug"
                      required
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      maxLength={80}
                      value={form.slug}
                      onChange={(event) =>
                        setForm({ ...form, slug: event.target.value })
                      }
                      placeholder="chan-dung-mua-thu"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio-description">Mô tả</Label>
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
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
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
                  {mode === "admin" && (
                    <div className="space-y-2">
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
                  )}
                </div>
                <Button disabled={saving} type="submit">
                  <Save className="size-4" />
                  {saving ? "Đang lưu…" : "Lưu bộ ảnh"}
                </Button>
              </form>
            </CardContent>
          </Card>
          {id && item && (
            <Card>
              <CardHeader>
                <CardTitle>Ảnh trong bộ</CardTitle>
                <p className="text-sm text-muted-foreground">
                  JPEG, PNG, WebP hoặc AVIF; tối đa 10 MB mỗi ảnh. Ảnh chỉ được
                  gắn sau khi xác thực trên storage.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted">
                  <ImagePlus className="size-4" />
                  {uploading ? "Đang tải và kiểm tra…" : "Tải ảnh lên"}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    disabled={uploading}
                    onChange={(event) => {
                      void upload(event.target.files);
                      event.target.value = "";
                    }}
                  />
                </label>
                {item.photos.length === 0 ? (
                  <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                    Chưa có ảnh. Hãy tải ảnh đầu tiên.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {item.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="overflow-hidden rounded-xl border"
                      >
                        <div className="aspect-[4/3] bg-muted">
                          {photo.url ? (
                            <Image
                              src={photo.url}
                              alt={photo.alt ?? photo.originalName}
                              width={800}
                              height={600}
                              unoptimized
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
                              Đang chờ xác thực
                            </div>
                          )}
                        </div>
                        <div className="space-y-3 p-3">
                          <p className="truncate text-sm font-medium">
                            {photo.originalName}
                          </p>
                          <Input
                            aria-label="Mô tả ảnh"
                            defaultValue={photo.alt ?? ""}
                            placeholder="Mô tả ảnh"
                            onBlur={(event) => {
                              if (event.target.value !== (photo.alt ?? ""))
                                void updatePhoto(photo.id, {
                                  alt: event.target.value,
                                });
                            }}
                          />
                          <div className="flex items-center gap-2">
                            <Input
                              aria-label="Thứ tự ảnh"
                              type="number"
                              min={0}
                              className="w-24"
                              defaultValue={photo.sortOrder}
                              onBlur={(event) => {
                                const value = Number(event.target.value);
                                if (value !== photo.sortOrder)
                                  void updatePhoto(photo.id, {
                                    sortOrder: value,
                                  });
                              }}
                            />
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label="Xóa ảnh"
                              onClick={() => setDeletePhotoId(photo.id)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </>
      )}
      <AdminConfirmAction
        open={!!deletePhotoId}
        onOpenChange={(open) => !open && setDeletePhotoId(null)}
        title="Xóa ảnh?"
        description="Ảnh sẽ bị xóa khỏi bộ ảnh và kho lưu trữ."
        confirmLabel="Xóa ảnh"
        onConfirm={removePhoto}
      />
    </div>
  );
  return mode === "staff" ? (
    <PrivateArea role="PHOTOGRAPHER" title="Portfolio của tôi">
      {content}
    </PrivateArea>
  ) : (
    content
  );
}
