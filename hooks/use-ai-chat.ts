"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import {
  assistantApi,
  knownBlocks,
  streamMessage,
  type AssistantStatus,
  type ChatStreamEvent,
  type StoredMessage,
  type UiBlock,
} from "@/lib/ai-assistant";

export type ToolTrace = {
  name: string;
  label: string;
  state: "running" | "done" | "error";
};

export type ChatItem = {
  id: string;
  role: "user" | "assistant";
  text: string;
  blocks: UiBlock[];
  quickReplies: string[];
  tools: ToolTrace[];
  error?: { code: string; message: string };
  streaming?: boolean;
};

const localId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;

function fromStored(message: StoredMessage): ChatItem {
  return {
    id: message.id,
    role: message.role === "USER" ? "user" : "assistant",
    text: message.content,
    blocks: knownBlocks(message.uiBlocks),
    quickReplies: Array.isArray(message.quickReplies)
      ? message.quickReplies
      : [],
    tools: [],
    error: message.errorCode
      ? { code: message.errorCode, message: "" }
      : undefined,
  };
}

/** Conversation state and streaming for the assistant widget. */
export function useAiChat() {
  const [status, setStatus] = useState<AssistantStatus | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const loaded = useRef(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    assistantApi
      .status()
      .then(setStatus)
      .catch(() =>
        setStatus({
          enabled: false,
          guestEnabled: false,
          greeting: "",
          suggestedPrompts: [],
        }),
      );
  }, []);

  /** Loads the resumable conversation the first time the panel opens. */
  const load = useCallback(async () => {
    if (loaded.current) return;
    loaded.current = true;
    setLoading(true);
    // Refreshes an expired access cookie so a signed-in customer is recognised.
    await api("/auth/me").catch(() => undefined);
    try {
      const current = await assistantApi.current();
      if (current.conversation) {
        setConversationId(current.conversation.id);
        setItems(current.messages.map(fromStored));
      }
    } catch {
      // A fresh conversation is created on the first message.
    } finally {
      setLoading(false);
    }
  }, []);

  const patchLast = (patch: (item: ChatItem) => ChatItem) =>
    setItems((current) => {
      const index = current.length - 1;
      if (index < 0 || current[index].role !== "assistant") return current;
      const next = [...current];
      next[index] = patch(next[index]);
      return next;
    });

  const onEvent = (event: ChatStreamEvent) => {
    switch (event.type) {
      case "text.delta":
        patchLast((item) => ({ ...item, text: item.text + event.text }));
        break;
      case "tool.status":
        patchLast((item) => {
          const tools = item.tools.filter((tool) => tool.name !== event.name);
          return {
            ...item,
            tools: [
              ...tools,
              { name: event.name, label: event.label, state: event.state },
            ],
          };
        });
        break;
      case "ui.block":
        patchLast((item) => ({
          ...item,
          blocks: [...item.blocks, ...knownBlocks([event.block])],
        }));
        break;
      case "quick_replies":
        patchLast((item) => ({ ...item, quickReplies: event.items }));
        break;
      case "error":
        patchLast((item) => ({
          ...item,
          error: { code: event.code, message: event.message },
          blocks: [...item.blocks, ...knownBlocks(event.fallback)],
        }));
        break;
      case "message.end":
        patchLast((item) => ({
          ...item,
          id: event.messageId,
          streaming: false,
        }));
        break;
      default:
        break;
    }
  };

  const ensureConversation = async (fresh = false) => {
    if (conversationId && !fresh) return conversationId;
    const created = await assistantApi.create();
    const id = created.conversation!.id;
    setConversationId(id);
    return id;
  };

  const send = async (raw: string) => {
    const text = raw.trim().slice(0, 1000);
    if (!text || busy) return;
    setNotice("");
    setBusy(true);
    setItems((current) => [
      ...current.map((item) => ({ ...item, quickReplies: [] })),
      {
        id: localId(),
        role: "user",
        text,
        blocks: [],
        quickReplies: [],
        tools: [],
      },
      {
        id: localId(),
        role: "assistant",
        text: "",
        blocks: [],
        quickReplies: [],
        tools: [],
        streaming: true,
      },
    ]);
    const controller = new AbortController();
    abort.current = controller;
    try {
      let id = await ensureConversation();
      try {
        await streamMessage(id, text, onEvent, controller.signal);
      } catch (cause) {
        // The conversation belongs to someone else now (e.g. signed out).
        if (cause instanceof ApiError && cause.status === 404) {
          id = await ensureConversation(true);
          await streamMessage(id, text, onEvent, controller.signal);
        } else throw cause;
      }
    } catch (cause) {
      if (controller.signal.aborted) {
        patchLast((item) => ({ ...item, streaming: false }));
      } else {
        const message =
          cause instanceof ApiError
            ? cause.message
            : "Không kết nối được tới trợ lý. Vui lòng thử lại.";
        patchLast((item) => ({
          ...item,
          streaming: false,
          error: { code: "NETWORK", message },
        }));
      }
    } finally {
      patchLast((item) => ({ ...item, streaming: false }));
      abort.current = null;
      setBusy(false);
    }
  };

  const stop = () => {
    abort.current?.abort();
    if (conversationId) void assistantApi.stop(conversationId);
  };

  const reset = async () => {
    stop();
    setItems([]);
    setNotice("");
    try {
      await ensureConversation(true);
    } catch (cause) {
      setConversationId(null);
      setNotice(
        cause instanceof ApiError
          ? cause.message
          : "Không tạo được cuộc trò chuyện mới.",
      );
    }
  };

  return { status, items, loading, busy, notice, load, send, stop, reset };
}
