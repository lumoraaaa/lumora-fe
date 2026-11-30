import { api } from "./api";

/** Mirrors backend/src/modules/ai/knowledge (admin endpoints). */
export type KnowledgeStatus = "DRAFT" | "PUBLISHED" | "DISABLED";
export type KnowledgeSourceType =
  | "MANUAL"
  | "FAQ"
  | "FILE"
  | "WEBSITE_PAGE"
  | "STUDIO_SETTINGS"
  | "ARTICLE";
export type IndexStatus =
  | "NOT_INDEXED"
  | "PENDING"
  | "PROCESSING"
  | "INDEXED"
  | "FAILED"
  | "SUPERSEDED";

export type KnowledgeCategory = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  documentCount: number;
};

export type KnowledgeDocumentRow = {
  id: string;
  title: string;
  status: KnowledgeStatus;
  sourceType: KnowledgeSourceType;
  sourceUrl: string | null;
  sourcePublic: boolean;
  latestVersion: number;
  indexStatus: IndexStatus;
  lastSyncedAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  category: { id: string; slug: string; name: string };
  activeVersion: {
    version: number;
    chunkCount: number;
    tokenCount: number;
    indexedAt: string | null;
    embeddingModel: string | null;
  } | null;
};

export type KnowledgeVersionRow = {
  id: string;
  version: number;
  title: string;
  indexStatus: IndexStatus;
  attempts: number;
  lastError: string | null;
  embeddingModel: string | null;
  embeddingDims: number | null;
  chunkCount: number;
  tokenCount: number;
  embeddingTokens: number;
  indexedAt: string | null;
  createdAt: string;
  createdById: string | null;
};

export type KnowledgeChunk = {
  id: string;
  ordinal: number;
  headingPath: string[];
  content: string;
  tokenCount: number;
  embeddingModel: string | null;
  embeddingDims: number | null;
  flags: string[];
};

export type KnowledgeDocumentDetail = KnowledgeDocumentRow & {
  language: string;
  metadata: Record<string, unknown> | null;
  sourceRef: string | null;
  activeVersionId: string | null;
  versions: KnowledgeVersionRow[];
  latest: {
    id: string;
    version: number;
    title: string;
    content: string;
    normalizedContent: string;
  } | null;
  chunks: KnowledgeChunk[];
  synced: boolean;
};

export type RetrievedChunk = {
  citationId: string;
  chunkId: string;
  documentId: string;
  documentTitle: string;
  documentVersion: number;
  category: { slug: string; name: string };
  headingPath: string[];
  content: string;
  tokenCount: number;
  similarityScore: number;
  keywordRank: number | null;
  sourceUrl: string | null;
  sourcePublic: boolean;
};

export type EmbeddingInfo = {
  provider: string;
  model: string;
  dimensions: number;
  configured: boolean;
  pricePerMillionUsd: number | null;
  semantic: boolean;
};

export type RetrievalTestResult = {
  query: string;
  searchQuery: string;
  contextual: boolean;
  results: RetrievedChunk[];
  context: string;
  contextTokens: number;
  latencyMs: number;
  logId: string | null;
  errorCode: string | null;
  options: {
    topK: number;
    minScore: number;
    hybrid: boolean;
    maxContextTokens: number;
    categorySlug: string | null;
  };
  embedding: EmbeddingInfo & { tokens: number };
};

export type RetrievalSourceStats = {
  total: number;
  empty: number;
  errors: number;
  emptyRate: number | null;
  avgLatencyMs: number | null;
  p95LatencyMs: number | null;
  embeddingTokens: number;
};

export type KnowledgeStats = {
  days: number;
  embedding: EmbeddingInfo;
  documents: {
    total: number;
    published: number;
    draft: number;
    disabled: number;
  };
  chunks: { total: number; estimatedTokens: number };
  indexing: {
    indexed: number;
    waiting: number;
    failed: number;
    otherModel: number;
    versionsIndexed: number;
    recentFailures: {
      id: string;
      version: number;
      lastError: string | null;
      attempts: number;
      indexStatus: IndexStatus;
      document: { id: string; title: string };
    }[];
  };
  retrieval: {
    chat: RetrievalSourceStats | null;
    playground: RetrievalSourceStats | null;
    eval: RetrievalSourceStats | null;
  };
  usage: {
    indexingTokens: number;
    queryTokens: number;
    costMicroUsd: number | null;
  };
  topMisses: { query: string; total: number; lastAt: string }[];
};

export type PlaygroundTrace = {
  message: {
    id: string;
    content: string;
    uiBlocks: unknown;
    groundingFlags: string[] | null;
    errorCode: string | null;
    latencyMs: number | null;
    inputTokens: number | null;
    outputTokens: number | null;
    costMicroUsd: number | null;
    model: string | null;
    createdAt: string;
  } | null;
  toolCalls: {
    id: string;
    name: string;
    input: unknown;
    output: unknown;
    status: string;
    errorCode: string | null;
    durationMs: number | null;
  }[];
  retrievals: {
    id: string;
    query: string;
    searchQuery: string;
    resultCount: number;
    topScore: number | null;
    latencyMs: number;
    results: unknown;
    categorySlug: string | null;
  }[];
};

export type KnowledgeInput = {
  title: string;
  categoryId: string;
  content: string;
  sourceType: "MANUAL" | "FAQ" | "FILE";
  sourceUrl?: string | null;
  sourcePublic: boolean;
  publish?: boolean;
};

export const KNOWLEDGE_BASE = "/admin/ai/knowledge";

export const knowledgeStatuses: { value: KnowledgeStatus; label: string }[] = [
  { value: "PUBLISHED", label: "Đã xuất bản" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "DISABLED", label: "Vô hiệu hóa" },
];

export const indexStates: { value: IndexStatus; label: string }[] = [
  { value: "INDEXED", label: "Đã lập chỉ mục" },
  { value: "PENDING", label: "Đang chờ" },
  { value: "PROCESSING", label: "Đang xử lý" },
  { value: "FAILED", label: "Lỗi" },
  { value: "NOT_INDEXED", label: "Chưa lập chỉ mục" },
];

export const sourceTypeLabels: Record<KnowledgeSourceType, string> = {
  MANUAL: "Nhập tay",
  FAQ: "Hỏi đáp (FAQ)",
  FILE: "Tệp MD/TXT",
  WEBSITE_PAGE: "Nội dung website",
  STUDIO_SETTINGS: "Thông tin studio",
  ARTICLE: "Bài viết",
};

export const statusLabel = (value: KnowledgeStatus) =>
  knowledgeStatuses.find((item) => item.value === value)?.label ?? value;
export const indexLabel = (value: IndexStatus) =>
  value === "SUPERSEDED"
    ? "Đã thay thế"
    : (indexStates.find((item) => item.value === value)?.label ?? value);

export const statusTone: Record<KnowledgeStatus, string> = {
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  DRAFT: "border-amber-200 bg-amber-50 text-amber-700",
  DISABLED: "border-slate-200 bg-slate-50 text-slate-500",
};
export const indexTone: Record<IndexStatus, string> = {
  INDEXED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  PENDING: "border-sky-200 bg-sky-50 text-sky-700",
  PROCESSING: "border-sky-200 bg-sky-50 text-sky-700",
  FAILED: "border-red-200 bg-red-50 text-red-700",
  NOT_INDEXED: "border-slate-200 bg-slate-50 text-slate-500",
  SUPERSEDED: "border-slate-200 bg-slate-50 text-slate-500",
};

export const dateTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const knowledgeApi = {
  categories: () => api<KnowledgeCategory[]>(`${KNOWLEDGE_BASE}/categories`),
  detail: (id: string) =>
    api<KnowledgeDocumentDetail>(`${KNOWLEDGE_BASE}/documents/${id}`),
  version: (id: string, versionId: string) =>
    api<{ id: string; version: number; title: string; content: string }>(
      `${KNOWLEDGE_BASE}/documents/${id}/versions/${versionId}`,
    ),
  create: (input: KnowledgeInput) =>
    api<KnowledgeDocumentDetail>(`${KNOWLEDGE_BASE}/documents`, {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (id: string, input: Partial<KnowledgeInput>) =>
    api<KnowledgeDocumentDetail>(`${KNOWLEDGE_BASE}/documents/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  setStatus: (id: string, status: KnowledgeStatus) =>
    api(`${KNOWLEDGE_BASE}/documents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  reindex: (id: string) =>
    api(`${KNOWLEDGE_BASE}/documents/${id}/reindex`, { method: "POST" }),
  remove: (id: string) =>
    api(`${KNOWLEDGE_BASE}/documents/${id}`, { method: "DELETE" }),
  syncWebsite: () =>
    api<{
      created: number;
      updated: number;
      unchanged: number;
      disabled: number;
      total: number;
    }>(`${KNOWLEDGE_BASE}/sync-website`, { method: "POST" }),
  reindexAll: () =>
    api<{ queued: number }>(`${KNOWLEDGE_BASE}/reindex-all`, {
      method: "POST",
    }),
  search: (body: {
    query: string;
    topK?: number;
    minScore?: number;
    categorySlug?: string;
    hybrid?: boolean;
    previousMessage?: string;
  }) =>
    api<RetrievalTestResult>(`${KNOWLEDGE_BASE}/search`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  stats: (days = 30) =>
    api<KnowledgeStats>(`${KNOWLEDGE_BASE}/stats?days=${days}`),
  playgroundStart: () =>
    api<{ id: string }>("/admin/ai/playground/conversations", {
      method: "POST",
    }),
  playgroundTrace: (id: string) =>
    api<PlaygroundTrace>(`/admin/ai/playground/conversations/${id}/trace`),
};
