"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import {
  formatRelative,
  notificationsApi,
  type NotificationItem,
} from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const POLL_MS = 60_000;

/**
 * In-app notification inbox. The unread count is polled while the tab is
 * visible; opening the panel loads the latest items.
 */
export function NotificationBell({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [error, setError] = useState("");

  const poll = useCallback(() => {
    if (document.visibilityState !== "visible") return;
    notificationsApi
      .unread()
      .then((value) => setUnread(value.unread))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    poll();
    const timer = window.setInterval(poll, POLL_MS);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("lumora-notifications", poll);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("lumora-notifications", poll);
    };
  }, [poll]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    notificationsApi
      .list()
      .then((value) => {
        if (cancelled) return;
        setItems(value.rows);
        setUnread(value.unread);
        setError("");
      })
      .catch(() => !cancelled && setError("Không tải được thông báo."));
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function markRead(item: NotificationItem) {
    if (item.readAt) return;
    setItems(
      (current) =>
        current?.map((entry) =>
          entry.id === item.id
            ? { ...entry, readAt: new Date().toISOString() }
            : entry,
        ) ?? null,
    );
    const result = await notificationsApi.read(item.id).catch(() => null);
    if (result) setUnread(result.unread);
  }

  async function readAll() {
    await notificationsApi.readAll().catch(() => undefined);
    setUnread(0);
    setItems(
      (current) =>
        current?.map((entry) => ({
          ...entry,
          readAt: entry.readAt ?? new Date().toISOString(),
        })) ?? null,
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("relative rounded-full", className)}
          aria-label={unread ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-[#b42318] px-1 text-[10px] font-bold leading-5 text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,380px)] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Thông báo</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void readAll()}
            disabled={!unread}
          >
            <CheckCheck className="size-4" /> Đánh dấu đã đọc
          </Button>
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {error ? (
            <p role="alert" className="p-4 text-sm text-destructive">
              {error}
            </p>
          ) : items === null ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Chưa có thông báo nào.
            </p>
          ) : (
            <ul>
              {items.map((item) => {
                const content = (
                  <>
                    <span className="flex items-start gap-2">
                      {!item.readAt && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-[#8e6126]"
                          aria-label="Chưa đọc"
                        />
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {item.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">
                          {item.body}
                        </span>
                        <span className="mt-1 block text-[11px] text-[#8e6126]">
                          {formatRelative(item.createdAt)}
                        </span>
                      </span>
                    </span>
                  </>
                );
                const classes = cn(
                  "block w-full border-b px-4 py-3 text-left transition last:border-b-0 hover:bg-[#f3ecdc]/60",
                  !item.readAt && "bg-[#fffaf0]",
                );
                return (
                  <li key={item.id}>
                    {item.link ? (
                      <Link
                        href={item.link}
                        className={classes}
                        onClick={() => {
                          void markRead(item);
                          setOpen(false);
                        }}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={classes}
                        onClick={() => void markRead(item)}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
