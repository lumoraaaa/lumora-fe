"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import type { CancellationQuote } from "@/lib/payments";
import {
  formatShootTime,
  shootLabels,
  uploadShootPhoto,
  type ShootBooking,
  type ShootPhoto,
  type ShootStatus,
} from "@/lib/shoots";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { Badge } from "@/components/ui/badge";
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
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

type Pending =
  | { type: "status"; status: ShootStatus }
  | { type: "delete-photo"; photoId: string }
  | { type: "resolve"; photoId: string };
const staffNext: Partial<
  Record<ShootStatus, { status: ShootStatus; label: string }>
> = {
  ASSIGNED: { status: "IN_PROGRESS", label: "Bắt đầu chụp" },
  CONFIRMED: { status: "IN_PROGRESS", label: "Bắt đầu chụp" },
  IN_PROGRESS: { status: "SHOT", label: "Đã hoàn tất chụp" },
  SHOT: { status: "EDITING", label: "Bắt đầu hậu kỳ" },
  PHOTO_SELECTION: { status: "EDITING", label: "Bắt đầu hậu kỳ" },
  EDITING: { status: "DELIVERED", label: "Bàn giao ảnh" },
};

export function ShootDetail({
  mode,
  id,
}: {
  mode: "staff" | "admin";
  id: string;
}) {
  const base = mode === "staff" ? "/staff/bookings" : "/admin/bookings";
  const [item, setItem] = useState<ShootBooking | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [revision, setRevision] = useState<ShootPhoto | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [rescheduleDecision, setRescheduleDecision] = useState<
    "APPROVED" | "REJECTED" | null
  >(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [reassignOpen, setReassignOpen] = useState(false);
  const [reassignCandidates, setReassignCandidates] = useState<
    { id: string; displayName: string }[]
  >([]);
  const [reassignLoading, setReassignLoading] = useState(false);
  const [reassignId, setReassignId] = useState("");
  const [reassignReason, setReassignReason] = useState("");
  const [reassignError, setReassignError] = useState("");
  const [kind, setKind] = useState<"PREVIEW" | "FINAL">("FINAL");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelInitiator, setCancelInitiator] = useState<"STUDIO" | "CUSTOMER">(
    "STUDIO",
  );
  const [cancelReason, setCancelReason] = useState("");
  const [cancelQuote, setCancelQuote] = useState<CancellationQuote | null>(
    null,
  );
  const [cancelError, setCancelError] = useState("");
  const refresh = useCallback(
    () =>
      api<ShootBooking>(`${base}/${id}`)
        .then(setItem)
        .catch((e) =>
          setError(
            e instanceof Error ? e.message : "Không tải được công việc.",
          ),
        ),
    [base, id],
  );
  useEffect(() => {
    void refresh();
  }, [refresh]);
  useEffect(() => {
    if (!item) return;
    let canceled = false;
    Promise.all(
      item.photos.map(async (photo) => {
        try {
          const result = await api<{ url: string }>(
            `${base}/${id}/photos/${photo.id}/url`,
          );
          return [photo.id, result.url] as const;
        } catch {
          return null;
        }
      }),
    ).then((pairs) => {
      if (!canceled)
        setUrls(
          Object.fromEntries(
            pairs.filter(
              (pair): pair is readonly [string, string] => pair !== null,
            ),
          ),
        );
    });
    return () => {
      canceled = true;
    };
  }, [base, id, item]);
  async function confirm() {
    if (!pending) return;
    setBusy(true);
    setError("");
    try {
      if (pending.type === "status")
        await api(`${base}/${id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: pending.status }),
        });
      if (pending.type === "delete-photo")
        await api(`${base}/${id}/photos/${pending.photoId}`, {
          method: "DELETE",
        });
      if (pending.type === "resolve")
        await api(`${base}/${id}/photos/${pending.photoId}/resolve`, {
          method: "PATCH",
        });
      toast.success("Đã cập nhật công việc.");
      setPending(null);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không cập nhật được.");
    } finally {
      setBusy(false);
    }
  }
  async function loadCancelQuote(initiator: "STUDIO" | "CUSTOMER") {
    setCancelInitiator(initiator);
    setCancelQuote(null);
    setCancelError("");
    try {
      setCancelQuote(
        await api<CancellationQuote>(
          `/admin/bookings/${id}/cancellation-quote?initiator=${initiator}`,
        ),
      );
    } catch (e) {
      setCancelError(
        e instanceof Error ? e.message : "Không tính được khoản hoàn tiền.",
      );
    }
  }
  function openCancel() {
    setCancelReason("");
    setCancelOpen(true);
    void loadCancelQuote("STUDIO");
  }
  async function cancelBooking() {
    if (busy || cancelReason.trim().length < 2) return;
    setBusy(true);
    setCancelError("");
    try {
      await api(`/admin/bookings/${id}/cancel`, {
        method: "POST",
        body: JSON.stringify({
          reason: cancelReason.trim(),
          initiator: cancelInitiator,
        }),
      });
      toast.success(
        cancelQuote && cancelQuote.refundVnd > 0
          ? `Đã hủy đơn và tạo yêu cầu hoàn ${vnd(cancelQuote.refundVnd)}.`
          : "Đã hủy đơn.",
      );
      setCancelOpen(false);
      await refresh();
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : "Không hủy được đơn.");
    } finally {
      setBusy(false);
    }
  }
  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      await uploadShootPhoto(id, file, kind);
      toast.success("Đã tải ảnh lên.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được ảnh.");
    } finally {
      setBusy(false);
    }
  }
  async function requestRevision() {
    if (!revision || revisionNote.trim().length < 2) return;
    setBusy(true);
    setError("");
    try {
      await api(`${base}/${id}/photos/${revision.id}/revision`, {
        method: "POST",
        body: JSON.stringify({ note: revisionNote.trim() }),
      });
      toast.success("Đã gửi yêu cầu chỉnh sửa.");
      setRevision(null);
      setRevisionNote("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không gửi được yêu cầu.");
    } finally {
      setBusy(false);
    }
  }
  async function decideReschedule() {
    if (!rescheduleDecision || decisionReason.trim().length < 2) return;
    setBusy(true);
    setError("");
    try {
      await api(`/admin/bookings/${id}/reschedule`, {
        method: "PATCH",
        body: JSON.stringify({
          decision: rescheduleDecision,
          reason: decisionReason.trim(),
        }),
      });
      toast.success(
        rescheduleDecision === "APPROVED"
          ? "Đã duyệt đổi lịch."
          : "Đã từ chối đổi lịch.",
      );
      setRescheduleDecision(null);
      setDecisionReason("");
      await refresh();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không xử lý được yêu cầu đổi lịch.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function openReassign() {
    setReassignOpen(true);
    setReassignLoading(true);
    setReassignError("");
    setReassignId("");
    setReassignReason("");
    try {
      setReassignCandidates(
        await api<{ id: string; displayName: string }[]>(
          `/admin/bookings/${id}/available-photographers`,
        ),
      );
    } catch (cause) {
      setReassignError(
        cause instanceof Error
          ? cause.message
          : "Không tải được nhiếp ảnh gia khả dụng.",
      );
    } finally {
      setReassignLoading(false);
    }
  }
  async function reassignPhotographer() {
    if (!reassignId || reassignReason.trim().length < 2 || busy) return;
    setBusy(true);
    setReassignError("");
    try {
      await api(`/admin/bookings/${id}/photographer`, {
        method: "PATCH",
        body: JSON.stringify({
          photographerId: reassignId,
          reason: reassignReason.trim(),
        }),
      });
      toast.success("Đã đổi nhiếp ảnh gia phụ trách.");
      setReassignOpen(false);
      await refresh();
    } catch (cause) {
      setReassignError(
        cause instanceof Error
          ? cause.message
          : "Không đổi được nhiếp ảnh gia.",
      );
    } finally {
      setBusy(false);
    }
  }
  const next = item && mode === "staff" ? staffNext[item.status] : null;
  const reschedule = item?.rescheduleRequests.find(
    (request) => request.status === "PENDING",
  );
  const canUpload =
    item && mode === "staff" && ["SHOT", "EDITING"].includes(item.status);
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href={base}>
          <ArrowLeft className="size-4" />{" "}
          {mode === "admin" ? "Lịch đặt chụp" : "Công việc của tôi"}
        </Link>
      </Button>
      <AdminPageHeader
        title={item ? `Buổi chụp · ${item.customerName}` : "Chi tiết buổi chụp"}
        description={
          item
            ? `${formatShootTime(item.startAt)} – ${formatShootTime(item.endAt)}`
            : "Đang tải..."
        }
        badge={
          item && <Badge variant="outline">{shootLabels[item.status]}</Badge>
        }
        actions={
          item && (
            <div className="flex flex-wrap gap-2">
              {mode === "admin" && item.code && (
                <Button asChild variant="outline">
                  <Link
                    href={`/admin/payments?q=${encodeURIComponent(item.code)}`}
                  >
                    Xem thanh toán
                  </Link>
                </Button>
              )}
              {mode === "admin" &&
                ["ASSIGNED", "DEPOSIT_PAID", "CONFIRMED"].includes(
                  item.status,
                ) &&
                new Date(item.startAt) > new Date() && (
                  <Button variant="outline" onClick={() => void openReassign()}>
                    Đổi nhiếp ảnh gia
                  </Button>
                )}
              {next && (
                <Button
                  onClick={() =>
                    setPending({ type: "status", status: next.status })
                  }
                >
                  {next.label}
                </Button>
              )}
              {mode === "admin" && item.status === "DEPOSIT_PAID" && (
                <Button
                  onClick={() =>
                    setPending({ type: "status", status: "CONFIRMED" })
                  }
                >
                  Xác nhận đơn
                </Button>
              )}
              {mode === "admin" && item.status === "DELIVERED" && (
                <Button
                  onClick={() =>
                    setPending({ type: "status", status: "COMPLETED" })
                  }
                >
                  Hoàn tất công việc
                </Button>
              )}
              {mode === "admin" &&
                !["CANCELLED", "COMPLETED", "EXPIRED"].includes(
                  item.status,
                ) && (
                  <Button variant="destructive" onClick={openCancel}>
                    Hủy lịch
                  </Button>
                )}
            </div>
          )
        }
      />
      <AdminMessage error={error} />
      {mode === "admin" &&
        item?.status === "RESCHEDULE_REQUESTED" &&
        reschedule && (
          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-semibold">
              Yêu cầu đổi lịch đang chờ
            </h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Lịch hiện tại</p>
                <p className="mt-1 font-medium">
                  {formatShootTime(item.startAt)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Khách đề xuất</p>
                <p className="mt-1 font-medium">
                  {formatShootTime(reschedule.requestedStartAt)}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Lý do: {reschedule.reason}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Lịch cũ vẫn được giữ trong lúc chờ. Khi duyệt, hệ thống kiểm tra
              lại giờ studio, ca làm việc và các lịch trùng.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  setDecisionReason("Đồng ý chuyển sang lịch đề xuất.");
                  setRescheduleDecision("APPROVED");
                }}
              >
                Duyệt đổi lịch
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setDecisionReason("");
                  setRescheduleDecision("REJECTED");
                }}
              >
                Từ chối
              </Button>
            </div>
          </Card>
        )}
      {!item && !error ? (
        <Skeleton className="h-80 w-full" />
      ) : (
        item && (
          <>
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin buổi chụp</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Khách hàng", item.customerName],
                    ["Email", item.customerEmail || "Chưa có"],
                    ["Địa điểm", item.location],
                    ["Gói chụp", item.package?.name || "Buổi chụp riêng"],
                    ["Nhiếp ảnh gia", item.photographer.displayName],
                    ["Kết thúc", formatShootTime(item.endAt)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="mt-1 text-sm font-medium">{value}</p>
                    </div>
                  ))}
                  {item.note && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-muted-foreground">Ghi chú</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm">
                        {item.note}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Tiến độ</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {item.history.map((entry) => (
                    <div key={entry.id} className="border-l-2 pl-3">
                      <p className="text-sm font-medium">
                        {shootLabels[entry.toStatus]}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatShootTime(entry.createdAt)}
                      </p>
                      {entry.reason && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {entry.reason}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Ảnh của buổi chụp</CardTitle>
                <CardDescription>
                  Ảnh được lưu riêng tư; chỉ admin và nhiếp ảnh gia được phân
                  công có quyền xem.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {canUpload && (
                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-4">
                    <div className="space-y-1">
                      <Label htmlFor="photo-kind">Loại ảnh</Label>
                      <NativeSelect
                        id="photo-kind"
                        value={kind}
                        onChange={(e) =>
                          setKind(e.target.value as "PREVIEW" | "FINAL")
                        }
                      >
                        <NativeSelectOption value="PREVIEW">
                          Ảnh xem trước
                        </NativeSelectOption>
                        <NativeSelectOption value="FINAL">
                          Ảnh thành phẩm
                        </NativeSelectOption>
                      </NativeSelect>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="shoot-photo">Tải ảnh</Label>
                      <Input
                        id="shoot-photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={busy}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void upload(file);
                          e.target.value = "";
                        }}
                      />
                    </div>
                    <ImagePlus className="hidden size-5 text-muted-foreground sm:block" />
                  </div>
                )}
                {item.photos.length ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {item.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="overflow-hidden rounded-xl border"
                      >
                        <div className="relative aspect-[4/3] bg-muted">
                          {urls[photo.id] ? (
                            <Image
                              src={urls[photo.id]}
                              alt={photo.originalName}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="grid h-full place-items-center text-sm text-muted-foreground">
                              Đang tải ảnh...
                            </div>
                          )}
                        </div>
                        <div className="space-y-3 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-medium">
                              {photo.originalName}
                            </p>
                            <Badge variant="outline">
                              {photo.kind === "FINAL"
                                ? "Thành phẩm"
                                : "Preview"}
                            </Badge>
                          </div>
                          {photo.revisionNote && (
                            <div className="rounded-md bg-muted p-2 text-xs">
                              <p className="font-semibold">
                                Yêu cầu chỉnh sửa{" "}
                                {photo.revisionDoneAt
                                  ? "· Đã xử lý"
                                  : "· Cần xử lý"}
                              </p>
                              <p className="mt-1 whitespace-pre-wrap">
                                {photo.revisionNote}
                              </p>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2">
                            {urls[photo.id] && (
                              <Button asChild variant="outline" size="sm">
                                <a
                                  href={urls[photo.id]}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <ExternalLink className="size-3" /> Mở ảnh
                                </a>
                              </Button>
                            )}
                            {mode === "admin" &&
                              photo.kind === "FINAL" &&
                              ["DELIVERED", "EDITING"].includes(
                                item.status,
                              ) && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setRevision(photo);
                                    setRevisionNote(photo.revisionNote ?? "");
                                  }}
                                >
                                  Yêu cầu sửa
                                </Button>
                              )}
                            {mode === "staff" &&
                              photo.revisionNote &&
                              !photo.revisionDoneAt &&
                              item.status === "EDITING" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setPending({
                                      type: "resolve",
                                      photoId: photo.id,
                                    })
                                  }
                                >
                                  Đã xử lý
                                </Button>
                              )}
                            {mode === "staff" &&
                              !["DELIVERED", "COMPLETED", "CANCELLED"].includes(
                                item.status,
                              ) && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label="Xóa ảnh"
                                  onClick={() =>
                                    setPending({
                                      type: "delete-photo",
                                      photoId: photo.id,
                                    })
                                  }
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Chưa có ảnh nào trong công việc này.
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )
      )}
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.type === "delete-photo"
            ? "Xóa ảnh?"
            : pending?.type === "resolve"
              ? "Đánh dấu đã xử lý?"
              : pending?.type === "status"
                ? `Chuyển sang ${shootLabels[pending.status]}?`
                : "Xác nhận"
        }
        description={
          pending?.type === "status" && pending.status === "CANCELLED"
            ? "Lịch chụp sẽ bị hủy và nhiếp ảnh gia không còn thấy việc này trong lịch sắp tới."
            : "Thao tác này sẽ cập nhật công việc và được ghi vào hệ thống."
        }
        confirmLabel="Xác nhận"
        busy={busy}
        onConfirm={confirm}
      />
      <Dialog
        open={cancelOpen}
        onOpenChange={(open) => !open && !busy && setCancelOpen(false)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hủy đơn đặt lịch</DialogTitle>
            <DialogDescription>
              Lịch được mở lại cho khách khác. Tiền đã nhận sẽ thành yêu cầu
              hoàn tiền theo chính sách đã chụp tại thời điểm đặt.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cancel-initiator">Bên yêu cầu hủy</Label>
              <NativeSelect
                id="cancel-initiator"
                value={cancelInitiator}
                onChange={(e) =>
                  void loadCancelQuote(e.target.value as "STUDIO" | "CUSTOMER")
                }
                className="mt-2"
              >
                <NativeSelectOption value="STUDIO">
                  Studio hủy (hoàn 100%)
                </NativeSelectOption>
                <NativeSelectOption value="CUSTOMER">
                  Khách yêu cầu hủy (áp dụng phí theo chính sách)
                </NativeSelectOption>
              </NativeSelect>
            </div>
            {cancelQuote && (
              <dl className="space-y-1 rounded-lg border p-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Đã nhận</dt>
                  <dd>{vnd(cancelQuote.paidVnd)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    Phí hủy ({100 - cancelQuote.refundPercent}% cọc)
                  </dt>
                  <dd>{vnd(cancelQuote.feeVnd)}</dd>
                </div>
                <div className="flex justify-between font-medium">
                  <dt>Hoàn cho khách</dt>
                  <dd>{vnd(cancelQuote.refundVnd)}</dd>
                </div>
                {!cancelQuote.allowed && cancelQuote.blockedReason && (
                  <p className="pt-1 text-destructive">
                    {cancelQuote.blockedReason}
                  </p>
                )}
              </dl>
            )}
            <div>
              <Label htmlFor="cancel-reason-admin">Lý do</Label>
              <Textarea
                id="cancel-reason-admin"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                maxLength={500}
                className="mt-2"
              />
            </div>
            {cancelError && (
              <p role="alert" className="text-sm text-destructive">
                {cancelError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setCancelOpen(false)}
            >
              Đóng
            </Button>
            <Button
              variant="destructive"
              disabled={
                busy || cancelReason.trim().length < 2 || !cancelQuote?.allowed
              }
              onClick={() => void cancelBooking()}
            >
              {busy ? "Đang hủy…" : "Hủy đơn"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!revision}
        onOpenChange={(open) => !open && setRevision(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yêu cầu chỉnh sửa ảnh</DialogTitle>
            <DialogDescription>
              Ghi rõ nội dung cần chỉnh để nhiếp ảnh gia xử lý.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
            maxLength={2000}
            rows={5}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevision(null)}>
              Hủy
            </Button>
            <Button
              disabled={busy || revisionNote.trim().length < 2}
              onClick={requestRevision}
            >
              Gửi yêu cầu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!rescheduleDecision}
        onOpenChange={(open) => !open && setRescheduleDecision(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {rescheduleDecision === "APPROVED"
                ? "Duyệt yêu cầu đổi lịch?"
                : "Từ chối yêu cầu đổi lịch?"}
            </DialogTitle>
            <DialogDescription>
              {rescheduleDecision === "APPROVED"
                ? "Lịch mới chỉ được áp dụng nếu vẫn còn nhân sự phù hợp và không trùng lịch."
                : "Lịch hiện tại sẽ được giữ nguyên. Khách có thể gửi yêu cầu khác nếu còn trong thời hạn."}
            </DialogDescription>
          </DialogHeader>
          <Label htmlFor="reschedule-decision-reason">
            Lý do hoặc phản hồi
          </Label>
          <Textarea
            id="reschedule-decision-reason"
            value={decisionReason}
            onChange={(event) => setDecisionReason(event.target.value)}
            maxLength={500}
            rows={3}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRescheduleDecision(null)}
            >
              Đóng
            </Button>
            <Button
              disabled={busy || decisionReason.trim().length < 2}
              onClick={() => void decideReschedule()}
            >
              {busy ? "Đang xử lý…" : "Xác nhận"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={reassignOpen}
        onOpenChange={(open) => !open && !busy && setReassignOpen(false)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đổi nhiếp ảnh gia phụ trách</DialogTitle>
            <DialogDescription>
              Lịch chụp giữ nguyên. Hệ thống kiểm tra lại ca làm việc, khoảng
              bận và lịch trùng khi lưu.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm">
            Hiện tại:{" "}
            <span className="font-medium">
              {item?.photographer.displayName}
            </span>
          </p>
          <div className="space-y-2">
            <Label htmlFor="reassign-photographer">Nhiếp ảnh gia mới</Label>
            <NativeSelect
              id="reassign-photographer"
              value={reassignId}
              disabled={reassignLoading || busy}
              onChange={(event) => setReassignId(event.target.value)}
            >
              <NativeSelectOption value="">
                Chọn nhiếp ảnh gia
              </NativeSelectOption>
              {reassignCandidates.map((candidate) => (
                <NativeSelectOption key={candidate.id} value={candidate.id}>
                  {candidate.displayName}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            {!reassignLoading &&
              !reassignError &&
              !reassignCandidates.length && (
                <p className="text-xs text-muted-foreground">
                  Chưa có nhiếp ảnh gia khác trống trong khung giờ này.
                </p>
              )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reassign-reason">Lý do thay đổi</Label>
            <Textarea
              id="reassign-reason"
              value={reassignReason}
              maxLength={500}
              rows={3}
              onChange={(event) => setReassignReason(event.target.value)}
            />
          </div>
          {reassignError && (
            <p role="alert" className="text-sm text-destructive">
              {reassignError}
            </p>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setReassignOpen(false)}
            >
              Đóng
            </Button>
            <Button
              disabled={
                busy ||
                reassignLoading ||
                !reassignId ||
                reassignReason.trim().length < 2
              }
              onClick={() => void reassignPhotographer()}
            >
              {busy ? "Đang lưu…" : "Xác nhận đổi người"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
