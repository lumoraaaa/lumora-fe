import { Suspense } from "react";
import { PublicArticle } from "@/components/public-article";

async function Content({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <PublicArticle slug={slug} />;
}
export default function Page(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<p className="p-8">Đang tải bài viết…</p>}>
      <Content {...props} />
    </Suspense>
  );
}
