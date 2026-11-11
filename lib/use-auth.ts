"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "./api";
import type { User, UserRole } from "./types";

export function useAuth(role?: UserRole) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api<User>("/auth/me")
      .then((value) => {
        setUser(value);
        if (role && value.role !== role)
          setError("Bạn không có quyền truy cập khu vực này.");
      })
      .catch((cause) => {
        if (cause instanceof ApiError && cause.status === 401)
          setError("Vui lòng đăng nhập để tiếp tục.");
        else setError("Không thể kết nối tới Lumora. Vui lòng thử lại.");
      })
      .finally(() => setLoading(false));
  }, [role]);

  return { user: role && user?.role !== role ? null : user, loading, error };
}
