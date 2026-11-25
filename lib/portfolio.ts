import { api } from "@/lib/api";

export type PortfolioStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "HIDDEN";
export const portfolioStatusLabels: Record<PortfolioStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_REVIEW: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Cần chỉnh sửa",
  HIDDEN: "Đã ẩn",
};
export type PortfolioPhoto = {
  id: string;
  originalName: string;
  alt: string | null;
  sortOrder: number;
  status: "PENDING" | "READY";
  url?: string;
};
export type Portfolio = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: PortfolioStatus;
  sortOrder: number;
  photographerId: string | null;
  photographer: { id: string; displayName: string } | null;
  photos: PortfolioPhoto[];
  photoCount?: number;
  coverPhotoId: string | null;
  reviewNote?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
};
export type PortfolioList = {
  rows: Portfolio[];
  total: number;
  page: number;
  perPage: number;
};

export const portfolioPath = (mode: "admin" | "staff") => `/${mode}/portfolios`;
export const portfolioPage = (mode: "admin" | "staff") => `/${mode}/portfolio`;

export function listPortfolios(
  mode: "admin" | "staff",
  query: URLSearchParams,
) {
  return api<PortfolioList>(`${portfolioPath(mode)}?${query}`);
}

export async function uploadPortfolioPhoto(
  mode: "admin" | "staff",
  id: string,
  file: File,
) {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
      file.type,
    ) ||
    file.size < 1 ||
    file.size > 10 * 1024 * 1024
  ) {
    throw new Error("Chỉ nhận JPEG, PNG, WebP hoặc AVIF tối đa 10 MB.");
  }
  const path = `${portfolioPath(mode)}/${id}/photos`;
  const start = await api<{ photoId: string; uploadUrl: string }>(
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
  const response = await fetch(start.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!response.ok) throw new Error("Không tải được ảnh lên kho lưu trữ.");
  await api(`${path}/${start.photoId}/complete`, { method: "POST" });
}
