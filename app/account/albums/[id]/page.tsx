import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAlbumDetail } from "@/components/account/customer-album-detail";
import { LoadingState } from "@/components/workspace/states";

export const instant = false;

export const metadata: Metadata = { title: "Chi tiết album | Lumora Studio" };

async function AlbumContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerAlbumDetail id={id} />;
}

export default function AlbumPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<LoadingState variant="grid" />}><AlbumContent params={params} /></Suspense>;
}
