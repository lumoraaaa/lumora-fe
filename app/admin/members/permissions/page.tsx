import { AdminPermissionMatrix } from "@/components/members/admin-permission-matrix";

// The admin auth gate omits this page until the client session is verified.
export const instant = false;

export default function MemberPermissionsPage() {
  return <AdminPermissionMatrix />;
}
