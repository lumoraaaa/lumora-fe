import { Suspense } from "react";
import { KnowledgeIndex } from "@/components/ai-knowledge/knowledge-index";
import { Skeleton } from "@/components/ui/skeleton";

export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <KnowledgeIndex />
    </Suspense>
  );
}
