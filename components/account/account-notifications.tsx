"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { api } from "@/lib/api";
import {
  errorMessage,
  formatDate,
  formatRelative,
  notificationsApi,
  type NotificationItem,
} from "@/lib/workspace";
import { AccountHeader } from "@/components/account/account-ui";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PER_PAGE = 20;

export function AccountNotifications() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [items, setItems] = useState<NotificationItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [unread, setUnread] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPage = useCallback(
    (target: number) =>
      api<{ rows: NotificationItem[]; total: number; unread: number }>(
        `/me/notifications?page=${target}&perPage=${PER_PAGE}${unreadOnly ? "&unread=true" : ""}`,
      ),
    [unreadOnly],
  );

  const load = useCallback(
    () =>
      fetchPage(1)
        .then((value) => {
          setItems(value.rows);
          setTotal(value.total);
          setUnread(value.unread);
          setPage(1);
          setError("");
        })
        .catch((cause) =>
          setError(errorMessage(cause, "Không tải được thông báo.")),
        ),
    [fetchPage],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function more() {
    setLoadingMore(true);
    try {
      const value = await fetchPage(page + 1);
      setItems((current) => [...(current ?? []), ...value.rows]);
      setPage(page + 1);
    } catch (cause) {
      setError(errorMessage(cause, "Không tải thêm được thông báo."));
    } finally {
      setLoadingMore(false);
    }
  }

  async function markRead(item: NotificationItem) {
    if (item.readAt) return;
    const result = await notificationsApi.read(item.id).catch(() => null);
    if (!result) return;
    setUnread(result.unread);
    setItems(
      (current) =>
        current?.map((entry) =>
          entry.id === item.id
            ? { ...entry, readAt: new Date().toISOString() }
            : entry,
        ) ?? null,
    );
    window.dispatchEvent(new Event("lumora-notifications"));
  }

  async function readAll() {
    await notificationsApi.readAll().catch(() => undefined);
    window.dispatchEvent(new Event("lumora-notifications"));
    void load();
  }

  return (
    <div>
      <AccountHeader
        eyebrow="Thông báo"
        title={
          <>
            Thông báo <em>của bạn</em>
          </>
        }
        description="Cập nhật về thanh toán, lịch hẹn, ảnh và tin nhắn từ studio."
        actions={
          <Button
            variant="outline"
            disabled={!unread}
            onClick={() => void readAll()}
          >
            <CheckCheck className="size-4" /> Đánh dấu đã đọc tất cả
          </Button>
        }
      />
      <div
        role="tablist"
        aria-label="Lọc thông báo"
        className="mb-5 flex gap-2"
      >
        {(
          [
            [false, "Tất cả"],
            [true, `Chưa đọc${unread ? ` (${unread})` : ""}`],
          ] as const
        ).map(([value, label]) => (
          <button
            key={String(value)}
            type="button"
            role="tab"
            aria-selected={unreadOnly === value}
            onClick={() => {
              setItems(null);
              setUnreadOnly(value);
            }}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium",
              unreadOnly === value
                ? "border-[#8e6126] bg-[#8e6126] text-[#f9f7f1]"
                : "border-[#ded3bf] bg-[#fffaf0]",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : items === null ? (
        <LoadingState variant="list" />
      ) : items.length === 0 ? (
        <StateBlock
          icon={Bell}
          title={unreadOnly ? "Bạn đã đọc hết thông báo" : "Chưa có thông báo"}
          description="Khi có cập nhật về lịch chụp hoặc ảnh, Lumora sẽ báo cho bạn tại đây."
        />
      ) : (
        <>
          <ul className="divide-y divide-[#ded3bf]/70 overflow-hidden rounded-[20px] border border-[#ded3bf] bg-[#fffaf0]">
            {items.map((item) => {
              const body = (
                <span className="flex gap-3">
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      item.readAt ? "bg-transparent" : "bg-[#8e6126]",
                    )}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-sm",
                        !item.readAt && "font-semibold",
                      )}
                    >
                      {item.title}
                      {!item.readAt && (
                        <span className="sr-only"> (chưa đọc)</span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-sm text-[#2f2117]/70">
                      {item.body}
                    </span>
                    <span className="mt-1 block text-xs text-[#8e6126]">
                      {formatRelative(item.createdAt)} ·{" "}
                      {formatDate(item.createdAt)}
                    </span>
                  </span>
                </span>
              );
              const className = cn(
                "block w-full px-5 py-4 text-left transition hover:bg-[#f3ecdc]/60",
                !item.readAt && "bg-[#fff8eb]",
              );
              return (
                <li key={item.id}>
                  {item.link ? (
                    <Link
                      href={item.link}
                      className={className}
                      onClick={() => void markRead(item)}
                    >
                      {body}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className={className}
                      onClick={() => void markRead(item)}
                    >
                      {body}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {items.length < total && (
            <div className="mt-5 text-center">
              <Button
                variant="outline"
                disabled={loadingMore}
                onClick={() => void more()}
              >
                {loadingMore ? "Đang tải…" : "Xem thêm"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
