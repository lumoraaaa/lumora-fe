"use client";

import { useEffect, useState } from "react";
import { CalendarClock, ContactRound, FileText, Store } from "lucide-react";
import { api } from "@/lib/api";
import type { Studio } from "@/lib/types";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

type SettingsTab = "profile" | "contact" | "schedule" | "policy";

const sections = [
  { value: "profile", label: "Hồ sơ studio", icon: Store },
  { value: "contact", label: "Liên hệ", icon: ContactRound },
  { value: "schedule", label: "Lịch hoạt động", icon: CalendarClock },
  { value: "policy", label: "Chính sách", icon: FileText },
] as const;
const days = [
  ["monday", "Thứ hai"],
  ["tuesday", "Thứ ba"],
  ["wednesday", "Thứ tư"],
  ["thursday", "Thứ năm"],
  ["friday", "Thứ sáu"],
  ["saturday", "Thứ bảy"],
  ["sunday", "Chủ nhật"],
] as const;

function optional(value: string | null) {
  return value?.trim() || null;
}

function sectionPayload(studio: Studio, areas: string, tab: SettingsTab) {
  switch (tab) {
    case "profile":
      return {
        name: studio.name.trim(),
        tagline: optional(studio.tagline),
        introduction: optional(studio.introduction),
        logoUrl: optional(studio.logoUrl),
        bannerUrl: optional(studio.bannerUrl),
      };
    case "contact":
      return {
        address: optional(studio.address),
        contactEmail: optional(studio.contactEmail),
        contactPhone: optional(studio.contactPhone),
        serviceAreas: areas
          .split(",")
          .map((area) => area.trim())
          .filter(Boolean),
      };
    case "schedule":
      return {
        openingHours: studio.openingHours ?? {},
        bookingBufferMinutes: studio.bookingBufferMinutes,
      };
    case "policy":
      return {
        reschedulePolicy: optional(studio.reschedulePolicy),
        rescheduleCutoffHours: studio.rescheduleCutoffHours,
      };
  }
}

function mergeSavedSection(
  current: Studio,
  updated: Studio,
  tab: SettingsTab,
): Studio {
  switch (tab) {
    case "profile":
      return {
        ...current,
        name: updated.name,
        tagline: updated.tagline,
        introduction: updated.introduction,
        logoUrl: updated.logoUrl,
        bannerUrl: updated.bannerUrl,
      };
    case "contact":
      return {
        ...current,
        address: updated.address,
        contactEmail: updated.contactEmail,
        contactPhone: updated.contactPhone,
        serviceAreas: updated.serviceAreas,
      };
    case "schedule":
      return {
        ...current,
        openingHours: updated.openingHours,
        bookingBufferMinutes: updated.bookingBufferMinutes,
      };
    case "policy":
      return {
        ...current,
        reschedulePolicy: updated.reschedulePolicy,
        rescheduleCutoffHours: updated.rescheduleCutoffHours,
      };
  }
}

export default function SettingsPage() {
  const [studio, setStudio] = useState<Studio | null>(null);
  const [savedStudio, setSavedStudio] = useState<Studio | null>(null);
  const [areas, setAreas] = useState("");
  const [tab, setTab] = useState<SettingsTab>("profile");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<Studio>("/studio")
      .then((data) => {
        setStudio(data);
        setSavedStudio(data);
        setAreas(data.serviceAreas.join(", "));
      })
      .catch(() => setError("Không tải được thông tin studio."));
  }, []);

  const dirtySections =
    studio && savedStudio
      ? sections.filter(
          ({ value }) =>
            JSON.stringify(sectionPayload(studio, areas, value)) !==
            JSON.stringify(
              sectionPayload(
                savedStudio,
                savedStudio.serviceAreas.join(", "),
                value,
              ),
            ),
        )
      : [];
  const activeDirty = dirtySections.some(({ value }) => value === tab);

  useEffect(() => {
    if (dirtySections.length === 0) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtySections.length]);

  function updateStudio(patch: Partial<Studio>) {
    setStudio((current) => (current ? { ...current, ...patch } : current));
    setSuccess("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studio || !activeDirty || saving) return;
    const savingTab = tab;
    const payload = sectionPayload(studio, areas, savingTab);
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await api<Studio>("/admin/studio", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setSavedStudio(updated);
      setStudio((current) =>
        current ? mergeSavedSection(current, updated, savingTab) : updated,
      );
      if (savingTab === "contact") setAreas(updated.serviceAreas.join(", "));
      setSuccess("Đã lưu thay đổi.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu thay đổi.",
      );
    } finally {
      setSaving(false);
    }
  }

  const saveButton = (
    <Button
      type="submit"
      form={`studio-settings-${tab}`}
      disabled={!studio || !activeDirty || saving}
    >
      {saving ? "Đang lưu…" : "Lưu thay đổi"}
    </Button>
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Thông tin studio"
        description="Quản lý hồ sơ, liên hệ, lịch hoạt động và chính sách."
        actions={saveButton}
      />
      <div className="max-w-5xl space-y-4">
        {!studio && !error && (
          <Card className="p-6 text-sm text-muted-foreground">
            Đang tải thông tin studio…
          </Card>
        )}
        {!studio && <AdminMessage error={error} />}
        {studio && (
          <Tabs
            value={tab}
            onValueChange={(value) => {
              setTab(value as SettingsTab);
              setError("");
              setSuccess("");
            }}
            className="gap-5"
          >
            <div className="overflow-x-auto overflow-y-hidden border-b border-slate-200">
              <TabsList
                variant="line"
                className="h-11 w-max min-w-full justify-start gap-2 p-0"
              >
                {sections.map(({ value, label, icon: Icon }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    disabled={saving}
                    className="h-10 flex-none gap-2 px-3 text-sm"
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                    {dirtySections.some(
                      (section) => section.value === value,
                    ) && (
                      <span
                        className="size-1.5 rounded-full bg-amber-500"
                        aria-label="Có thay đổi chưa lưu"
                      />
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <AdminMessage error={error} success={success} />

            <TabsContent value="profile" className="mt-0">
              <form id="studio-settings-profile" onSubmit={save}>
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle>Hồ sơ studio</CardTitle>
                    <CardDescription>
                      Tên, thông điệp và hình ảnh hiển thị trên website.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="studio-name">Tên studio</Label>
                      <Input
                        id="studio-name"
                        required
                        minLength={2}
                        maxLength={100}
                        value={studio.name}
                        onChange={(event) =>
                          updateStudio({ name: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studio-tagline">Thông điệp</Label>
                      <Input
                        id="studio-tagline"
                        maxLength={200}
                        placeholder="Một câu ngắn giới thiệu studio"
                        value={studio.tagline ?? ""}
                        onChange={(event) =>
                          updateStudio({ tagline: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="studio-introduction">Giới thiệu</Label>
                      <Textarea
                        id="studio-introduction"
                        rows={4}
                        maxLength={5000}
                        placeholder="Điều gì khiến khách hàng chọn studio của bạn?"
                        value={studio.introduction ?? ""}
                        onChange={(event) =>
                          updateStudio({ introduction: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studio-logo">URL logo</Label>
                      <Input
                        id="studio-logo"
                        type="url"
                        placeholder="https://..."
                        value={studio.logoUrl ?? ""}
                        onChange={(event) =>
                          updateStudio({ logoUrl: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studio-banner">URL ảnh banner</Label>
                      <Input
                        id="studio-banner"
                        type="url"
                        placeholder="https://..."
                        value={studio.bannerUrl ?? ""}
                        onChange={(event) =>
                          updateStudio({ bannerUrl: event.target.value })
                        }
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end">{saveButton}</CardFooter>
                </Card>
              </form>
            </TabsContent>

            <TabsContent value="contact" className="mt-0">
              <form id="studio-settings-contact" onSubmit={save}>
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle>Liên hệ và khu vực phục vụ</CardTitle>
                    <CardDescription>
                      Thông tin khách hàng dùng để tìm và liên hệ studio.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="studio-address">Địa chỉ</Label>
                      <Input
                        id="studio-address"
                        maxLength={500}
                        placeholder="Địa chỉ studio"
                        value={studio.address ?? ""}
                        onChange={(event) =>
                          updateStudio({ address: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studio-email">Email liên hệ</Label>
                      <Input
                        id="studio-email"
                        type="email"
                        placeholder="hello@studio.vn"
                        value={studio.contactEmail ?? ""}
                        onChange={(event) =>
                          updateStudio({ contactEmail: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="studio-phone">Số điện thoại</Label>
                      <Input
                        id="studio-phone"
                        type="tel"
                        maxLength={30}
                        placeholder="Số hotline hoặc số tư vấn"
                        value={studio.contactPhone ?? ""}
                        onChange={(event) =>
                          updateStudio({ contactPhone: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label htmlFor="studio-areas">Khu vực phục vụ</Label>
                      <Input
                        id="studio-areas"
                        placeholder="TP. Hồ Chí Minh, Bình Dương, Đồng Nai"
                        value={areas}
                        onChange={(event) => {
                          setAreas(event.target.value);
                          setSuccess("");
                        }}
                      />
                      <p className="text-xs text-muted-foreground">
                        Phân tách các khu vực bằng dấu phẩy.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end">{saveButton}</CardFooter>
                </Card>
              </form>
            </TabsContent>

            <TabsContent value="schedule" className="mt-0">
              <form id="studio-settings-schedule" onSubmit={save}>
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle>Lịch hoạt động</CardTitle>
                    <CardDescription>
                      Giờ mở cửa và khoảng nghỉ giữa hai lịch chụp.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                      {days.map(([key, label]) => (
                        <div key={key} className="flex items-center gap-3">
                          <Label
                            htmlFor={`studio-hours-${key}`}
                            className="w-20 shrink-0"
                          >
                            {label}
                          </Label>
                          <Input
                            id={`studio-hours-${key}`}
                            placeholder="09:00-18:00 hoặc Đóng cửa"
                            value={studio.openingHours?.[key] ?? ""}
                            onChange={(event) =>
                              updateStudio({
                                openingHours: {
                                  ...studio.openingHours,
                                  [key]: event.target.value,
                                },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2 border-t border-slate-200 pt-5">
                      <Label htmlFor="studio-buffer">
                        Thời gian đệm giữa các lịch chụp
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="studio-buffer"
                          type="number"
                          min={0}
                          max={180}
                          required
                          className="w-28"
                          value={studio.bookingBufferMinutes}
                          onChange={(event) =>
                            updateStudio({
                              bookingBufferMinutes: Number(event.target.value),
                            })
                          }
                        />
                        <span className="text-sm text-muted-foreground">
                          phút
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Giữ khoảng trống để chuẩn bị studio trước lịch tiếp
                        theo.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end">{saveButton}</CardFooter>
                </Card>
              </form>
            </TabsContent>

            <TabsContent value="policy" className="mt-0">
              <form id="studio-settings-policy" onSubmit={save}>
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle>Chính sách đổi lịch</CardTitle>
                    <CardDescription>
                      Quy định hiển thị cho khách và hạn gửi yêu cầu đổi lịch.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="studio-reschedule-policy">
                        Nội dung chính sách
                      </Label>
                      <Textarea
                        id="studio-reschedule-policy"
                        rows={6}
                        maxLength={3000}
                        placeholder="Điều kiện, thời hạn và cách liên hệ để đổi lịch..."
                        value={studio.reschedulePolicy ?? ""}
                        onChange={(event) =>
                          updateStudio({ reschedulePolicy: event.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2 border-t border-slate-200 pt-5">
                      <Label htmlFor="studio-cutoff">
                        Hạn gửi yêu cầu trước buổi chụp
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="studio-cutoff"
                          type="number"
                          min={0}
                          max={720}
                          required
                          className="w-28"
                          value={studio.rescheduleCutoffHours}
                          onChange={(event) =>
                            updateStudio({
                              rescheduleCutoffHours: Number(event.target.value),
                            })
                          }
                        />
                        <span className="text-sm text-muted-foreground">
                          giờ
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        0 nghĩa là khách có thể gửi yêu cầu đến trước giờ chụp.
                        Giá trị được lưu vào từng đơn khi đặt.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-end">{saveButton}</CardFooter>
                </Card>
              </form>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
