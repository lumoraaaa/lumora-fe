"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Camera,
  Eye,
  MailPlus,
  MonitorSmartphone,
  ShieldCheck,
  UserPlus,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  formatDateTime,
  memberRoleLabels,
  memberStatusLabels,
  relativeTime,
  type MemberList,
  type MemberRow,
} from "@/lib/members";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { useAuth } from "@/lib/use-auth";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminRowActions } from "@/components/admin-row-actions";
import { InviteMemberDialog } from "@/components/members/invite-member-dialog";
import {
  MemberAvatar,
  MemberRoleBadge,
  MemberStatusBadge,
  MembersTabs,
} from "@/components/members/members-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminMembersIndex() {
  const router = useRouter();
  const { user } = useAuth();
  const { query, update } = useAdminTableQuery();
  const [data, setData] = useState<MemberList | null>(null);
  const [settledKey, setSettledKey] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [inviting, setInviting] = useState(false);

  const key = useMemo(() => {
    const value = new URLSearchParams({
      page: String(query.page),
      perPage: String(query.perPage),
      order: query.order,
    });
    if (query.sort) value.set("sort", query.sort);
    if (query.q) value.set("q", query.q);
    if (query.status) value.set("status", query.status);
    if (query.category) value.set("role", query.category);
    return value.toString();
  }, [query]);
  const requestKey = `${key}#${version}`;
  const loading = settledKey !== requestKey;
  const refresh = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    api<MemberList>(`/admin/members?${key}`, { signal: controller.signal })
      .then((value) => {
        setData(value);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Không tải được danh sách thành viên.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setSettledKey(requestKey);
      });
    return () => controller.abort();
  }, [key, requestKey]);

  const resendInvite = useCallback(async (member: MemberRow) => {
    try {
      await api(`/admin/members/${member.id}/resend-invite`, {
        method: "POST",
      });
      toast.success(`Đã gửi lại lời mời tới ${member.email}.`);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không gửi được lời mời.",
      );
    }
  }, []);

  const columns = useMemo<ColumnDef<MemberRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Thành viên",
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <MemberAvatar name={row.original.name} />
            <div className="min-w-0">
              <p className="flex items-center gap-2 truncate font-semibold text-slate-900">
                {row.original.name}
                {row.original.id === user?.id && (
                  <Badge variant="secondary" className="text-[11px]">
                    Bạn
                  </Badge>
                )}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {row.original.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "role",
        header: "Vai trò",
        cell: ({ row }) => (
          <div className="space-y-1">
            <MemberRoleBadge role={row.original.role} />
            {row.original.role === "PHOTOGRAPHER" &&
              row.original.photographer && (
                <p className="text-xs text-muted-foreground">
                  {row.original.photographer.displayName}
                  {!row.original.photographer.isAvailable && " · tạm nghỉ"}
                </p>
              )}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => <MemberStatusBadge status={row.original.status} />,
      },
      {
        id: "activity",
        header: "Hoạt động gần nhất",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-sm">
            <p>{relativeTime(row.original.lastActiveAt)}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.activeSessions
                ? `${row.original.activeSessions} phiên đang mở`
                : "Không có phiên mở"}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Ngày tham gia",
        cell: ({ row }) => formatDateTime(row.original.createdAt),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div
            className="text-right"
            onClick={(event) => event.stopPropagation()}
          >
            <AdminRowActions
              label={`Thao tác cho ${row.original.name}`}
              actions={[
                {
                  label: "Xem & phân quyền",
                  icon: Eye,
                  href: `/admin/members/${row.original.id}`,
                },
                ...(row.original.status === "INVITED"
                  ? [
                      {
                        label: "Gửi lại lời mời",
                        icon: MailPlus,
                        onSelect: () => void resendInvite(row.original),
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        ),
      },
    ],
    [resendInvite, user?.id],
  );

  const summary = data?.summary;
  const cards = summary
    ? [
        {
          label: "Quản trị viên",
          value: summary.admins,
          hint: "Đang hoạt động",
          icon: ShieldCheck,
        },
        {
          label: "Nhiếp ảnh gia",
          value: summary.photographers,
          hint: "Đang hoạt động",
          icon: Camera,
        },
        {
          label: "Chờ nhận lời mời",
          value: summary.invited,
          hint: "Chưa đặt mật khẩu",
          icon: MonitorSmartphone,
        },
        {
          label: "Đã khoá",
          value: summary.suspended,
          hint: "Không thể đăng nhập",
          icon: UserX,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Thành viên & phân quyền"
        description="Mời người vào studio, gán vai trò, khoá tài khoản và kiểm soát phiên đăng nhập."
        actions={
          <Button size="lg" className="px-4" onClick={() => setInviting(true)}>
            <UserPlus className="size-4" />
            Mời thành viên
          </Button>
        }
      />
      <MembersTabs />

      <section
        aria-label="Tổng quan thành viên"
        className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
      >
        {summary
          ? cards.map((card) => (
              <Card key={card.label} className="min-w-0 py-0">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {card.label}
                    </p>
                    <card.icon className="size-4 text-muted-foreground" />
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {card.hint}
                  </p>
                </CardContent>
              </Card>
            ))
          : Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
      </section>

      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={data?.rows ?? []}
        total={data?.total ?? 0}
        query={query}
        update={update}
        loading={loading}
        onRowClick={(member) => router.push(`/admin/members/${member.id}`)}
        searchPlaceholder="Tìm tên, email hoặc tên hiển thị…"
        emptyMessage="Chưa có thành viên phù hợp."
        filterOptions={(["ACTIVE", "INVITED", "SUSPENDED"] as const).map(
          (value) => ({ value, label: memberStatusLabels[value] }),
        )}
        additionalFilters={[
          {
            key: "category",
            label: "Vai trò",
            options: (["ADMIN", "PHOTOGRAPHER"] as const).map((value) => ({
              value,
              label: memberRoleLabels[value],
            })),
          },
        ]}
      />

      <InviteMemberDialog
        open={inviting}
        onOpenChange={setInviting}
        onInvited={(member) => {
          setInviting(false);
          refresh();
          router.push(`/admin/members/${member.id}`);
        }}
      />
    </div>
  );
}
