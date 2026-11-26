"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Eye,
  EyeOff,
  Laptop,
  LogOut,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import {
  accountApi,
  type AccountProfile,
  type AccountSession,
} from "@/lib/account";
import { errorMessage, formatDate, formatRelative } from "@/lib/workspace";
import { AccountHeader, panelClass } from "@/components/account/account-ui";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { ErrorState, LoadingState } from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: AccountProfile;
  onSaved: (value: AccountProfile) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty =
    name.trim() !== profile.name || phone.trim() !== (profile.phone ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Họ tên cần ít nhất 2 ký tự.");
      return;
    }
    if (phone.trim() && !/^\+?[0-9 .-]{8,20}$/.test(phone.trim())) {
      setError("Số điện thoại không hợp lệ.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      onSaved(
        await accountApi.update({ name: name.trim(), phone: phone.trim() }),
      );
      window.dispatchEvent(new Event("lumora-auth"));
      toast.success("Đã lưu thông tin cá nhân.");
    } catch (cause) {
      setError(errorMessage(cause, "Không lưu được thông tin."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={panelClass} noValidate>
      <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
        Thông tin cá nhân
      </h2>
      <p className="mt-1 text-sm text-[#2f2117]/70">
        Dùng để studio liên hệ và điền sẵn khi bạn đặt lịch.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="account-name">Họ tên</Label>
          <Input
            id="account-name"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(error) && name.trim().length < 2}
            className="bg-[#fffdf8]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="account-phone">Số điện thoại</Label>
          <Input
            id="account-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="0901 234 567"
            className="bg-[#fffdf8]"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="account-email">Email đăng nhập</Label>
          <Input
            id="account-email"
            value={profile.email}
            readOnly
            aria-describedby="email-hint"
            className="bg-[#f3ecdc]/60"
          />
          <p id="email-hint" className="text-xs text-[#2f2117]/60">
            Cần đổi email? Hãy nhắn cho studio trong một đơn đặt lịch bất kỳ.
          </p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#b42318]">
          {error}
        </p>
      )}
      <div className="mt-5 flex justify-end">
        <Button type="submit" disabled={!dirty || saving}>
          {saving ? "Đang lưu…" : "Lưu thay đổi"}
        </Button>
      </div>
    </form>
  );
}

function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          maxLength={128}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="bg-[#fffdf8] pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-[#2f2117]/60 hover:bg-[#f3ecdc]"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-[#2f2117]/60">
          {hint}
        </p>
      )}
    </div>
  );
}

function PasswordForm({ onChanged }: { onChanged: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (next.length < 8) return setError("Mật khẩu mới cần ít nhất 8 ký tự.");
    if (next !== confirm)
      return setError("Hai lần nhập mật khẩu mới chưa khớp.");
    if (next === current)
      return setError("Mật khẩu mới phải khác mật khẩu hiện tại.");
    setSaving(true);
    setError("");
    try {
      const result = await accountApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success(
        result.signedOutSessions
          ? `Đã đổi mật khẩu và đăng xuất ${result.signedOutSessions} thiết bị khác.`
          : "Đã đổi mật khẩu.",
      );
      onChanged();
    } catch (cause) {
      setError(errorMessage(cause, "Không đổi được mật khẩu."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className={panelClass} noValidate>
      <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
        Đổi mật khẩu
      </h2>
      <p className="mt-1 text-sm text-[#2f2117]/70">
        Sau khi đổi, mọi thiết bị khác sẽ bị đăng xuất. Thiết bị này vẫn giữ
        đăng nhập.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 sm:max-w-sm">
          <PasswordInput
            id="current-password"
            label="Mật khẩu hiện tại"
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
          />
        </div>
        <PasswordInput
          id="new-password"
          label="Mật khẩu mới"
          value={next}
          onChange={setNext}
          autoComplete="new-password"
          hint="Ít nhất 8 ký tự."
        />
        <PasswordInput
          id="confirm-password"
          label="Nhập lại mật khẩu mới"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
        />
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#b42318]">
          {error}
        </p>
      )}
      <div className="mt-5 flex justify-end">
        <Button
          type="submit"
          disabled={saving || !current || !next || !confirm}
        >
          {saving ? "Đang đổi…" : "Đổi mật khẩu"}
        </Button>
      </div>
    </form>
  );
}

function SessionsPanel({
  sessions,
  onChange,
}: {
  sessions: AccountSession[];
  onChange: (sessions: AccountSession[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const others = sessions.filter((session) => !session.current);

  async function run(action: () => Promise<AccountSession[]>, success: string) {
    setBusy(true);
    try {
      onChange(await action());
      toast.success(success);
      setConfirmAll(false);
    } catch (cause) {
      toast.error(errorMessage(cause, "Không đăng xuất được thiết bị."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={panelClass} aria-labelledby="sessions-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="sessions-title"
            className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold"
          >
            Thiết bị đang đăng nhập
          </h2>
          <p className="mt-1 text-sm text-[#2f2117]/70">
            Không nhận ra thiết bị nào? Đăng xuất thiết bị đó và đổi mật khẩu.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={!others.length || busy}
          onClick={() => setConfirmAll(true)}
        >
          <LogOut className="size-4" /> Đăng xuất thiết bị khác
        </Button>
      </div>
      <ul className="mt-5 divide-y divide-[#ded3bf]/70 rounded-2xl border border-[#ded3bf]">
        {sessions.map((session) => {
          const Icon = /iOS|Android/.test(session.device) ? Smartphone : Laptop;
          return (
            <li key={session.id} className="flex items-center gap-4 px-4 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f3ecdc] text-[#8e6126]">
                <Icon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  {session.device}
                  {session.current && (
                    <span className="rounded-full bg-[#e8f4ee] px-2 py-0.5 text-[11px] font-semibold text-[#21613f]">
                      Thiết bị này
                    </span>
                  )}
                </span>
                <span className="block text-xs text-[#2f2117]/60">
                  Đăng nhập {formatDate(session.signedInAt)} · hoạt động{" "}
                  {formatRelative(session.lastActiveAt)}
                  {session.ipAddress ? ` · IP ${session.ipAddress}` : ""}
                </span>
              </span>
              {!session.current && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      () => accountApi.revokeSession(session.id),
                      "Đã đăng xuất thiết bị.",
                    )
                  }
                >
                  Đăng xuất
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      <AdminConfirmAction
        open={confirmAll}
        onOpenChange={setConfirmAll}
        busy={busy}
        title="Đăng xuất mọi thiết bị khác?"
        description={`${others.length} thiết bị sẽ phải đăng nhập lại. Thiết bị bạn đang dùng không bị ảnh hưởng.`}
        confirmLabel="Đăng xuất"
        onConfirm={() =>
          void run(
            () => accountApi.revokeOthers(),
            "Đã đăng xuất các thiết bị khác.",
          )
        }
      />
    </section>
  );
}

export function AccountSettings() {
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [sessions, setSessions] = useState<AccountSession[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([accountApi.profile(), accountApi.sessions()])
        .then(([value, list]) => {
          setProfile(value);
          setSessions(list);
          setError("");
        })
        .catch((cause) =>
          setError(errorMessage(cause, "Không tải được cài đặt tài khoản.")),
        ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleEmail(value: boolean) {
    if (!profile) return;
    setProfile({ ...profile, emailNotifications: value });
    try {
      setProfile(await accountApi.update({ emailNotifications: value }));
      toast.success(
        value ? "Đã bật email thông báo." : "Đã tắt email thông báo.",
      );
    } catch (cause) {
      setProfile({ ...profile, emailNotifications: !value });
      toast.error(errorMessage(cause, "Không cập nhật được."));
    }
  }

  if (error && !profile)
    return <ErrorState message={error} onRetry={() => void load()} />;
  if (!profile || !sessions) return <LoadingState variant="list" />;

  return (
    <div>
      <AccountHeader
        eyebrow="Hồ sơ & bảo mật"
        title={
          <>
            Cài đặt <em>tài khoản</em>
          </>
        }
        description={`Thành viên Lumora từ ${formatDate(profile.createdAt)}.`}
      />
      <div className="space-y-6">
        <ProfileForm
          key={`${profile.name}|${profile.phone}`}
          profile={profile}
          onSaved={setProfile}
        />
        <section className={panelClass} aria-labelledby="pref-title">
          <h2
            id="pref-title"
            className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold"
          >
            Nhận thông báo
          </h2>
          <label className="mt-4 flex items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-semibold">
                Email về tiến độ buổi chụp
              </span>
              <span className="block text-sm text-[#2f2117]/70">
                Ảnh sẵn sàng để chọn, ảnh đã bàn giao, thay đổi lịch hẹn. Thông
                báo trong tài khoản vẫn luôn được lưu.
              </span>
            </span>
            <Switch
              checked={profile.emailNotifications}
              onCheckedChange={(value) => void toggleEmail(value)}
              aria-label="Email về tiến độ buổi chụp"
            />
          </label>
          <p className="mt-3 flex items-center gap-2 text-xs text-[#2f2117]/60">
            <ShieldCheck className="size-3.5" aria-hidden />
            Email về mật khẩu và bảo mật luôn được gửi.
          </p>
        </section>
        <PasswordForm
          onChanged={() => void accountApi.sessions().then(setSessions)}
        />
        <SessionsPanel sessions={sessions} onChange={setSessions} />
      </div>
    </div>
  );
}
