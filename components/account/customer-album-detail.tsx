"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Camera, RefreshCw } from "lucide-react";
import { workspaceApi, formatDate, type WorkspaceOverview } from "@/lib/workspace";
import { albumStatusText } from "@/lib/albums";
import { AccountHeader, panelClass } from "@/components/account/account-ui";
import { ShootPhotos } from "@/components/workspace/shoot-photos";
import { ErrorState, LoadingState, StatusBadge } from "@/components/workspace/states";
import { Button } from "@/components/ui/button";

const albumStatuses = ["SHOT", "PHOTO_SELECTION", "EDITING", "DELIVERED", "COMPLETED"];

export function CustomerAlbumDetail({ id }: { id: string }) {
  const [overview, setOverview] = useState<WorkspaceOverview | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const refresh = useCallback(async () => {
    try {
      setOverview(await workspaceApi.overview(id));
      setVersion((value) => value + 1);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tải được album.");
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    // The account layout verifies the session; the API checks booking ownership.
    void workspaceApi.overview(id)
      .then((value) => { if (!controller.signal.aborted) setOverview(value); })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : "Không tải được album.");
      });
    return () => controller.abort();
  }, [id]);

  if (error) return <ErrorState message={error} onRetry={() => void refresh()} />;
  if (!overview) return <LoadingState variant="grid" />;
  if (!albumStatuses.includes(overview.status))
    return (
      <div className={panelClass}>
        <h1 className="text-xl font-semibold">Album chưa sẵn sàng</h1>
        <p className="mt-2 text-sm text-[#2f2117]/70">Ảnh sẽ xuất hiện sau khi buổi chụp kết thúc.</p>
        <Link href={`/account/bookings/${id}`} className="mt-4 inline-block text-sm font-medium text-[#8e6126] hover:underline">Xem lịch chụp →</Link>
      </div>
    );

  return (
    <div className="space-y-6">
      <Link href="/account/albums" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8e6126] hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Tất cả album
      </Link>
      <AccountHeader
        eyebrow={overview.code ?? "Album riêng"}
        title={overview.packageName ?? "Album buổi chụp"}
        description={albumStatusText({ status: overview.status, selectionSubmittedAt: overview.selectionSubmittedAt })}
        actions={<Button variant="outline" onClick={() => void refresh()}><RefreshCw className="size-4" /> Làm mới</Button>}
      />
      <div className={`${panelClass} flex flex-wrap items-center gap-x-6 gap-y-3 text-sm`}>
        <StatusBadge status={overview.status} />
        <span className="flex items-center gap-2 text-[#2f2117]/70"><CalendarDays className="size-4" aria-hidden /> {formatDate(overview.startAt)}</span>
        <span className="flex items-center gap-2 text-[#2f2117]/70"><Camera className="size-4" aria-hidden /> {overview.photographer.displayName}</span>
        <span className="text-[#2f2117]/70">
          {overview.counts.previews} preview
          {["DELIVERED", "COMPLETED"].includes(overview.status)
            ? ` · ${overview.counts.finals} thành phẩm`
            : overview.status === "EDITING" && overview.deliveredAt
              ? " · Đang xử lý yêu cầu chỉnh sửa"
              : " · Chờ bàn giao ảnh thành phẩm"}
        </span>
      </div>
      <section className={panelClass} aria-label="Ảnh trong album">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Ảnh của bạn</h2>
            <p className="mt-1 text-sm text-[#2f2117]/65">
              {overview.status === "PHOTO_SELECTION"
                ? "Chọn ảnh preview để nhiếp ảnh gia hậu kỳ."
                : overview.status === "DELIVERED" || overview.status === "COMPLETED"
                  ? "Xem, tải ảnh thành phẩm và gửi yêu cầu chỉnh sửa nếu cần."
                  : "Theo dõi ảnh preview và tiến độ bàn giao."}
            </p>
          </div>
          <Link href={`/account/bookings/${id}`} className="text-sm font-medium text-[#8e6126] hover:underline">Chi tiết buổi chụp →</Link>
        </div>
        <ShootPhotos key={version} overview={overview} mode="customer" onChanged={() => void refresh()} />
      </section>
    </div>
  );
}
