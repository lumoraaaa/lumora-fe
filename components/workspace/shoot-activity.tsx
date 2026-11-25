"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRightLeft,
  CheckSquare,
  FileText,
  History,
  ImageMinus,
  ImageUp,
  MousePointerClick,
  PencilLine,
  ThumbsUp,
  UserRoundCog,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { shootLabels, type ShootStatus } from "@/lib/shoots";
import {
  errorMessage,
  formatDate,
  formatTime,
  workspaceApi,
  type ActivityEntry,
} from "@/lib/workspace";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";

const icons: Record<string, LucideIcon> = {
  BRIEF_UPDATED: FileText,
  CHECKLIST_DONE: CheckSquare,
  PHOTOS_UPLOADED: ImageUp,
  PHOTO_REMOVED: ImageMinus,
  SELECTION_SUBMITTED: MousePointerClick,
  REVISION_REQUESTED: PencilLine,
  REVISION_RESOLVED: Wrench,
  DELIVERY_APPROVED: ThumbsUp,
  PHOTOGRAPHER_CHANGED: UserRoundCog,
};

export function ShootActivity({ id }: { id: string }) {
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    workspaceApi
      .activity(id)
      .then((value) => {
        setEntries(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được lịch sử hoạt động.")),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!entries) return <LoadingState variant="list" />;
  if (!entries.length)
    return (
      <StateBlock
        icon={History}
        title="Chưa có hoạt động"
        description="Mọi thay đổi trạng thái, ảnh và checklist sẽ được ghi lại ở đây."
      />
    );

  return (
    <ol className="relative space-y-5 border-l border-[#ded3bf] pl-6">
      {entries.map((entry) => {
        const Icon =
          entry.kind === "STATUS"
            ? ArrowRightLeft
            : (icons[entry.type] ?? History);
        const title =
          entry.kind === "STATUS"
            ? entry.fromStatus && entry.fromStatus !== entry.type
              ? `${shootLabels[entry.fromStatus]} → ${shootLabels[entry.type as ShootStatus]}`
              : entry.fromStatus === entry.type
                ? "Cập nhật buổi chụp"
                : `Tạo buổi chụp · ${shootLabels[entry.type as ShootStatus]}`
            : entry.message;
        return (
          <li key={`${entry.kind}-${entry.id}`} className="relative">
            <span className="absolute -left-[37px] grid size-7 place-items-center rounded-full border border-[#ded3bf] bg-[#fffaf0] text-[#8e6126]">
              <Icon className="size-3.5" aria-hidden />
            </span>
            <p className="text-sm font-medium">{title}</p>
            {entry.kind === "STATUS" && entry.message && (
              <p className="mt-0.5 text-sm text-muted-foreground">
                {entry.message}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {entry.actor ? `${entry.actor.name} · ` : ""}
              {formatDate(entry.createdAt)} {formatTime(entry.createdAt)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
