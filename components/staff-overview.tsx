"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  formatShootTime,
  shootLabels,
  type StaffDashboard,
} from "@/lib/shoots";
import { AdminPageHeader } from "@/components/admin-page-header";
import { AdminMessage } from "@/components/admin-message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StaffOverview() {
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<StaffDashboard>("/staff/dashboard")
      .then(setData)
      .catch((e) =>
        setError(e instanceof Error ? e.message : "Không tải được tổng quan."),
      );
  }, []);
  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <AdminPageHeader
        title="Không gian nhiếp ảnh gia"
        description={
          data
            ? `Xin chào ${data.profile.displayName}. Đây là công việc của bạn tại Lumora.`
            : "Lịch chụp, ảnh và hồ sơ của bạn."
        }
      />
      <AdminMessage error={error} />
      {!data && !error ? (
        <Skeleton className="h-56 w-full" />
      ) : (
        data && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Lịch sắp tới",
                  value: data.upcoming,
                  icon: CalendarDays,
                },
                { label: "Đang thực hiện", value: data.active, icon: Clock3 },
                {
                  label: "Đã bàn giao",
                  value: data.delivered,
                  icon: CheckCircle2,
                },
              ].map((metric) => (
                <Card key={metric.label}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {metric.label}
                    </CardTitle>
                    <metric.icon className="size-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{metric.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Buổi chụp kế tiếp</CardTitle>
                </CardHeader>
                <CardContent>
                  {data.next ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xl font-semibold">
                          {data.next.customerName}
                        </p>
                        <Badge variant="outline">
                          {shootLabels[data.next.status]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formatShootTime(data.next.startAt)} ·{" "}
                        {data.next.location}
                      </p>
                      <Button asChild>
                        <Link href={`/staff/bookings/${data.next.id}`}>
                          Xem công việc
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        Chưa có buổi chụp sắp tới.
                      </p>
                      <Button asChild variant="outline">
                        <Link href="/staff/schedule">
                          Kiểm tra lịch làm việc
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Truy cập nhanh</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {[
                    {
                      href: "/staff/bookings",
                      label: "Công việc của tôi",
                      icon: CalendarDays,
                    },
                    {
                      href: "/staff/schedule",
                      label: "Lịch làm việc",
                      icon: Clock3,
                    },
                    {
                      href: "/staff/portfolio",
                      label: "Portfolio",
                      icon: Camera,
                    },
                    {
                      href: "/staff/profile",
                      label: "Hồ sơ của tôi",
                      icon: UserRound,
                    },
                  ].map((item) => (
                    <Button
                      key={item.href}
                      asChild
                      variant="outline"
                      className="justify-start"
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4" />
                        {item.label}
                      </Link>
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </>
        )
      )}
    </div>
  );
}
