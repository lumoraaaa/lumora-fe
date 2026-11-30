"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  auditActionLabels,
  formatDateTime,
  type MemberAuditEvent,
} from "@/lib/members";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { MembersTabs } from "@/components/members/members-ui";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const tone: Partial<Record<MemberAuditEvent["action"], string>> = {
  SUSPENDED: "border-red-200 bg-red-50 text-red-700",
  INVITE_CANCELLED: "border-red-200 bg-red-50 text-red-700",
  ROLE_CHANGED: "border-indigo-200 bg-indigo-50 text-indigo-800",
  REACTIVATED: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function AdminMemberActivity() {
  const [events, setEvents] = useState<MemberAuditEvent[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<MemberAuditEvent[]>("/admin/members/audit")
      .then(setEvents)
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được nhật ký.",
        ),
      );
  }, []);

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Thành viên & phân quyền"
        description="50 thay đổi gần nhất về lời mời, vai trò, trạng thái và phiên đăng nhập."
      />
      <MembersTabs />
      <AdminMessage error={error} />
      <Card className="py-0">
        <CardContent className="p-0">
          {!events && !error && (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-10" />
              ))}
            </div>
          )}
          {events?.length === 0 && (
            <p className="p-10 text-center text-sm text-muted-foreground">
              Chưa có thay đổi nào về thành viên.
            </p>
          )}
          {events && events.length > 0 && (
            <ol className="divide-y divide-slate-100">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <Badge
                    variant="outline"
                    className={cn(
                      "w-fit shrink-0 sm:w-40 sm:justify-center",
                      tone[event.action],
                    )}
                  >
                    {auditActionLabels[event.action]}
                  </Badge>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate">
                      {event.targetId ? (
                        <Link
                          href={`/admin/members/${event.targetId}`}
                          className="font-medium hover:underline"
                        >
                          {event.targetName}
                        </Link>
                      ) : (
                        <span className="font-medium">{event.targetName}</span>
                      )}
                      <span className="text-muted-foreground">
                        {" "}
                        · {event.targetEmail}
                      </span>
                    </p>
                    {event.detail && (
                      <p className="truncate text-xs text-muted-foreground">
                        {event.detail}
                      </p>
                    )}
                  </div>
                  <p className="shrink-0 text-xs text-muted-foreground sm:text-right">
                    {event.actor?.name ?? "Hệ thống"}
                    <br className="hidden sm:block" />
                    <span className="sm:hidden"> · </span>
                    {formatDateTime(event.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
