import { Suspense } from "react";
import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";
import { publishedHome } from "@/lib/website.server";

export async function generateMetadata(): Promise<Metadata> {
  const { snapshot, mediaUrls } = await publishedHome();
  const seo = snapshot.seo;
  return {
    title: seo.title,
    description: seo.description,
    robots: { index: seo.indexable, follow: seo.indexable },
    openGraph: {
      title: seo.ogTitle || seo.title,
      description: seo.ogDescription || seo.description,
      images: seo.ogImage ? [mediaUrls[seo.ogImage] ?? seo.ogImage] : undefined,
    },
    alternates: seo.canonicalUrl ? { canonical: seo.canonicalUrl } : undefined,
  };
}

async function HomeContent() {
  const page = await publishedHome();
  return <LandingPage page={page} />;
}

export default function Home() {
  return (
    <Suspense fallback={<main className="lm-site min-h-screen bg-[#f9f7f1]" />}>
      <HomeContent />
    </Suspense>
  );
}
