import Link from "next/link";
import { Fragment, type MouseEventHandler, type ReactNode } from "react";
import {
  AdminRowActions,
  type RowAction,
} from "@/components/admin-row-actions";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export type PageBreadcrumb = {
  label: string;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type PageHeaderProps = {
  title: string;
  breadcrumbs?: readonly PageBreadcrumb[];
  description?: ReactNode;
  metadata?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  moreActions?: RowAction[];
};

/** Compact title area shared by every Admin index, detail and editor page. */
export function PageHeader({
  title,
  breadcrumbs,
  description,
  metadata,
  badge,
  actions,
  moreActions,
}: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="min-w-0">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb className="mb-2">
            <BreadcrumbList className="text-xs">
              {breadcrumbs.map((item) => (
                <Fragment key={`${item.href}-${item.label}`}>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href={item.href} onClick={item.onClick}>
                        {item.label}
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              ))}
              <BreadcrumbItem>
                <BreadcrumbPage className="max-w-[min(60vw,420px)] truncate font-medium">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        )}
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="min-w-0 break-words text-[27px] font-semibold leading-8 tracking-[-0.025em] text-foreground">
            {title}
          </h1>
          {badge}
        </div>
        {(description || metadata) && (
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-5 text-muted-foreground">
            {description && <span>{description}</span>}
            {metadata && <span>{metadata}</span>}
          </div>
        )}
      </div>
      {(actions || (moreActions && moreActions.length > 0)) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 [&_[data-slot=button]]:h-9">
          {actions}
          {moreActions && moreActions.length > 0 && (
            <AdminRowActions actions={moreActions} label="Thao tác khác" />
          )}
        </div>
      )}
    </header>
  );
}
