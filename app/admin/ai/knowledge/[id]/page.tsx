import { Suspense } from "react";
import { KnowledgeDetail } from "@/components/ai-knowledge/knowledge-detail";

export const instant = false;
async function Content({ params }: PageProps<"/admin/ai/knowledge/[id]">) {
  const { id } = await params;
  return <KnowledgeDetail id={id} />;
}
export default function Page(props: PageProps<"/admin/ai/knowledge/[id]">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-muted-foreground">Đang tải tài liệu…</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
