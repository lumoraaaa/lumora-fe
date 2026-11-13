import { API_BASE, api } from "@/lib/api";

export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type ArticleMark = { type: string; attrs?: { href?: string } };
export type ArticleNode = {
  type: string;
  text?: string;
  attrs?: { level?: number; src?: string; alt?: string };
  marks?: ArticleMark[];
  content?: ArticleNode[];
};
export type ArticleDocument = { type: "doc"; content: ArticleNode[] };
export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content?: ArticleDocument;
  coverAssetId: string | null;
  status: ArticleStatus;
  author: { id: string; name: string };
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
export type ArticleList = {
  rows: Article[];
  total: number;
  page: number;
  perPage: number;
};
export const emptyArticleDocument: ArticleDocument = {
  type: "doc",
  content: [{ type: "paragraph" }],
};
export const articleAssetUrl = (src: string) => {
  const match = /^article-asset:([\da-f-]{36})$/i.exec(src);
  return match ? `${API_BASE}/articles/media/${match[1]}` : "";
};
export const articleCoverUrl = (id: string | null) =>
  id ? articleAssetUrl(`article-asset:${id}`) : "";

export async function uploadArticleImage(
  articleId: string,
  file: File,
): Promise<string> {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
      file.type,
    ) ||
    file.size < 1 ||
    file.size > 10 * 1024 * 1024
  ) {
    throw new Error("Chỉ nhận JPEG, PNG, WebP hoặc AVIF tối đa 10 MB.");
  }
  const path = `/admin/articles/${articleId}/assets`;
  const start = await api<{ assetId: string; uploadUrl: string }>(
    `${path}/upload-url`,
    {
      method: "POST",
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      }),
    },
  );
  const response = await fetch(start.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!response.ok) throw new Error("Không tải được ảnh lên kho lưu trữ.");
  await api(`${path}/${start.assetId}/complete`, { method: "POST" });
  return start.assetId;
}
