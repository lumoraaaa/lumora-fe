"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Camera,
  ChevronsUpDown,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Search,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/use-auth";
import type { ShootBookingSummary } from "@/lib/shoots";
import { formatDate, formatTime } from "@/lib/workspace";
import { LumoraLogo } from "@/components/site-header";
import { NotificationBell } from "@/components/workspace/notification-bell";
import { StatusBadge } from "@/components/workspace/states";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Kbd } from "@/components/ui/kbd";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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

const groups = [
  {
    label: "Làm việc",
    items: [
      { href: "/staff", title: "Tổng quan", icon: LayoutDashboard },
      { href: "/staff/bookings", title: "Buổi chụp", icon: Camera },
      { href: "/staff/schedule", title: "Lịch làm việc", icon: CalendarDays },
    ],
  },
  {
    label: "Hồ sơ nghề nghiệp",
    items: [
      { href: "/staff/portfolio", title: "Portfolio", icon: Images },
      { href: "/staff/media", title: "Media", icon: Images },
      { href: "/staff/profile", title: "Hồ sơ cá nhân", icon: UserRound },
    ],
  },
] as const;

function titleFor(pathname: string) {
  if (/^\/staff\/bookings\/[^/]+/.test(pathname)) return "Không gian dự án";
  if (/^\/staff\/portfolio\/(new|[^/]+\/edit)/.test(pathname))
    return "Biên tập bộ ảnh";
  for (const group of groups)
    for (const item of group.items)
      if (
        item.href === "/staff"
          ? pathname === "/staff"
          : pathname.startsWith(item.href)
      )
        return item.title;
  return "Không gian nhiếp ảnh gia";
}

/** Quick jump to any shoot (Ctrl/⌘ + K). */
function WorkspaceSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ShootBookingSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    const timer = window.setTimeout(() => {
      setLoading(true);
      api<{ rows: ShootBookingSummary[] }>(
        `/staff/bookings?perPage=8&sort=startAt&order=desc${q ? `&q=${encodeURIComponent(q)}` : ""}`,
      )
        .then((value) => setResults(value.rows))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [open, query]);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-[#ded3bf] bg-[#fffdf8] px-4 text-sm text-muted-foreground transition hover:border-[#ba9e69]"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 truncate text-left">
          Tìm buổi chụp, khách hàng…
        </span>
        <Kbd className="hidden sm:inline-flex">Ctrl K</Kbd>
      </button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Tìm kiếm"
        description="Tìm buổi chụp theo mã, khách hàng hoặc địa điểm"
      >
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="Mã đơn, tên khách, địa điểm…"
        />
        <CommandList>
          <CommandEmpty>
            {loading ? "Đang tìm…" : "Không tìm thấy buổi chụp phù hợp."}
          </CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading="Buổi chụp">
              {results.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`${item.code ?? ""} ${item.customerName} ${item.location} ${item.id}`}
                  onSelect={() => go(`/staff/bookings/${item.id}`)}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {item.customerName}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {formatDate(item.startAt)} · {formatTime(item.startAt)} ·{" "}
                      {item.location}
                    </span>
                  </span>
                  <StatusBadge status={item.status} />
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          <CommandGroup heading="Đi tới">
            {groups.flatMap((group) =>
              group.items.map((item) => (
                <CommandItem
                  key={item.href}
                  value={`nav ${item.title}`}
                  onSelect={() => go(item.href)}
                >
                  <item.icon className="size-4" /> {item.title}
                </CommandItem>
              )),
            )}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

/**
 * Photographer workspace shell: a collapsible sidebar in Lumora's cream and
 * brown palette, a header with search and notifications, and shared toasts.
 */
export function StaffShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, error } = useAuth("PHOTOGRAPHER");

  useEffect(() => {
    document.body.classList.add("lm-theme");
    return () => document.body.classList.remove("lm-theme");
  }, []);

  async function logout() {
    await api("/auth/logout", { method: "POST" }).catch(() => undefined);
    window.dispatchEvent(new Event("lumora-auth"));
    router.push("/login");
  }

  if (loading)
    return (
      <div className="lm-site lm-surface flex min-h-svh" aria-busy>
        <div className="hidden w-64 border-r border-[#ded3bf] p-4 md:block">
          <Skeleton className="h-10 w-32" />
          <div className="mt-8 space-y-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1 space-y-4 p-8">
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );

  if (!user)
    return (
      <main className="lm-site lm-surface lm-lattice flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[22px] border border-[#ded3bf] bg-[#fffaf0] p-10 text-center">
          <LumoraLogo />
          <h1 className="lm-display mt-8 text-4xl">
            Không gian
            <br />
            <em>nhiếp ảnh gia</em>
          </h1>
          <p role="alert" className="mt-4 text-sm text-[#2f2117]/65">
            {error}
          </p>
          <Link
            href={`/login?next=${encodeURIComponent(pathname)}`}
            className="lm-pill mt-8 h-12 w-full bg-[#8e6126] text-sm text-[#f9f7f1] hover:bg-[#7a5220]"
          >
            Đăng nhập
          </Link>
        </div>
      </main>
    );

  const isActive = (href: string) =>
    href === "/staff" ? pathname === "/staff" : pathname.startsWith(href);

  return (
    <TooltipProvider>
      <SidebarProvider className="lm-site lm-surface">
        <a
          href="#workspace-main"
          className="sr-only z-50 rounded-full bg-[#8e6126] px-4 py-2 text-[#f9f7f1] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Bỏ qua tới nội dung
        </a>
        <Sidebar collapsible="icon" className="border-r border-[#ded3bf]">
          <SidebarHeader className="px-3 py-4">
            <Link
              href="/staff"
              aria-label="Lumora · Không gian nhiếp ảnh gia"
              className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:justify-center"
            >
              <span className="group-data-[collapsible=icon]:hidden">
                <LumoraLogo />
              </span>
              <span className="hidden size-8 place-items-center rounded-full bg-[#8e6126] font-[family-name:var(--font-cormorant)] text-lg font-semibold text-[#f9f7f1] group-data-[collapsible=icon]:grid">
                L
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            {groups.map((group) => (
              <SidebarGroup key={group.label}>
                <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.22em] text-[#8e6126]">
                  {group.label}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive(item.href)}
                          tooltip={item.title}
                          className="h-10 rounded-full data-[active=true]:bg-[#8e6126] data-[active=true]:text-[#f9f7f1]"
                        >
                          <Link
                            href={item.href}
                            aria-current={
                              isActive(item.href) ? "page" : undefined
                            }
                          >
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      className="rounded-2xl"
                      aria-label="Tài khoản"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#ba9e69]/60 bg-[#f9f7f1] font-[family-name:var(--font-cormorant)] text-base font-semibold text-[#8e6126]">
                        {user.name.slice(0, 1).toUpperCase()}
                      </span>
                      <span className="grid min-w-0 flex-1 text-left leading-tight">
                        <span className="truncate text-sm font-semibold">
                          {user.name}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </span>
                      <ChevronsUpDown className="size-4 opacity-60" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="top"
                    align="start"
                    className="w-56"
                  >
                    <DropdownMenuLabel>Nhiếp ảnh gia</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link href="/staff/profile">
                        <UserRound className="size-4" /> Hồ sơ cá nhân
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/" target="_blank">
                        <ExternalLink className="size-4" /> Xem trang Lumora
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => void logout()}>
                      <LogOut className="size-4" /> Đăng xuất
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="bg-[#f9f7f1]">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[#ded3bf]/80 bg-[#f9f7f1]/90 px-4 backdrop-blur sm:px-6">
            <SidebarTrigger
              className="rounded-full"
              aria-label="Thu gọn hoặc mở thanh điều hướng"
            />
            <p className="hidden min-w-0 truncate text-sm font-semibold md:block">
              {titleFor(pathname)}
            </p>
            <div className="flex flex-1 justify-end md:justify-center">
              <WorkspaceSearch />
            </div>
            <NotificationBell />
          </header>
          <div
            id="workspace-main"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
      <Toaster position="top-right" richColors />
    </TooltipProvider>
  );
}
