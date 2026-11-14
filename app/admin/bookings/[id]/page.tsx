import { ShootDetail } from "@/components/shoot-detail";

export const instant = false;
export default async function Page({
  params,
}: PageProps<"/admin/bookings/[id]">) {
  const { id } = await params;
  return <ShootDetail mode="admin" id={id} />;
}
