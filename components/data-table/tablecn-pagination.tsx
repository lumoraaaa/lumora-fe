"use client";

// Pagination layout adapted from tablecn (MIT, sadmann7/tablecn).
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function pageItems(page: number, pages: number): (number | "dots")[] {
  const keep = new Set([
    1,
    pages,
    page - 2,
    page - 1,
    page,
    page + 1,
    page + 2,
  ]);
  if (page <= 3) [2, 3, 4].forEach((value) => keep.add(value));
  if (page >= pages - 2)
    [pages - 3, pages - 2, pages - 1].forEach((value) => keep.add(value));
  const values = [...keep]
    .filter((value) => value >= 1 && value <= pages)
    .sort((a, b) => a - b);
  const result: (number | "dots")[] = [];
  values.forEach((value, index) => {
    if (index > 0 && value - values[index - 1] > 1) result.push("dots");
    result.push(value);
  });
  return result;
}

export function TablecnPagination({
  page,
  pages,
  perPage,
  total,
  loading,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pages: number;
  perPage: number;
  total: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  return (
    <div className="flex flex-col gap-4 py-1 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-slate-700">
        <Select
          value={String(perPage)}
          onValueChange={(value) => onPageSizeChange(Number(value))}
        >
          <SelectTrigger
            aria-label="Số mục mỗi trang"
            className="h-9 w-[70px] rounded-lg border-slate-200 bg-white font-medium"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            {[10, 20, 50].map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="font-medium">Dòng mỗi trang</span>
        <span className="ml-2 text-muted-foreground">{total} mục</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-2 whitespace-nowrap font-medium text-slate-700">
          Trang {Math.min(page, pages)} / {pages}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Trang đầu"
          className="hidden rounded-lg border-slate-200 sm:inline-flex"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(1)}
        >
          <ChevronsLeft className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Trang trước"
          className="rounded-lg border-slate-200"
          disabled={loading || page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
        </Button>
        {pageItems(page, pages).map((item, index) =>
          item === "dots" ? (
            <span key={`dots-${index}`} className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <Button
              key={item}
              variant={item === page ? "default" : "outline"}
              size="icon-sm"
              aria-label={`Trang ${item}`}
              aria-current={item === page ? "page" : undefined}
              className="rounded-lg"
              disabled={loading}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Trang sau"
          className="rounded-lg border-slate-200"
          disabled={loading || page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-4" />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Trang cuối"
          className="hidden rounded-lg border-slate-200 sm:inline-flex"
          disabled={loading || page >= pages}
          onClick={() => onPageChange(pages)}
        >
          <ChevronsRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
