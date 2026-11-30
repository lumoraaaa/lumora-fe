import { api } from "@/lib/api";

export type MediaSource = "LIBRARY" | "PORTFOLIO" | "SHOOT" | "ARTICLE";

export type MediaItem = {
  id: string;
  source: MediaSource;
  sourceId: string | null;
  sourceTitle: string | null;
  ownerName: string;
  originalName: string;
  title: string;
  alt: string | null;
  kind: string | null;
  sizeBytes: number;
  contentType: string;
  createdAt: string;
  status: "PENDING" | "READY";
  url: string | null;
};

export type MediaList = {
  rows: MediaItem[];
  total: number;
  page: number;
  perPage: number;
};

export const mediaPath = (mode: "admin" | "staff") => `/${mode}/media`;

export function mediaSourceHref(item: MediaItem, mode: "admin" | "staff") {
  if (!item.sourceId) return null;
  if (item.source === "PORTFOLIO")
    return `/${mode}/portfolio/${item.sourceId}/edit`;
  if (item.source === "SHOOT") return `/${mode}/bookings/${item.sourceId}`;
  if (item.source === "ARTICLE" && mode === "admin")
    return `/admin/articles/${item.sourceId}/edit`;
  return null;
}

export async function uploadMedia(file: File, mode: "admin" | "staff") {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
      file.type,
    ) ||
    file.size < 1 ||
    file.size > 10 * 1024 * 1024
  )
    throw new Error("Chỉ nhận JPEG, PNG, WebP hoặc AVIF tối đa 10 MB.");
  const path = mediaPath(mode);
  const session = await api<{ id: string; uploadUrl: string }>(
    `${path}/upload-url`,
    {
      method: "POST",
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      }),
    },
  );
  const response = await fetch(session.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!response.ok) throw new Error(`Không tải được ${file.name} lên kho ảnh.`);
  await api(`${path}/${session.id}/complete`, { method: "POST" });
  return session.id;
}
