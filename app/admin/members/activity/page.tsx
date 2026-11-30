import { AdminMemberActivity } from "@/components/members/admin-member-activity";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default function MemberActivityPage() {
  return <AdminMemberActivity />;
}
