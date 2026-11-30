"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, Minus, Search } from "lucide-react";
import { api } from "@/lib/api";
import {
  audienceLabels,
  moduleLabel,
  type Audience,
  type PermissionMatrix,
  type RouteAccess,
} from "@/lib/members";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { MembersTabs } from "@/components/members/members-ui";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const methodTone: Record<string, string> = {
  GET: "bg-sky-50 text-sky-800 border-sky-200",
  POST: "bg-emerald-50 text-emerald-800 border-emerald-200",
  PATCH: "bg-amber-50 text-amber-900 border-amber-200",
  PUT: "bg-amber-50 text-amber-900 border-amber-200",
  DELETE: "bg-red-50 text-red-700 border-red-200",
};

const kindLabels: Record<RouteAccess["kind"], string> = {
  PUBLIC: "Công khai",
  SIGNED_IN: "Mọi tài khoản đã đăng nhập",
  ROLES: "Theo vai trò",
};

function AccessCell({ allowed, total }: { allowed: number; total: number }) {
  if (allowed === 0)
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Minus className="size-4" />
        <span className="sr-only">Không có quyền</span>
      </span>
    );
  if (allowed === total)
    return (
      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
        <Check className="size-4" />
        Toàn bộ
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-amber-800">
      <span className="size-2 rounded-full bg-amber-500" />
      {allowed}/{total}
    </span>
  );
}

export function AdminPermissionMatrix() {
  const [matrix, setMatrix] = useState<PermissionMatrix | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [focus, setFocus] = useState<Audience | "">("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  useEffect(() => {
    api<PermissionMatrix>("/admin/members/permissions")
      .then(setMatrix)
      .catch((cause) =>
        setError(
          cause instanceof Error
            ? cause.message
            : "Không tải được ma trận quyền.",
        ),
      );
  }, []);

  const modules = useMemo(() => {
    if (!matrix) return [];
    const term = search.trim().toLowerCase();
    return matrix.modules
      .filter((module) => !focus || module.access[focus] > 0)
      .filter(
        (module) =>
          !term ||
          moduleLabel(module.key).toLowerCase().includes(term) ||
          module.key.includes(term) ||
          module.routes.some((route) => route.path.includes(term)),
      )
      .sort((a, b) =>
        moduleLabel(a.key).localeCompare(moduleLabel(b.key), "vi"),
      );
  }, [matrix, search, focus]);

  function toggle(key: string) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Thành viên & phân quyền"
        description="Ma trận được đọc trực tiếp từ cấu hình bảo vệ của API, nên luôn khớp với quyền máy chủ đang áp dụng."
      />
      <MembersTabs />
      <AdminMessage error={error} />

      <section
        aria-label="Số API mỗi vai trò được gọi"
        className="grid grid-cols-2 gap-4 xl:grid-cols-4"
      >
        {matrix
          ? matrix.audiences.map((audience) => (
              <button
                key={audience}
                type="button"
                aria-pressed={focus === audience}
                onClick={() => setFocus(focus === audience ? "" : audience)}
                className="text-left"
              >
                <Card
                  className={cn(
                    "min-w-0 py-0 transition-shadow hover:shadow-md",
                    focus === audience && "ring-2 ring-slate-900",
                  )}
                >
                  <CardContent className="p-5">
                    <p className="text-sm text-muted-foreground">
                      {audienceLabels[audience]}
                    </p>
                    <p className="mt-2 text-2xl font-bold tabular-nums">
                      {matrix.totals[audience]}
                      <span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        / {matrix.totals.routes} API
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {focus === audience
                        ? "Đang lọc theo vai trò này"
                        : "Bấm để chỉ xem nhóm có quyền"}
                    </p>
                  </CardContent>
                </Card>
              </button>
            ))
          : Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
      </section>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm nhóm chức năng hoặc đường dẫn API…"
          className="pl-9"
          aria-label="Tìm trong ma trận quyền"
        />
      </div>

      <Card className="overflow-hidden py-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Nhóm chức năng
                </th>
                {(matrix?.audiences ?? []).map((audience) => (
                  <th
                    key={audience}
                    scope="col"
                    className={cn(
                      "px-4 py-3 font-medium",
                      focus === audience && "text-slate-900",
                    )}
                  >
                    {audienceLabels[audience]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {!matrix &&
                Array.from({ length: 6 }, (_, index) => (
                  <tr key={index}>
                    <td colSpan={5} className="px-4 py-3">
                      <Skeleton className="h-5" />
                    </td>
                  </tr>
                ))}
              {matrix && modules.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    Không có nhóm chức năng phù hợp.
                  </td>
                </tr>
              )}
              {modules.map((module) => {
                const expanded = open.has(module.key);
                return (
                  <Fragment key={module.key}>
                    <tr className="hover:bg-slate-50/60">
                      <th
                        scope="row"
                        className="px-4 py-3 text-left font-normal"
                      >
                        <button
                          type="button"
                          onClick={() => toggle(module.key)}
                          aria-expanded={expanded}
                          className="flex items-center gap-2 text-left"
                        >
                          <ChevronRight
                            className={cn(
                              "size-4 shrink-0 text-muted-foreground transition-transform",
                              expanded && "rotate-90",
                            )}
                          />
                          <span>
                            <span className="font-medium text-slate-900">
                              {moduleLabel(module.key)}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {module.routes.length} API · {module.key}
                            </span>
                          </span>
                        </button>
                      </th>
                      {matrix!.audiences.map((audience) => (
                        <td key={audience} className="px-4 py-3">
                          <AccessCell
                            allowed={module.access[audience]}
                            total={module.routes.length}
                          />
                        </td>
                      ))}
                    </tr>
                    {expanded &&
                      module.routes.map((route) => (
                        <tr
                          key={`${route.method} ${route.path}`}
                          className="bg-slate-50/50 text-xs"
                        >
                          <td className="py-2 pr-4 pl-10">
                            <span className="flex min-w-0 items-center gap-2">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "w-14 justify-center font-mono text-[10px]",
                                  methodTone[route.method],
                                )}
                              >
                                {route.method}
                              </Badge>
                              <code className="truncate text-slate-700">
                                {route.path}
                              </code>
                            </span>
                            <span className="mt-1 block pl-16 text-muted-foreground">
                              {kindLabels[route.kind]}
                            </span>
                          </td>
                          {matrix!.audiences.map((audience) => (
                            <td key={audience} className="px-4 py-2">
                              {route.audiences.includes(audience) ? (
                                <Check
                                  className="size-4 text-emerald-700"
                                  aria-label="Được phép"
                                />
                              ) : (
                                <Minus
                                  className="size-4 text-slate-300"
                                  aria-label="Không được phép"
                                />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Ma trận thể hiện quyền theo vai trò. Ngoài ra máy chủ còn kiểm tra quyền
        theo bản ghi: nhiếp ảnh gia chỉ thấy lịch chụp được giao, khách hàng chỉ
        thấy đơn và album của chính mình. Đường dẫn được hiển thị không kèm tiền
        tố <code>/api/v1</code>.
      </p>
    </div>
  );
}
