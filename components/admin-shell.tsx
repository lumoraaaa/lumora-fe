"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { ChevronsUpDown, LogOut, Search } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/use-auth";
import type { UserRole } from "@/lib/types";
import {
  findActiveNavigationItem,
  navigableItems,
  navigationForRole,
  navigationRoleFromUser,
} from "@/lib/admin-navigation";
import { AdminNavigation } from "@/components/admin-navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NotificationBell } from "@/components/workspace/notification-bell";

export function AdminShell({
  children,
  role = "ADMIN",
}: {
  children: ReactNode;
  role?: Extract<UserRole, "ADMIN" | "PHOTOGRAPHER">;
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const router = useRouter();
  const { user, loading, error } = useAuth(role);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigationRole = user ? navigationRoleFromUser(user.role) : null;
  const groups = navigationRole ? navigationForRole(navigationRole) : [];
  const current = findActiveNavigationItem(groups, pathname, search);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    window.dispatchEvent(new Event("lumora-auth"));
    router.push("/login");
  }

  if (loading)
    return (
      <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-4 p-8">
        <Skeleton className="h-10 w-52" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  if (!user)
    return (
      <main className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
        <div className="rounded-xl border bg-card p-8 shadow-sm">
          <h1 className="text-xl font-semibold">
            {role === "ADMIN" ? "Khu vực quản trị" : "Không gian nhiếp ảnh gia"}
          </h1>
          <p role="alert" className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>
          <Button asChild className="mt-5">
            <Link href="/login">Đăng nhập</Link>
          </Button>
        </div>
      </main>
    );

  return (
    <TooltipProvider>
      <SidebarProvider className="bg-background text-foreground">
        <Sidebar variant="sidebar" collapsible="icon">
          <SidebarHeader className="h-20 justify-center px-4 group-data-[collapsible=icon]:px-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild size="lg" className="h-12 px-1">
                  <Link href={role === "ADMIN" ? "/admin" : "/staff"}>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black tracking-tighter text-primary-foreground group-data-[collapsible=icon]:size-7">
                      L.
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-base font-bold tracking-tight">
                        {role === "ADMIN" ? "LUMORA Admin" : "LUMORA Studio"}
                      </span>
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <AdminNavigation
            groups={groups}
            pathname={pathname}
            search={search}
          />
          <SidebarFooter className="border-t p-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="h-12">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-muted text-xs font-semibold">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="truncate text-sm font-medium">
                      {user.name}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel>
                  {role === "ADMIN"
                    ? "Tài khoản quản trị"
                    : "Tài khoản nhiếp ảnh gia"}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={logout}>
                  <LogOut className="mr-2 size-4" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="min-w-0 overflow-hidden">
          <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger className="shrink-0" />
              <Separator orientation="vertical" className="mr-1 h-5" />
              <Breadcrumb className="lg:hidden">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-medium">
                      {current?.title ??
                        (role === "ADMIN" ? "Dashboard" : "Công việc")}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSearchOpen(true)}
                className="hidden w-72 justify-between text-muted-foreground md:flex lg:w-96"
              >
                <span className="flex items-center gap-2">
                  <Search className="size-4" />
                  {role === "ADMIN"
                    ? "Tìm trong quản trị"
                    : "Tìm trang làm việc"}
                </span>
                <kbd className="rounded border px-1.5 text-[10px]">⌘ K</kbd>
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(true)}
                aria-label={
                  role === "ADMIN" ? "Tìm trong quản trị" : "Tìm trang làm việc"
                }
                className="md:hidden"
              >
                <Search className="size-4" />
              </Button>
              <NotificationBell />
              <Badge variant="outline" className="hidden sm:inline-flex">
                {role === "ADMIN" ? "Chủ studio" : "Nhiếp ảnh gia"}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-muted text-xs font-semibold">
                        {user.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    {user.name}
                    <span className="block truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={logout}>
                    <LogOut className="mr-2 size-4" />
                    Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-x-hidden bg-background p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
        <CommandDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          title={role === "ADMIN" ? "Tìm trong quản trị" : "Tìm trang làm việc"}
          description={
            role === "ADMIN"
              ? "Chọn trang quản trị cần mở"
              : "Chọn trang làm việc cần mở"
          }
        >
          <Command>
            <CommandInput
              placeholder={
                role === "ADMIN"
                  ? "Tìm trang quản trị..."
                  : "Tìm trang làm việc..."
              }
            />
            <CommandList>
              <CommandEmpty>Không tìm thấy trang.</CommandEmpty>
              {groups
                .filter((group) => navigableItems([group]).length > 0)
                .map((group) => (
                  <CommandGroup key={group.title} heading={group.title}>
                    {navigableItems([group]).map((item) => (
                      <CommandItem
                        key={item.href}
                        value={`${group.title} ${item.title}`}
                        onSelect={() => {
                          setSearchOpen(false);
                          router.push(item.href);
                        }}
                      >
                        <item.icon />
                        {item.title}
                        <CommandShortcut>↵</CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ))}
            </CommandList>
          </Command>
        </CommandDialog>
      </SidebarProvider>
      <Toaster position="top-right" />
    </TooltipProvider>
  );
}
