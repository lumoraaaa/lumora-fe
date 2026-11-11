"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, Camera, Images, Layers3, ArrowUpRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { api, vnd } from "@/lib/api";
import type { Category, Photographer, ServicePackage } from "@/lib/types";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [photographers, setPhotographers] = useState<Photographer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api<Category[]>("/admin/categories"),
      api<ServicePackage[]>("/admin/packages"),
      api<Photographer[]>("/admin/photographers"),
    ])
      .then(([c, p, staff]) => {
        setCategories(c);
        setPackages(p);
        setPhotographers(staff);
      })
      .catch(() => setError("Không tải được số liệu quản trị."))
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: "Tổng gói chụp",
      value: packages.length,
      note: "Tất cả trạng thái",
      icon: Images,
      href: "/admin/services",
    },
    {
      label: "Gói đang hiển thị",
      value: packages.filter((item) => item.status === "PUBLISHED").length,
      note: "Đã công khai",
      icon: BarChart3,
      href: "/admin/services",
    },
    {
      label: "Danh mục",
      value: categories.filter((item) => item.isActive).length,
      note: "Đang hoạt động",
      icon: Layers3,
      href: "/admin/services/categories",
    },
    {
      label: "Nhiếp ảnh gia",
      value: photographers.length,
      note: `${photographers.filter((item) => item.isAvailable).length} sẵn sàng nhận lịch`,
      icon: Camera,
      href: "/admin/photographers",
    },
  ];
  const chartData = categories.map((category) => ({
    name: category.name,
    total: packages.filter((item) => item.categoryId === category.id).length,
  }));

  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      <AdminPageHeader
        title="Dashboard"
        description="Tổng quan nội dung và nhân sự của Lumora Studio."
        actions={
          <Button asChild size="lg" className="px-4">
            <Link href="/admin/services">
              Quản lý dịch vụ <ArrowUpRight className="ml-1 size-4" />
            </Link>
          </Button>
        }
      />
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Tổng quan</TabsTrigger>
          <TabsTrigger value="analytics">Phân tích</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-5">
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, note, icon: Icon, href }) => (
              <Card key={label} className="gap-0 shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-5">
                  <CardTitle className="text-sm font-medium">{label}</CardTitle>
                  <Icon className="size-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">
                    {loading ? <Skeleton className="h-9 w-16" /> : value}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                  <Link
                    href={href}
                    className="mt-4 inline-flex items-center text-xs font-medium hover:underline"
                  >
                    Xem chi tiết <ArrowUpRight className="ml-1 size-3" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Gói chụp theo danh mục</CardTitle>
                <CardDescription>
                  Số gói hiện có trong từng danh mục dịch vụ.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-80 w-full" />
                ) : chartData.length ? (
                  <ChartContainer
                    config={{ total: { label: "Số gói", color: "#11182f" } }}
                    className="h-[330px] w-full aspect-auto"
                  >
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, bottom: 5, left: -20 }}
                    >
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        tickFormatter={(value: string) =>
                          value.length > 12 ? `${value.slice(0, 11)}…` : value
                        }
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                      />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent />}
                      />
                      <Bar
                        dataKey="total"
                        fill="var(--color-total)"
                        radius={[5, 5, 0, 0]}
                        maxBarSize={54}
                      />
                    </BarChart>
                  </ChartContainer>
                ) : (
                  <div className="flex h-80 items-center justify-center text-sm text-muted-foreground">
                    Chưa có dữ liệu danh mục.
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Gói chụp gần đây</CardTitle>
                <CardDescription>
                  Các gói đang được quản lý trong hệ thống.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {loading ? (
                  Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))
                ) : packages.length ? (
                  packages.slice(0, 5).map((item) => (
                    <div className="flex items-center gap-3" key={item.id}>
                      <Avatar className="size-10">
                        <AvatarFallback className="bg-muted text-xs font-semibold">
                          {item.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.category.name}
                        </p>
                      </div>
                      <span className="whitespace-nowrap text-sm font-semibold">
                        {vnd(item.priceVnd)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-14 text-center text-sm text-muted-foreground">
                    Chưa có gói chụp.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="analytics" className="space-y-5">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Trạng thái nội dung</CardTitle>
              <CardDescription>
                Thống kê trực tiếp từ dữ liệu dịch vụ hiện có.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                {(
                  [
                    ["Công khai", "PUBLISHED"],
                    ["Bản nháp", "DRAFT"],
                    ["Lưu trữ", "ARCHIVED"],
                  ] as const
                ).map(([label, status]) => (
                  <div key={status} className="rounded-lg border p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {label}
                      </span>
                      <Badge variant="secondary">{status}</Badge>
                    </div>
                    <p className="text-3xl font-bold">
                      {packages.filter((item) => item.status === status).length}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
