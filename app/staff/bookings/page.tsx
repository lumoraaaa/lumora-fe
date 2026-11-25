import { Suspense } from "react";
import { ShootsBoard } from "@/components/workspace/shoots-board";
import { LoadingState } from "@/components/workspace/states";

export const instant = false;
export default function Page() {
  return (
    <Suspense fallback={<LoadingState variant="list" />}>
      <ShootsBoard />
    </Suspense>
  );
}
