export type AdminTableQuery = {
  page: number;
  perPage: number;
  q: string;
  status: string;
  category: string;
  state?: string;
  sort: string;
  order: "asc" | "desc";
};

export type AdminTableResult<T> = { rows: T[]; total: number };

export function tableQueryString(query: AdminTableQuery) {
  const params = new URLSearchParams();
  params.set("page", String(query.page));
  params.set("perPage", String(query.perPage));
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.category) params.set("category", query.category);
  if (query.state) params.set("state", query.state);
  if (query.sort) params.set("sort", query.sort);
  params.set("order", query.order);
  return params.toString();
}
