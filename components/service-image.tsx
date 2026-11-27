import type { ServicePackage } from "@/lib/types";

export function ServiceImage({
  item,
  className = "",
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
    <div aria-hidden className={`absolute inset-0 bg-[#705a49] ${className}`} />
  );
}
