import type { Metadata } from "next";
import { SupportThread } from "@/components/aftercare/support-thread";

export const instant = false;
export const metadata: Metadata = { title: "Chi tiết hỗ trợ | Lumora Studio" };
export default async function SupportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SupportThread id={id} />;
}
