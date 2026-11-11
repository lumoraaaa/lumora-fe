"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  tableQueryString,
  type AdminTableQuery,
  type AdminTableResult,
} from "@/lib/admin-table";

export function useAdminTableData<T>(endpoint: string, query: AdminTableQuery) {
  const [data, setData] = useState<AdminTableResult<T>>({ rows: [], total: 0 });
  const [settledKey, setSettledKey] = useState("");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((value) => value + 1), []);
  const queryString = tableQueryString(query);
  const requestKey = `${endpoint}?${queryString}#${version}`;
  const loading = settledKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();
    api<AdminTableResult<T>>(`${endpoint}?${queryString}`, {
      signal: controller.signal,
    })
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((cause) => {
        if (!controller.signal.aborted) {
          setData({ rows: [], total: 0 });
          setError(
            cause instanceof Error ? cause.message : "Không tải được dữ liệu.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSettledKey(requestKey);
      });
    return () => controller.abort();
  }, [endpoint, queryString, version, requestKey]);

  return { ...data, loading, error: loading ? "" : error, refresh };
}
