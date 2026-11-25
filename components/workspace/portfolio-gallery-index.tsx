"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ImageOff, Images, Plus } from "lucide-react";
import {
  listPortfolios,
  portfolioStatusLabels,
  type Portfolio,
  type PortfolioStatus,
} from "@/lib/portfolio";
import { errorMessage, formatDate } from "@/lib/workspace";
import {
  ErrorState,
  LoadingState,
  StateBlock,
  WorkspaceHeader,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const tone: Record<PortfolioStatus, string> = {
  DRAFT: "border-[#ded3bf] bg-[#fffaf0] text-[#7d6b5c]",
  PENDING_REVIEW: "border-[#f1cf9b] bg-[#fff1dc] text-[#8a4b08]",
  APPROVED: "border-[#bfdccb] bg-[#e8f4ee] text-[#21613f]",
  REJECTED: "border-[#efc5c0] bg-[#fbeceb] text-[#9b2c22]",
  HIDDEN: "border-[#ddd6cb] bg-[#f1efeb] text-[#7d7366]",
};

export function PortfolioStatusBadge({ status }: { status: PortfolioStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tone[status],
      )}
    >
      {portfolioStatusLabels[status]}
    </span>
  );
}

/** Photographer's own portfolio sets as a visual gallery grid. */
export function PortfolioGalleryIndex() {
  const [status, setStatus] = useState<PortfolioStatus | "">("");
  const [rows, setRows] = useState<Portfolio[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    const query = new URLSearchParams({
      perPage: "50",
      sort: "createdAt",
      order: "desc",
    });
    if (status) query.set("status", status);
    listPortfolios("staff", query)
      .then((value) => {
        setRows(value.rows);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được portfolio.")),
      );
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        eyebrow="Portfolio"
        title="Bộ ảnh của tôi"
        description="Gửi duyệt để bộ ảnh xuất hiện trên trang Portfolio của Lumora. Chỉnh sửa bộ ảnh đã duyệt sẽ đưa nó về bản nháp."
        actions={
          <Button asChild>
            <Link href="/staff/portfolio/new">
              <Plus className="size-4" /> Tạo bộ ảnh
            </Link>
          </Button>
        }
      />
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Lọc theo trạng thái"
      >
        {(
          [
            "",
            "DRAFT",
            "PENDING_REVIEW",
            "APPROVED",
            "REJECTED",
            "HIDDEN",
          ] as const
        ).map((value) => (
          <button
            key={value || "all"}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setRows(null);
              setStatus(value);
            }}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm",
              status === value
                ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                : "border-[#ded3bf] bg-[#fffaf0]",
            )}
          >
            {value ? portfolioStatusLabels[value] : "Tất cả"}
          </button>
        ))}
      </div>
      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : rows === null ? (
        <LoadingState variant="cards" />
      ) : rows.length === 0 ? (
        <StateBlock
          icon={Images}
          title={
            status ? "Không có bộ ảnh ở trạng thái này" : "Chưa có bộ ảnh nào"
          }
          description="Tạo bộ ảnh, tải ảnh lên, chọn ảnh bìa rồi gửi studio duyệt."
          action={
            !status && (
              <Button asChild>
                <Link href="/staff/portfolio/new">Tạo bộ ảnh đầu tiên</Link>
              </Button>
            )
          }
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((item) => {
            const cover = item.photos[0];
            return (
              <li key={item.id}>
                <Link
                  href={`/staff/portfolio/${item.id}/edit`}
                  className="group block overflow-hidden rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] transition hover:-translate-y-0.5 hover:shadow-[0_24px_40px_-30px_rgba(47,33,23,.6)]"
                >
                  <div className="relative aspect-[4/3] bg-[#f3ecdc]">
                    {cover?.url ? (
                      <Image
                        src={cover.url}
                        alt={cover.alt ?? item.title}
                        fill
                        unoptimized
                        sizes="(min-width:1280px) 33vw, (min-width:640px) 50vw, 100vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-muted-foreground">
                        <ImageOff className="size-8" aria-hidden />
                      </span>
                    )}
                    <span className="absolute left-3 top-3">
                      <PortfolioStatusBadge status={item.status} />
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold leading-tight">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.photoCount ?? 0} ảnh · tạo{" "}
                      {formatDate(item.createdAt)}
                    </p>
                    {item.status === "REJECTED" && item.reviewNote && (
                      <p className="mt-2 line-clamp-2 rounded-lg bg-[#fbeceb] p-2 text-xs text-[#9b2c22]">
                        {item.reviewNote}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
