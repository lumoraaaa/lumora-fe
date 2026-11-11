"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
  isNavigable,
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
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const activeClassName =
  "h-10 px-3 data-active:bg-primary! data-active:text-primary-foreground! data-active:hover:bg-primary! data-active:hover:text-primary-foreground!";

function PlannedItem({
  item,
  nested = false,
}: {
  item: NavigationItem;
  nested?: boolean;
}) {
  const Icon = item.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className="block cursor-not-allowed rounded-md"
          tabIndex={0}
          aria-label={`${item.title} — Sắp ra mắt`}
        >
          {nested ? (
            <SidebarMenuSubButton
              aria-disabled="true"
              className="h-8 text-muted-foreground opacity-75!"
            >
              <Icon />
              <span>{item.title}</span>
            </SidebarMenuSubButton>
          ) : (
            <SidebarMenuButton
              disabled
              className="h-10 px-3 text-muted-foreground opacity-75!"
            >
              <Icon />
              <span>{item.title}</span>
            </SidebarMenuButton>
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent side="right">Sắp ra mắt</TooltipContent>
    </Tooltip>
  );
}

function SubItem({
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
  return (
    <SidebarMenuSubItem>
      {isNavigable(item) ? (
        <SidebarMenuSubButton
          asChild
          isActive={isNavigationItemActive(item, pathname, search)}
          className="h-8"
        >
          <Link
            href={item.href}
            onClick={() => isMobile && setOpenMobile(false)}
          >
            <Icon />
            <span>{item.title}</span>
          </Link>
        </SidebarMenuSubButton>
      ) : (
        <PlannedItem item={item} nested />
      )}
    </SidebarMenuSubItem>
  );
}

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
  const hasChildren = !!item.children?.length;
  const childActive =
    item.children?.some((child) =>
      isNavigationItemActive(child, pathname, search),
    ) ?? false;

  if (hasChildren && isNavigable(item)) {
    return (
      <Collapsible
        asChild
        defaultOpen={childActive || active}
        className="group/submenu"
      >
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={active || childActive}
            tooltip={item.title}
            className={activeClassName}
          >
            <Link
              href={item.href}
              onClick={() => isMobile && setOpenMobile(false)}
            >
              <Icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
          <CollapsibleTrigger asChild>
            <SidebarMenuAction
              aria-label={`Thu gọn hoặc mở ${item.title}`}
              className="peer-data-active/menu-button:text-primary-foreground! data-[state=open]:rotate-90"
            >
              <ChevronRight />
            </SidebarMenuAction>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children!.map((child) => (
                <SubItem
                  key={child.title}
                  item={child}
                  pathname={pathname}
                  search={search}
                />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuItem>
      {isNavigable(item) ? (
        <>
          <SidebarMenuButton
            asChild
            isActive={active}
            tooltip={
              item.status === "beta" ? `${item.title} · Beta` : item.title
            }
            className={activeClassName}
          >
            <Link
              href={item.href}
              onClick={() => isMobile && setOpenMobile(false)}
            >
              <Icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
          {item.status === "beta" && (
            <SidebarMenuBadge className="text-[10px]">Beta</SidebarMenuBadge>
          )}
        </>
      ) : (
        <PlannedItem item={item} />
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
  const active = group.items.some(
    (item) =>
      isNavigationItemActive(item, pathname, search) ||
      item.children?.some((child) =>
        isNavigationItemActive(child, pathname, search),
      ),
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
        const active = group.items.some(
          (item) =>
            isNavigationItemActive(item, pathname, search) ||
            item.children?.some((child) =>
              isNavigationItemActive(child, pathname, search),
            ),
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
