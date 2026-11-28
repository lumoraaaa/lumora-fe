import { SupportThread } from "@/components/aftercare/support-thread";

export const instant = false;
export default async function AdminSupportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SupportThread id={id} admin />;
}
