import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageDetail } from "@/components/package-detail";
import { ServiceTemplatePage } from "@/components/service-template-page";
import { getServiceTemplate } from "@/lib/service-template-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceTemplate(slug);
  return service
    ? {
        title: `${service.title} | Lumora Studio`,
        description: service.summary,
      }
    : { title: "Gói chụp | Lumora Studio" };
}

async function DetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServiceTemplate(slug);
  if (service) return <ServiceTemplatePage service={service} />;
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
