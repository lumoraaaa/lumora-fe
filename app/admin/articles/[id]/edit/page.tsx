import { Suspense } from "react";
import { AdminArticleEditor } from "@/components/admin-article-editor";
export const instant = false;
async function Content({ params }: PageProps<"/admin/articles/[id]/edit">) {
  const { id } = await params;
  return <AdminArticleEditor id={id} />;
}
export default function Page(props: PageProps<"/admin/articles/[id]/edit">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-muted-foreground">Đang tải bài viết…</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
