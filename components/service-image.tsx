import Image from "next/image";
import type { ServicePackage } from "@/lib/types";

const categoryImages: Record<string, string> = {
  "chan-dung": "/landing/hero.jpg",
  "gia-dinh": "/landing/family.jpg",
  "su-kien": "/landing/editorial.jpg",
};

export function ServiceImage({
  item,
  className = "",
  sizes = "100vw",
  priority = false,
}: {
  item: ServicePackage;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const cover = item.coverImageUrl?.trim();
  const validCover =
    cover && (/^https?:\/\//i.test(cover) || cover.startsWith("/"));

  if (validCover) {
    return (
      <div
        role="img"
        aria-label={`Ảnh minh họa gói ${item.name}`}
        className={`absolute inset-0 bg-cover bg-center ${className}`}
        style={{ backgroundImage: `url(${JSON.stringify(cover)})` }}
      />
    );
  }

  return (
    <Image
      src={categoryImages[item.category.slug] ?? "/landing/editorial.jpg"}
      alt={`Ảnh minh họa gói ${item.name}`}
      fill
      preload={priority}
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}
