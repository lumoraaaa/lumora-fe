"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
  CalendarDays,
  Camera,
  Check,
  Clock3,
  CreditCard,
  MapPin,
  Search,
  UserRound,
} from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { api, vnd } from "@/lib/api";
import type { ServicePackage, Studio } from "@/lib/types";
import type { ShootBooking } from "@/lib/shoots";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { BookingPaymentQr } from "@/components/booking-payment-qr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  customerName: z.string().trim().min(2, "Nhập tên khách hàng.").max(100),
  customerPhone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 .-]{8,20}$/, "Nhập số điện thoại hợp lệ."),
  customerEmail: z.union([z.email("Email không hợp lệ."), z.literal("")]),
  location: z.string().trim().min(2, "Nhập địa điểm chụp.").max(250),
  note: z.string().max(3000),
});
type Values = z.infer<typeof schema>;
type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
};
type Availability = {
  slots: {
    startAt: string;
    endAt: string;
    photographers: { id: string; displayName: string }[];
  }[];
};

function studioDay(offset = 0) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(Date.now() + offset * 86_400_000));
  const value = (part: string) =>
    parts.find((item) => item.type === part)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}
const subscribe = () => () => {};
const serverDay = () => "";
const clientToday = () => studioDay();
function localDate(value: string) {
  return new Date(`${value}T12:00:00`);
}
function time(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function CreateShootPage() {
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [studio, setStudio] = useState<Studio | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [packageId, setPackageId] = useState("");
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const today = useSyncExternalStore(subscribe, clientToday, serverDay);
  const [chosenDate, setChosenDate] = useState("");
  const date = chosenDate || (today ? studioDay(1) : "");
  const [slotStart, setSlotStart] = useState("");
  const [photographerId, setPhotographerId] = useState("");
  const [availabilityResult, setAvailabilityResult] = useState<{
    key: string;
    data: Availability | null;
    error: string;
  } | null>(null);
  const [customerQuery, setCustomerQuery] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [paymentTiming, setPaymentTiming] = useState<"LATER" | "NOW">("LATER");
  const [created, setCreated] = useState<ShootBooking | null>(null);
  const [qrError, setQrError] = useState("");
  const [qrBusy, setQrBusy] = useState(false);
  const [qrReady, setQrReady] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      location: "",
      note: "",
    },
  });
  useUnsavedChanges(
    !created && !isSubmitting && (isDirty || !!packageId || !!customerId),
  );

  useEffect(() => {
    Promise.all([api<ServicePackage[]>("/packages"), api<Studio>("/studio")])
      .then(([items, settings]) => {
        setPackages(items);
        setStudio(settings);
        setValue("location", settings.address ?? "Lumora Studio");
      })
      .catch((cause) =>
        setLoadError(
          cause instanceof Error
            ? cause.message
            : "Không tải được dữ liệu đặt lịch.",
        ),
      )
      .finally(() => setLoading(false));
  }, [setValue]);

  const selectedPackage = packages.find((item) => item.id === packageId);
  const addOns = (selectedPackage?.addOns ?? []).filter((item) =>
    addOnIds.includes(item.id),
  );
  const total =
    (selectedPackage?.priceVnd ?? 0) +
    addOns.reduce((sum, item) => sum + item.priceVnd, 0);
  const locationValue = useWatch({ control, name: "location" });
  const availabilityKey = `${packageId}:${date}`;
  const availability =
    availabilityResult?.key === availabilityKey
      ? availabilityResult.data
      : null;
  const availabilityError =
    availabilityResult?.key === availabilityKey ? availabilityResult.error : "";
  const availabilityLoading =
    !!packageId && !!date && availabilityResult?.key !== availabilityKey;
  const slot = availability?.slots.find((item) => item.startAt === slotStart);
  const photographer = slot?.photographers.find(
    (item) => item.id === photographerId,
  );

  useEffect(() => {
    if (!packageId || !date) return;
    const controller = new AbortController();
    void api<Availability>(
      `/admin/availability?packageId=${encodeURIComponent(packageId)}&date=${encodeURIComponent(date)}`,
      { signal: controller.signal },
    )
      .then((data) =>
        setAvailabilityResult({ key: availabilityKey, data, error: "" }),
      )
      .catch((cause) => {
        if (!controller.signal.aborted)
          setAvailabilityResult({
            key: availabilityKey,
            data: null,
            error:
              cause instanceof Error
                ? cause.message
                : "Không tải được lịch trống.",
          });
      });
    return () => controller.abort();
  }, [packageId, date, availabilityKey]);

  useEffect(() => {
    if (customerQuery.trim().length < 2 || customerId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void api<{ rows: Customer[] }>(
        `/admin/customers?q=${encodeURIComponent(customerQuery.trim())}&perPage=6`,
        { signal: controller.signal },
      )
        .then((result) =>
          setCustomers(result.rows.filter((item) => item.status === "ACTIVE")),
        )
        .catch(() => {
          if (!controller.signal.aborted) setCustomers([]);
        });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [customerQuery, customerId]);

  function selectCustomer(item: Customer) {
    setCustomerId(item.id);
    setCustomerQuery(item.name);
    setCustomers([]);
    setValue("customerName", item.name, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("customerEmail", item.email, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("customerPhone", item.phone ?? "", { shouldDirty: true });
  }

  async function openQr(bookingId: string) {
    setQrBusy(true);
    setQrError("");
    try {
      await api(`/admin/payments/bookings/${bookingId}/qr`, { method: "POST" });
      setQrReady(true);
      toast.success("Đã tạo mã QR thanh toán toàn bộ.");
    } catch (cause) {
      setQrError(
        cause instanceof Error
          ? cause.message
          : "Không mở được QR. Lịch đã được tạo; bạn có thể thử lại.",
      );
    } finally {
      setQrBusy(false);
    }
  }

  async function submit(values: Values) {
    if (!selectedPackage) {
      setError("Vui lòng chọn gói chụp.");
      return;
    }
    if (!slot || !photographer) {
      setError("Vui lòng chọn khung giờ và nhiếp ảnh gia còn trống.");
      return;
    }
    setError("");
    try {
      const item = await api<ShootBooking>("/admin/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId,
          addOnIds,
          photographerId,
          customerId: customerId || undefined,
          customerName: values.customerName.trim(),
          customerPhone: values.customerPhone.trim(),
          customerEmail: values.customerEmail.trim() || undefined,
          location: values.location.trim(),
          note: values.note.trim() || undefined,
          startAt: slot.startAt,
          endAt: slot.endAt,
        }),
      });
      setCreated(item);
      reset(values);
      toast.success("Đã xác nhận lịch chụp tại studio.");
      if (paymentTiming === "NOW") await openQr(item.id);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không tạo được lịch chụp.",
      );
    }
  }

  if (created)
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <AdminPageHeader
          breadcrumbs={[{ label: "Lịch đặt chụp", href: "/admin/bookings" }]}
          title="Đã xác nhận lịch"
          description={`Mã lịch ${created.code ?? created.id.slice(0, 8)} · ${created.customerName}`}
          actions={
            <Button asChild>
              <Link href={`/admin/bookings/${created.id}`}>Xem buổi chụp</Link>
            </Button>
          }
        />
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="size-5" />
            </span>
            <div>
              <p className="font-semibold">Lịch đã được lưu và phân công</p>
              <p className="mt-1 text-muted-foreground">
                {created.customerName} · {selectedPackage?.name} ·{" "}
                {new Intl.DateTimeFormat("vi-VN", {
                  timeZone: "Asia/Ho_Chi_Minh",
                  dateStyle: "full",
                  timeStyle: "short",
                }).format(new Date(created.startAt))}
              </p>
            </div>
          </CardContent>
        </Card>
        {paymentTiming === "NOW" ? (
          <>
            <AdminMessage error={qrError} />
            {!qrReady && (
              <Button disabled={qrBusy} onClick={() => void openQr(created.id)}>
                {qrBusy ? "Đang tạo QR…" : "Tạo lại QR thanh toán"}
              </Button>
            )}
            {qrReady && (
              <BookingPaymentQr
                bookingId={created.id}
                mode="admin"
                status={created.status}
                allowPreShootQr
              />
            )}
          </>
        ) : (
          <Card>
            <CardContent className="flex items-start gap-3">
              <CreditCard className="size-5 text-muted-foreground" />
              <div>
                <p className="font-medium">Thanh toán sau buổi chụp</p>
                <p className="mt-1 text-muted-foreground">
                  Số tiền cần thu: {vnd(total)}. Nhân sự hoặc quản trị viên sẽ
                  mở QR khi chụp xong.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
        <Button asChild variant="outline">
          <Link href="/admin/bookings/new">Tạo lịch khác</Link>
        </Button>
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-12">
      <AdminPageHeader
        breadcrumbs={[{ label: "Lịch đặt chụp", href: "/admin/bookings" }]}
        title="Tạo lịch tại studio"
        description="Chọn gói, kiểm tra lịch trống và xác nhận thanh toán cho khách tại quầy."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/admin/bookings">Hủy</Link>
            </Button>
            <Button
              type="submit"
              form="walk-in-booking"
              disabled={
                isSubmitting ||
                loading ||
                !!loadError ||
                !selectedPackage ||
                !slot ||
                !photographer
              }
            >
              {isSubmitting ? "Đang tạo…" : "Xác nhận lịch"}
            </Button>
          </>
        }
      />
      <AdminMessage error={error || loadError} />
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Skeleton className="h-[650px] rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : (
        !loadError && (
          <form
            id="walk-in-booking"
            onSubmit={handleSubmit(submit)}
            className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_310px]"
          >
            <div className="space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">01</Badge>
                    <CardTitle>Chọn gói chụp</CardTitle>
                  </div>
                  <CardDescription>
                    Giá và thời lượng lấy trực tiếp từ gói đang công khai.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {packages.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Chưa có gói chụp công khai. Hãy xuất bản gói trước khi
                      nhận đặt lịch.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {packages.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={packageId === item.id}
                          onClick={() => {
                            setPackageId(item.id);
                            setAddOnIds([]);
                            setSlotStart("");
                            setPhotographerId("");
                            setError("");
                          }}
                          className={`overflow-hidden rounded-xl border text-left transition hover:border-foreground/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${packageId === item.id ? "border-primary bg-primary/[0.03] ring-2 ring-primary/15" : "border-border bg-card"}`}
                        >
                          <div className="relative h-28 bg-muted">
                            {item.coverImageUrl ? (
                              <Image
                                src={item.coverImageUrl}
                                alt=""
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="grid h-full place-items-center text-muted-foreground">
                                <Camera className="size-8" />
                              </div>
                            )}
                            {packageId === item.id && (
                              <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
                                <Check className="size-4" />
                              </span>
                            )}
                          </div>
                          <div className="space-y-1.5 p-4">
                            <p className="text-xs text-muted-foreground">
                              {item.category.name}
                            </p>
                            <p className="font-semibold">{item.name}</p>
                            <p className="line-clamp-2 min-h-9 text-xs text-muted-foreground">
                              {item.summary ??
                                item.description ??
                                "Gói chụp tại Lumora Studio"}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-2">
                              <span className="text-sm font-semibold">
                                {vnd(item.priceVnd)}
                              </span>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock3 className="size-3.5" />
                                {item.durationMinutes} phút
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {selectedPackage &&
                    (selectedPackage.addOns ?? []).length > 0 && (
                      <div className="mt-5 border-t pt-5">
                        <p className="mb-3 text-sm font-medium">
                          Dịch vụ cộng thêm
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {selectedPackage.addOns?.map((addOn) => (
                            <button
                              key={addOn.id}
                              type="button"
                              aria-pressed={addOnIds.includes(addOn.id)}
                              onClick={() =>
                                setAddOnIds((current) =>
                                  current.includes(addOn.id)
                                    ? current.filter((id) => id !== addOn.id)
                                    : [...current, addOn.id],
                                )
                              }
                              className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm ${addOnIds.includes(addOn.id) ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"}`}
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className={`grid size-4 place-items-center rounded border ${addOnIds.includes(addOn.id) ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}
                                >
                                  {addOnIds.includes(addOn.id) && (
                                    <Check className="size-3" />
                                  )}
                                </span>
                                {addOn.name}
                              </span>
                              <span className="shrink-0 font-medium">
                                +{vnd(addOn.priceVnd)}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">02</Badge>
                    <CardTitle>Chọn lịch và người chụp</CardTitle>
                  </div>
                  <CardDescription>
                    Chỉ hiển thị khung giờ còn trống theo ca làm việc, lịch bận
                    và thời lượng gói.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
                  <div className="w-fit rounded-lg border">
                    <Calendar
                      mode="single"
                      locale={vi}
                      selected={date ? localDate(date) : undefined}
                      onSelect={(day) => {
                        if (!day) return;
                        setChosenDate(format(day, "yyyy-MM-dd"));
                        setSlotStart("");
                        setPhotographerId("");
                      }}
                      disabled={
                        today ? { before: localDate(today) } : undefined
                      }
                      className="[--cell-size:--spacing(9)]"
                    />
                  </div>
                  <div className="min-w-0 space-y-4">
                    <div>
                      <Label className="mb-2 block">
                        Khung giờ còn trống{" "}
                        {date && `· ${format(localDate(date), "dd/MM/yyyy")}`}
                      </Label>
                      {!selectedPackage ? (
                        <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
                          Chọn gói chụp trước để xem lịch trống.
                        </p>
                      ) : availabilityLoading ? (
                        <div className="grid grid-cols-3 gap-2">
                          {Array.from({ length: 9 }, (_, index) => (
                            <Skeleton key={index} className="h-10" />
                          ))}
                        </div>
                      ) : availabilityError ? (
                        <p role="alert" className="text-sm text-destructive">
                          {availabilityError}
                        </p>
                      ) : availability?.slots.length ? (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {availability.slots.map((item) => (
                            <button
                              key={item.startAt}
                              type="button"
                              aria-pressed={slotStart === item.startAt}
                              onClick={() => {
                                setSlotStart(item.startAt);
                                setPhotographerId("");
                              }}
                              className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${slotStart === item.startAt ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/50 hover:bg-muted/50"}`}
                            >
                              {time(item.startAt)}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
                          Ngày này chưa có giờ phù hợp. Chọn ngày khác hoặc kiểm
                          tra ca làm việc.
                        </p>
                      )}
                    </div>
                    {slot && (
                      <div>
                        <Label className="mb-2 block">
                          Nhiếp ảnh gia khả dụng
                        </Label>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {slot.photographers.map((person) => (
                            <button
                              key={person.id}
                              type="button"
                              aria-pressed={photographerId === person.id}
                              onClick={() => setPhotographerId(person.id)}
                              className={`flex items-center gap-2 rounded-lg border p-3 text-left text-sm transition ${photographerId === person.id ? "border-primary bg-primary/5 ring-1 ring-primary/10" : "hover:bg-muted/40"}`}
                            >
                              <span className="grid size-8 place-items-center rounded-full bg-muted">
                                <UserRound className="size-4" />
                              </span>
                              <span className="flex-1 font-medium">
                                {person.displayName}
                              </span>
                              {photographerId === person.id && (
                                <Check className="size-4 text-primary" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {slot && (
                      <p className="text-xs text-muted-foreground">
                        Thời gian chụp: {time(slot.startAt)}–{time(slot.endAt)}{" "}
                        · {selectedPackage?.durationMinutes} phút
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">03</Badge>
                    <CardTitle>Thông tin khách hàng</CardTitle>
                  </div>
                  <CardDescription>
                    Tìm khách đã có tài khoản để gắn lịch vào trang cá nhân;
                    khách mới có thể đặt ngay tại quầy.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Label htmlFor="customer-search" className="mb-2 block">
                      Tìm khách hiện có (tùy chọn)
                    </Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="customer-search"
                        value={customerQuery}
                        onChange={(event) => {
                          setCustomerId("");
                          setCustomerQuery(event.target.value);
                          setCustomers([]);
                        }}
                        placeholder="Tên, email hoặc số điện thoại"
                        className="pl-9"
                      />
                    </div>
                    {customers.length > 0 && !customerId && (
                      <div className="absolute z-10 mt-1 w-full rounded-lg border bg-popover p-1 shadow-lg">
                        {customers.map((person) => (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() => selectCustomer(person)}
                            className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-accent"
                          >
                            <span className="font-medium">{person.name}</span>
                            <span className="ml-2 text-muted-foreground">
                              {person.phone || person.email}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {customerId && (
                    <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                      <span>
                        Đã liên kết tài khoản khách. Lịch sẽ hiện trong trang cá
                        nhân.
                      </span>
                      <button
                        type="button"
                        className="font-semibold underline"
                        onClick={() => {
                          setCustomerId("");
                          setCustomerQuery("");
                        }}
                      >
                        Bỏ liên kết
                      </button>
                    </div>
                  )}
                  {!customerId && (
                    <p className="text-xs text-muted-foreground">
                      Khách chưa có tài khoản vẫn đặt được lịch. Lịch sẽ được
                      lưu như khách vãng lai và chưa hiện trong cổng khách hàng.
                    </p>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="customer-name">
                        Họ tên khách <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="customer-name"
                        {...register("customerName")}
                        readOnly={!!customerId}
                        aria-invalid={!!errors.customerName}
                      />
                      {errors.customerName && (
                        <p className="text-xs text-destructive">
                          {errors.customerName.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-phone">
                        Số điện thoại{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="customer-phone"
                        type="tel"
                        {...register("customerPhone")}
                        aria-invalid={!!errors.customerPhone}
                      />
                      {errors.customerPhone && (
                        <p className="text-xs text-destructive">
                          {errors.customerPhone.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="customer-email">Email (tùy chọn)</Label>
                      <Input
                        id="customer-email"
                        type="email"
                        {...register("customerEmail")}
                        readOnly={!!customerId}
                        aria-invalid={!!errors.customerEmail}
                      />
                      {errors.customerEmail && (
                        <p className="text-xs text-destructive">
                          {errors.customerEmail.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">
                      Địa điểm chụp <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {studio?.address && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setValue("location", studio.address ?? "", {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                        >
                          <MapPin className="size-3.5" />
                          Tại studio
                        </Button>
                      )}
                    </div>
                    <Input
                      id="location"
                      {...register("location")}
                      aria-invalid={!!errors.location}
                    />
                    {errors.location && (
                      <p className="text-xs text-destructive">
                        {errors.location.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="note">Ghi chú / yêu cầu chụp</Label>
                    <Textarea
                      id="note"
                      rows={3}
                      {...register("note")}
                      placeholder="Số người, phong cách, yêu cầu đặc biệt…"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">04</Badge>
                    <CardTitle>Phương án thanh toán</CardTitle>
                  </div>
                  <CardDescription>
                    Không thu cọc. Chọn cách phù hợp khi khách đến studio.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        key: "LATER",
                        title: "Thanh toán sau buổi chụp",
                        detail: "Xác nhận lịch ngay. Mở QR khi đã chụp xong.",
                      },
                      {
                        key: "NOW",
                        title: "Chuyển khoản toàn bộ tại quầy",
                        detail: "Tạo QR cho khách quét ngay sau khi lưu lịch.",
                      },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={paymentTiming === option.key}
                      onClick={() => setPaymentTiming(option.key)}
                      className={`rounded-xl border p-4 text-left transition ${paymentTiming === option.key ? "border-primary bg-primary/5 ring-1 ring-primary/10" : "hover:border-primary/40"}`}
                    >
                      <div className="flex items-center justify-between">
                        <CreditCard className="size-5 text-muted-foreground" />
                        {paymentTiming === option.key && (
                          <Check className="size-4 text-primary" />
                        )}
                      </div>
                      <p className="mt-3 font-medium">{option.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {option.detail}
                      </p>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>

            <aside className="lg:sticky lg:top-5">
              <Card>
                <CardHeader>
                  <CardTitle>Tóm tắt đặt lịch</CardTitle>
                  <CardDescription>
                    Kiểm tra trước khi xác nhận.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="space-y-2 border-b pb-4">
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Gói chụp</span>
                      <span className="text-right font-medium">
                        {selectedPackage?.name ?? "Chưa chọn"}
                      </span>
                    </div>
                    {selectedPackage && (
                      <div className="flex justify-between gap-3">
                        <span className="text-muted-foreground">Giá gói</span>
                        <span>{vnd(selectedPackage.priceVnd)}</span>
                      </div>
                    )}
                    {addOns.map((item) => (
                      <div key={item.id} className="flex justify-between gap-3">
                        <span className="text-muted-foreground">
                          {item.name}
                        </span>
                        <span>+{vnd(item.priceVnd)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-base font-semibold">
                    <span>Tổng tiền</span>
                    <span>{selectedPackage ? vnd(total) : "—"}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Không có tiền cọc ·{" "}
                    {paymentTiming === "NOW"
                      ? "Thanh toán đủ qua QR tại quầy"
                      : "Thanh toán đủ sau buổi chụp"}
                  </p>
                  <div className="space-y-2 border-t pt-4 text-xs">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="size-4 text-muted-foreground" />
                      {slot
                        ? `${format(localDate(date), "dd/MM/yyyy")} · ${time(slot.startAt)}–${time(slot.endAt)}`
                        : "Chưa chọn lịch"}
                    </p>
                    <p className="flex items-center gap-2">
                      <UserRound className="size-4 text-muted-foreground" />
                      {photographer?.displayName ?? "Chưa chọn người chụp"}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 text-muted-foreground" />
                      {locationValue || "Chưa nhập địa điểm"}
                    </p>
                  </div>
                  <Button
                    type="submit"
                    disabled={
                      isSubmitting || !selectedPackage || !slot || !photographer
                    }
                    className="w-full"
                  >
                    {isSubmitting ? "Đang tạo lịch…" : "Xác nhận lịch"}
                  </Button>
                </CardContent>
              </Card>
            </aside>
          </form>
        )
      )}
    </div>
  );
}
