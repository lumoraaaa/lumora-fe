"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  ImageOff,
  Images,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  mediaPath,
  mediaSourceHref,
  uploadMedia,
  type MediaItem,
  type MediaList,
  type MediaSource,
} from "@/lib/media";
import { AdminPageHeader } from "@/components/admin-page-header";
import {
  ErrorState,
  LoadingState,
  StateBlock,
  WorkspaceHeader,
} from "@/components/workspace/states";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const sourceLabels: Record<MediaSource, string> = {
  LIBRARY: "Thư viện",
  PORTFOLIO: "Portfolio",
  SHOOT: "Buổi chụp",
  ARTICLE: "Bài viết",
};
const sources: MediaSource[] = ["LIBRARY", "PORTFOLIO", "SHOOT", "ARTICLE"];
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function fileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
}

export function MediaManager({ mode }: { mode: "admin" | "staff" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInput = useRef<HTMLInputElement>(null);
  const sourceValue = searchParams.get("source");
  const source: MediaSource =
    sources.includes(sourceValue as MediaSource) &&
    !(mode === "staff" && sourceValue === "ARTICLE")
      ? (sourceValue as MediaSource)
      : "LIBRARY";
  const q = searchParams.get("q")?.trim() ?? "";
  const sort = ["createdAt", "originalName", "sizeBytes"].includes(
    searchParams.get("sort") ?? "",
  )
    ? searchParams.get("sort")!
    : "createdAt";
  const order = searchParams.get("order") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [draftQuery, setDraftQuery] = useState(q);
  const [result, setResult] = useState<MediaList | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [title, setTitle] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const base = mediaPath(mode);

  const updateUrl = useCallback(
    (changes: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      router.replace(`${base}${params.size ? `?${params}` : ""}`);
    },
    [base, router, searchParams],
  );

  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      source,
      page: String(page),
      perPage: "24",
      sort,
      order,
    });
    if (q) params.set("q", q);
    api<MediaList>(`${base}?${params}`)
      .then((data) => {
        if (!active) return;
        setResult(data);
        setError("");
      })
      .catch((cause) => {
        if (!active) return;
        setError(
          cause instanceof Error ? cause.message : "Không tải được kho ảnh.",
        );
      });
    return () => {
      active = false;
    };
  }, [base, source, page, sort, order, q, revision]);

  function select(item: MediaItem) {
    setSelected(item);
    setTitle(item.title);
    setAlt(item.alt ?? "");
  }

  async function handleFiles(files: FileList | File[]) {
    const batch = Array.from(files).slice(0, 20);
    if (!batch.length) return;
    let success = 0;
    const failures: string[] = [];
    for (const [index, file] of batch.entries()) {
      setUploading(`Đang tải ${index + 1}/${batch.length}: ${file.name}`);
      try {
        await uploadMedia(file, mode);
        success++;
      } catch (cause) {
        failures.push(
          `${file.name}: ${cause instanceof Error ? cause.message : "Lỗi tải ảnh"}`,
        );
      }
    }
    setUploading("");
    if (fileInput.current) fileInput.current.value = "";
    if (success) toast.success(`Đã tải ${success} ảnh vào thư viện.`);
    if (failures.length) toast.error(failures.slice(0, 2).join("\n"));
    if (source !== "LIBRARY" || page !== 1)
      updateUrl({ source: "LIBRARY", page: null });
    refresh();
  }

  async function save() {
    if (!selected || !title.trim()) return;
    setBusy(true);
    try {
      await api(`${base}/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: title.trim(), alt: alt.trim() }),
      });
      toast.success("Đã cập nhật thông tin ảnh.");
      setSelected(null);
      refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không lưu được ảnh.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`${base}/${selected.id}`, { method: "DELETE" });
      toast.success("Đã xóa ảnh khỏi thư viện.");
      setDeleteOpen(false);
      setSelected(null);
      if (result?.rows.length === 1 && page > 1)
        updateUrl({ page: String(page - 1) });
      else refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không xóa được ảnh.",
      );
    } finally {
      setBusy(false);
    }
  }

  const titleBlock =
    mode === "admin" ? (
      <AdminPageHeader
        title="Media"
        description="Quản lý ảnh đã tải lên và duyệt ảnh trong các nội dung của studio."
        actions={
          <Button
            onClick={() => fileInput.current?.click()}
            disabled={!!uploading}
          >
            <Upload className="size-4" /> Tải ảnh lên
          </Button>
        }
      />
    ) : (
      <WorkspaceHeader
        eyebrow="Thư viện"
        title="Media của tôi"
        description="Lưu ảnh riêng và tìm nhanh ảnh trong portfolio, buổi chụp được phân công."
        actions={
          <Button
            onClick={() => fileInput.current?.click()}
            disabled={!!uploading}
          >
            <Upload className="size-4" /> Tải ảnh lên
          </Button>
        }
      />
    );

  return (
    <div className="space-y-5">
      {titleBlock}
      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="sr-only"
        aria-label="Chọn ảnh để tải lên"
        onChange={(event) => {
          if (event.target.files) void handleFiles(event.target.files);
        }}
      />
      {uploading && (
        <div
          role="status"
          className="rounded-lg border bg-card px-4 py-3 text-sm"
        >
          {uploading}
        </div>
      )}
      <Tabs
        value={source}
        onValueChange={(value) => {
          setResult(null);
          updateUrl({ source: value, page: null });
        }}
      >
        <TabsList
          variant="line"
          className="flex h-auto max-w-full flex-wrap gap-x-5 gap-y-2 border-b pb-2"
        >
          {sources
            .filter((value) => mode === "admin" || value !== "ARTICLE")
            .map((value) => (
              <TabsTrigger key={value} value={value} className="px-1.5 py-2">
                {sourceLabels[value]}
              </TabsTrigger>
            ))}
        </TabsList>
      </Tabs>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          className="flex w-full max-w-md gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setResult(null);
            updateUrl({ q: draftQuery.trim(), page: null });
          }}
        >
          <Input
            aria-label="Tìm ảnh"
            placeholder="Tìm tên ảnh, bộ ảnh hoặc mã đơn..."
            value={draftQuery}
            onChange={(event) => setDraftQuery(event.target.value)}
          />
          <Button type="submit" variant="outline" aria-label="Tìm kiếm">
            <Search className="size-4" />
          </Button>
        </form>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="shrink-0">Sắp xếp</span>
          <NativeSelect
            aria-label="Sắp xếp ảnh"
            value={`${sort}:${order}`}
            onChange={(event) => {
              const [nextSort, nextOrder] = event.target.value.split(":");
              setResult(null);
              updateUrl({ sort: nextSort, order: nextOrder, page: null });
            }}
          >
            <NativeSelectOption value="createdAt:desc">
              Mới nhất
            </NativeSelectOption>
            <NativeSelectOption value="createdAt:asc">
              Cũ nhất
            </NativeSelectOption>
            <NativeSelectOption value="originalName:asc">
              Tên A–Z
            </NativeSelectOption>
            <NativeSelectOption value="sizeBytes:desc">
              Dung lượng lớn
            </NativeSelectOption>
          </NativeSelect>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : result === null ? (
        <LoadingState variant="grid" />
      ) : result.rows.length === 0 ? (
        <StateBlock
          icon={Images}
          title={q ? "Không tìm thấy ảnh phù hợp" : "Chưa có ảnh trong mục này"}
          description={
            source === "LIBRARY"
              ? "Tải ảnh lên để bắt đầu; ảnh từ portfolio, buổi chụp và bài viết nằm ở các mục bên cạnh."
              : "Ảnh từ nội dung tương ứng sẽ tự xuất hiện ở đây."
          }
          action={
            source === "LIBRARY" && !q ? (
              <Button onClick={() => fileInput.current?.click()}>
                <Upload className="size-4" /> Tải ảnh đầu tiên
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{result.total} ảnh</span>
            <span>Trang {result.page}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {result.rows.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => select(item)}
                className="group min-w-0 overflow-hidden rounded-xl border bg-card text-left shadow-xs transition hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="relative block aspect-square overflow-hidden bg-muted">
                  {item.url ? (
                    <Image
                      src={item.url}
                      alt={item.alt ?? item.title}
                      fill
                      unoptimized
                      sizes="(min-width:1280px) 20vw, (min-width:640px) 33vw, 50vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <span className="grid h-full place-items-center text-muted-foreground">
                      <ImageOff className="size-8" />
                    </span>
                  )}
                  {item.status === "PENDING" && (
                    <Badge
                      className="absolute left-2 top-2"
                      variant="secondary"
                    >
                      Chưa hoàn tất
                    </Badge>
                  )}
                </span>
                <span className="block space-y-1 p-3">
                  <span className="block truncate text-sm font-semibold">
                    {item.title}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {item.sourceTitle ?? item.ownerName}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {fileSize(item.sizeBytes)} ·{" "}
                    {dateFormat.format(new Date(item.createdAt))}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 border-t pt-4">
            <span className="mr-auto text-sm text-muted-foreground">
              {Math.min((page - 1) * result.perPage + 1, result.total)}–
              {Math.min(page * result.perPage, result.total)} / {result.total}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => {
                setResult(null);
                updateUrl({ page: String(page - 1) });
              }}
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page * result.perPage >= result.total}
              onClick={() => {
                setResult(null);
                updateUrl({ page: String(page + 1) });
              }}
            >
              Sau
            </Button>
          </div>
        </>
      )}

      <Sheet
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-md"
        >
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle className="truncate">{selected.title}</SheetTitle>
                <SheetDescription>
                  {sourceLabels[selected.source]} · {selected.ownerName}
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-5 px-4 pb-6">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                  {selected.url ? (
                    <Image
                      src={selected.url}
                      alt={selected.alt ?? selected.title}
                      fill
                      unoptimized
                      sizes="(min-width:640px) 450px, 100vw"
                      className="object-contain"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-muted-foreground">
                      <ImageOff className="size-10" />
                    </div>
                  )}
                </div>
                <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Tên tệp</dt>
                  <dd className="break-all">{selected.originalName}</dd>
                  <dt className="text-muted-foreground">Dung lượng</dt>
                  <dd>{fileSize(selected.sizeBytes)}</dd>
                  <dt className="text-muted-foreground">Ngày tải</dt>
                  <dd>{dateFormat.format(new Date(selected.createdAt))}</dd>
                  {selected.sourceTitle && (
                    <>
                      <dt className="text-muted-foreground">Thuộc</dt>
                      <dd>{selected.sourceTitle}</dd>
                    </>
                  )}
                  {selected.kind && (
                    <>
                      <dt className="text-muted-foreground">Loại ảnh</dt>
                      <dd>
                        {selected.kind === "FINAL" ? "Thành phẩm" : "Xem trước"}
                      </dd>
                    </>
                  )}
                </dl>
                {selected.source === "LIBRARY" ? (
                  <div className="space-y-4 border-t pt-5">
                    <div className="space-y-2">
                      <Label htmlFor="media-title">Tên hiển thị</Label>
                      <Input
                        id="media-title"
                        maxLength={150}
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="media-alt">Mô tả ảnh</Label>
                      <Input
                        id="media-alt"
                        maxLength={300}
                        value={alt}
                        onChange={(event) => setAlt(event.target.value)}
                        placeholder="Nội dung ảnh để dễ tìm kiếm"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Ảnh trong thư viện được lưu riêng tư và chỉ tài khoản có
                      quyền mới xem được.
                    </p>
                  </div>
                ) : (
                  <p className="border-t pt-5 text-sm text-muted-foreground">
                    Thay đổi hoặc xóa ảnh tại{" "}
                    {sourceLabels[selected.source].toLowerCase()} để giữ đúng
                    quy trình nội dung.
                  </p>
                )}
              </div>
              <SheetFooter className="mt-auto flex-wrap">
                {selected.source === "LIBRARY" ? (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => setDeleteOpen(true)}
                      disabled={busy}
                    >
                      <Trash2 className="size-4" /> Xóa
                    </Button>
                    <Button
                      onClick={() => void save()}
                      disabled={busy || !title.trim()}
                    >
                      {busy ? "Đang lưu..." : "Lưu thông tin"}
                    </Button>
                  </>
                ) : (
                  mediaSourceHref(selected, mode) && (
                    <Button asChild>
                      <Link href={mediaSourceHref(selected, mode)!}>
                        <ExternalLink className="size-4" /> Mở nơi quản lý
                      </Link>
                    </Button>
                  )
                )}
                {selected.url && (
                  <Button variant="outline" asChild>
                    <a href={selected.url} target="_blank" rel="noreferrer">
                      Mở ảnh
                    </a>
                  </Button>
                )}
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa ảnh khỏi thư viện?</AlertDialogTitle>
            <AlertDialogDescription>
              Tệp ảnh sẽ bị xóa khỏi kho lưu trữ. Thao tác này không thể hoàn
              tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Giữ ảnh</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                void remove();
              }}
            >
              {busy ? "Đang xóa..." : "Xóa ảnh"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
