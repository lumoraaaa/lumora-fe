import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageDetail } from "@/components/package-detail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await params;
  return { title: "Gói chụp | Lumora Studio" };
}

async function DetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PackageDetail slug={slug} />;
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="lm-site lm-surface min-h-[65vh] flex-1 p-10 text-[#2f2117]/60">
          Đang tải gói chụp…
        </main>
      }
    >
      <DetailContent params={params} />
    </Suspense>
  );
}
