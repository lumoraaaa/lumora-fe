import { Suspense } from "react";
import { KnowledgeEditor } from "@/components/ai-knowledge/knowledge-editor";

export const instant = false;
async function Content({ params }: PageProps<"/admin/ai/knowledge/[id]/edit">) {
  const { id } = await params;
  return <KnowledgeEditor id={id} />;
}
export default function Page(
  props: PageProps<"/admin/ai/knowledge/[id]/edit">,
) {
  return (
    <Suspense
      fallback={<p className="p-8 text-muted-foreground">Đang tải tài liệu…</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
