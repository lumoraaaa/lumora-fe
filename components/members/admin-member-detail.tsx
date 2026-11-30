"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Camera,
  Lock,
  LogOut,
  Mail,
  MailPlus,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/use-auth";
import {
  auditActionLabels,
  deviceLabel,
  formatDateTime,
  memberRoleDescriptions,
  memberRoleLabels,
  relativeTime,
  type MemberDetail,
  type MemberRole,
} from "@/lib/members";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import {
  MemberAvatar,
  MemberRoleBadge,
  MemberStatusBadge,
  MembersTabs,
} from "@/components/members/members-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ReasonAction =
  | { kind: "role"; role: MemberRole }
  | { kind: "status"; status: "ACTIVE" | "SUSPENDED" };

type ConfirmAction =
  | { kind: "revoke-all" }
  | { kind: "revoke-one"; sessionId: string; label: string }
  | { kind: "cancel-invite" };

export function AdminMemberDetail({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [error, setError] = useState("");
  const [reasonAction, setReasonAction] = useState<ReasonAction | null>(null);
  const [reason, setReason] = useState("");
  const [confirm, setConfirm] = useState<ConfirmAction | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<MemberDetail>(`/admin/members/${id}`)
      .then((value) => {
        setMember(value);
        setError("");
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được thành viên.",
        ),
      );
  }, [id]);
  useEffect(load, [load]);

  const self = !!member && member.id === user?.id;

  async function run(
    action: () => Promise<MemberDetail | { ok: true }>,
    success: string,
  ) {
    setBusy(true);
    try {
      const result = await action();
      toast.success(success);
      if ("id" in result) setMember(result);
      return true;
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Không thực hiện được thao tác.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submitReason() {
    if (!member || !reasonAction) return;
    const note = reason.trim() || undefined;
    const done =
      reasonAction.kind === "role"
        ? await run(
            () =>
              api<MemberDetail>(`/admin/members/${member.id}/role`, {
                method: "PATCH",
                body: JSON.stringify({ role: reasonAction.role, reason: note }),
              }),
            `Đã chuyển ${member.name} sang vai trò ${memberRoleLabels[reasonAction.role]}.`,
          )
        : await run(
            () =>
              api<MemberDetail>(`/admin/members/${member.id}/status`, {
                method: "PATCH",
                body: JSON.stringify({
                  status: reasonAction.status,
                  reason: note,
                }),
              }),
            reasonAction.status === "SUSPENDED"
              ? `Đã khoá tài khoản ${member.name}.`
              : `Đã mở khoá tài khoản ${member.name}.`,
          );
    if (done) {
      setReasonAction(null);
      setReason("");
    }
  }

  async function submitConfirm() {
    if (!member || !confirm) return;
    let done = false;
    if (confirm.kind === "cancel-invite") {
      done = await run(
        () =>
          api<{ ok: true }>(`/admin/members/${member.id}`, {
            method: "DELETE",
          }),
        `Đã huỷ lời mời của ${member.email}.`,
      );
      if (done) router.replace("/admin/members");
    } else {
      done = await run(
        () =>
          api<MemberDetail>(`/admin/members/${member.id}/sessions/revoke`, {
            method: "POST",
            body: JSON.stringify(
              confirm.kind === "revoke-one"
                ? { sessionId: confirm.sessionId }
                : {},
            ),
          }),
        confirm.kind === "revoke-one"
          ? "Đã đăng xuất thiết bị."
          : `Đã đăng xuất ${member.name} khỏi mọi thiết bị.`,
      );
    }
    if (done) setConfirm(null);
  }

  async function resendInvite() {
    if (!member) return;
    await run(
      () =>
        api<MemberDetail>(`/admin/members/${member.id}/resend-invite`, {
          method: "POST",
        }),
      `Đã gửi lại lời mời tới ${member.email}.`,
    );
  }

  if (!member)
    return (
      <div className="mx-auto max-w-6xl space-y-5">
        <AdminMessage error={error} />
        {!error && (
          <>
            <Skeleton className="h-16" />
            <Skeleton className="h-72" />
          </>
        )}
      </div>
    );

  const otherRole: MemberRole =
    member.role === "ADMIN" ? "PHOTOGRAPHER" : "ADMIN";
  const roleBlocked = member.role === "PHOTOGRAPHER" && member.openBookings > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <AdminPageHeader
        title={member.name}
        breadcrumbs={[
          { label: "Thành viên & phân quyền", href: "/admin/members" },
        ]}
        badge={<MemberStatusBadge status={member.status} />}
        description={member.email}
      />
      <MembersTabs />
      {self && (
        <Alert>
          <AlertDescription>
            Đây là tài khoản của bạn. Để tránh tự khoá mình khỏi studio, vai trò
            và trạng thái của bạn chỉ có thể được thay đổi bởi một quản trị viên
            khác.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Vai trò & quyền</CardTitle>
              <CardDescription>
                Vai trò quyết định những màn hình và API thành viên được dùng.
                Quyền được kiểm tra lại ở máy chủ trên mọi yêu cầu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {(["ADMIN", "PHOTOGRAPHER"] as const).map((role) => {
                  const Icon = role === "ADMIN" ? ShieldCheck : Camera;
                  const current = member.role === role;
                  return (
                    <div
                      key={role}
                      className={cn(
                        "rounded-lg border p-4",
                        current
                          ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                          : "border-slate-200",
                      )}
                    >
                      <p className="flex items-center gap-2 font-semibold">
                        <Icon className="size-4" />
                        {memberRoleLabels[role]}
                        {current && (
                          <span className="ml-auto text-xs font-medium text-muted-foreground">
                            Hiện tại
                          </span>
                        )}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {memberRoleDescriptions[role]}
                      </p>
                    </div>
                  );
                })}
              </div>
              {roleBlocked && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                  Đang phụ trách {member.openBookings} lịch chụp chưa hoàn tất.
                  Hãy chuyển các lịch này cho nhiếp ảnh gia khác trước khi đổi
                  vai trò.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={self || busy || roleBlocked}
                  onClick={() =>
                    setReasonAction({ kind: "role", role: otherRole })
                  }
                >
                  {otherRole === "ADMIN" ? (
                    <ShieldCheck className="size-4" />
                  ) : (
                    <Camera className="size-4" />
                  )}
                  Chuyển thành {memberRoleLabels[otherRole].toLowerCase()}
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/admin/members/permissions">
                    Xem ma trận quyền
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardTitle>Phiên đăng nhập</CardTitle>
                <CardDescription>
                  Thiết bị đang đăng nhập bằng tài khoản này.
                </CardDescription>
              </div>
              {member.sessions.length > 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={self || busy}
                  onClick={() => setConfirm({ kind: "revoke-all" })}
                >
                  <LogOut className="size-4" />
                  Đăng xuất tất cả
                </Button>
              )}
            </CardHeader>
            <CardContent>
              {member.sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Không có phiên đăng nhập nào đang mở.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {member.sessions.map((session) => (
                    <li
                      key={session.id}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <MonitorSmartphone className="size-5 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {deviceLabel(session.userAgent)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {session.ipAddress ?? "IP không xác định"} · đăng nhập{" "}
                          {formatDateTime(session.createdAt)} · hoạt động{" "}
                          {relativeTime(session.updatedAt).toLowerCase()}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={self || busy}
                        onClick={() =>
                          setConfirm({
                            kind: "revoke-one",
                            sessionId: session.id,
                            label: deviceLabel(session.userAgent),
                          })
                        }
                      >
                        Đăng xuất
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Lịch sử thay đổi quyền</CardTitle>
              <CardDescription>
                Ai đã thay đổi quyền truy cập của thành viên này.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {member.events.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Chưa có thay đổi nào.
                </p>
              ) : (
                <ol className="space-y-3">
                  {member.events.map((event) => (
                    <li key={event.id} className="flex gap-3 text-sm">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-slate-300" />
                      <div className="min-w-0">
                        <p>
                          <span className="font-medium">
                            {auditActionLabels[event.action]}
                          </span>
                          {event.detail && (
                            <span className="text-muted-foreground">
                              {" "}
                              · {event.detail}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {event.actor?.name ?? "Hệ thống"} ·{" "}
                          {formatDateTime(event.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0 space-y-5">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center gap-3">
                <MemberAvatar name={member.name} className="size-12 text-sm" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{member.name}</p>
                  <MemberRoleBadge role={member.role} />
                </div>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="size-4 text-muted-foreground" />
                  <dd className="truncate">{member.email}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarClock className="size-4 text-muted-foreground" />
                  <dd>Tham gia {formatDateTime(member.createdAt)}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <MonitorSmartphone className="size-4 text-muted-foreground" />
                  <dd>{relativeTime(member.lastActiveAt)}</dd>
                </div>
              </dl>
              {member.photographer && (
                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                  <p className="font-medium">
                    Hồ sơ: {member.photographer.displayName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {member.photographer.isAvailable
                      ? "Đang nhận lịch"
                      : "Không nhận lịch"}{" "}
                    · {member.openBookings} lịch chưa hoàn tất
                  </p>
                  {member.role === "PHOTOGRAPHER" && (
                    <Link
                      href={`/admin/photographers/${member.photographer.id}/edit`}
                      className="mt-2 inline-block text-xs font-medium underline"
                    >
                      Sửa hồ sơ nhiếp ảnh gia
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {member.status === "INVITED" ? (
            <Card>
              <CardHeader>
                <CardTitle>Lời mời</CardTitle>
                <CardDescription>
                  {member.invite
                    ? member.invite.expired
                      ? `Liên kết đã hết hạn lúc ${formatDateTime(member.invite.expiresAt)}.`
                      : `Gửi lúc ${formatDateTime(member.invite.createdAt)}, hết hạn ${formatDateTime(member.invite.expiresAt)}.`
                    : "Chưa có liên kết hợp lệ."}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <Button size="sm" disabled={busy} onClick={resendInvite}>
                  <MailPlus className="size-4" />
                  Gửi lại lời mời
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-700"
                  disabled={busy}
                  onClick={() => setConfirm({ kind: "cancel-invite" })}
                >
                  <Trash2 className="size-4" />
                  Huỷ lời mời
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Trạng thái tài khoản</CardTitle>
                <CardDescription>
                  {member.status === "ACTIVE"
                    ? "Khoá tài khoản sẽ đăng xuất thành viên khỏi mọi thiết bị và chặn đăng nhập."
                    : "Tài khoản đang bị khoá và không thể đăng nhập."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {member.status === "ACTIVE" ? (
                  <Button
                    variant="outline"
                    className="w-full text-red-700"
                    disabled={self || busy}
                    onClick={() =>
                      setReasonAction({ kind: "status", status: "SUSPENDED" })
                    }
                  >
                    <Lock className="size-4" />
                    Khoá tài khoản
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    disabled={self || busy}
                    onClick={() =>
                      setReasonAction({ kind: "status", status: "ACTIVE" })
                    }
                  >
                    <Unlock className="size-4" />
                    Mở khoá tài khoản
                  </Button>
                )}
                {member.status === "ACTIVE" &&
                  member.role === "PHOTOGRAPHER" &&
                  member.openBookings > 0 && (
                    <p className="mt-3 text-xs text-amber-800">
                      Nhiếp ảnh gia đang có {member.openBookings} lịch chưa hoàn
                      tất; khoá tài khoản không tự chuyển các lịch này.
                    </p>
                  )}
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      <Dialog
        open={!!reasonAction}
        onOpenChange={(open) => {
          if (!open) {
            setReasonAction(null);
            setReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reasonAction?.kind === "role"
                ? `Chuyển thành ${memberRoleLabels[reasonAction.role].toLowerCase()}?`
                : reasonAction?.status === "SUSPENDED"
                  ? "Khoá tài khoản?"
                  : "Mở khoá tài khoản?"}
            </DialogTitle>
            <DialogDescription>
              {reasonAction?.kind === "role"
                ? reasonAction.role === "ADMIN"
                  ? `${member.name} sẽ có toàn quyền quản trị studio và ngừng nhận lịch chụp mới.`
                  : `${member.name} sẽ mất quyền quản trị và chỉ còn làm việc trên lịch được giao.`
                : reasonAction?.status === "SUSPENDED"
                  ? `${member.name} sẽ bị đăng xuất khỏi mọi thiết bị và không thể đăng nhập cho tới khi được mở khoá.`
                  : `${member.name} có thể đăng nhập lại bằng mật khẩu hiện có.`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="member-reason">
              Lý do{" "}
              <span className="font-normal text-muted-foreground">
                (tuỳ chọn, lưu vào nhật ký)
              </span>
            </Label>
            <Textarea
              id="member-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={300}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReasonAction(null)}
              disabled={busy}
            >
              Huỷ
            </Button>
            <Button
              variant={
                reasonAction?.kind === "status" &&
                reasonAction.status === "SUSPENDED"
                  ? "destructive"
                  : "default"
              }
              onClick={submitReason}
              disabled={busy}
            >
              {busy ? "Đang lưu…" : "Xác nhận"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AdminConfirmAction
        open={!!confirm}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={
          confirm?.kind === "cancel-invite"
            ? "Huỷ lời mời?"
            : confirm?.kind === "revoke-one"
              ? "Đăng xuất thiết bị này?"
              : "Đăng xuất khỏi mọi thiết bị?"
        }
        description={
          confirm?.kind === "cancel-invite"
            ? `Liên kết mời gửi tới ${member.email} sẽ mất hiệu lực và tài khoản chờ sẽ bị xoá.`
            : confirm?.kind === "revoke-one"
              ? `${confirm.label} sẽ phải đăng nhập lại.`
              : `${member.name} sẽ phải đăng nhập lại trên mọi thiết bị.`
        }
        confirmLabel="Xác nhận"
        busy={busy}
        onConfirm={submitConfirm}
      />
    </div>
  );
}
