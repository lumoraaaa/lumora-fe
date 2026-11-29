import { Suspense } from "react";
import { AdminInvoicesIndex } from "@/components/admin-invoices-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;

export default function InvoicesPage() {
  return <Suspense fallback={<Skeleton className="h-96 w-full" />}><AdminInvoicesIndex /></Suspense>;
}
