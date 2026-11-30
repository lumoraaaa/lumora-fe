"use client";

import { useEffect, useState } from "react";
import { LandingPage } from "@/components/landing/landing-page";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import type { WebsitePayload } from "@/lib/website";

export default function WebsitePreview() {
  const [page, setPage] = useState<WebsitePayload | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.data?.kind !== "lumora-builder-preview"
      )
        return;
      setPage(event.data.page as WebsitePayload);
      setSelectedId(event.data.selectedId ?? null);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage(
      { kind: "lumora-builder-ready" },
      window.location.origin,
    );
    return () => window.removeEventListener("message", onMessage);
  }, []);
  useEffect(() => {
    if (!selectedId) return;
    document
      .querySelector(`[data-section-id="${CSS.escape(selectedId)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [selectedId]);
  if (!page)
    return (
      <main className="grid min-h-screen place-items-center bg-[#f9f7f1] text-[#2f2117]">
        Đang tải bản xem trước…
      </main>
    );
  return (
    <div
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest("a, button"))
          event.preventDefault();
      }}
    >
      <SiteHeader previewGlobal={page.global} />
      <LandingPage
        page={page}
        selectedId={selectedId}
        onSelect={(id) =>
          window.parent.postMessage(
            { kind: "lumora-builder-select", id },
            window.location.origin,
          )
        }
      />
      <SiteFooter previewGlobal={page.global} />
    </div>
  );
}
