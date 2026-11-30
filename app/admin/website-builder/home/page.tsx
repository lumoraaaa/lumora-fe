import { Suspense } from "react";
import { WebsiteBuilder } from "@/components/website-builder/website-builder";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8">Đang mở Website Builder…</div>}>
      <WebsiteBuilder />
    </Suspense>
  );
}
