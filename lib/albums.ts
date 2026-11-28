import type { ShootStatus } from "@/lib/shoots";

export type CustomerAlbum = {
  id: string;
  code: string | null;
  status: ShootStatus;
  packageNameSnapshot: string | null;
  startAt: string;
  deliveredAt: string | null;
  selectionSubmittedAt: string | null;
  photographer: { displayName: string };
  previewCount: number;
  finalCount: number;
  coverUrl: string | null;
};

export type CustomerAlbumPage = { rows: CustomerAlbum[]; total: number };

export function albumStatusText(album: Pick<CustomerAlbum, "status" | "selectionSubmittedAt">) {
  switch (album.status) {
    case "SHOT": return "Đang chuẩn bị ảnh preview";
    case "PHOTO_SELECTION": return album.selectionSubmittedAt
      ? "Đã gửi lựa chọn ảnh"
      : "Đến lượt bạn chọn ảnh";
    case "EDITING": return "Đang hậu kỳ";
    case "DELIVERED": return "Ảnh thành phẩm đã sẵn sàng";
    case "COMPLETED": return "Album đã hoàn tất";
    default: return "Đang cập nhật";
  }
}
