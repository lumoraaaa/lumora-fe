import { AdminReviewDetail } from "@/components/aftercare/admin-review-detail";

export const instant = false;
export default async function AdminReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminReviewDetail id={id} />;
}
