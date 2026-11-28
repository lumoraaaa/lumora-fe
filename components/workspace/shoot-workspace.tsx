"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Clock3,
  MapPin,
  Package,
  Save,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { shootLabels, type ShootStatus } from "@/lib/shoots";
import {
  errorMessage,
  formatDate,
  formatTime,
  workspaceApi,
  type WorkspaceMode,
  type WorkspaceOverview,
} from "@/lib/workspace";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { ShootActivity } from "@/components/workspace/shoot-activity";
import { ShootChecklist } from "@/components/workspace/shoot-checklist";
import { ShootMessages } from "@/components/workspace/shoot-messages";
import { ShootPhotos } from "@/components/workspace/shoot-photos";
import { BookingPaymentQr } from "@/components/booking-payment-qr";
import {
  DeadlineBadge,
  ErrorState,
  LoadingState,
  StatusBadge,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const steps: { key: string; label: string; statuses: ShootStatus[] }[] = [
  { key: "ready", label: "Lên lịch", statuses: ["ASSIGNED", "CONFIRMED"] },
  { key: "shoot", label: "Chụp", statuses: ["IN_PROGRESS"] },
  { key: "select", label: "Chọn ảnh", statuses: ["SHOT", "PHOTO_SELECTION"] },
  { key: "edit", label: "Hậu kỳ", statuses: ["EDITING"] },
  { key: "deliver", label: "Bàn giao", statuses: ["DELIVERED"] },
  { key: "done", label: "Hoàn tất", statuses: ["COMPLETED"] },
];

export function StatusStepper({ status }: { status: ShootStatus }) {
  const index = steps.findIndex((step) => step.statuses.includes(status));
  if (index < 0) return null;
  return (
    <ol
      aria-label="Tiến trình buổi chụp"
      className="grid grid-cols-6 gap-1.5 text-[11px] font-medium sm:text-xs"
    >
      {steps.map((step, i) => (
        <li
          key={step.key}
          aria-current={i === index ? "step" : undefined}
          className="min-w-0"
        >
          <span
            className={cn(
              "block h-1.5 rounded-full",
              i < index
                ? "bg-[#8e6126]"
                : i === index
                  ? "bg-[#ba9e69]"
                  : "bg-[#ded3bf]",
            )}
          />
          <span
            className={cn(
              "mt-1.5 block truncate",
              i === index ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {i < index && (
              <Check className="mr-0.5 inline size-3" aria-hidden />
            )}
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function BriefEditor({
  overview,
  onSaved,
}: {
  overview: WorkspaceOverview;
  onSaved: () => void;
}) {
  const [brief, setBrief] = useState(overview.brief ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = brief !== (overview.brief ?? "");
  if (!overview.permissions.editBrief)
    return (
      <p className="whitespace-pre-wrap text-sm">
        {overview.brief || (
          <span className="text-muted-foreground">Chưa có brief.</span>
        )}
      </p>
    );
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
          await workspaceApi.updateBrief(overview.id, brief);
          toast.success("Đã lưu brief.");
          onSaved();
        } catch (cause) {
          toast.error(errorMessage(cause, "Không lưu được brief."));
        } finally {
          setSaving(false);
        }
      }}
      className="space-y-3"
    >
      <Label htmlFor="brief" className="sr-only">
        Brief buổi chụp
      </Label>
      <Textarea
        id="brief"
        value={brief}
        onChange={(event) => setBrief(event.target.value)}
        maxLength={5000}
        rows={7}
        placeholder="Ý tưởng, moodboard, danh sách khung hình bắt buộc, lưu ý về trang phục và địa điểm…"
        className="bg-[#fffdf8]"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          {brief.length}/5000 ký tự
        </span>
        <Button type="submit" size="sm" disabled={!dirty || saving}>
          <Save className="size-4" /> {saving ? "Đang lưu…" : "Lưu brief"}
        </Button>
      </div>
    </form>
  );
}

function OverviewPanel({
  overview,
  mode,
  onChanged,
}: {
  overview: WorkspaceOverview;
  mode: WorkspaceMode;
  onChanged: () => void;
}) {
  const { counts } = overview;
  const details: [string, string, typeof UserRound][] = [
    ["Khách hàng", overview.customerName, UserRound],
    [
      "Thời gian",
      `${formatDate(overview.startAt)} · ${formatTime(overview.startAt)}–${formatTime(overview.endAt)}`,
      CalendarClock,
    ],
    ["Địa điểm", overview.location, MapPin],
    ["Gói chụp", overview.packageName ?? "Buổi chụp riêng", Package],
    [
      "Hạn bàn giao",
      overview.deliveryDueAt
        ? `${formatDate(overview.deliveryDueAt)}${overview.deliveryDays ? ` (${overview.deliveryDays} ngày sau buổi chụp)` : ""}`
        : "Chưa đặt",
      Clock3,
    ],
  ];
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Brief buổi chụp</CardTitle>
            <CardDescription>
              Ghi chú chung cho cả đội; khách hàng cũng xem được.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BriefEditor
              key={overview.brief ?? ""}
              overview={overview}
              onSaved={onChanged}
            />
          </CardContent>
        </Card>
        {overview.note && (
          <Card>
            <CardHeader>
              <CardTitle>Yêu cầu của khách khi đặt lịch</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm">{overview.note}</p>
            </CardContent>
          </Card>
        )}
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              {details.map(([label, value, Icon]) => (
                <div key={label} className="flex gap-3">
                  <Icon
                    className="mt-0.5 size-4 shrink-0 text-[#ba9e69]"
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="break-words font-medium">{value}</dd>
                  </div>
                </div>
              ))}
              {mode !== "customer" && overview.customerEmail && (
                <div className="pl-7">
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="break-all font-medium">
                    <a
                      href={`mailto:${overview.customerEmail}`}
                      className="hover:text-[#8e6126]"
                    >
                      {overview.customerEmail}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tiến độ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {counts.checklistTotal > 0 && (
              <div>
                <div className="mb-1 flex justify-between">
                  <span>Checklist</span>
                  <span className="tabular-nums">
                    {counts.checklistDone}/{counts.checklistTotal}
                  </span>
                </div>
                <Progress
                  value={(counts.checklistDone / counts.checklistTotal) * 100}
                  aria-label="Tiến độ checklist"
                />
              </div>
            )}
            <dl className="grid grid-cols-2 gap-3">
              {[
                ["Ảnh preview", counts.previews],
                [
                  "Khách đã chọn",
                  overview.selectionLimit
                    ? `${counts.selected}/${overview.selectionLimit}`
                    : counts.selected,
                ],
                ["Ảnh thành phẩm", counts.finals],
                ["Cần chỉnh sửa", counts.openRevisions],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#ded3bf] bg-[#fffaf0] p-3"
                >
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/**
 * Tabbed project workspace shared by the photographer, the studio admin and
 * the customer. Tabs a viewer may not use are not rendered at all.
 */
export function WorkspaceTabs({
  overview,
  mode,
  onChanged,
}: {
  overview: WorkspaceOverview;
  mode: WorkspaceMode;
  onChanged: () => void;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const staffLike = mode !== "customer";
  const tabs = [
    ...(staffLike ? [["overview", "Tổng quan"]] : []),
    [
      "photos",
      `Ảnh${overview.counts.previews + overview.counts.finals ? ` (${overview.counts.previews + overview.counts.finals})` : ""}`,
    ],
    [
      "messages",
      `Tin nhắn${overview.counts.messages ? ` (${overview.counts.messages})` : ""}`,
    ],
    ...(overview.permissions.manageChecklist
      ? [
          [
            "checklist",
            `Checklist${overview.counts.checklistTotal ? ` ${overview.counts.checklistDone}/${overview.counts.checklistTotal}` : ""}`,
          ],
        ]
      : []),
    ...(overview.permissions.viewActivity ? [["activity", "Hoạt động"]] : []),
  ] as [string, string][];
  const requested = params.get("tab");
  const tab = tabs.some(([key]) => key === requested) ? requested! : tabs[0][0];

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        const next = new URLSearchParams(params.toString());
        next.set("tab", value);
        router.replace(`${pathname}?${next.toString()}`, { scroll: false });
      }}
      className="gap-5"
    >
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <TabsList className="h-11 rounded-full bg-[#f3ecdc] p-1">
          {tabs.map(([key, label]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="rounded-full px-4 data-[state=active]:bg-[#fffaf0]"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {staffLike && (
        <TabsContent value="overview">
          <OverviewPanel
            overview={overview}
            mode={mode}
            onChanged={onChanged}
          />
        </TabsContent>
      )}
      <TabsContent value="photos">
        <ShootPhotos overview={overview} mode={mode} onChanged={onChanged} />
      </TabsContent>
      <TabsContent value="messages">
        <ShootMessages overview={overview} />
      </TabsContent>
      {overview.permissions.manageChecklist && (
        <TabsContent value="checklist">
          <ShootChecklist id={overview.id} onChanged={onChanged} />
        </TabsContent>
      )}
      {overview.permissions.viewActivity && (
        <TabsContent value="activity">
          <ShootActivity key={overview.status} id={overview.id} />
        </TabsContent>
      )}
    </Tabs>
  );
}

type NextStep = {
  status: ShootStatus;
  label: string;
  description: string;
  disabled?: string;
};

function nextSteps(overview: WorkspaceOverview): NextStep[] {
  const { status, counts } = overview;
  const minutesToStart =
    (new Date(overview.startAt).getTime() - Date.now()) / 60_000;
  switch (status) {
    case "ASSIGNED":
    case "CONFIRMED":
      return [
        {
          status: "IN_PROGRESS",
          label: "Bắt đầu chụp",
          description: "Ghi nhận buổi chụp đã bắt đầu.",
          disabled:
            minutesToStart > 120
              ? "Mở trong vòng 2 giờ trước giờ hẹn"
              : undefined,
        },
      ];
    case "IN_PROGRESS":
      return [
        {
          status: "SHOT",
          label: "Đã chụp xong",
          description: "Kết thúc buổi chụp để bắt đầu lọc và tải ảnh preview.",
        },
      ];
    case "SHOT":
      return [
        {
          status: "PHOTO_SELECTION",
          label: "Gửi khách chọn ảnh",
          description:
            "Khách hàng sẽ nhận thông báo và email để chọn ảnh hậu kỳ.",
          disabled: counts.previews
            ? undefined
            : "Cần tải ít nhất 1 ảnh preview",
        },
        {
          status: "EDITING",
          label: "Bỏ qua bước chọn",
          description:
            "Chuyển thẳng sang hậu kỳ khi gói không cần khách chọn ảnh.",
        },
      ];
    case "PHOTO_SELECTION":
      return [
        {
          status: "EDITING",
          label: "Bắt đầu hậu kỳ",
          description: "Hậu kỳ các ảnh khách đã chọn.",
          disabled: overview.selectionSubmittedAt
            ? undefined
            : "Đang chờ khách gửi lựa chọn",
        },
      ];
    case "EDITING":
      return [
        {
          status: "DELIVERED",
          label: "Bàn giao ảnh",
          description:
            "Khách hàng sẽ nhận thông báo và email để xem, yêu cầu sửa hoặc duyệt ảnh.",
          disabled: counts.openRevisions
            ? `Còn ${counts.openRevisions} ảnh cần xử lý chỉnh sửa`
            : counts.finals
              ? undefined
              : "Cần tải ít nhất 1 ảnh thành phẩm",
        },
      ];
    default:
      return [];
  }
}

/** Full project workspace page for the assigned photographer. */
export function StaffShootWorkspace({ id }: { id: string }) {
  const [overview, setOverview] = useState<WorkspaceOverview | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<NextStep | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    workspaceApi
      .overview(id)
      .then((value) => {
        setOverview(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được buổi chụp.")),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function transition(step: NextStep) {
    setBusy(true);
    try {
      await api(`/staff/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: step.status }),
      });
      toast.success(`Đã chuyển sang “${shootLabels[step.status]}”.`);
      setPending(null);
      load();
    } catch (cause) {
      toast.error(errorMessage(cause, "Không chuyển được trạng thái."));
    } finally {
      setBusy(false);
    }
  }

  if (error)
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/staff/bookings">
            <ArrowLeft className="size-4" /> Buổi chụp
          </Link>
        </Button>
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  if (!overview) return <LoadingState />;

  const steps = nextSteps(overview);
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/staff/bookings">
          <ArrowLeft className="size-4" /> Buổi chụp
        </Link>
      </Button>
      <header className="space-y-5 rounded-[24px] border border-[#ded3bf] bg-[#fffaf0] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={overview.status} />
              <DeadlineBadge
                deliveryDueAt={overview.deliveryDueAt}
                status={overview.status}
              />
              {overview.code && (
                <span className="text-xs font-medium text-muted-foreground">
                  {overview.code}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl">
              {overview.customerName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDate(overview.startAt)} · {formatTime(overview.startAt)}–
              {formatTime(overview.endAt)} · {overview.location}
            </p>
          </div>
          {steps.length > 0 && (
            <div className="flex flex-col items-stretch gap-2 sm:flex-row lg:flex-col lg:items-end">
              {steps.map((step, index) => (
                <div key={step.status} className="text-right">
                  <Button
                    variant={index === 0 ? "default" : "outline"}
                    disabled={Boolean(step.disabled) || busy}
                    onClick={() => setPending(step)}
                    className="w-full sm:w-auto"
                  >
                    {step.label}
                  </Button>
                  {step.disabled && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {step.disabled}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <StatusStepper status={overview.status} />
      </header>

      {(["SHOT", "PHOTO_SELECTION", "EDITING", "DELIVERED", "COMPLETED"].includes(overview.status)) && (
        <BookingPaymentQr bookingId={id} mode="staff" status={overview.status} />
      )}

      <WorkspaceTabs overview={overview} mode="staff" onChanged={load} />

      <AdminConfirmAction
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        busy={busy}
        title={pending?.label ?? ""}
        description={pending?.description ?? ""}
        confirmLabel={pending?.label ?? "Xác nhận"}
        onConfirm={() => pending && void transition(pending)}
      />
    </div>
  );
}
