import { AdminCustomerDetail } from "@/components/admin-customer-detail";

export const instant = false;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminCustomerDetail id={id} />;
}
