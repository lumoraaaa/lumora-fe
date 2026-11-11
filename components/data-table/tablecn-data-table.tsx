"use client";

// Adapted from tablecn's DataTable (MIT, sadmann7/tablecn) for TanStack Table v8.
// The tablecn registry currently targets v9; this keeps Lumora's existing data API.
import { flexRender, type Table as TanStackTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function TablecnDataTable<T>({
  table,
  loading,
  emptyMessage,
  pageSize,
  onRowClick,
}: {
  table: TanStackTable<T>;
  loading: boolean;
  emptyMessage: string;
  pageSize: number;
  onRowClick?: (row: T) => void;
}) {
  const visibleColumns = table.getVisibleLeafColumns().length;

  return (
    <div
      data-slot="data-table"
      className="overflow-hidden rounded-xl border border-slate-200 bg-background shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <Table className="min-w-[760px] text-[13px]">
        <TableHeader className="bg-white">
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className="h-12 px-4 font-semibold text-slate-900 first:pl-5 last:pr-5"
                  aria-sort={
                    header.column.getIsSorted() === "asc"
                      ? "ascending"
                      : header.column.getIsSorted() === "desc"
                        ? "descending"
                        : undefined
                  }
                >
                  {header.isPlaceholder ? null : header.column.getCanSort() ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="-ml-2 h-8 gap-2 px-2 font-semibold text-slate-900 hover:bg-slate-100"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {header.column.getIsSorted() === "asc" ? (
                        <ArrowUp className="size-3.5 text-slate-500" />
                      ) : header.column.getIsSorted() === "desc" ? (
                        <ArrowDown className="size-3.5 text-slate-500" />
                      ) : (
                        <ChevronsUpDown className="size-3.5 text-slate-500" />
                      )}
                    </Button>
                  ) : (
                    flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: Math.min(pageSize, 6) }, (_, index) => (
              <TableRow key={index} className="h-[60px]">
                {Array.from({ length: visibleColumns }, (_, columnIndex) => (
                  <TableCell key={columnIndex} className="px-4">
                    <Skeleton className="h-4 w-full max-w-44" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() ? "selected" : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={`h-[62px] border-slate-200/80 hover:bg-slate-50 data-[state=selected]:bg-[#f0f4fa] data-[state=selected]:hover:bg-[#eaf0f8] data-[state=selected]:focus-visible:bg-[#eaf0f8] focus-visible:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${onRowClick ? "cursor-pointer" : ""}`}
                onClick={(event) => {
                  if (
                    (event.target as Element).closest(
                      "button, a, input, select, textarea, [role='button'], [role='checkbox']",
                    )
                  )
                    return;
                  onRowClick?.(row.original);
                }}
                onKeyDown={(event) => {
                  if (
                    event.target !== event.currentTarget ||
                    (event.key !== "Enter" && event.key !== " ")
                  )
                    return;
                  event.preventDefault();
                  onRowClick?.(row.original);
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="max-w-[460px] px-4 py-3.5 text-slate-800 first:pl-5 last:pr-5"
                    onClick={
                      cell.column.id === "select" || cell.column.id === "actions"
                        ? (event) => event.stopPropagation()
                        : undefined
                    }
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={visibleColumns}
                className="h-56 text-center text-sm text-muted-foreground"
              >
                <div className="flex flex-col items-center justify-center gap-2">
                  <span className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Inbox className="size-5" />
                  </span>
                  <span>{emptyMessage}</span>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
