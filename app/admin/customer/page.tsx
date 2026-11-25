import { redirect } from "next/navigation";

export const instant = false;

/** Singular alias so /admin/customer also opens the customer list. */
export default function Page() {
  redirect("/admin/customers");
}
