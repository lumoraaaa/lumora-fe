"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { AdminTableQuery } from "@/lib/admin-table";

export function useAdminTableQuery() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = useMemo<AdminTableQuery>(() => {
    const page = Number(searchParams.get("page"));
    const perPage = Number(searchParams.get("perPage"));
    return {
      page: Number.isInteger(page) && page > 0 ? page : 1,
      perPage: [10, 20, 50].includes(perPage) ? perPage : 10,
      q: searchParams.get("q") ?? "",
      status: searchParams.get("status") ?? "",
      category: searchParams.get("category") ?? "",
      state: searchParams.get("state") ?? "",
      sort: searchParams.get("sort") ?? "",
      order: searchParams.get("order") === "desc" ? "desc" : "asc",
    };
  }, [searchParams]);

  const update = useCallback(
    (patch: Partial<AdminTableQuery>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === "" || value === undefined || value === null)
          params.delete(key);
        else params.set(key, String(value));
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { query, update };
}
