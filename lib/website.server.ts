import "server-only";
import { apiInternalUrl } from "@/config/env.server";
import type { WebsitePayload } from "@/lib/website";

export async function publishedHome(): Promise<WebsitePayload> {
  const response = await fetch(`${apiInternalUrl}/website/pages/home`, {
    cache: "no-store",
  });
  if (!response.ok)
    throw new Error(`Website content unavailable (${response.status})`);
  return response.json() as Promise<WebsitePayload>;
}
