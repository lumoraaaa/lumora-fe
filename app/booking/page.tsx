import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingExperience } from "@/components/booking-experience";
import { getServiceTemplate } from "@/lib/service-template-data";

export const metadata: Metadata = {
  title: "Đặt lịch chụp | Lumora Studio",
  description:
    "Chọn dịch vụ, gói chụp, địa điểm và khung giờ tại Lumora Studio.",
};

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; plan?: string }>;
}) {
  const query = await searchParams;
  const service = query.service ? getServiceTemplate(query.service) : undefined;
  const parsedPlan = Number(query.plan);
  const initialPlan =
    service &&
    query.plan !== undefined &&
    Number.isInteger(parsedPlan) &&
    parsedPlan >= 0 &&
    parsedPlan < service.plans.length
      ? parsedPlan
      : null;

  return (
    <BookingExperience
      initialServiceSlug={
        service?.group === "digital" ? undefined : service?.slug
      }
      initialPlanIndex={initialPlan}
    />
  );
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; plan?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-[70vh] bg-[#090b12] px-5 py-20 text-center text-white/60">
          Đang mở trang đặt lịch…
        </main>
      }
    >
      <BookingContent searchParams={searchParams} />
    </Suspense>
  );
}
