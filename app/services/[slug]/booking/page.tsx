import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ServiceBookingForm } from "@/components/service-booking-form";
import { getServiceTemplate } from "@/lib/service-template-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceTemplate(slug);
  return {
    title: service
      ? `Đặt lịch ${service.title} | Lumora Studio`
      : "Đặt lịch | Lumora Studio",
  };
}

async function BookingContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const service = getServiceTemplate(slug);
  if (!service) notFound();
  const parsedPlan = Number(query.plan ?? 0);
  const initialPlan =
    Number.isInteger(parsedPlan) &&
    parsedPlan >= 0 &&
    parsedPlan < service.plans.length
      ? parsedPlan
      : 0;
  return <ServiceBookingForm service={service} initialPlan={initialPlan} />;
}

export default function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ plan?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="lm-site lm-surface min-h-[65vh] flex-1 p-10 text-[#2f2117]/60">
          Đang mở form đặt lịch…
        </main>
      }
    >
      <BookingContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
