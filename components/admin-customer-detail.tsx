"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Lock,
  Mail,
  Pencil,
  Phone,
  Pin,
  PinOff,
  Receipt,
  Trash2,
  Unlock,
  Wallet,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import {
  customerStatusLabels,
  type CustomerDetail,
  type CustomerNote,
} from "@/lib/customers";
import {
  paymentMethodLabels,
  paymentStatusLabels,
  type PaymentStatus,
} from "@/lib/payments";
import { shootLabels } from "@/lib/shoots";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import {
  CustomerStatusBadge,
  initials,
} from "@/components/admin-customers-index";
import { AdminMessage } from "@/components/admin-message";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const dateTime = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Ho_Chi_Minh",
});
const date = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});
const fmt = (value: string | null, withTime = false) =>
  value ? (withTime ? dateTime : date).format(new Date(value)) : "—";
const message = (cause: unknown, fallback: string) =>
  cause instanceof Error && cause.message ? cause.message : fallback;

function EditDialog({
  customer,
  open,
  onOpenChange,
  onSaved,
}: {
  customer: CustomerDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (value: CustomerDetail) => void;
}) {
  const [name, setName] = useState(customer.name);
  const [phone, setPhone] = useState(customer.phone ?? "");
  const [tags, setTags] = useState(customer.tags);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function addTag() {
    const value = draft.trim();
    if (value && !tags.includes(value) && tags.length < 10)
      setTags([...tags, value]);
    setDraft("");
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const result = await api<CustomerDetail>(
        `/admin/customers/${customer.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            tags,
          }),
        },
      );
      onSaved(result);
      onOpenChange(false);
      toast.success("Đã cập nhật hồ sơ khách hàng.");
    } catch (cause) {
      setError(message(cause, "Không lưu được thay đổi."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>Sửa hồ sơ khách hàng</DialogTitle>
            <DialogDescription>
              Email là thông tin đăng nhập nên chỉ khách tự thay đổi được.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="customer-name">Họ tên</Label>
            <Input
              id="customer-name"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="customer-phone">Số điện thoại</Label>
            <Input
              id="customer-phone"
              inputMode="tel"
              maxLength={20}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0901 234 567"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="customer-tag">Nhãn phân loại</Label>
            <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1.5">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  {tag}
                  <button
                    type="button"
                    aria-label={`Bỏ nhãn ${tag}`}
                    onClick={() => setTags(tags.filter((item) => item !== tag))}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
              <input
                id="customer-tag"
                value={draft}
                maxLength={40}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={addTag}
                onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    addTag();
                  }
                }}
                placeholder={tags.length ? "" : "VIP, Doanh nghiệp… (Enter)"}
                className="min-w-28 flex-1 bg-transparent px-1 text-sm outline-none"
              />
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Đang lưu…" : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function NotesPanel({
  customerId,
  notes,
  onChange,
}: {
  customerId: string;
  notes: CustomerNote[];
  onChange: (notes: CustomerNote[]) => void;
}) {
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<CustomerNote | null>(null);

  async function run(action: () => Promise<CustomerNote[]>, success: string) {
    setBusy(true);
    try {
      onChange(await action());
      toast.success(success);
    } catch (cause) {
      toast.error(message(cause, "Không cập nhật được ghi chú."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!body.trim()) return;
          void run(async () => {
            const result = await api<CustomerNote[]>(
              `/admin/customers/${customerId}/notes`,
              {
                method: "POST",
                body: JSON.stringify({ body: body.trim(), pinned }),
              },
            );
            setBody("");
            setPinned(false);
            return result;
          }, "Đã thêm ghi chú.");
        }}
      >
        <Label htmlFor="customer-note">Ghi chú nội bộ</Label>
        <Textarea
          id="customer-note"
          rows={3}
          maxLength={3000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Sở thích, lưu ý chăm sóc, lịch sử trao đổi… Khách hàng không nhìn thấy."
        />
        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(event) => setPinned(event.target.checked)}
              className="size-4 accent-amber-700"
            />
            Ghim lên đầu
          </label>
          <Button type="submit" size="sm" disabled={busy || !body.trim()}>
            Thêm ghi chú
          </Button>
        </div>
      </form>
      {notes.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
          Chưa có ghi chú nào.
        </p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className={`rounded-lg border p-4 ${note.pinned ? "border-amber-300 bg-amber-50/60" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={busy}
                    aria-label={note.pinned ? "Bỏ ghim" : "Ghim ghi chú"}
                    onClick={() =>
                      void run(
                        () =>
                          api<CustomerNote[]>(
                            `/admin/customers/${customerId}/notes/${note.id}`,
                            {
                              method: "PATCH",
                              body: JSON.stringify({ pinned: !note.pinned }),
                            },
                          ),
                        note.pinned ? "Đã bỏ ghim." : "Đã ghim ghi chú.",
                      )
                    }
                  >
                    {note.pinned ? (
                      <PinOff className="size-4" />
                    ) : (
                      <Pin className="size-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label="Xóa ghi chú"
                    onClick={() => setRemoving(note)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {note.author?.name ?? "Tài khoản đã xóa"} ·{" "}
                {fmt(note.createdAt, true)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <AdminConfirmAction
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        busy={busy}
        title="Xóa ghi chú?"
        description="Ghi chú sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa"
        onConfirm={() =>
          removing &&
          void run(
            () =>
              api<CustomerNote[]>(
                `/admin/customers/${customerId}/notes/${removing.id}`,
                { method: "DELETE" },
              ),
            "Đã xóa ghi chú.",
          ).then(() => setRemoving(null))
        }
      />
    </div>
  );
}

export function AdminCustomerDetail({ id }: { id: string }) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [statusError, setStatusError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api<CustomerDetail>(`/admin/customers/${id}`)
        .then((value) => {
          setCustomer(value);
          setError("");
        })
        .catch((cause) =>
          setError(message(cause, "Không tải được hồ sơ khách hàng.")),
        ),
    [id],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus() {
    if (!customer) return;
    const next = customer.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setBusy(true);
    setStatusError("");
    try {
      const result = await api<CustomerDetail>(
        `/admin/customers/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: next,
            reason: reason.trim() || undefined,
          }),
        },
      );
      setCustomer(result);
      setStatusOpen(false);
      setReason("");
      toast.success(
        next === "SUSPENDED"
          ? "Đã khóa tài khoản và đăng xuất mọi phiên."
          : "Đã mở khóa tài khoản.",
      );
    } catch (cause) {
      setStatusError(message(cause, "Không đổi được trạng thái."));
    } finally {
      setBusy(false);
    }
  }

  if (error && !customer)
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/admin/customers">
            <ArrowLeft className="size-4" /> Khách hàng
          </Link>
        </Button>
        <AdminMessage error={error} />
        <Button variant="outline" onClick={() => void load()}>
          Thử lại
        </Button>
      </div>
    );
  if (!customer)
    return (
      <div className="mx-auto max-w-6xl space-y-4" aria-busy>
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );

  const { stats } = customer;
  const suspended = customer.status === "SUSPENDED";
  const cards = [
    {
      label: "Đơn đặt lịch",
      value: stats.bookings,
      hint: `${stats.completed} hoàn tất · ${stats.cancelled} đã hủy`,
      icon: Receipt,
    },
    {
      label: "Thực thu",
      value: vnd(stats.netPaidVnd),
      hint: stats.refundedVnd
        ? `Đã nhận ${vnd(stats.paidVnd)} · hoàn ${vnd(stats.refundedVnd)}`
        : `Đã nhận ${vnd(stats.paidVnd)}`,
      icon: Wallet,
    },
    {
      label: "Giá trị đơn trung bình",
      value: stats.averageOrderVnd === null ? "—" : vnd(stats.averageOrderVnd),
      hint: "Tính trên đơn đã hoàn tất",
      icon: Receipt,
    },
    {
      label: "Lịch sắp tới",
      value: fmt(stats.nextBookingAt),
      hint: `Lần chụp gần nhất: ${fmt(stats.lastBookingAt)}`,
      icon: CalendarClock,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/admin/customers">
          <ArrowLeft className="size-4" /> Khách hàng
        </Link>
      </Button>

      <Card>
        <CardContent className="flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar className="size-14">
              <AvatarFallback className="bg-amber-50 text-lg font-semibold text-amber-800">
                {initials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">
                  {customer.name}
                </h1>
                <CustomerStatusBadge status={customer.status} />
                {customer.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <a
                  href={`mailto:${customer.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-foreground"
                >
                  <Mail className="size-3.5" /> {customer.email}
                </a>
                {customer.phone && (
                  <a
                    href={`tel:${customer.phone.replace(/\s/g, "")}`}
                    className="inline-flex items-center gap-1.5 hover:text-foreground"
                  >
                    <Phone className="size-3.5" /> {customer.phone}
                  </a>
                )}
                <span>Đăng ký {fmt(customer.createdAt)}</span>
                <span>
                  Đăng nhập gần nhất {fmt(customer.lastSignInAt, true)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="size-4" /> Sửa hồ sơ
            </Button>
            {customer.status !== "INVITED" && (
              <Button
                variant={suspended ? "default" : "destructive"}
                onClick={() => {
                  setReason("");
                  setStatusError("");
                  setStatusOpen(true);
                }}
              >
                {suspended ? (
                  <>
                    <Unlock className="size-4" /> Mở khóa
                  </>
                ) : (
                  <>
                    <Lock className="size-4" /> Khóa tài khoản
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <section
        aria-label="Chỉ số khách hàng"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card) => (
          <Card key={card.label} className="py-0">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <card.icon className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-2 truncate text-xl font-bold tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <Tabs defaultValue="bookings" className="gap-4">
        <TabsList>
          <TabsTrigger value="bookings">
            Đơn đặt lịch ({customer.bookings.length})
          </TabsTrigger>
          <TabsTrigger value="payments">
            Thanh toán ({customer.payments.length})
          </TabsTrigger>
          <TabsTrigger value="notes">
            Ghi chú ({customer.notes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookings">
          <Card>
            <CardHeader>
              <CardTitle>Lịch sử đặt chụp</CardTitle>
              <CardDescription>
                Mới nhất trước. Bấm vào mã đơn để mở chi tiết.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {customer.bookings.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Khách chưa đặt lịch nào.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mã đơn</TableHead>
                        <TableHead>Buổi chụp</TableHead>
                        <TableHead>Nhiếp ảnh gia</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Giá trị</TableHead>
                        <TableHead className="text-right">Đã thu</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customer.bookings.map((booking) => (
                        <TableRow key={booking.id}>
                          <TableCell>
                            <Link
                              href={`/admin/bookings/${booking.id}`}
                              className="font-medium text-amber-800 hover:underline"
                            >
                              {booking.code ?? booking.id.slice(0, 8)}
                            </Link>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">
                              {booking.packageNameSnapshot ?? "Buổi chụp riêng"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {fmt(booking.startAt, true)} · {booking.location}
                            </p>
                          </TableCell>
                          <TableCell>
                            {booking.photographer.displayName}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {shootLabels[booking.status]}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {booking.priceSnapshotVnd === null
                              ? "—"
                              : vnd(booking.priceSnapshotVnd)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vnd(booking.paidVnd - booking.refundedVnd)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Thanh toán & hoàn tiền</CardTitle>
              <CardDescription>
                Giao dịch gần nhất của các đơn thuộc khách hàng này.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {customer.payments.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  Chưa có giao dịch.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Thời gian</TableHead>
                        <TableHead>Đơn</TableHead>
                        <TableHead>Loại</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Số tiền</TableHead>
                        <TableHead className="text-right">Đã nhận</TableHead>
                        <TableHead className="text-right">Đã hoàn</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customer.payments.map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell>
                            <Link
                              href={`/admin/payments/${payment.id}`}
                              className="hover:underline"
                            >
                              {fmt(payment.createdAt, true)}
                            </Link>
                          </TableCell>
                          <TableCell>
                            {payment.booking.code ??
                              payment.booking.id.slice(0, 8)}
                          </TableCell>
                          <TableCell>
                            {payment.kind === "DEPOSIT"
                              ? "Tiền cọc"
                              : "Tất toán"}{" "}
                            <span className="text-xs text-muted-foreground">
                              · {paymentMethodLabels[payment.method]}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {paymentStatusLabels[
                                payment.status as PaymentStatus
                              ] ?? payment.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vnd(payment.amountVnd)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vnd(payment.receivedVnd)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {vnd(
                              payment.refunds
                                .filter(
                                  (refund) => refund.status === "COMPLETED",
                                )
                                .reduce(
                                  (sum, refund) => sum + refund.amountVnd,
                                  0,
                                ),
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardContent className="pt-6">
              <NotesPanel
                customerId={customer.id}
                notes={customer.notes}
                onChange={(notes) => setCustomer({ ...customer, notes })}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {editing && (
        <EditDialog
          customer={customer}
          open={editing}
          onOpenChange={setEditing}
          onSaved={setCustomer}
        />
      )}

      <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {suspended ? "Mở khóa tài khoản?" : "Khóa tài khoản khách hàng?"}
            </DialogTitle>
            <DialogDescription>
              {suspended
                ? "Khách có thể đăng nhập và đặt lịch trở lại."
                : `Khách bị đăng xuất khỏi mọi thiết bị và không thể đăng nhập. Chỉ khóa được khi khách không còn đơn đang xử lý${stats.openBookings ? ` (hiện còn ${stats.openBookings} đơn)` : ""}.`}
            </DialogDescription>
          </DialogHeader>
          <Label htmlFor="status-reason">
            {suspended ? "Ghi chú (không bắt buộc)" : "Lý do khóa"}
          </Label>
          <Textarea
            id="status-reason"
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Được lưu vào ghi chú nội bộ của khách hàng. Trạng thái hiện tại:{" "}
            {customerStatusLabels[customer.status]}.
          </p>
          {statusError && (
            <p role="alert" className="text-sm text-destructive">
              {statusError}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatusOpen(false)}>
              Hủy
            </Button>
            <Button
              variant={suspended ? "default" : "destructive"}
              disabled={busy || (!suspended && reason.trim().length < 3)}
              onClick={() => void changeStatus()}
            >
              {busy ? "Đang xử lý…" : suspended ? "Mở khóa" : "Khóa tài khoản"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
