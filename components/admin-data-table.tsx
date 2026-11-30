"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import {
  CirclePlus,
  Download,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { AdminTableQuery } from "@/lib/admin-table";
import { TablecnDataTable } from "@/components/data-table/tablecn-data-table";
import { TablecnPagination } from "@/components/data-table/tablecn-pagination";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

type FilterOption = { label: string; value: string };
type ExtraFilter = {
  key: "category" | "state";
  label: string;
  options: FilterOption[];
};

function FilterButton({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-10 gap-2 rounded-lg border-dashed border-slate-300 px-3 font-semibold text-slate-800"
        >
          <CirclePlus className="size-4" />
          {label}
          {selected && (
            <span className="max-w-32 truncate rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium">
              {selected.label}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={value || "all"}
          onValueChange={(next) => onChange(next === "all" ? "" : next)}
        >
          <DropdownMenuRadioItem value="all">Tất cả</DropdownMenuRadioItem>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminDataTable<T extends { id: string }>({
  columns,
  rows,
  total,
  query,
  update,
  loading,
  searchPlaceholder,
  filterOptions,
  filterLabel = "Trạng thái",
  additionalFilters,
  emptyMessage = "Không có dữ liệu phù hợp.",
  toolbar,
  onRowClick,
}: {
  columns: ColumnDef<T>[];
  rows: T[];
  total: number;
  query: AdminTableQuery;
  update: (patch: Partial<AdminTableQuery>) => void;
  loading: boolean;
  searchPlaceholder: string;
  filterOptions?: FilterOption[];
  filterLabel?: string;
  additionalFilters?: ExtraFilter[];
  emptyMessage?: string;
  toolbar?: React.ReactNode;
  onRowClick?: (row: T) => void;
}) {
  const [search, setSearch] = useState(query.q);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  useEffect(() => setSearch(query.q), [query.q]);
  useEffect(() => {
    if (search === query.q) return;
    const timer = window.setTimeout(
      () => update({ q: search.trim(), page: 1 }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [search, query.q, update]);

  function updateQuery(patch: Partial<AdminTableQuery>) {
    setRowSelection({});
    update(patch);
  }

  const selectableColumns = useMemo<ColumnDef<T>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Chọn tất cả dòng trên trang"
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            onCheckedChange={(checked) =>
              table.toggleAllPageRowsSelected(checked === true)
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Chọn dòng ${row.index + 1}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked === true)}
          />
        ),
      },
      ...columns,
    ],
    [columns],
  );
  const sorting: SortingState = query.sort
    ? [{ id: query.sort, desc: query.order === "desc" }]
    : [];
  // TanStack Table owns its internal memoization and store.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: rows,
    columns: selectableColumns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
    enableRowSelection: true,
    manualSorting: true,
    manualFiltering: true,
    manualPagination: true,
    rowCount: total,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      pagination: { pageIndex: query.page - 1, pageSize: query.perPage },
    },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      updateQuery({
        sort: next[0]?.id ?? "",
        order: next[0]?.desc ? "desc" : "asc",
        page: 1,
      });
    },
  });
  const pages = Math.max(1, Math.ceil(total / query.perPage));
  useEffect(() => {
    if (!loading && query.page > pages) update({ page: pages });
  }, [loading, query.page, pages, update]);

  const selectedRows = table.getSelectedRowModel().rows;
  const hideableColumns = table
    .getAllLeafColumns()
    .filter(
      (column) =>
        column.id !== "select" &&
        column.id !== "actions" &&
        column.getCanHide(),
    );

  function downloadSelected() {
    const data = selectedRows.map((row) => row.original);
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "lumora-selected-rows.json";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <Input
            aria-label="Tìm kiếm"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 rounded-lg border-slate-200 bg-white pl-9 text-sm shadow-sm placeholder:text-slate-500"
          />
        </div>
        {filterOptions && (
          <FilterButton
            label={filterLabel}
            value={query.status}
            options={filterOptions}
            onChange={(status) => updateQuery({ status, page: 1 })}
          />
        )}
        {additionalFilters?.map((filter) => (
          <FilterButton
            key={filter.key}
            label={filter.label}
            value={query[filter.key] ?? ""}
            options={filter.options}
            onChange={(value) => updateQuery({ [filter.key]: value, page: 1 })}
          />
        ))}
        {toolbar}
        {(query.q || query.status || query.category || query.sort) && (
          <Button
            type="button"
            variant="ghost"
            className="h-10 text-muted-foreground"
            onClick={() => {
              setSearch("");
              updateQuery({
                q: "",
                status: "",
                category: "",
                sort: "",
                order: "asc",
                page: 1,
              });
            }}
          >
            <X className="size-4" />
            Xóa lọc
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="ml-auto h-10 rounded-lg border-slate-200 font-semibold"
            >
              <SlidersHorizontal className="size-4" />
              Cột hiển thị
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuLabel>Hiển thị cột</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {hideableColumns.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(checked) =>
                  column.toggleVisibility(!!checked)
                }
              >
                {typeof column.columnDef.header === "string"
                  ? column.columnDef.header
                  : column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <TablecnDataTable
        table={table}
        loading={loading}
        emptyMessage={emptyMessage}
        pageSize={query.perPage}
        onRowClick={onRowClick}
      />
      <TablecnPagination
        page={query.page}
        pages={pages}
        perPage={query.perPage}
        total={total}
        loading={loading}
        onPageChange={(page) => updateQuery({ page })}
        onPageSizeChange={(perPage) => updateQuery({ perPage, page: 1 })}
      />
      {selectedRows.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.16)]">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Bỏ chọn"
            onClick={() => setRowSelection({})}
          >
            <X className="size-4" />
          </Button>
          <span className="whitespace-nowrap border-l border-slate-200 px-2 text-sm font-medium">
            <span className="mr-1 rounded-md bg-primary px-2 py-1 text-primary-foreground">
              {selectedRows.length}
            </span>
            đã chọn
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={downloadSelected}
            className="border-slate-200"
          >
            <Download className="size-4" />
            <span className="hidden sm:inline">Tải JSON</span>
          </Button>
        </div>
      )}
    </div>
  );
}
