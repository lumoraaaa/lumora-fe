"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Studio } from "@/lib/types";
import { describeTiers, type CancellationTier } from "@/lib/payments";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const fields: { key: keyof Studio; label: string; multiline?: boolean }[] = [
  { key: "name", label: "Tên studio" },
  { key: "tagline", label: "Thông điệp" },
  { key: "introduction", label: "Giới thiệu", multiline: true },
  { key: "logoUrl", label: "URL logo" },
  { key: "bannerUrl", label: "URL ảnh banner" },
  { key: "address", label: "Địa chỉ" },
  { key: "contactEmail", label: "Email liên hệ" },
  { key: "contactPhone", label: "Số điện thoại" },
  { key: "depositPolicy", label: "Chính sách đặt cọc", multiline: true },
  { key: "reschedulePolicy", label: "Chính sách đổi lịch", multiline: true },
  { key: "cancellationPolicy", label: "Chính sách hủy lịch", multiline: true },
];
const days = [
  ["monday", "Thứ hai"],
  ["tuesday", "Thứ ba"],
  ["wednesday", "Thứ tư"],
  ["thursday", "Thứ năm"],
  ["friday", "Thứ sáu"],
  ["saturday", "Thứ bảy"],
  ["sunday", "Chủ nhật"],
] as const;

export default function SettingsPage() {
  const [studio, setStudio] = useState<Studio | null>(null);
  const [areas, setAreas] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [tiers, setTiers] = useState<CancellationTier[]>([]);
  useEffect(() => {
    api<Studio>("/studio")
      .then((data) => {
        setStudio(data);
        setAreas(data.serviceAreas.join(", "));
        setTiers(data.cancellationTiers ?? []);
      })
      .catch(() => setError("Không tải được thông tin studio."));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studio) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const body = Object.fromEntries(
        fields.map(({ key }) => [
          key,
          key === "name"
            ? studio.name.trim()
            : String(studio[key] ?? "").trim() || null,
        ]),
      );
      const updated = await api<Studio>("/admin/studio", {
        method: "PATCH",
        body: JSON.stringify({
          ...body,
          openingHours: studio.openingHours ?? {},
          bookingBufferMinutes: studio.bookingBufferMinutes,
          rescheduleCutoffHours: studio.rescheduleCutoffHours,
          ...(tiers.length ? { cancellationTiers: tiers } : {}),
          serviceAreas: areas
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
        }),
      });
      setStudio(updated);
      if (updated.cancellationTiers) setTiers(updated.cancellationTiers);
      setSuccess("Đã lưu thông tin studio.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu thay đổi.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <AdminPageHeader
        title="Thông tin studio"
        description="Cập nhật hồ sơ, liên hệ và chính sách của Lumora."
      />
      <Card className="max-w-4xl p-6">
        {!studio && !error && <p>Đang tải…</p>}
        {studio && (
          <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
            {fields.map(({ key, label, multiline }) => (
              <Label
                key={key}
                className={`block text-sm ${multiline ? "sm:col-span-2" : ""}`}
              >
                {label}
                {multiline ? (
                  <Textarea
                    rows={3}
                    className="mt-1 w-full"
                    value={String(studio[key] ?? "")}
                    onChange={(e) =>
                      setStudio({ ...studio, [key]: e.target.value })
                    }
                  />
                ) : (
                  <Input
                    required={key === "name"}
                    type={
                      key === "contactEmail"
                        ? "email"
                        : key === "logoUrl" || key === "bannerUrl"
                          ? "url"
                          : "text"
                    }
                    className="mt-1 w-full"
                    value={String(studio[key] ?? "")}
                    onChange={(e) =>
                      setStudio({ ...studio, [key]: e.target.value })
                    }
                  />
                )}
              </Label>
            ))}
            <Label className="block text-sm sm:col-span-2">
              Khu vực phục vụ (cách nhau bằng dấu phẩy)
              <Input
                className="mt-1 w-full"
                value={areas}
                onChange={(e) => setAreas(e.target.value)}
              />
            </Label>
            <fieldset className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-medium">
                Giờ hoạt động
              </legend>
              {days.map(([key, label]) => (
                <Label key={key} className="block text-sm">
                  {label}
                  <Input
                    placeholder="09:00-18:00 hoặc Đóng cửa"
                    className="mt-1 w-full"
                    value={studio.openingHours?.[key] ?? ""}
                    onChange={(e) =>
                      setStudio({
                        ...studio,
                        openingHours: {
                          ...studio.openingHours,
                          [key]: e.target.value,
                        },
                      })
                    }
                  />
                </Label>
              ))}
            </fieldset>
            <Label className="block text-sm sm:col-span-2">
              Thời gian đệm giữa các lịch chụp (phút)
              <Input
                className="mt-1 w-full max-w-48"
                type="number"
                min={0}
                max={180}
                value={studio.bookingBufferMinutes}
                onChange={(event) =>
                  setStudio({
                    ...studio,
                    bookingBufferMinutes: Number(event.target.value),
                  })
                }
              />
            </Label>
            <Label className="block text-sm sm:col-span-2">
              Hạn gửi yêu cầu đổi lịch (giờ trước buổi chụp)
              <Input
                className="mt-1 w-full max-w-48"
                type="number"
                min={0}
                max={720}
                value={studio.rescheduleCutoffHours}
                onChange={(event) =>
                  setStudio({
                    ...studio,
                    rescheduleCutoffHours: Number(event.target.value),
                  })
                }
              />
              <span className="mt-1 block text-xs text-muted-foreground">
                0 nghĩa là có thể gửi yêu cầu trước giờ chụp. Giá trị này được
                lưu vào từng đơn khi đặt.
              </span>
            </Label>
            <fieldset className="space-y-3 sm:col-span-2">
              <legend className="mb-1 text-sm font-medium">
                Mức hoàn cọc khi khách hủy
              </legend>
              <p className="text-xs text-muted-foreground">
                Mỗi mốc: hủy trước ít nhất N giờ thì hoàn X% tiền cọc; phần còn
                lại là phí hủy. Khoản trả thêm ngoài cọc luôn được hoàn đủ,
                studio hủy luôn hoàn 100%. Đơn cũ giữ mức đã lưu khi đặt.
              </p>
              {tiers.map((tier, index) => (
                <div key={index} className="flex flex-wrap items-end gap-3">
                  <Label className="block text-sm">
                    Trước ít nhất (giờ)
                    <Input
                      type="number"
                      min={0}
                      max={1440}
                      className="mt-1 w-32"
                      value={tier.minHoursBefore}
                      onChange={(event) =>
                        setTiers(
                          tiers.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  minHoursBefore: Number(event.target.value),
                                }
                              : item,
                          ),
                        )
                      }
                    />
                  </Label>
                  <Label className="block text-sm">
                    Hoàn (% cọc)
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      className="mt-1 w-28"
                      value={tier.refundPercent}
                      onChange={(event) =>
                        setTiers(
                          tiers.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  refundPercent: Number(event.target.value),
                                }
                              : item,
                          ),
                        )
                      }
                    />
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={tiers.length <= 1}
                    onClick={() =>
                      setTiers(tiers.filter((_, i) => i !== index))
                    }
                  >
                    Xóa
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                disabled={tiers.length >= 6}
                onClick={() =>
                  setTiers([...tiers, { minHoursBefore: 0, refundPercent: 0 }])
                }
              >
                Thêm mốc
              </Button>
              {tiers.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-muted-foreground">
                  {describeTiers(tiers).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </fieldset>
            <div className="space-y-3 sm:col-span-2">
              <AdminMessage error={error} success={success} />
              <Button disabled={saving}>
                {saving ? "Đang lưu…" : "Lưu thay đổi"}
              </Button>
            </div>
          </form>
        )}
        {!studio && <AdminMessage error={error} />}
      </Card>
    </div>
  );
}
