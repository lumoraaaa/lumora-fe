"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ExternalLink, ImagePlus, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  articleCoverUrl,
  emptyArticleDocument,
  uploadArticleImage,
  type Article,
  type ArticleDocument,
} from "@/lib/articles";
import { ArticleRichEditor } from "@/components/article-rich-editor";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Form = {
  title: string;
  slug: string;
  excerpt: string;
  content: ArticleDocument;
  coverAssetId: string | null;
};
const blank: Form = {
  title: "",
  slug: "",
  excerpt: "",
  content: emptyArticleDocument,
  coverAssetId: null,
};
const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);

export function AdminArticleEditor({ id }: { id?: string }) {
  const router = useRouter();
  const coverInput = useRef<HTMLInputElement>(null);
  const [article, setArticle] = useState<Article | null>(null);
  const [form, setForm] = useState<Form>(blank);
  const [original, setOriginal] = useState<Form>(blank);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const currentId = article?.id ?? id;
  const dirty = JSON.stringify(form) !== JSON.stringify(original);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    api<Article>(`/admin/articles/${id}`, { signal: controller.signal })
      .then((item) => {
        setArticle(item);
        const value = {
          title: item.title,
          slug: item.slug,
          excerpt: item.excerpt ?? "",
          content: item.content ?? emptyArticleDocument,
          coverAssetId: item.coverAssetId,
        };
        setForm(value);
        setOriginal(value);
        setSlugEdited(true);
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error ? cause.message : "Không tải được bài viết.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const guard = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (
        anchor &&
        anchor.origin === window.location.origin &&
        anchor.href !== window.location.href &&
        !window.confirm("Có thay đổi chưa lưu. Rời trang?")
      )
        event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [dirty]);

  async function persist(): Promise<Article> {
    const title = form.title.trim();
    const slug = form.slug.trim();
    if (title.length < 2 || title.length > 180)
      throw new Error("Tiêu đề cần từ 2 đến 180 ký tự.");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100)
      throw new Error("Đường dẫn chỉ dùng chữ thường, số và dấu gạch ngang.");
    if (form.excerpt.length > 500)
      throw new Error("Mô tả ngắn tối đa 500 ký tự.");
    const data = {
      title,
      slug,
      excerpt: form.excerpt.trim(),
      content: form.content,
      coverAssetId: form.coverAssetId,
    };
    const saved = await api<Article>(
      currentId ? `/admin/articles/${currentId}` : "/admin/articles",
      { method: currentId ? "PATCH" : "POST", body: JSON.stringify(data) },
    );
    setArticle(saved);
    const next = { ...form, title, slug, excerpt: data.excerpt };
    setForm(next);
    setOriginal(next);
    if (!currentId) router.replace(`/admin/articles/${saved.id}/edit`);
    return saved;
  }

  async function save(event?: React.FormEvent) {
    event?.preventDefault();
    setSaving(true);
    setError("");
    try {
      await persist();
      toast.success("Đã lưu bài viết.");
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Không lưu được bài viết.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function publish() {
    setSaving(true);
    setError("");
    try {
      const saved = await persist();
      const result = await api<Article>(`/admin/articles/${saved.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "PUBLISHED" }),
      });
      setArticle(result);
      toast.success("Bài viết đã công khai.");
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Không xuất bản được bài viết.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function upload(file: File): Promise<string> {
    if (!currentId) throw new Error("Hãy lưu bản nháp trước khi tải ảnh.");
    return uploadArticleImage(currentId, file);
  }

  async function uploadCover(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const assetId = await upload(file);
      setForm((current) => ({ ...current, coverAssetId: assetId }));
      toast.success("Đã tải ảnh bìa. Hãy lưu bài viết để áp dụng.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không tải được ảnh bìa.",
      );
    } finally {
      setUploading(false);
      if (coverInput.current) coverInput.current.value = "";
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild size="icon" variant="outline" aria-label="Quay lại">
          <Link href="/admin/articles">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <AdminPageHeader
            title={id ? "Chỉnh sửa bài viết" : "Viết bài mới"}
            description="Soạn nội dung, tải ảnh và công khai khi bài viết sẵn sàng."
            badge={
              article && (
                <Badge variant="outline">
                  {article.status === "PUBLISHED"
                    ? "Công khai"
                    : article.status === "ARCHIVED"
                      ? "Lưu trữ"
                      : "Bản nháp"}
                </Badge>
              )
            }
            actions={
              article?.status === "PUBLISHED" && (
                <Button asChild variant="outline">
                  <Link href={`/blog/${article.slug}`} target="_blank">
                    <ExternalLink className="size-4" />
                    Xem bài viết
                  </Link>
                </Button>
              )
            }
          />
        </div>
      </div>
      <AdminMessage error={error} />
      {loading ? (
        <p className="text-sm text-muted-foreground">Đang tải bài viết…</p>
      ) : id && !article ? (
        <p className="text-sm text-muted-foreground">
          Không tìm thấy bài viết.
        </p>
      ) : (
        <form
          onSubmit={save}
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]"
        >
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Nội dung bài viết</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="article-title">Tiêu đề</Label>
                  <Input
                    id="article-title"
                    value={form.title}
                    maxLength={180}
                    required
                    onChange={(event) => {
                      const title = event.target.value;
                      setForm((current) => ({
                        ...current,
                        title,
                        slug: slugEdited ? current.slug : slugify(title),
                      }));
                    }}
                    placeholder="Một câu chuyện từ Lumora..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-slug">Đường dẫn</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      /blog/
                    </span>
                    <Input
                      id="article-slug"
                      value={form.slug}
                      maxLength={100}
                      required
                      onChange={(event) => {
                        setSlugEdited(true);
                        setForm((current) => ({
                          ...current,
                          slug: slugify(event.target.value),
                        }));
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="article-excerpt">Mô tả ngắn</Label>
                  <Textarea
                    id="article-excerpt"
                    value={form.excerpt}
                    maxLength={500}
                    rows={3}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        excerpt: event.target.value,
                      }))
                    }
                    placeholder="Tóm tắt hiển thị ở danh sách bài viết..."
                  />
                  <p className="text-right text-xs text-muted-foreground">
                    {form.excerpt.length}/500
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Nội dung</Label>
                  <ArticleRichEditor
                    value={form.content}
                    onChange={(content) =>
                      setForm((current) => ({ ...current, content }))
                    }
                    onUpload={upload}
                    disabled={!currentId}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Xuất bản</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full"
                  disabled={saving || uploading}
                >
                  <Save className="size-4" />
                  {saving ? "Đang lưu..." : "Lưu bài viết"}
                </Button>
                <Button
                  type="button"
                  className="w-full"
                  disabled={saving || uploading}
                  onClick={publish}
                >
                  <Send className="size-4" />
                  {article?.status === "PUBLISHED"
                    ? "Lưu và cập nhật"
                    : "Lưu và công khai"}
                </Button>
                <p className="text-xs leading-5 text-muted-foreground">
                  Bài viết chỉ xuất hiện trên website khi ở trạng thái công
                  khai.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Ảnh bìa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {form.coverAssetId ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={articleCoverUrl(form.coverAssetId)}
                      alt="Ảnh bìa bài viết"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed text-muted-foreground">
                    <ImagePlus className="size-8" />
                  </div>
                )}
                <input
                  ref={coverInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="sr-only"
                  onChange={(event) =>
                    void uploadCover(event.target.files?.[0])
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={!currentId || uploading}
                  onClick={() => coverInput.current?.click()}
                >
                  <ImagePlus className="size-4" />
                  {uploading ? "Đang tải..." : "Tải ảnh bìa"}
                </Button>
                {form.coverAssetId && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() =>
                      setForm((current) => ({ ...current, coverAssetId: null }))
                    }
                  >
                    Bỏ ảnh bìa
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">
                  Lưu bản nháp trước khi tải ảnh. JPEG, PNG, WebP hoặc AVIF, tối
                  đa 10 MB.
                </p>
              </CardContent>
            </Card>
          </div>
        </form>
      )}
    </div>
  );
}
