"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type RowAction = {
  label: string;
  icon: LucideIcon;
  href?: string;
  target?: "_blank" | "_self";
  onSelect?: () => void;
  danger?: boolean;
  separator?: boolean;
};

export function AdminRowActions({
  actions,
  label = "Thao tác",
}: {
  actions: RowAction[];
  label?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <div key={`${action.label}-${index}`}>
              {action.separator && <DropdownMenuSeparator />}
              {action.href ? (
                <DropdownMenuItem
                  asChild
                  variant={action.danger ? "destructive" : "default"}
                >
                  <Link
                    href={action.href}
                    target={action.target}
                    rel={
                      action.target === "_blank"
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    <Icon className="size-4" />
                    {action.label}
                  </Link>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onSelect={action.onSelect}
                  variant={action.danger ? "destructive" : "default"}
                >
                  <Icon className="size-4" />
                  {action.label}
                </DropdownMenuItem>
              )}
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
