"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FileUp, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  knowledgeApi,
  sourceTypeLabels,
  statusLabel,
  type KnowledgeCategory,
  type KnowledgeDocumentDetail,
  type KnowledgeInput,
} from "@/lib/ai-knowledge";
import { MarkdownPreview } from "./markdown-preview";

const MAX_FILE_BYTES = 500_000;
const CONTENT_MAX = 100_000;

type Form = {
  title: string;
  categoryId: string;
  content: string;
  sourceType: KnowledgeInput["sourceType"];
  sourceUrl: string;
  sourcePublic: boolean;
};

const empty: Form = {
  title: "",
  categoryId: "",
  content: "",
  sourceType: "MANUAL",
  sourceUrl: "",
  sourcePublic: false,
};

const FAQ_TEMPLATE = `## Câu hỏi thứ nhất?
Câu trả lời đã được studio xác nhận.

## Câu hỏi thứ hai?
Câu trả lời đã được studio xác nhận.
`;

export function KnowledgeEditor({ id }: { id?: string }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [document, setDocument] = useState<KnowledgeDocumentDetail | null>(
    null,
  );
  const [form, setForm] = useState<Form>(empty);
  const [initial, setInitial] = useState<Form>(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<"" | "draft" | "publish">("");

  useEffect(() => {
    knowledgeApi
      .categories()
      .then((rows) => {
        setCategories(rows);
        if (!id && rows[0])
          setForm((current) =>
            current.categoryId
              ? current
              : { ...current, categoryId: rows[0].id },
          );
      })
      .catch(() => setError("Không tải được danh mục."));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    knowledgeApi
      .detail(id)
      .then((detail) => {
        setDocument(detail);
        const loaded: Form = {
          title: detail.latest?.title ?? detail.title,
          categoryId: detail.category.id,
          content: detail.latest?.content ?? "",
          sourceType: (["MANUAL", "FAQ", "FILE"].includes(detail.sourceType)
            ? detail.sourceType
            : "MANUAL") as Form["sourceType"],
          sourceUrl: detail.sourceUrl ?? "",
          sourcePublic: detail.sourcePublic,
        };
        setForm(loaded);
        setInitial(loaded);
      })
      .catch((cause) =>
        setError(
          cause instanceof Error ? cause.message : "Không tải được tài liệu.",
        ),
      );
  }, [id]);

  const update = (patch: Partial<Form>) =>
    setForm((current) => ({ ...current, ...patch }));
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      toast.error("Chỉ nhận tệp .md hoặc .txt.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("Tệp quá lớn (tối đa 500 KB).");
      return;
    }
    const text = await file.text();
    update({
      content: text.slice(0, CONTENT_MAX),
      sourceType: "FILE",
      title: form.title || file.name.replace(/\.(md|markdown|txt)$/i, ""),
    });
    toast.success(
      `Đã nhập nội dung từ ${file.name}. Hãy kiểm tra trước khi lưu.`,
    );
  }

  async function save(publish: boolean) {
    if (saving) return;
    setError("");
    if (form.title.trim().length < 3) return setError("Tiêu đề quá ngắn.");
    if (form.content.trim().length < 10) return setError("Nội dung quá ngắn.");
    if (!form.categoryId) return setError("Hãy chọn danh mục.");
    setSaving(publish ? "publish" : "draft");
    const payload: KnowledgeInput = {
      title: form.title.trim(),
      categoryId: form.categoryId,
      content: form.content,
      sourceType: form.sourceType,
      sourceUrl: form.sourceUrl.trim() || null,
      sourcePublic: form.sourcePublic && !!form.sourceUrl.trim(),
      publish,
    };
    try {
      const saved = id
        ? await knowledgeApi.update(id, payload)
        : await knowledgeApi.create({
            ...payload,
            sourceUrl: payload.sourceUrl || undefined,
          });
      toast.success(
        publish
          ? "Đã lưu và xuất bản. Tài liệu sẽ được lập chỉ mục trong giây lát."
          : "Đã lưu bản nháp.",
      );
      router.push(`/admin/ai/knowledge/${saved.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không lưu được.");
    } finally {
      setSaving("");
    }
  }

  if (id && document?.synced)
    return (
      <div className="space-y-5">
        <AdminPageHeader
          title={document.title}
          breadcrumbs={[{ label: "Kho tri thức", href: "/admin/ai/knowledge" }]}
        />
        <AdminMessage error="Tài liệu này được đồng bộ từ website. Hãy sửa nội dung ở trang nguồn (thông tin studio, bài viết…) rồi bấm “Đồng bộ từ website”." />
      </div>
    );

  const published = document?.status === "PUBLISHED";
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={id ? "Sửa tài liệu" : "Thêm tài liệu tri thức"}
        breadcrumbs={[{ label: "Kho tri thức", href: "/admin/ai/knowledge" }]}
        badge={
          document ? (
            <Badge variant="outline">{statusLabel(document.status)}</Badge>
          ) : undefined
        }
        description="Chỉ nhập chính sách và thông tin studio đã xác nhận. Không nhập giá, lịch trống, khuyến mãi hay dữ liệu khách hàng."
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!!saving || (!!id && !dirty)}
              onClick={() => save(false)}
            >
              <Save className="size-4" />
              {saving === "draft" ? "Đang lưu…" : "Lưu nháp"}
            </Button>
            <Button disabled={!!saving} onClick={() => save(true)}>
              <Send className="size-4" />
              {saving === "publish" ? "Đang lưu…" : "Lưu và xuất bản"}
            </Button>
          </div>
        }
      />
      <AdminMessage error={error} />
      {published && (
        <p className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          Tài liệu đang xuất bản. “Lưu nháp” tạo phiên bản mới nhưng trợ lý vẫn
          dùng phiên bản hiện tại; “Lưu và xuất bản” thay phiên bản đang dùng
          ngay khi lập chỉ mục xong.
        </p>
      )}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kb-title">Tiêu đề</Label>
              <Input
                id="kb-title"
                value={form.title}
                maxLength={200}
                onChange={(event) => update({ title: event.target.value })}
                placeholder="VD: Chính sách đổi lịch"
              />
            </div>
            <Tabs defaultValue="write">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList>
                  <TabsTrigger value="write">Soạn thảo (Markdown)</TabsTrigger>
                  <TabsTrigger value="preview">Xem trước</TabsTrigger>
                </TabsList>
                <div className="flex gap-2">
                  {form.sourceType === "FAQ" && !form.content.trim() && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => update({ content: FAQ_TEMPLATE })}
                    >
                      Chèn mẫu FAQ
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInput.current?.click()}
                  >
                    <FileUp className="size-4" />
                    Nhập tệp .md/.txt
                  </Button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept=".md,.markdown,.txt,text/markdown,text/plain"
                    className="hidden"
                    onChange={importFile}
                  />
                </div>
              </div>
              <TabsContent value="write" className="mt-3">
                <Textarea
                  aria-label="Nội dung"
                  value={form.content}
                  maxLength={CONTENT_MAX}
                  onChange={(event) => update({ content: event.target.value })}
                  className="min-h-[480px] font-mono text-[13px] leading-6"
                  placeholder={
                    "## Tiêu đề mục\nNội dung đã được studio xác nhận.\n\n- Điều kiện…\n- Lưu ý / ngoại lệ…"
                  }
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  Dùng “##” cho từng mục; với FAQ, mỗi câu hỏi là một tiêu đề
                  kết thúc bằng “?”. Giữ điều kiện và ngoại lệ trong cùng một
                  mục. {form.content.length.toLocaleString("vi-VN")}/
                  {CONTENT_MAX.toLocaleString("vi-VN")} ký tự.
                </p>
              </TabsContent>
              <TabsContent
                value="preview"
                className="mt-3 min-h-[480px] rounded-lg border p-5"
              >
                <MarkdownPreview text={form.content} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <Card className="h-fit">
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="kb-category">Danh mục</Label>
              <NativeSelect
                id="kb-category"
                className="w-full"
                value={form.categoryId}
                onChange={(event) => update({ categoryId: event.target.value })}
              >
                {categories.map((item) => (
                  <NativeSelectOption key={item.id} value={item.id}>
                    {item.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-2">
              <Label htmlFor="kb-source">Loại nguồn</Label>
              <NativeSelect
                id="kb-source"
                className="w-full"
                value={form.sourceType}
                onChange={(event) =>
                  update({
                    sourceType: event.target.value as Form["sourceType"],
                  })
                }
              >
                {(["MANUAL", "FAQ", "FILE"] as const).map((value) => (
                  <NativeSelectOption key={value} value={value}>
                    {sourceTypeLabels[value]}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <p className="text-xs text-muted-foreground">
                FAQ: mỗi cặp hỏi–đáp được lập chỉ mục thành một đoạn riêng.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="kb-url">Đường dẫn nguồn (tùy chọn)</Label>
              <Input
                id="kb-url"
                value={form.sourceUrl}
                maxLength={500}
                placeholder="/chinh-sach hoặc https://…"
                onChange={(event) => update({ sourceUrl: event.target.value })}
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
              <div>
                <Label htmlFor="kb-public">Hiện liên kết cho khách</Label>
                <p className="text-xs text-muted-foreground">
                  Chỉ bật khi trang nguồn công khai.
                </p>
              </div>
              <Switch
                id="kb-public"
                checked={form.sourcePublic && !!form.sourceUrl.trim()}
                disabled={!form.sourceUrl.trim()}
                onCheckedChange={(value) => update({ sourcePublic: value })}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
