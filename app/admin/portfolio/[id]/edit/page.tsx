import { Suspense } from "react";
import { PortfolioEditor } from "@/components/portfolio-editor";
async function Content({ params }: PageProps<"/admin/portfolio/[id]/edit">) {
  const { id } = await params;
  return <PortfolioEditor mode="admin" id={id} />;
}
export default function Page(props: PageProps<"/admin/portfolio/[id]/edit">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-muted-foreground">Đang tải bộ ảnh…</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
