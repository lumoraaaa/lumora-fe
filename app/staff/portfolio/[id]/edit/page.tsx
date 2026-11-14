import { Suspense } from "react";
import { PortfolioEditor } from "@/components/portfolio-editor";
export const instant = false;
async function Content({ params }: PageProps<"/staff/portfolio/[id]/edit">) {
  const { id } = await params;
  return <PortfolioEditor mode="staff" id={id} />;
}
export default function Page(props: PageProps<"/staff/portfolio/[id]/edit">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-muted-foreground">Đang tải bộ ảnh…</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
