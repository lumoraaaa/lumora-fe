import { AdminMemberDetail } from "@/components/members/admin-member-detail";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminMemberDetail id={id} />;
}
