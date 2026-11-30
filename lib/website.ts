import type { ServicePackage, Studio } from "@/lib/types";
import type { Article } from "@/lib/articles";
import type { PublicReview } from "@/lib/aftercare";

export type Cta = { label: string; href: string };
export type Source = { mode: "auto" | "manual"; ids: string[] } | null;
export type Heading = {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
};
type Base<T extends string, C, V extends string> = {
  id: string;
  type: T;
  schemaVersion: 1;
  variant: V;
  position: number;
  visible: boolean;
  config: C;
  source: Source;
  createdAt: string;
  updatedAt: string;
};
export type WebsiteSection =
  | Base<
      "hero",
      {
        eyebrow: string;
        titleLines: string[];
        accent: string;
        description: string;
        backgroundImage: string;
        decorations: { image: string; alt: string }[];
        primaryCta: Cta;
        secondaryCta: Cta;
        overlay: "soft" | "warm";
      },
      "editorial"
    >
  | Base<
      "highlights",
      { eyebrow: string; items: { title: string; description: string }[] },
      "steps"
    >
  | Base<
      "banner",
      {
        eyebrow: string;
        title: string;
        accent: string;
        description: string;
        image: string;
        imageAlt: string;
        collageImages: string[];
        cta: Cta;
        meta: string;
        imageSide: "left" | "right";
        background: "deep" | "cream";
      },
      "editorial"
    >
  | Base<"services", Heading & { limit: number; cta: Cta }, "cards">
  | Base<
      "gallery",
      Heading & { limit: number; cta: Cta; imageRefs: string[] },
      "grid" | "masonry"
    >
  | Base<
      "commitments",
      Heading & { items: { title: string; description: string; cta: Cta }[] },
      "numbered"
    >
  | Base<
      "pricing",
      Heading & { featuredPackageId: string | null; ctaLabel: string },
      "tiers"
    >
  | Base<"reviews", Heading & { limit: number }, "cards">
  | Base<"stories", Heading & { limit: number }, "cards">
  | Base<
      "contact",
      Heading & {
        visitEyebrow: string;
        visitTitle: string;
        areasEyebrow: string;
        areasTitle: string;
        areasDescription: string;
        bookingCta: Cta;
        servicesCta: Cta;
      },
      "studio"
    >
  | Base<
      "finalCta",
      {
        eyebrow: string;
        title: string;
        accent: string;
        description: string;
        primaryCta: Cta;
        secondaryCta: Cta;
      },
      "band"
    >;
export type WebsiteSnapshot = {
  schemaVersion: 1;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string | null;
    canonicalUrl: string | null;
    indexable: boolean;
  };
  sections: WebsiteSection[];
};
export type WebsiteGlobal = {
  studio: Studio | null;
  navigation: Cta[];
  footerLinks: { explore: Cta[]; policies: Cta[]; social: Cta[] };
  footerTagline: string;
  footerNote: string;
  studioName: string;
  logoUrl: string;
  logoMediaId: string | null;
  resolvedLogoUrl: string;
  introduction: string;
  address: string;
  contactEmail: string;
  contactPhone: string;
};
export type WebsitePortfolio = {
  id: string;
  slug: string;
  title: string;
  photos: { id: string; alt: string | null; url: string }[];
};
export type WebsiteData = {
  packages: ServicePackage[];
  portfolios: WebsitePortfolio[];
  articles: Article[];
  reviews: PublicReview[];
  studio: Studio | null;
};
export type WebsitePayload = {
  slug: string;
  title: string;
  version: number;
  snapshot: WebsiteSnapshot;
  data: WebsiteData;
  mediaUrls: Record<string, string>;
  global: WebsiteGlobal;
};
export type WebsiteDraft = {
  slug: string;
  title: string;
  version: number;
  publishedVersion: number;
  snapshot: WebsiteSnapshot;
  mediaUrls: Record<string, string>;
};
export type SectionMetadata = {
  type: WebsiteSection["type"];
  label: string;
  repeatable: boolean;
  defaultSection: WebsiteSection;
};
export const emptyData: WebsiteData = {
  packages: [],
  portfolios: [],
  articles: [],
  reviews: [],
  studio: null,
};
export function selectSource<T extends { id: string }>(
  items: T[],
  source: Source,
  limit: number,
): T[] {
  if (source?.mode !== "manual") return items.slice(0, limit);
  const byId = new Map(items.map((item) => [item.id, item]));
  return source.ids
    .map((id) => byId.get(id))
    .filter((item): item is T => Boolean(item))
    .slice(0, limit);
}
export const resolveImage = (ref: string, mediaUrls: Record<string, string>) =>
  mediaUrls[ref] || ref;
