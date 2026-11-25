"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import {
  errorMessage,
  formatDate,
  formatTime,
  workspaceApi,
  type ShootMessage,
  type WorkspaceOverview,
} from "@/lib/workspace";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const roleLabel = {
  ADMIN: "Studio",
  PHOTOGRAPHER: "Nhiếp ảnh gia",
  CUSTOMER: "Khách hàng",
} as const;

/**
 * Per-shoot conversation between customer, photographer and studio. Staff can
 * post internal notes that the customer never receives.
 */
export function ShootMessages({ overview }: { overview: WorkspaceOverview }) {
  const id = overview.id;
  const [messages, setMessages] = useState<ShootMessage[] | null>(null);
  const [error, setError] = useState("");
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    workspaceApi
      .messages(id)
      .then((value) => {
        setMessages(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được tin nhắn.")),
      );
  }, [id]);

  useEffect(() => {
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages?.length]);

  async function send() {
    const text = body.trim();
    if (!text) return;
    setSending(true);
    try {
      setMessages(await workspaceApi.postMessage(id, text, internal));
      setBody("");
    } catch (cause) {
      toast.error(errorMessage(cause, "Không gửi được tin nhắn."));
    } finally {
      setSending(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!messages) return <LoadingState variant="list" />;

  return (
    <div className="flex flex-col gap-4">
      <div
        className="max-h-[520px] min-h-60 space-y-3 overflow-y-auto rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-4"
        aria-live="polite"
        aria-label="Hội thoại"
        role="log"
      >
        {messages.length === 0 ? (
          <StateBlock
            compact
            icon={MessageSquare}
            title="Chưa có tin nhắn"
            description="Trao đổi về lịch hẹn, trang phục, địa điểm hay yêu cầu ảnh ngay tại đây."
          />
        ) : (
          messages.map((message, index) => {
            const showDay =
              index === 0 ||
              formatDate(messages[index - 1].createdAt) !==
                formatDate(message.createdAt);
            return (
              <div key={message.id}>
                {showDay && (
                  <p className="my-2 text-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    {formatDate(message.createdAt)}
                  </p>
                )}
                <div
                  className={cn(
                    "flex",
                    message.mine ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                      message.internal
                        ? "border border-dashed border-[#c9a774] bg-[#fff6e5]"
                        : message.mine
                          ? "bg-[#8e6126] text-[#f9f7f1]"
                          : "bg-[#f3ecdc]",
                    )}
                  >
                    <p
                      className={cn(
                        "mb-1 flex items-center gap-1 text-[11px] font-semibold",
                        message.mine && !message.internal
                          ? "text-[#f9f7f1]/80"
                          : "text-[#8e6126]",
                      )}
                    >
                      {message.internal && (
                        <Lock className="size-3" aria-label="Ghi chú nội bộ" />
                      )}
                      {message.author.name} · {roleLabel[message.author.role]}
                    </p>
                    <p className="whitespace-pre-wrap break-words">
                      {message.body}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-right text-[10px]",
                        message.mine && !message.internal
                          ? "text-[#f9f7f1]/70"
                          : "text-muted-foreground",
                      )}
                    >
                      {formatTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>
      {overview.permissions.sendMessage ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
          className="space-y-2"
        >
          <Label htmlFor="message-body" className="sr-only">
            Nội dung tin nhắn
          </Label>
          <Textarea
            id="message-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                void send();
              }
            }}
            maxLength={3000}
            rows={3}
            placeholder={
              internal
                ? "Ghi chú nội bộ — khách hàng không nhìn thấy"
                : "Nhập tin nhắn… (Ctrl + Enter để gửi)"
            }
            className={cn(
              "bg-[#fffdf8]",
              internal && "border-dashed border-[#c9a774]",
            )}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            {overview.permissions.internalMessages ? (
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={internal} onCheckedChange={setInternal} />
                Ghi chú nội bộ
              </label>
            ) : (
              <span className="text-xs text-muted-foreground">
                Studio và nhiếp ảnh gia sẽ nhận được thông báo.
              </span>
            )}
            <Button type="submit" disabled={!body.trim() || sending}>
              <Send className="size-4" /> Gửi
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          Buổi chụp đã đóng nên không thể gửi tin nhắn mới.
        </p>
      )}
    </div>
  );
}
