"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CalendarCheck,
  CalendarX,
  CircleCheck,
  CircleMinus,
  Eye,
  MailPlus,
  Pencil,
  Plus,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { Photographer } from "@/lib/types";
import { useAdminTableData } from "@/hooks/use-admin-table-data";
import { useAdminTableQuery } from "@/hooks/use-admin-table-query";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminConfirmAction } from "@/components/admin-confirm-action";
import { AdminDataTable } from "@/components/admin-data-table";
import { AdminMessage } from "@/components/admin-message";
import { AdminRowActions } from "@/components/admin-row-actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PendingAction = { item: Photographer; kind: "status" | "availability" };

export function AdminPhotographersIndex() {
  const router = useRouter();
  const { query, update } = useAdminTableQuery();
  const { rows, total, loading, error, refresh } =
    useAdminTableData<Photographer>("/admin/photographers/table", query);
  const [viewing, setViewing] = useState<Photographer | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [busy, setBusy] = useState(false);
  const columns = useMemo<ColumnDef<Photographer>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Mã",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="font-medium text-slate-600">
            PHT-{row.original.id.slice(0, 6).toUpperCase()}
          </span>
        ),
      },
      {
        accessorKey: "displayName",
        header: "Nhiếp ảnh gia",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              <AvatarFallback className="text-xs">
                {row.original.displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-slate-900">
                {row.original.displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {row.original.user.email}
              </p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "experienceYears",
        header: "Kinh nghiệm",
        cell: ({ row }) => `${row.original.experienceYears} năm`,
      },
      {
        id: "status",
        header: "Tài khoản",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline" className="gap-1.5 border-slate-200 py-1">
            {row.original.user.status === "ACTIVE" ? (
              <CircleCheck className="size-3.5 text-slate-500" />
            ) : (
              <CircleMinus className="size-3.5 text-slate-500" />
            )}
            {row.original.user.status === "ACTIVE"
              ? "Hoạt động"
              : row.original.user.status === "INVITED"
                ? "Đã mời"
                : "Tạm ngưng"}
          </Badge>
        ),
      },
      {
        id: "availability",
        header: "Nhận lịch",
        enableSorting: false,
        cell: ({ row }) => (
          <Badge variant="outline" className="gap-1.5 border-slate-200 py-1">
            {row.original.isAvailable ? (
              <CircleCheck className="size-3.5 text-slate-500" />
            ) : (
              <CircleMinus className="size-3.5 text-slate-500" />
            )}
            {row.original.isAvailable ? "Sẵn sàng" : "Tạm nghỉ"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="text-right">
            <AdminRowActions
              actions={[
                {
                  label: "Xem hồ sơ",
                  icon: Eye,
                  onSelect: () => setViewing(row.original),
                },
                {
                  label: "Chỉnh sửa",
                  icon: Pencil,
                  href: `/admin/photographers/${row.original.id}/edit`,
                },
                {
                  label: row.original.isAvailable
                    ? "Ngừng nhận lịch"
                    : "Cho nhận lịch",
                  icon: row.original.isAvailable ? CalendarX : CalendarCheck,
                  separator: true,
                  onSelect: () =>
                    setPending({ item: row.original, kind: "availability" }),
                },
                ...(row.original.user.status === "INVITED"
                  ? [
                      {
                        label: "Gửi lại lời mời",
                        icon: MailPlus,
                        onSelect: () => resendInvite(row.original),
                      },
                    ]
                  : [
                      {
                        label:
                          row.original.user.status === "ACTIVE"
                            ? "Tạm ngưng tài khoản"
                            : "Kích hoạt tài khoản",
                        icon:
                          row.original.user.status === "ACTIVE"
                            ? UserX
                            : UserCheck,
                        danger: row.original.user.status === "ACTIVE",
                        onSelect: () =>
                          setPending({
                            item: row.original,
                            kind: "status" as const,
                          }),
                      },
                    ]),
              ]}
            />
          </div>
        ),
      },
    ],
    [],
  );

  async function resendInvite(item: Photographer) {
    try {
      await api(`/admin/photographers/${item.id}/resend-invite`, {
        method: "POST",
      });
      toast.success(`Đã gửi lại lời mời tới ${item.user.email}.`);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không gửi được lời mời.",
      );
    }
  }

  async function confirmAction() {
    if (!pending) return;
    setBusy(true);
    try {
      if (pending.kind === "availability")
        await api(`/admin/photographers/${pending.item.id}`, {
          method: "PATCH",
          body: JSON.stringify({ isAvailable: !pending.item.isAvailable }),
        });
      else
        await api(`/admin/photographers/${pending.item.id}/status`, {
          method: "PATCH",
          body: JSON.stringify({
            status:
              pending.item.user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
          }),
        });
      toast.success("Đã cập nhật trạng thái nhiếp ảnh gia.");
      setPending(null);
      refresh();
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Không cập nhật được trạng thái.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Nhiếp ảnh gia"
        description="Quản lý đội ngũ và trạng thái nhận lịch."
        actions={
          <Button asChild size="lg" className="px-4">
            <Link href="/admin/photographers/new">
              <Plus className="size-4" />
              Mời nhiếp ảnh gia
            </Link>
          </Button>
        }
      />
      <AdminMessage error={error} />
      <AdminDataTable
        columns={columns}
        rows={rows}
        total={total}
        query={query}
        update={update}
        loading={loading}
        onRowClick={(item) =>
          router.push(
            `/admin/photographers/${encodeURIComponent(item.id)}/edit`,
          )
        }
        searchPlaceholder="Tìm tên hoặc email..."
        emptyMessage="Chưa có nhiếp ảnh gia phù hợp."
        filterOptions={[
          { value: "ACTIVE", label: "Hoạt động" },
          { value: "INVITED", label: "Đã mời" },
          { value: "SUSPENDED", label: "Tạm ngưng" },
          { value: "available", label: "Sẵn sàng nhận lịch" },
          { value: "unavailable", label: "Tạm nghỉ" },
        ]}
      />
      <Dialog
        open={!!viewing}
        onOpenChange={(open) => !open && setViewing(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{viewing?.displayName}</DialogTitle>
            <DialogDescription>
              {viewing?.user.name} · {viewing?.user.email}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {viewing?.bio || "Chưa có giới thiệu."}
          </p>
          <div className="flex flex-wrap gap-2">
            {viewing?.styles.map((style) => (
              <Badge key={style} variant="outline">
                {style}
              </Badge>
            ))}
          </div>
          <p className="text-sm">Kinh nghiệm: {viewing?.experienceYears} năm</p>
          {viewing && (
            <Button asChild variant="outline">
              <Link href={`/admin/photographers/${viewing.id}/edit`}>
                Chỉnh sửa hồ sơ
              </Link>
            </Button>
          )}
        </DialogContent>
      </Dialog>
      <AdminConfirmAction
        open={!!pending}
        onOpenChange={(open) => !open && setPending(null)}
        title={
          pending?.kind === "status"
            ? "Đổi trạng thái tài khoản?"
            : "Đổi trạng thái nhận lịch?"
        }
        description={
          pending?.kind === "status"
            ? `Tài khoản ${pending.item.displayName} sẽ ${pending.item.user.status === "ACTIVE" ? "bị tạm ngưng" : "được kích hoạt lại"}.`
            : `Nhiếp ảnh gia ${pending?.item.displayName} sẽ ${pending?.item.isAvailable ? "ngừng" : "bắt đầu"} nhận lịch.`
        }
        confirmLabel="Xác nhận"
        busy={busy}
        onConfirm={confirmAction}
      />
    </div>
  );
}
