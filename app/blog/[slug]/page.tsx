import { Suspense } from "react";
import { PublicArticle } from "@/components/public-article";

async function Content({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <PublicArticle slug={slug} />;
}
export default function Page(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense
      fallback={
        <main className="lm-site lm-surface flex-1 p-12 text-[#2f2117]/60">
          Đang tải bài viết…
        </main>
      }
    >
      <Content {...props} />
    </Suspense>
  );
}
