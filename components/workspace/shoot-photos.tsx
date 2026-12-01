"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  ImageUp,
  Images,
  Loader2,
  PencilLine,
  Trash2,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { uploadShootPhoto } from "@/lib/shoots";
import {
  errorMessage,
  formatDate,
  workspaceApi,
  type WorkspaceMode,
  type WorkspaceOverview,
  type WorkspacePhoto,
} from "@/lib/workspace";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Filter = "all" | "PREVIEW" | "selected" | "FINAL" | "revisions";
type Upload = {
  key: string;
  name: string;
  state: "queued" | "uploading" | "done" | "error";
  error?: string;
};

const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX = 10 * 1024 * 1024;

function openRevision(photo: WorkspacePhoto) {
  return Boolean(photo.revisionNote && !photo.revisionDoneAt);
}

export function ShootPhotos({
  overview,
  mode,
  onChanged,
}: {
  overview: WorkspaceOverview;
  mode: WorkspaceMode;
  onChanged: () => void;
}) {
  const id = overview.id;
  const status = overview.status;
  const [photos, setPhotos] = useState<WorkspacePhoto[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [selectionNote, setSelectionNote] = useState(
    overview.selectionNote ?? "",
  );
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);
  const [revisionFor, setRevisionFor] = useState<WorkspacePhoto | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [confirm, setConfirm] = useState<
    | { type: "delete"; photo: WorkspacePhoto }
    | { type: "resolve"; photo: WorkspacePhoto }
    | { type: "approve" }
    | { type: "select" }
    | null
  >(null);
  const [busy, setBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    workspaceApi
      .photos(id)
      .then((value) => {
        setError("");
        setPhotos(value);
        setSelection(new Set(value.filter((p) => p.selected).map((p) => p.id)));
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được ảnh của buổi chụp.")),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isStaff = mode === "staff";
  const previewOpen =
    status === "SHOT" ||
    (status === "PHOTO_SELECTION" && !overview.selectionSubmittedAt);
  const uploadKind: "PREVIEW" | "FINAL" | null = !isStaff
    ? null
    : previewOpen
      ? "PREVIEW"
      : status === "EDITING"
        ? "FINAL"
        : null;
  const canDelete =
    isStaff && !["DELIVERED", "COMPLETED", "CANCELLED"].includes(status);
  const selecting = overview.permissions.selectPhotos;
  const limit = overview.selectionLimit;

  async function runUploads(files: File[]) {
    if (!uploadKind || !files.length) return;
    const queue: Upload[] = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      state: "queued",
      error: !ACCEPT.includes(file.type)
        ? "Chỉ nhận JPEG, PNG, WebP, AVIF"
        : file.size > MAX
          ? "Ảnh lớn hơn 10 MB"
          : undefined,
    }));
    setUploads((current) => [...queue, ...current].slice(0, 60));
    const valid = files
      .map((file, index) => ({ file, upload: queue[index] }))
      .filter((entry) => !entry.upload.error);
    for (const entry of queue)
      if (entry.error)
        setUploads((current) =>
          current.map((u) =>
            u.key === entry.key ? { ...u, state: "error" } : u,
          ),
        );
    let cursor = 0;
    let succeeded = 0;
    async function worker() {
      while (cursor < valid.length) {
        const { file, upload } = valid[cursor++];
        setUploads((current) =>
          current.map((u) =>
            u.key === upload.key ? { ...u, state: "uploading" } : u,
          ),
        );
        try {
          await uploadShootPhoto(id, file, uploadKind!);
          succeeded++;
          setUploads((current) =>
            current.map((u) =>
              u.key === upload.key ? { ...u, state: "done" } : u,
            ),
          );
        } catch (cause) {
          setUploads((current) =>
            current.map((u) =>
              u.key === upload.key
                ? {
                    ...u,
                    state: "error",
                    error: errorMessage(cause, "Tải lên thất bại"),
                  }
                : u,
            ),
          );
        }
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (succeeded) {
      toast.success(`Đã tải lên ${succeeded} ảnh.`);
      load();
      onChanged();
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragOver(false);
    void runUploads([...event.dataTransfer.files]);
  }

  async function act(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      setConfirm(null);
      setRevisionFor(null);
      load();
      onChanged();
    } catch (cause) {
      toast.error(errorMessage(cause, "Thao tác không thành công."));
    } finally {
      setBusy(false);
    }
  }

  function toggle(photo: WorkspacePhoto) {
    setSelection((current) => {
      const next = new Set(current);
      if (next.has(photo.id)) next.delete(photo.id);
      else if (limit && next.size >= limit) {
        toast.message(`Gói của bạn cho phép chọn tối đa ${limit} ảnh.`);
        return current;
      } else next.add(photo.id);
      return next;
    });
  }

  async function download(photo: WorkspacePhoto) {
    setDownloadingId(photo.id);
    try {
      const result = await workspaceApi.downloadPhoto(id, photo.id);
      window.location.assign(result.url);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không tạo được liên kết tải ảnh."));
    } finally {
      setDownloadingId(null);
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!photos) return <LoadingState variant="grid" />;

  const visible = photos.filter((photo) => {
    if (filter === "PREVIEW" || filter === "FINAL")
      return photo.kind === filter;
    if (filter === "selected") return photo.selected;
    if (filter === "revisions") return Boolean(photo.revisionNote);
    return true;
  });
  const counts = {
    all: photos.length,
    PREVIEW: photos.filter((p) => p.kind === "PREVIEW").length,
    selected: photos.filter((p) => p.selected).length,
    FINAL: photos.filter((p) => p.kind === "FINAL").length,
    revisions: photos.filter((p) => p.revisionNote).length,
  };
  const current = viewer === null ? null : visible[viewer];

  return (
    <div className="space-y-5">
      {mode === "customer" && photos.some((photo) => photo.originalName.startsWith("demo-imagery-")) && (
        <p className="rounded-xl bg-[#f3ecdc] px-4 py-3 text-sm leading-6 text-[#2f2117]/75">
          Album này dùng ảnh minh họa có giấy phép cho dữ liệu demo, không phải
          ảnh của buổi chụp thật.{" "}
          <Link href="/photo-credits" className="font-medium text-[#8e6126] underline">
            Xem tác giả và nguồn ảnh
          </Link>
          .
        </p>
      )}
      {uploadKind && (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={cn(
            "rounded-[20px] border-2 border-dashed p-6 text-center transition",
            dragOver
              ? "border-[#8e6126] bg-[#f3ecdc]"
              : "border-[#ded3bf] bg-[#fffaf0]",
          )}
        >
          <ImageUp className="mx-auto size-8 text-[#8e6126]" aria-hidden />
          <p className="mt-3 font-semibold">
            Kéo thả ảnh{" "}
            {uploadKind === "PREVIEW"
              ? "preview cho khách chọn"
              : "thành phẩm đã hậu kỳ"}{" "}
            vào đây
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            JPEG, PNG, WebP hoặc AVIF · tối đa 10 MB mỗi ảnh · tải song song 3
            ảnh
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT.join(",")}
            className="sr-only"
            id="shoot-upload"
            onChange={(event) => {
              void runUploads([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => inputRef.current?.click()}
          >
            Chọn ảnh từ máy
          </Button>
          {uploads.length > 0 && (
            <ul
              aria-live="polite"
              className="mx-auto mt-5 max-h-44 max-w-lg space-y-1 overflow-y-auto text-left text-xs"
            >
              {uploads.map((upload) => (
                <li
                  key={upload.key}
                  className="flex items-center justify-between gap-3 rounded-lg bg-[#f9f7f1] px-3 py-1.5"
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
                    {upload.state === "queued" && "Đang chờ"}
                    {upload.state === "uploading" && "Đang tải"}
                    {upload.state === "done" && "Xong"}
                    {upload.state === "error" && (upload.error ?? "Lỗi")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {isStaff && !uploadKind && status === "PHOTO_SELECTION" && (
        <p className="rounded-2xl border border-[#dcc6e4] bg-[#f3e9f6] p-4 text-sm text-[#6b3d7a]">
          Khách đã gửi lựa chọn {overview.counts.selected} ảnh
          {overview.selectionNote && (
            <> · Ghi chú: “{overview.selectionNote}”</>
          )}
          . Chuyển sang hậu kỳ để tải ảnh thành phẩm.
        </p>
      )}

      {selecting && (
        <div className="rounded-[20px] border border-[#dcc6e4] bg-[#f3e9f6]/60 p-5">
          <p className="font-semibold">
            Chọn ảnh bạn muốn hậu kỳ
            {limit ? ` (tối đa ${limit} ảnh)` : ""}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Bấm vào ảnh để chọn hoặc bỏ chọn.
            {overview.selectionSubmittedAt &&
              ` Bạn đã gửi lựa chọn ngày ${formatDate(overview.selectionSubmittedAt)}; có thể gửi lại cho tới khi nhiếp ảnh gia bắt đầu hậu kỳ.`}
          </p>
          <Label htmlFor="selection-note" className="mt-4 block">
            Ghi chú cho nhiếp ảnh gia (không bắt buộc)
          </Label>
          <Textarea
            id="selection-note"
            value={selectionNote}
            onChange={(event) => setSelectionNote(event.target.value)}
            maxLength={2000}
            placeholder="Ví dụ: làm sáng da, giữ tông ấm…"
            className="mt-2 bg-[#fffdf8]"
          />
        </div>
      )}

      {overview.permissions.approveDelivery && (
        <div className="flex flex-col gap-3 rounded-[20px] border border-[#bfdccb] bg-[#e8f4ee] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#21613f]">
              Ảnh thành phẩm đã sẵn sàng
            </p>
            <p className="text-sm text-[#21613f]/80">
              Xem từng ảnh, yêu cầu chỉnh sửa nếu cần, hoặc xác nhận để hoàn tất
              buổi chụp.
            </p>
          </div>
          <Button onClick={() => setConfirm({ type: "approve" })}>
            <Check className="size-4" /> Duyệt & hoàn tất
          </Button>
        </div>
      )}

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc ảnh">
          {(
            [
              ["all", "Tất cả"],
              ["PREVIEW", "Preview"],
              ["selected", "Đã chọn"],
              ["FINAL", "Thành phẩm"],
              ["revisions", "Chỉnh sửa"],
            ] as const
          )
            .filter(([key]) => key === "all" || counts[key] > 0)
            .map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm",
                  filter === key
                    ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                    : "border-[#ded3bf] bg-[#fffaf0]",
                )}
              >
                {label}{" "}
                <span className="tabular-nums opacity-70">{counts[key]}</span>
              </button>
            ))}
        </div>
      )}

      {photos.length === 0 ? (
        <StateBlock
          icon={Images}
          title="Chưa có ảnh"
          description={
            mode === "customer"
              ? status === "PHOTO_SELECTION" ||
                status === "EDITING" ||
                status === "DELIVERED"
                ? "Ảnh sẽ hiện ở đây khi nhiếp ảnh gia tải lên."
                : "Sau buổi chụp, ảnh preview sẽ xuất hiện ở đây để bạn chọn."
              : uploadKind
                ? "Kéo thả ảnh vào khung phía trên để bắt đầu."
                : "Ảnh chỉ được tải lên sau khi đánh dấu đã chụp xong."
          }
        />
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Không có ảnh ở mục này.</p>
      ) : (
        <div className="@container">
          <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5">
            {visible.map((photo, index) => {
              const chosen = selection.has(photo.id);
              const selectable = selecting && photo.kind === "PREVIEW";
              return (
                <li
                  key={photo.id}
                  className={cn(
                    "group overflow-hidden rounded-2xl border bg-[#fffaf0] transition",
                    selectable && chosen
                      ? "border-[#8e6126] ring-2 ring-[#8e6126]"
                      : "border-[#ded3bf]",
                  )}
                >
                  <button
                    type="button"
                    onClick={() =>
                      selectable ? toggle(photo) : setViewer(index)
                    }
                    aria-pressed={selectable ? chosen : undefined}
                    aria-label={
                      selectable
                        ? `${chosen ? "Bỏ chọn" : "Chọn"} ảnh ${photo.originalName}`
                        : `Xem ảnh ${photo.originalName}`
                    }
                    className="relative block aspect-[4/5] w-full overflow-hidden bg-[#f3ecdc]"
                  >
                    <Image
                      src={photo.url}
                      alt={photo.originalName}
                      fill
                      unoptimized
                      sizes="(min-width:1280px) 20vw, (min-width:640px) 33vw, 50vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    {selectable && (
                      <span
                        className={cn(
                          "absolute right-2 top-2 grid size-7 place-items-center rounded-full border-2 border-white shadow",
                          chosen ? "bg-[#8e6126] text-white" : "bg-black/25",
                        )}
                        aria-hidden
                      >
                        {chosen && <Check className="size-4" />}
                      </span>
                    )}
                    <span className="absolute left-2 top-2 flex flex-wrap gap-1">
                      <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">
                        {photo.kind === "FINAL" ? "Thành phẩm" : "Preview"}
                      </span>
                      {photo.selected && !selectable && (
                        <span className="rounded-full bg-[#8e6126] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Khách chọn
                        </span>
                      )}
                      {photo.revisionNote && (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-semibold text-white",
                            openRevision(photo)
                              ? "bg-[#b42318]"
                              : "bg-[#21613f]",
                          )}
                        >
                          {openRevision(photo) ? "Cần sửa" : "Đã sửa"}
                        </span>
                      )}
                    </span>
                  </button>
                  <div className="space-y-2 p-2.5">
                    <p
                      className="truncate text-xs font-medium"
                      title={photo.originalName}
                    >
                      {photo.originalName}
                    </p>
                    {photo.revisionNote && (
                      <p className="line-clamp-3 rounded-lg bg-[#f9f7f1] p-2 text-[11px] text-muted-foreground">
                        {photo.revisionNote}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {selectable && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                          onClick={() => setViewer(index)}
                        >
                          Xem lớn
                        </Button>
                      )}
                      {isStaff &&
                        openRevision(photo) &&
                        status === "EDITING" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            onClick={() =>
                              setConfirm({ type: "resolve", photo })
                            }
                          >
                            <Wrench className="size-3" /> Đã xử lý
                          </Button>
                        )}
                      {overview.permissions.requestRevision &&
                        photo.kind === "FINAL" &&
                        !openRevision(photo) && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            onClick={() => {
                              setRevisionNote("");
                              setRevisionFor(photo);
                            }}
                          >
                            <PencilLine className="size-3" /> Yêu cầu sửa
                          </Button>
                        )}
                      {mode === "customer" && photo.kind === "FINAL" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          disabled={downloadingId === photo.id}
                          onClick={() => void download(photo)}
                        >
                          <Download className="size-3" />
                          {downloadingId === photo.id ? "Đang tải…" : "Tải ảnh"}
                        </Button>
                      )}
                      {canDelete && !photo.selected && !openRevision(photo) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs text-destructive"
                          aria-label={`Xóa ảnh ${photo.originalName}`}
                          onClick={() => setConfirm({ type: "delete", photo })}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {selecting && (
        <div className="sticky bottom-4 z-10 flex flex-col gap-3 rounded-full border border-[#ded3bf] bg-[#fffaf0]/95 px-5 py-3 shadow-[0_20px_40px_-24px_rgba(47,33,23,.7)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium" aria-live="polite">
            Đã chọn {selection.size}
            {limit ? ` / ${limit}` : ""} ảnh
          </p>
          <Button
            disabled={!selection.size || busy}
            onClick={() => setConfirm({ type: "select" })}
          >
            Gửi lựa chọn
          </Button>
        </div>
      )}

      <Dialog
        open={current !== null && current !== undefined}
        onOpenChange={(open) => !open && setViewer(null)}
      >
        <DialogContent
          className="max-w-5xl bg-[#1d1510] p-3 text-[#f9f7f1] sm:max-w-5xl"
          onKeyDown={(event) => {
            if (viewer === null) return;
            if (event.key === "ArrowRight")
              setViewer(Math.min(visible.length - 1, viewer + 1));
            if (event.key === "ArrowLeft") setViewer(Math.max(0, viewer - 1));
          }}
        >
          {current && (
            <>
              <DialogHeader className="px-2 pt-1">
                <DialogTitle className="text-[#f9f7f1]">
                  {current.originalName}
                </DialogTitle>
                <DialogDescription className="text-[#f9f7f1]/60">
                  {current.kind === "FINAL" ? "Ảnh thành phẩm" : "Ảnh preview"}{" "}
                  · {(current.sizeBytes / 1024 / 1024).toFixed(1)} MB · ảnh{" "}
                  {(viewer ?? 0) + 1}/{visible.length}
                </DialogDescription>
              </DialogHeader>
              <div className="relative h-[70vh] w-full">
                <Image
                  src={current.url}
                  alt={current.originalName}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
              <DialogFooter className="flex-row items-center justify-between gap-2 sm:justify-between">
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-[#f9f7f1] hover:bg-white/10"
                    aria-label="Ảnh trước"
                    disabled={!viewer}
                    onClick={() => setViewer(Math.max(0, (viewer ?? 0) - 1))}
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-[#f9f7f1] hover:bg-white/10"
                    aria-label="Ảnh sau"
                    disabled={viewer === visible.length - 1}
                    onClick={() =>
                      setViewer(Math.min(visible.length - 1, (viewer ?? 0) + 1))
                    }
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  {mode === "customer" && current.kind === "FINAL" && (
                    <Button
                      variant="secondary"
                      disabled={downloadingId === current.id}
                      onClick={() => void download(current)}
                    >
                      <Download className="size-4" /> Tải ảnh
                    </Button>
                  )}
                  {selecting && current.kind === "PREVIEW" && (
                    <Button variant="secondary" onClick={() => toggle(current)}>
                      {selection.has(current.id) ? "Bỏ chọn" : "Chọn ảnh này"}
                    </Button>
                  )}
                  <Button asChild variant="secondary">
                    <a href={current.url} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-4" /> Mở ảnh gốc
                    </a>
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={revisionFor !== null}
        onOpenChange={(open) => !open && setRevisionFor(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yêu cầu chỉnh sửa ảnh</DialogTitle>
            <DialogDescription>
              {revisionFor?.originalName} · Nhiếp ảnh gia sẽ nhận thông báo và
              gửi lại ảnh đã sửa.
            </DialogDescription>
          </DialogHeader>
          <Label htmlFor="revision-note">Bạn muốn chỉnh gì?</Label>
          <Textarea
            id="revision-note"
            value={revisionNote}
            onChange={(event) => setRevisionNote(event.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="Ví dụ: giảm độ bão hòa, xóa vật thể phía sau…"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevisionFor(null)}>
              Hủy
            </Button>
            <Button
              disabled={revisionNote.trim().length < 2 || busy}
              onClick={() =>
                revisionFor &&
                void act(
                  () =>
                    workspaceApi.requestRevision(
                      id,
                      revisionFor.id,
                      revisionNote.trim(),
                    ),
                  "Đã gửi yêu cầu chỉnh sửa.",
                )
              }
            >
              Gửi yêu cầu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AdminConfirmAction
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        busy={busy}
        title={
          confirm?.type === "delete"
            ? "Xóa ảnh này?"
            : confirm?.type === "resolve"
              ? "Đánh dấu đã xử lý chỉnh sửa?"
              : confirm?.type === "approve"
                ? "Duyệt ảnh và hoàn tất buổi chụp?"
                : "Gửi lựa chọn ảnh?"
        }
        description={
          confirm?.type === "delete"
            ? `Ảnh “${confirm.photo.originalName}” sẽ bị xóa vĩnh viễn khỏi kho lưu trữ.`
            : confirm?.type === "resolve"
              ? "Hãy chắc chắn bạn đã tải ảnh thành phẩm mới thay cho ảnh này."
              : confirm?.type === "approve"
                ? "Sau khi duyệt, buổi chụp được đóng lại. Bạn vẫn xem và tải ảnh như bình thường."
                : `Bạn đã chọn ${selection.size} ảnh. Nhiếp ảnh gia sẽ bắt đầu hậu kỳ dựa trên lựa chọn này.`
        }
        confirmLabel={
          confirm?.type === "delete"
            ? "Xóa ảnh"
            : confirm?.type === "resolve"
              ? "Đã xử lý"
              : confirm?.type === "approve"
                ? "Duyệt & hoàn tất"
                : "Gửi lựa chọn"
        }
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.type === "delete")
            void act(
              () =>
                api(`/staff/bookings/${id}/photos/${confirm.photo.id}`, {
                  method: "DELETE",
                }),
              "Đã xóa ảnh.",
            );
          else if (confirm.type === "resolve")
            void act(
              () =>
                api(
                  `/staff/bookings/${id}/photos/${confirm.photo.id}/resolve`,
                  {
                    method: "PATCH",
                  },
                ),
              "Đã đánh dấu xử lý.",
            );
          else if (confirm.type === "approve")
            void act(
              () => workspaceApi.approve(id),
              "Cảm ơn bạn! Buổi chụp đã hoàn tất.",
            );
          else
            void act(
              () =>
                workspaceApi.submitSelection(
                  id,
                  [...selection],
                  selectionNote.trim(),
                ),
              "Đã gửi lựa chọn cho nhiếp ảnh gia.",
            );
        }}
      />
    </div>
  );
}
