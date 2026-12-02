"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  isNavigationItemActive,
  type NavigationGroup,
  type NavigationItem,
} from "@/lib/admin-navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
const activeClassName =
  "h-10 px-3 data-active:bg-primary! data-active:text-primary-foreground! data-active:hover:bg-primary! data-active:hover:text-primary-foreground!";

function NavigationMenuItem({
  item,
  pathname,
  search,
}: {
  item: NavigationItem;
  pathname: string;
  search: string;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const Icon = item.icon;
  const active = isNavigationItemActive(item, pathname, search);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        tooltip={item.status === "beta" ? `${item.title} · Beta` : item.title}
        className={activeClassName}
      >
        <Link href={item.href} onClick={() => isMobile && setOpenMobile(false)}>
          <Icon />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
      {item.status === "beta" && (
        <SidebarMenuBadge className="text-[10px]">Beta</SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  );
}

function NavigationSection({
  group,
  pathname,
  search,
}: {
  group: NavigationGroup;
  pathname: string;
  search: string;
}) {
  const { state, isMobile } = useSidebar();
  const active = group.items.some((item) =>
    isNavigationItemActive(item, pathname, search),
  );
  const [open, setOpen] = useState(group.defaultOpen || active);
  const collapsed = state === "collapsed" && !isMobile;

  return (
    <Collapsible
      open={collapsed || open}
      onOpenChange={setOpen}
      className="group/nav-group"
    >
      <SidebarGroup>
        <SidebarGroupLabel
          asChild
          className="font-semibold uppercase tracking-wide"
        >
          <CollapsibleTrigger
            aria-label={`${open ? "Thu gọn" : "Mở"} nhóm ${group.title}`}
          >
            <span>{group.title}</span>
            <ChevronDown className="ml-auto transition-transform group-data-[state=open]/nav-group:rotate-180" />
          </CollapsibleTrigger>
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {group.items.map((item) => (
                <NavigationMenuItem
                  key={item.title}
                  item={item}
                  pathname={pathname}
                  search={search}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export function AdminNavigation({
  groups,
  pathname,
  search,
}: {
  groups: NavigationGroup[];
  pathname: string;
  search: string;
}) {
  return (
    <SidebarContent className="pt-4">
      {groups.map((group) => {
        const active = group.items.some((item) =>
          isNavigationItemActive(item, pathname, search),
        );
        return (
          <NavigationSection
            key={`${group.title}:${active ? pathname + search : "inactive"}`}
            group={group}
            pathname={pathname}
            search={search}
          />
        );
      })}
    </SidebarContent>
  );
}
