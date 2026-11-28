import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerAlbumList } from "@/components/account/customer-album-list";
import { LoadingState } from "@/components/workspace/states";

export const instant = false;

export const metadata: Metadata = { title: "Album của tôi | Lumora Studio" };

export default function AlbumsPage() {
  return <Suspense fallback={<LoadingState variant="grid" />}><CustomerAlbumList /></Suspense>;
}
