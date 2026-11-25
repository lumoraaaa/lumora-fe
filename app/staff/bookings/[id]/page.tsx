import { StaffShootWorkspace } from "@/components/workspace/shoot-workspace";

export const instant = false;
export default async function Page({
  params,
}: PageProps<"/staff/bookings/[id]">) {
  const { id } = await params;
  return <StaffShootWorkspace id={id} />;
}
