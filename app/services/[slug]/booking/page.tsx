import { redirect } from "next/navigation";
import { Suspense } from "react";

async function RedirectToPackage({
  params,
}: PageProps<"/services/[slug]/booking">) {
  const { slug } = await params;
  return redirect(`/services/${encodeURIComponent(slug)}`);
}

export default function LegacyServiceBookingPage(
  props: PageProps<"/services/[slug]/booking">,
) {
  return (
    <Suspense fallback={null}>
      <RedirectToPackage {...props} />
    </Suspense>
  );
}
