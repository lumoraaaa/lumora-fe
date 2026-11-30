"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  ArrowUp,
  CheckCircle2,
  LoaderCircle,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import { useAiChat, type ChatItem } from "@/hooks/use-ai-chat";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";
import { ChatBlock } from "./chat-blocks";
import { MessageText } from "./message-text";
import { citationNumbers } from "@/lib/ai-assistant";

const HIDDEN_PREFIXES = ["/admin", "/staff", "/pay/", "/website-preview"];
const MAX_LENGTH = 1000;

function MascotAvatar({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 overflow-hidden rounded-full bg-[#f0e3cd] ring-1 ring-[#ba9e69]/60 ${className}`}
    >
      <Image
        src="/mascot/lumora-light-sprite.png"
        alt=""
        width={64}
        height={64}
        className="size-full object-contain"
      />
    </span>
  );
}

function AssistantMessage({
  item,
  last,
  busy,
  onReply,
  onNavigate,
}: {
  item: ChatItem;
  last: boolean;
  busy: boolean;
  onReply: (text: string) => void;
  onNavigate: () => void;
}) {
  const thinking =
    item.streaming && !item.text && !item.tools.length && !item.blocks.length;
  return (
    <Message className="items-start">
      <MascotAvatar className="mt-0.5 size-8" />
      <MessageContent className="min-w-0 gap-2.5">
        {item.tools.length > 0 && (
          <Trace>
            {item.tools.map((tool) => (
              <TraceLine
                key={tool.name}
                status={
                  tool.state === "running"
                    ? "running"
                    : tool.state === "error"
                      ? "error"
                      : undefined
                }
                className="text-xs text-[#2f2117]/55"
              >
                <TraceIcon>
                  {tool.state === "running" ? (
                    <LoaderCircle className="animate-spin" />
                  ) : tool.state === "error" ? (
                    <AlertCircle />
                  ) : (
                    <CheckCircle2 className="text-[#8e6126]" />
                  )}
                </TraceIcon>
                <TraceTitle>
                  {tool.state === "done"
                    ? tool.label.replace(/^Đang /, "Đã ").replace(/…$/, "")
                    : tool.label}
                </TraceTitle>
              </TraceLine>
            ))}
          </Trace>
        )}
        {thinking && (
          <p
            className="flex items-center gap-1 py-1 text-[#2f2117]/50"
            aria-label="Trợ lý đang soạn trả lời"
          >
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-bounce rounded-full bg-[#ba9e69] motion-reduce:animate-none"
                style={{ animationDelay: `${dot * 120}ms` }}
              />
            ))}
          </p>
        )}
        {item.text && (
          <Bubble variant="outline" className="max-w-full">
            <BubbleContent className="rounded-2xl rounded-tl-md !border-[#ded3bf] !bg-[#fffdf8] px-3.5 py-2.5 text-[14.5px] leading-6 !text-[#2f2117]">
              <MessageText
                text={item.text}
                citations={citationNumbers(item.blocks)}
              />
            </BubbleContent>
          </Bubble>
        )}
        {item.blocks.map((block, index) => (
          <ChatBlock
            key={`${item.id}-${index}`}
            block={block}
            onNavigate={onNavigate}
          />
        ))}
        {item.error?.message && (
          <p className="rounded-xl bg-[#fbeceb] px-3 py-2 text-[13px] text-[#9b2c22]">
            {item.error.message}
          </p>
        )}
        {last && !busy && item.quickReplies.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="Gợi ý trả lời">
            {item.quickReplies.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => onReply(reply)}
                className="rounded-full border border-[#ba9e69]/60 bg-[#fffaf0] px-3 py-1.5 text-[13px] text-[#2f2117] transition hover:border-[#8e6126] hover:bg-[#f3ecdc] focus-visible:outline-2 focus-visible:outline-[#ba9e69]"
              >
                {reply}
              </button>
            ))}
          </div>
        )}
      </MessageContent>
    </Message>
  );
}

function UserMessage({ item }: { item: ChatItem }) {
  return (
    <Message align="end">
      <Bubble align="end">
        <BubbleContent className="whitespace-pre-line rounded-2xl rounded-tr-md !bg-[#8e6126] px-3.5 py-2.5 text-[14.5px] leading-6 !text-[#f9f7f1]">
          {item.text}
        </BubbleContent>
      </Bubble>
    </Message>
  );
}

/**
 * Floating customer assistant (docs/AI_ASSISTANT_PLAN.md §9). Hidden in the
 * admin and photographer areas and whenever the backend reports it disabled.
 */
export function AiAssistantWidget() {
  const pathname = usePathname();
  const chat = useAiChat();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const stickToBottom = useRef(true);
  const wasOpen = useRef(false);

  const hidden = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  useEffect(() => {
    if (!open) return;
    void chat.load();
    input.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    // Lock page scroll on phones, where the panel covers the screen.
    const small = window.matchMedia("(max-width: 639px)").matches;
    const previous = document.body.style.overflow;
    if (small) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Return focus to the launcher after closing.
  useEffect(() => {
    if (!open && wasOpen.current) launcher.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useLayoutEffect(() => {
    const node = scroller.current;
    if (node && stickToBottom.current) node.scrollTop = node.scrollHeight;
  }, [chat.items, open]);

  if (hidden || !chat.status?.enabled) return null;

  const close = () => setOpen(false);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const text = draft.trim();
    if (!text || chat.busy) return;
    stickToBottom.current = true;
    setDraft("");
    void chat.send(text);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  };

  const reply = (text: string) => {
    stickToBottom.current = true;
    void chat.send(text);
  };

  const lastAssistant = [...chat.items]
    .reverse()
    .find((item) => item.role === "assistant");

  return (
    <div className="font-[family-name:var(--font-manrope)]">
      {!open && (
        <button
          ref={launcher}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-label="Mở trợ lý tư vấn Lumora"
          className="group fixed right-4 bottom-4 z-50 inline-flex h-14 items-center gap-1 rounded-full border border-[#d7c3a4] bg-[#fffaf0] p-1 pr-1 text-[#2f2117] shadow-[0_12px_30px_-12px_rgba(47,33,23,.55)] transition duration-200 hover:-translate-y-1 hover:border-[#ba9e69] hover:shadow-[0_18px_34px_-14px_rgba(47,33,23,.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8e6126] sm:right-6 sm:bottom-6 sm:pr-4"
        >
          <span
            aria-hidden="true"
            className="flex size-14 shrink-0 items-center justify-center"
          >
            <Image
              src="/mascot/lumora-light-sprite.png"
              alt=""
              width={72}
              height={72}
              className="size-[68px] max-w-none object-contain drop-shadow-[0_3px_3px_rgba(47,33,23,.16)] transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110"
            />
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-semibold leading-5">
              Hỏi Lumora
            </span>
            <span className="block text-[11px] leading-4 text-[#2f2117]/60">
              Tư vấn gói chụp & lịch
            </span>
          </span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Trợ lý tư vấn Lumora"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#f9f7f1] text-[#2f2117] sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(680px,calc(100dvh-48px))] sm:w-[420px] sm:rounded-[24px] sm:border sm:border-[#ded3bf] sm:shadow-[0_30px_80px_-30px_rgba(47,33,23,.55)]"
        >
          <header className="flex items-center gap-3 border-b border-[#ded3bf] bg-[#2f2117] px-4 py-3 text-[#f9f7f1] pt-[max(12px,env(safe-area-inset-top))]">
            <MascotAvatar className="size-11" />
            <div className="min-w-0 flex-1">
              <p className="lm-display text-xl leading-6 text-[#f9f7f1]">
                Lumora
              </p>
              <p className="truncate text-xs text-[#f9f7f1]/60">
                Lumora Assistant · Trợ lý dịch vụ khách hàng
              </p>
            </div>
            <button
              type="button"
              onClick={() => void chat.reset()}
              disabled={chat.busy}
              className="flex size-9 items-center justify-center rounded-full text-[#f9f7f1]/70 transition hover:bg-[#f9f7f1]/10 hover:text-[#f9f7f1] disabled:opacity-40"
              aria-label="Bắt đầu cuộc trò chuyện mới"
              title="Cuộc trò chuyện mới"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={close}
              className="flex size-9 items-center justify-center rounded-full text-[#f9f7f1]/70 transition hover:bg-[#f9f7f1]/10 hover:text-[#f9f7f1]"
              aria-label="Đóng trợ lý"
            >
              <X className="size-5" />
            </button>
          </header>

          <div
            ref={scroller}
            onScroll={(event) => {
              const node = event.currentTarget;
              stickToBottom.current =
                node.scrollHeight - node.scrollTop - node.clientHeight < 80;
            }}
            role="log"
            aria-live="polite"
            aria-busy={chat.busy}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5"
          >
            <div className="flex flex-col gap-5">
              <AssistantMessage
                item={{
                  id: "greeting",
                  role: "assistant",
                  text: chat.status.greeting,
                  blocks: [],
                  quickReplies: chat.items.length
                    ? []
                    : chat.status.suggestedPrompts,
                  tools: [],
                }}
                last={!chat.items.length}
                busy={chat.busy || chat.loading}
                onReply={reply}
                onNavigate={close}
              />
              {chat.loading && (
                <p className="text-center text-xs text-[#2f2117]/50">
                  Đang tải cuộc trò chuyện…
                </p>
              )}
              {chat.items.map((item) =>
                item.role === "user" ? (
                  <UserMessage key={item.id} item={item} />
                ) : (
                  <AssistantMessage
                    key={item.id}
                    item={item}
                    last={item === lastAssistant}
                    busy={chat.busy}
                    onReply={reply}
                    onNavigate={close}
                  />
                ),
              )}
              {chat.notice && (
                <p className="rounded-xl bg-[#fbeceb] px-3 py-2 text-[13px] text-[#9b2c22]">
                  {chat.notice}
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={submit}
            className="border-t border-[#ded3bf] bg-[#fffaf0] px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-end gap-2 rounded-2xl border border-[#ded3bf] bg-[#fffdf8] p-1.5 pl-3.5 focus-within:border-[#ba9e69] focus-within:ring-4 focus-within:ring-[#ba9e69]/15">
              <label htmlFor="lumora-assistant-input" className="sr-only">
                Tin nhắn cho trợ lý
              </label>
              <textarea
                id="lumora-assistant-input"
                ref={input}
                rows={1}
                value={draft}
                maxLength={MAX_LENGTH}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Hỏi về gói chụp, lịch trống…"
                className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-1.5 text-[15px] leading-6 text-[#2f2117] outline-none [field-sizing:content] placeholder:text-[#2f2117]/40"
              />
              {chat.busy ? (
                <button
                  type="button"
                  onClick={chat.stop}
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#2f2117] text-[#f9f7f1] transition hover:bg-[#2f2117]/85"
                  aria-label="Dừng trả lời"
                >
                  <Square className="size-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#8e6126] text-[#f9f7f1] transition hover:bg-[#7a5220] disabled:bg-[#ded3bf] disabled:text-[#2f2117]/40"
                  aria-label="Gửi"
                >
                  <ArrowUp className="size-4" />
                </button>
              )}
            </div>
            <p className="mt-2 px-1 text-[11px] leading-4 text-[#2f2117]/45">
              Trợ lý có thể nhầm. Giá, lịch trong thẻ là dữ liệu từ hệ thống
              Lumora.
              {draft.length > MAX_LENGTH - 100 &&
                ` · ${draft.length}/${MAX_LENGTH}`}
            </p>
          </form>
        </section>
      )}
    </div>
  );
}
