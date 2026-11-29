import { AdminInvoiceDetail } from "@/components/admin-invoice-detail";

export const instant = false;

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminInvoiceDetail id={id} />;
}
