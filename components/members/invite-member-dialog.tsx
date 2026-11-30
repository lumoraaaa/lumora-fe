"use client";

import { useState, type FormEvent } from "react";
import { Camera, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  memberRoleDescriptions,
  memberRoleLabels,
  type MemberDetail,
  type MemberRole,
} from "@/lib/members";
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
import { cn } from "@/lib/utils";

const roles: { value: MemberRole; icon: typeof ShieldCheck }[] = [
  { value: "PHOTOGRAPHER", icon: Camera },
  { value: "ADMIN", icon: ShieldCheck },
];

export function InviteMemberDialog({
  open,
  onOpenChange,
  onInvited,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvited: (member: MemberDetail) => void;
}) {
  const [role, setRole] = useState<MemberRole>("PHOTOGRAPHER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setRole("PHOTOGRAPHER");
    setName("");
    setEmail("");
    setDisplayName("");
    setError("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const member = await api<MemberDetail>("/admin/members", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          role,
          ...(role === "PHOTOGRAPHER" && displayName.trim()
            ? { displayName: displayName.trim() }
            : {}),
        }),
      });
      toast.success(`Đã gửi lời mời tới ${member.email}.`);
      reset();
      onInvited(member);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không gửi được lời mời.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>Mời thành viên</DialogTitle>
            <DialogDescription>
              Thành viên nhận email để tự đặt mật khẩu. Liên kết có hiệu lực
              trong 48 giờ.
            </DialogDescription>
          </DialogHeader>

          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Vai trò</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {roles.map((item) => (
                <label
                  key={item.value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 text-sm transition-colors",
                    role === item.value
                      ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                      : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <input
                    type="radio"
                    name="role"
                    value={item.value}
                    checked={role === item.value}
                    onChange={() => setRole(item.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-2 font-semibold">
                    <item.icon className="size-4" />
                    {memberRoleLabels[item.value]}
                  </span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {memberRoleDescriptions[item.value]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="member-name">Họ tên</Label>
              <Input
                id="member-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={100}
                required
                autoComplete="off"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="member-email">Email</Label>
              <Input
                id="member-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={200}
                required
                autoComplete="off"
              />
            </div>
          </div>
          {role === "PHOTOGRAPHER" && (
            <div className="space-y-2">
              <Label htmlFor="member-display-name">
                Tên hiển thị{" "}
                <span className="font-normal text-muted-foreground">
                  (tuỳ chọn)
                </span>
              </Label>
              <Input
                id="member-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder={name || "Mặc định dùng họ tên"}
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground">
                Tên khách hàng thấy trên hồ sơ và lịch chụp.
              </p>
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Huỷ
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Đang gửi…" : "Gửi lời mời"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
