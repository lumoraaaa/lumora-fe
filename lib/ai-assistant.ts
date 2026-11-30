import { API_BASE, ApiError, api } from "./api";

/** Mirrors backend/src/modules/ai/ai.types.ts (UiBlock, ChatStreamEvent). */
export type PackageCardView = {
  id: string;
  slug: string;
  name: string;
  category: { slug: string; name: string };
  summary: string | null;
  priceVnd: number;
  priceLabel: string;
  durationMinutes: number;
  deliveredPhotoCount: number;
  editedPhotoCount: number;
  deliveryDays: number;
  styleTags: string[];
  coverImageUrl: string | null;
  url: string;
  addOns: { id: string; name: string; priceVnd: number; priceLabel: string }[];
};

export type AvailabilityDayView = {
  date: string;
  label: string;
  status: "AVAILABLE" | "STUDIO_CLOSED" | "FULLY_BOOKED" | "PAST";
  slots: { startAt: string; endAt: string; label: string }[];
};

export type UiBlock =
  | { v: 1; type: "service_cards"; items: PackageCardView[] }
  | {
      v: 1;
      type: "time_slots";
      package: { id: string; slug: string; name: string };
      durationMinutes: number;
      days: AvailabilityDayView[];
      bookingUrl: string;
    }
  | {
      v: 1;
      type: "price_breakdown";
      packageName: string;
      packageSlug: string;
      basePriceLabel: string;
      addOns: { name: string; priceLabel: string }[];
      totalVnd: number;
      totalLabel: string;
      paymentNote: string;
    }
  | {
      v: 1;
      type: "human_support";
      contactPhone: string | null;
      contactEmail: string | null;
      address: string | null;
      supportUrl: string | null;
      loginUrl: string | null;
    }
  | {
      v: 1;
      type: "actions";
      items: { kind: "OPEN_PAGE" | "LOGIN"; label: string; href: string }[];
    }
  | {
      v: 1;
      type: "sources";
      /** True when the reply cites these documents; false = consulted only. */
      cited: boolean;
      items: {
        citationIds: string[];
        documentId: string;
        title: string;
        category: string;
        url: string | null;
      }[];
    };

export type ChatStreamEvent =
  | { type: "message.start"; messageId: string }
  | { type: "text.delta"; text: string }
  | {
      type: "tool.status";
      name: string;
      label: string;
      state: "running" | "done" | "error";
    }
  | { type: "ui.block"; block: UiBlock }
  | { type: "quick_replies"; items: string[] }
  | { type: "message.end"; messageId: string; finishReason: string }
  | { type: "error"; code: string; message: string; fallback?: UiBlock[] };

export type AssistantStatus = {
  enabled: boolean;
  guestEnabled: boolean;
  greeting: string;
  suggestedPrompts: string[];
};

export type StoredMessage = {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  uiBlocks: UiBlock[] | null;
  quickReplies: string[] | null;
  errorCode: string | null;
  createdAt: string;
};

export type ConversationPayload = {
  conversation: { id: string; status: string; signedIn: boolean } | null;
  messages: StoredMessage[];
};

const KNOWN_BLOCKS = new Set([
  "service_cards",
  "time_slots",
  "price_breakdown",
  "human_support",
  "actions",
  "sources",
]);

/**
 * Maps citation markers ([K1], [K2]…) of a reply to the 1-based number of
 * the source document they point to. Markers missing here are not shown.
 */
export function citationNumbers(blocks: UiBlock[]) {
  const numbers = new Map<string, number>();
  const sources = blocks.find(
    (block): block is Extract<UiBlock, { type: "sources" }> =>
      block.type === "sources",
  );
  if (!sources?.cited) return numbers;
  sources.items.forEach((item, index) => {
    for (const id of item.citationIds) numbers.set(id, index + 1);
  });
  return numbers;
}

/** Ignores blocks from a newer backend so the widget keeps working. */
export function knownBlocks(blocks: unknown): UiBlock[] {
  if (!Array.isArray(blocks)) return [];
  return blocks.filter(
    (block): block is UiBlock =>
      !!block &&
      typeof block === "object" &&
      (block as { v?: unknown }).v === 1 &&
      KNOWN_BLOCKS.has((block as { type: string }).type),
  );
}

/** Internal links only: anything else from a block is dropped. */
export function safeHref(href: string | null | undefined) {
  return href && href.startsWith("/") && !href.startsWith("//") ? href : null;
}

export const assistantApi = {
  status: () => api<AssistantStatus>("/ai/status"),
  current: () => api<ConversationPayload>("/ai/conversations/current"),
  create: () =>
    api<ConversationPayload>("/ai/conversations", { method: "POST" }),
  stop: (id: string) =>
    api(`/ai/conversations/${id}/stop`, { method: "POST" }).catch(
      () => undefined,
    ),
};

/**
 * Sends one message and reads the Server-Sent Events reply. Uses fetch, not
 * EventSource, because the message travels in a POST body.
 */
export async function streamMessage(
  conversationId: string,
  text: string,
  onEvent: (event: ChatStreamEvent) => void,
  signal: AbortSignal,
  basePath = "/ai/conversations",
) {
  const response = await fetch(
    `${API_BASE}${basePath}/${conversationId}/messages`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ text }),
      signal,
    },
  );
  if (!response.ok || !response.body) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      body.message ?? "Không gửi được tin nhắn. Vui lòng thử lại.",
    );
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let boundary = buffer.indexOf("\n\n");
    while (boundary !== -1) {
      const chunk = buffer.slice(0, boundary);
      buffer = buffer.slice(boundary + 2);
      const data = chunk
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n");
      if (data) {
        try {
          onEvent(JSON.parse(data) as ChatStreamEvent);
        } catch {
          // Ignore a malformed event rather than breaking the stream.
        }
      }
      boundary = buffer.indexOf("\n\n");
    }
  }
}
