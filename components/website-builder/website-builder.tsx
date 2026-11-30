"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  History,
  ImagePlus,
  Laptop,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Trash2,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { uploadMedia, type MediaItem, type MediaList } from "@/lib/media";
import type {
  SectionMetadata,
  WebsiteDraft,
  WebsiteGlobal,
  WebsitePayload,
  WebsiteSection,
  WebsiteSnapshot,
} from "@/lib/website";

const base = "/admin/website-builder";
const labels: Record<string, string> = {
  eyebrow: "Dòng giới thiệu",
  title: "Tiêu đề",
  titleLines: "Các dòng tiêu đề",
  accent: "Phần nhấn mạnh",
  description: "Mô tả",
  backgroundImage: "Ảnh nền",
  decorations: "Ảnh trang trí",
  image: "Hình ảnh",
  imageAlt: "Mô tả ảnh",
  collageImages: "Ảnh ghép",
  primaryCta: "Nút chính",
  secondaryCta: "Nút phụ",
  cta: "Nút hành động",
  label: "Nhãn nút",
  href: "Đường dẫn",
  items: "Danh sách",
  meta: "Thông tin phụ",
  limit: "Số mục tối đa",
  imageSide: "Vị trí ảnh",
  background: "Màu nền",
  overlay: "Lớp phủ",
  featuredPackageId: "Gói nổi bật",
  ctaLabel: "Nhãn đặt lịch",
  visitEyebrow: "Dòng giới thiệu studio",
  visitTitle: "Tiêu đề studio",
  areasEyebrow: "Dòng giới thiệu khu vực",
  areasTitle: "Tiêu đề khu vực",
  areasDescription: "Mô tả khu vực",
  bookingCta: "Nút đặt lịch",
  servicesCta: "Nút dịch vụ",
  alt: "Văn bản thay thế",
};
const titleOf = (key: string) => labels[key] || key.replace(/([A-Z])/g, " $1");
const imageField = (key: string) => /image/i.test(key);
const clone = <T,>(value: T): T => structuredClone(value);

type PickerRequest = { onPick: (ref: string, url: string) => void };
function MediaPicker({
  onPick,
  onClose,
}: PickerRequest & { onClose: () => void }) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<MediaList>(
        "/admin/media?source=LIBRARY&page=1&perPage=48",
      );
      setItems(
        result.rows.filter((item) => item.status === "READY" && item.url),
      );
      setError("");
    } catch {
      setError("Không tải được thư viện ảnh.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  async function upload(file: File) {
    setUploading(true);
    try {
      const id = await uploadMedia(file, "admin");
      const item = await api<{ url: string }>(`/admin/media/${id}/url`);
      onPick(`media:${id}`, item.url);
      onClose();
      toast.success("Đã tải ảnh lên thư viện.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tải ảnh thất bại.");
    } finally {
      setUploading(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Chọn ảnh"
    >
      <div className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Thư viện ảnh</h2>
          <button onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>
        <div className="flex items-center gap-3 border-b px-6 py-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#2f2117] px-4 py-2 text-sm text-white">
            <Upload size={16} /> {uploading ? "Đang tải…" : "Tải ảnh lên"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
          </label>
          <button className="text-sm underline" onClick={() => void load()}>
            Làm mới
          </button>
        </div>
        {error && (
          <p role="alert" className="px-6 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="grid min-h-40 grid-cols-2 gap-3 overflow-auto p-6 sm:grid-cols-4">
          {loading ? (
            <p>Đang tải ảnh…</p>
          ) : items.length ? (
            items.map((item) => (
              <button
                key={item.id}
                className="group text-left"
                onClick={() => {
                  onPick(`media:${item.id}`, item.url!);
                  onClose();
                }}
              >
                <Image
                  unoptimized
                  src={item.url!}
                  alt={item.alt || item.title}
                  width={200}
                  height={200}
                  className="aspect-square w-full rounded-md object-cover ring-[#8e6126] group-hover:ring-4"
                />
                <span className="mt-1 block truncate text-xs">
                  {item.title}
                </span>
              </button>
            ))
          ) : (
            <p className="col-span-full text-sm text-muted-foreground">
              Chưa có ảnh. Hãy tải ảnh lên.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  name,
  value,
  onChange,
  onMedia,
}: {
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
  onMedia: (apply: (ref: string, url: string) => void) => void;
}) {
  const label = titleOf(name);
  if (Array.isArray(value))
    return (
      <div className="space-y-3 border-t pt-4">
        <p className="text-sm font-semibold">{label}</p>
        {value.map((item, index) => (
          <div key={index} className="border-l-2 border-[#ba9e69] pl-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Mục {index + 1}
              </span>
              <div className="flex gap-1">
                <button
                  aria-label="Đưa lên"
                  disabled={index === 0}
                  onClick={() => {
                    const next = [...value];
                    [next[index - 1], next[index]] = [
                      next[index],
                      next[index - 1],
                    ];
                    onChange(next);
                  }}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  aria-label="Đưa xuống"
                  disabled={index === value.length - 1}
                  onClick={() => {
                    const next = [...value];
                    [next[index + 1], next[index]] = [
                      next[index],
                      next[index + 1],
                    ];
                    onChange(next);
                  }}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  aria-label="Xóa mục"
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <Field
              name={typeof item === "object" ? "Nội dung" : name}
              value={item}
              onChange={(changed) =>
                onChange(value.map((old, i) => (i === index ? changed : old)))
              }
              onMedia={onMedia}
            />
          </div>
        ))}
        <button
          className="inline-flex items-center gap-1 text-xs font-medium text-[#8e6126]"
          onClick={() => {
            if (imageField(name)) {
              onMedia((ref) => onChange([...value, ref]));
              return;
            }
            const template = value[0];
            onChange([
              ...value,
              template && typeof template === "object"
                ? clone(template)
                : typeof template === "string"
                  ? "Mục mới"
                  : ["navigation", "explore", "policies", "social"].includes(
                        name,
                      )
                    ? {
                        label: "Liên kết mới",
                        href: name === "social" ? "https://example.com" : "/",
                      }
                    : {
                        title: "Mục mới",
                        description: "Mô tả",
                        cta: { label: "Xem thêm", href: "/services" },
                      },
            ]);
          }}
        >
          <Plus size={14} /> Thêm mục
        </button>
      </div>
    );
  if (value && typeof value === "object")
    return (
      <div className="space-y-3 border-t pt-4">
        <p className="text-sm font-semibold">{label}</p>
        {Object.entries(value).map(([key, child]) => (
          <Field
            key={key}
            name={key}
            value={child}
            onChange={(changed) => onChange({ ...value, [key]: changed })}
            onMedia={onMedia}
          />
        ))}
      </div>
    );
  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
        />
        {label}
      </label>
    );
  if (typeof value === "number")
    return (
      <label className="block text-sm">
        {label}
        <input
          type="number"
          min={0}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="mt-1 w-full rounded-md border px-3 py-2"
        />
      </label>
    );
  if (name === "overlay" || name === "imageSide" || name === "background") {
    const options =
      name === "overlay"
        ? [
            ["soft", "Nhẹ"],
            ["warm", "Ấm"],
          ]
        : name === "imageSide"
          ? [
              ["right", "Ảnh bên phải"],
              ["left", "Ảnh bên trái"],
            ]
          : [
              ["deep", "Nâu trầm"],
              ["cream", "Kem"],
            ];
    return (
      <label className="block text-sm">
        {label}
        <select
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1 w-full rounded-md border px-3 py-2"
        >
          {options.map(([id, text]) => (
            <option key={id} value={id}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const stringValue = value == null ? "" : String(value);
  return (
    <label className="block text-sm">
      {label}
      <div className="mt-1 flex gap-2">
        {stringValue.length > 100 || name === "description" ? (
          <textarea
            value={stringValue}
            rows={3}
            onChange={(event) => onChange(event.target.value)}
            className="w-full rounded-md border px-3 py-2"
          />
        ) : (
          <input
            value={stringValue}
            onChange={(event) =>
              onChange(event.target.value || (value === null ? null : ""))
            }
            className="min-w-0 flex-1 rounded-md border px-3 py-2"
          />
        )}
        {imageField(name) && (
          <button
            type="button"
            aria-label="Chọn ảnh"
            title="Chọn ảnh"
            className="rounded-md border px-2"
            onClick={() => onMedia((ref) => onChange(ref))}
          >
            <ImagePlus size={18} />
          </button>
        )}
      </div>
    </label>
  );
}

function SourceEditor({
  section,
  data,
  onChange,
}: {
  section: WebsiteSection;
  data: WebsitePayload["data"];
  onChange: (source: WebsiteSection["source"]) => void;
}) {
  if (!section.source) return null;
  const options: { id: string; name: string }[] =
    section.type === "gallery"
      ? data.portfolios.map((item) => ({ id: item.id, name: item.title }))
      : section.type === "stories"
        ? data.articles.map((item) => ({ id: item.id, name: item.title }))
        : section.type === "reviews"
          ? data.reviews.map((item) => ({
              id: item.id,
              name: item.title || item.customer.name,
            }))
          : data.packages.map((item) => ({ id: item.id, name: item.name }));
  const source = section.source;
  return (
    <div className="space-y-3 border-t pt-5">
      <h3 className="text-sm font-semibold">Nguồn dữ liệu</h3>
      <select
        value={source.mode}
        onChange={(event) =>
          onChange({
            mode: event.target.value as "auto" | "manual",
            ids: source.ids,
          })
        }
        className="w-full rounded-md border px-3 py-2 text-sm"
      >
        <option value="auto">Tự động</option>
        <option value="manual">Chọn thủ công</option>
      </select>
      {source.mode === "manual" && (
        <div className="max-h-56 space-y-2 overflow-y-auto">
          {options.map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={source.ids.includes(item.id)}
                onChange={(event) =>
                  onChange({
                    ...source,
                    ids: event.target.checked
                      ? [...source.ids, item.id]
                      : source.ids.filter((id) => id !== item.id),
                  })
                }
              />
              <span className="truncate">{item.name}</span>
            </label>
          ))}
          {!options.length && (
            <p className="text-xs text-muted-foreground">
              Chưa có nội dung đã xuất bản.
            </p>
          )}
        </div>
      )}
      {source.mode === "manual" && source.ids.length > 1 && (
        <div className="space-y-1 text-xs">
          {source.ids.map((id, index) => (
            <div key={id} className="flex items-center justify-between">
              <span className="truncate">
                {options.find((item) => item.id === id)?.name || id}
              </span>
              <div className="flex">
                <button
                  disabled={index === 0}
                  onClick={() => {
                    const ids = [...source.ids];
                    [ids[index - 1], ids[index]] = [ids[index], ids[index - 1]];
                    onChange({ ...source, ids });
                  }}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  disabled={index === source.ids.length - 1}
                  onClick={() => {
                    const ids = [...source.ids];
                    [ids[index + 1], ids[index]] = [ids[index], ids[index + 1]];
                    onChange({ ...source, ids });
                  }}
                >
                  <ArrowDown size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WebsiteBuilder() {
  const search = useSearchParams();
  const [draft, setDraft] = useState<WebsiteDraft | null>(null);
  const [snapshot, setSnapshot] = useState<WebsiteSnapshot | null>(null);
  const [saved, setSaved] = useState<WebsiteSnapshot | null>(null);
  const [publicPage, setPublicPage] = useState<WebsitePayload | null>(null);
  const [types, setTypes] = useState<SectionMetadata[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  const [showLibrary, setShowLibrary] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showGlobal, setShowGlobal] = useState(false);
  const [showSeo, setShowSeo] = useState(false);
  const [global, setGlobal] = useState<WebsiteGlobal | null>(null);
  const [revisionPreview, setRevisionPreview] = useState<{
    snapshot: WebsiteSnapshot;
    mediaUrls: Record<string, string>;
    data: WebsitePayload["data"];
  } | null>(null);
  const [revisions, setRevisions] = useState<
    { version: number; publishedAt: string; note: string | null }[]
  >([]);
  const [picker, setPicker] = useState<PickerRequest | null>(null);
  const [mediaUrls, setMediaUrls] = useState<Record<string, string>>({});
  const [undoStack, setUndoStack] = useState<WebsiteSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<WebsiteSnapshot[]>([]);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const iframe = useRef<HTMLIFrameElement>(null);
  const dragged = useRef<string | null>(null);
  const dirty = Boolean(
    snapshot && saved && JSON.stringify(snapshot) !== JSON.stringify(saved),
  );
  const selected =
    snapshot?.sections.find((item) => item.id === selectedId) ?? null;
  const pageForPreview = useMemo<WebsitePayload | null>(
    () =>
      publicPage && snapshot
        ? {
            ...publicPage,
            global: global ?? publicPage.global,
            snapshot: revisionPreview?.snapshot ?? snapshot,
            data: revisionPreview?.data ?? publicPage.data,
            mediaUrls: {
              ...publicPage.mediaUrls,
              ...mediaUrls,
              ...revisionPreview?.mediaUrls,
            },
          }
        : null,
    [publicPage, snapshot, revisionPreview, mediaUrls, global],
  );

  const select = useCallback((id: string) => {
    setSelectedId(id);
    history.replaceState(
      null,
      "",
      `/admin/website-builder/home?section=${encodeURIComponent(id)}`,
    );
  }, []);
  const load = useCallback(async () => {
    setError("");
    try {
      const [nextDraft, nextPublic, nextTypes, nextGlobal] = await Promise.all([
        api<WebsiteDraft>(`${base}/pages/home/draft`),
        api<WebsitePayload>("/website/pages/home"),
        api<SectionMetadata[]>(`${base}/section-types`),
        api<WebsiteGlobal>(`${base}/global`),
      ]);
      setDraft(nextDraft);
      setSnapshot(nextDraft.snapshot);
      setSaved(nextDraft.snapshot);
      setPublicPage(nextPublic);
      setTypes(nextTypes);
      setGlobal(nextGlobal);
      setMediaUrls(nextDraft.mediaUrls);
      const requested = search.get("section");
      setSelectedId(
        nextDraft.snapshot.sections.find(
          (item) => item.id === requested || item.type === requested,
        )?.id ??
          nextDraft.snapshot.sections[0]?.id ??
          null,
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Không tải được Website Builder.",
      );
    }
  }, [search]);
  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);
  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (dirty) event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.kind === "lumora-builder-ready" && pageForPreview)
        iframe.current?.contentWindow?.postMessage(
          { kind: "lumora-builder-preview", page: pageForPreview, selectedId },
          window.location.origin,
        );
      if (
        event.data?.kind === "lumora-builder-select" &&
        typeof event.data.id === "string"
      )
        select(event.data.id);
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [pageForPreview, selectedId, select]);
  useEffect(() => {
    if (pageForPreview)
      iframe.current?.contentWindow?.postMessage(
        { kind: "lumora-builder-preview", page: pageForPreview, selectedId },
        window.location.origin,
      );
  }, [pageForPreview, selectedId]);

  function change(next: WebsiteSnapshot) {
    if (!snapshot) return;
    setUndoStack((stack) => [...stack.slice(-29), snapshot]);
    setRedoStack([]);
    setSnapshot(next);
  }
  function updateSection(
    id: string,
    edit: (section: WebsiteSection) => WebsiteSection,
  ) {
    if (!snapshot) return;
    change({
      ...snapshot,
      sections: snapshot.sections.map((item) =>
        item.id === id ? edit(item) : item,
      ),
    });
  }
  function normalize(sections: WebsiteSection[]) {
    return sections.map((item, position) => ({
      ...item,
      position,
      updatedAt: new Date().toISOString(),
    }));
  }
  function move(id: string, target: string) {
    if (!snapshot || id === target) return;
    const items = [...snapshot.sections];
    const from = items.findIndex((item) => item.id === id);
    const to = items.findIndex((item) => item.id === target);
    if (from < 0 || to < 0) return;
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    change({ ...snapshot, sections: normalize(items) });
  }
  function add(meta: SectionMetadata) {
    if (!snapshot) return;
    if (
      !meta.repeatable &&
      snapshot.sections.some((item) => item.type === meta.type)
    ) {
      toast.error("Section này đã có trong trang.");
      return;
    }
    const now = new Date().toISOString();
    const item = {
      ...clone(meta.defaultSection),
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    change({ ...snapshot, sections: normalize([...snapshot.sections, item]) });
    select(item.id);
    setShowLibrary(false);
  }
  function duplicate(item: WebsiteSection) {
    if (!snapshot || !types.find((meta) => meta.type === item.type)?.repeatable)
      return;
    const now = new Date().toISOString();
    const copy = {
      ...clone(item),
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    const list = [...snapshot.sections];
    list.splice(item.position + 1, 0, copy);
    change({ ...snapshot, sections: normalize(list) });
    select(copy.id);
  }
  function remove(item: WebsiteSection) {
    if (!snapshot || item.type === "hero") return;
    if (
      !window.confirm(
        `Xóa section “${types.find((meta) => meta.type === item.type)?.label}”?`,
      )
    )
      return;
    const items = normalize(
      snapshot.sections.filter((other) => other.id !== item.id),
    );
    change({ ...snapshot, sections: items });
    select(items[Math.min(item.position, items.length - 1)]?.id ?? "");
  }
  function undo() {
    if (!snapshot || !undoStack.length) return;
    const last = undoStack.at(-1)!;
    setRedoStack((stack) => [...stack, snapshot]);
    setUndoStack((stack) => stack.slice(0, -1));
    setSnapshot(last);
  }
  function redo() {
    if (!snapshot || !redoStack.length) return;
    const last = redoStack.at(-1)!;
    setUndoStack((stack) => [...stack, snapshot]);
    setRedoStack((stack) => stack.slice(0, -1));
    setSnapshot(last);
  }
  async function save(
    next: WebsiteSnapshot = snapshot!,
  ): Promise<WebsiteDraft | null> {
    if (!draft || !next) return null;
    setWorking(true);
    try {
      const result = await api<WebsiteDraft>(`${base}/pages/home/draft`, {
        method: "PUT",
        body: JSON.stringify({
          snapshot: next,
          expectedVersion: draft.version,
        }),
      });
      setDraft(result);
      setSaved(result.snapshot);
      setSnapshot(result.snapshot);
      setMediaUrls(result.mediaUrls);
      toast.success("Đã lưu bản nháp.");
      return result;
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Lưu nháp thất bại.",
      );
      return null;
    } finally {
      setWorking(false);
    }
  }
  async function publish() {
    if (!draft || !snapshot) return;
    const current = dirty ? await save(snapshot) : draft;
    if (!current) return;
    setWorking(true);
    try {
      await api(`${base}/pages/home/publish`, {
        method: "POST",
        body: JSON.stringify({ expectedVersion: current.version }),
      });
      setPublicPage(await api<WebsitePayload>("/website/pages/home"));
      setDraft({ ...current, publishedVersion: current.publishedVersion + 1 });
      toast.success("Đã xuất bản trang chủ.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Xuất bản thất bại.",
      );
    } finally {
      setWorking(false);
    }
  }
  async function openHistory() {
    setShowHistory(true);
    try {
      setRevisions(await api(`${base}/pages/home/revisions`));
    } catch {
      toast.error("Không tải được lịch sử phiên bản.");
    }
  }
  async function previewRevision(version: number) {
    try {
      const result = await api<{
        snapshot: WebsiteSnapshot;
        mediaUrls: Record<string, string>;
        data: WebsitePayload["data"];
      }>(`${base}/pages/home/revisions/${version}`);
      setRevisionPreview(result);
      toast.info(`Đang xem phiên bản ${version}.`);
    } catch {
      toast.error("Không mở được phiên bản.");
    }
  }
  async function restore(version: number) {
    if (
      !draft ||
      (dirty && !window.confirm("Bản nháp chưa lưu sẽ bị thay thế. Tiếp tục?"))
    )
      return;
    try {
      const result = await api<WebsiteDraft>(
        `${base}/pages/home/revisions/${version}/restore`,
        {
          method: "POST",
          body: JSON.stringify({ expectedVersion: draft.version }),
        },
      );
      setDraft(result);
      setSnapshot(result.snapshot);
      setSaved(result.snapshot);
      setRevisionPreview(null);
      setUndoStack([]);
      setRedoStack([]);
      setMediaUrls(result.mediaUrls);
      toast.success("Đã khôi phục thành bản nháp.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Khôi phục thất bại.",
      );
    }
  }
  async function saveGlobal() {
    if (!global) return;
    setWorking(true);
    try {
      const {
        navigation,
        footerLinks,
        footerTagline,
        footerNote,
        studioName,
        logoUrl,
        logoMediaId,
        introduction,
        address,
        contactEmail,
        contactPhone,
      } = global;
      const result = await api<WebsiteGlobal>(`${base}/global`, {
        method: "PUT",
        body: JSON.stringify({
          navigation,
          footerLinks,
          footerTagline,
          footerNote,
          studioName,
          logoUrl,
          logoMediaId,
          introduction,
          address,
          contactEmail,
          contactPhone,
        }),
      });
      setGlobal(result);
      toast.success("Đã lưu cài đặt website.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không lưu được cài đặt.",
      );
    } finally {
      setWorking(false);
    }
  }

  if (error)
    return (
      <div className="p-8">
        <h1 className="text-2xl font-semibold">Website Builder</h1>
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
        <button className="mt-4 underline" onClick={() => void load()}>
          Thử lại
        </button>
      </div>
    );
  if (!draft || !snapshot || !publicPage || !global)
    return <div className="p-8">Đang tải Website Builder…</div>;
  const previewWidth =
    viewport === "mobile" ? 390 : viewport === "tablet" ? 768 : 1440;
  const updateGlobalField = (field: keyof WebsiteGlobal, value: unknown) =>
    setGlobal((old) => (old ? { ...old, [field]: value } : old));
  return (
    <div className="-m-4 flex h-[calc(100vh-7rem)] min-h-[650px] flex-col bg-[#f3eee5] text-[#2f2117] lg:-m-6">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#ded3bf] bg-[#fffdf8] px-5 py-3">
        <div className="mr-auto">
          <h1 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold">
            Trang chủ
          </h1>
          <p className="text-xs text-[#2f2117]/55">
            {dirty
              ? "Có thay đổi chưa lưu"
              : `Bản nháp v${draft.version} · Đã xuất bản v${draft.publishedVersion}`}
          </p>
        </div>
        <select
          value={selectedId ?? ""}
          onChange={(event) => select(event.target.value)}
          className="max-w-48 rounded border px-2 py-1 text-xs lg:hidden"
        >
          {snapshot.sections.map((item) => (
            <option key={item.id} value={item.id}>
              {types.find((meta) => meta.type === item.type)?.label}
            </option>
          ))}
        </select>
        <button
          title="Hoàn tác"
          disabled={!undoStack.length}
          onClick={undo}
          className="disabled:opacity-30"
        >
          <Undo2 size={18} />
        </button>
        <button
          title="Làm lại"
          disabled={!redoStack.length}
          onClick={redo}
          className="disabled:opacity-30"
        >
          <Redo2 size={18} />
        </button>
        <span className="mx-1 h-5 w-px bg-[#ded3bf]" />
        {(
          [
            ["desktop", Monitor],
            ["tablet", Laptop],
            ["mobile", Smartphone],
          ] as const
        ).map(([value, Icon]) => (
          <button
            key={value}
            title={
              value === "desktop"
                ? "Máy tính"
                : value === "tablet"
                  ? "Máy tính bảng"
                  : "Điện thoại"
            }
            onClick={() => setViewport(value)}
            className={`rounded-md p-2 ${viewport === value ? "bg-[#2f2117] text-white" : "hover:bg-[#eee6d7]"}`}
          >
            <Icon size={17} />
          </button>
        ))}
        <button
          onClick={() => void openHistory()}
          className="inline-flex items-center gap-1 text-sm"
        >
          <History size={17} /> Lịch sử
        </button>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1 text-sm"
        >
          <Eye size={17} /> Website
        </Link>
        <button
          disabled={working || !dirty}
          onClick={() => void save()}
          className="inline-flex items-center gap-2 rounded-md border border-[#8e6126] px-3 py-2 text-sm disabled:opacity-40"
        >
          <Save size={16} /> Lưu nháp
        </button>
        <button
          disabled={working || Boolean(revisionPreview)}
          onClick={() => void publish()}
          className="rounded-md bg-[#8e6126] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          Xuất bản
        </button>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)_290px]">
        <aside className="hidden min-h-0 flex-col border-r border-[#ded3bf] bg-[#fffdf8] lg:flex">
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-xs font-bold uppercase tracking-widest">
              Cấu trúc trang
            </h2>
            <button
              title="Thêm section"
              onClick={() => setShowLibrary(!showLibrary)}
            >
              <Plus size={19} />
            </button>
          </div>
          {showLibrary && (
            <div className="max-h-56 overflow-y-auto border-y bg-[#f8f2e8] p-2">
              {types.map((meta) => (
                <button
                  key={meta.type}
                  onClick={() => add(meta)}
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-white"
                >
                  {meta.label}
                  {meta.repeatable ? " · có thể thêm nhiều" : ""}
                </button>
              ))}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
            {snapshot.sections.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => {
                  dragged.current = item.id;
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragged.current) move(dragged.current, item.id);
                  dragged.current = null;
                }}
                className={`group mb-1 flex items-center gap-1 rounded-md px-1 ${selectedId === item.id ? "bg-[#e9dcc6]" : "hover:bg-[#f3eee5]"}`}
              >
                <GripVertical
                  size={15}
                  className="shrink-0 cursor-grab text-[#2f2117]/35"
                />
                <button
                  onClick={() => select(item.id)}
                  className="min-w-0 flex-1 truncate py-3 text-left text-sm"
                >
                  {types.find((meta) => meta.type === item.type)?.label ||
                    item.type}
                </button>
                <button
                  aria-label={item.visible ? "Ẩn section" : "Hiện section"}
                  title={item.visible ? "Ẩn" : "Hiện"}
                  onClick={() =>
                    updateSection(item.id, (old) => ({
                      ...old,
                      visible: !old.visible,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                >
                  {item.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
                {types.find((meta) => meta.type === item.type)?.repeatable && (
                  <button
                    aria-label="Nhân bản section"
                    title="Nhân bản"
                    onClick={() => duplicate(item)}
                  >
                    <Copy size={15} />
                  </button>
                )}
                {item.type !== "hero" && (
                  <button
                    aria-label="Xóa section"
                    title="Xóa"
                    onClick={() => remove(item)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            className={`border-t px-4 py-3 text-left text-sm ${showSeo ? "bg-[#e9dcc6]" : ""}`}
            onClick={() => {
              setShowSeo(true);
              setShowGlobal(false);
              setShowHistory(false);
            }}
          >
            SEO trang chủ
          </button>
          <button
            className={`border-t px-4 py-3 text-left text-sm ${showGlobal ? "bg-[#e9dcc6]" : ""}`}
            onClick={() => {
              setShowGlobal(true);
              setShowSeo(false);
              setShowHistory(false);
            }}
          >
            Cài đặt Header & Footer
          </button>
        </aside>
        <div className="min-h-0 overflow-auto p-4 lg:p-6">
          <div
            className="mx-auto h-full min-h-[600px] overflow-auto bg-white shadow-[0_18px_50px_-25px_rgba(47,33,23,.5)]"
            style={{ width: `min(100%, ${previewWidth}px)` }}
          >
            <iframe
              ref={iframe}
              onLoad={() =>
                pageForPreview &&
                iframe.current?.contentWindow?.postMessage(
                  {
                    kind: "lumora-builder-preview",
                    page: pageForPreview,
                    selectedId,
                  },
                  window.location.origin,
                )
              }
              src="/website-preview"
              title="Xem trước trang chủ"
              className="h-full min-h-[600px] w-full border-0"
            />
          </div>
        </div>
        <aside className="min-h-0 overflow-y-auto border-l border-[#ded3bf] bg-[#fffdf8] p-5">
          {revisionPreview && (
            <div className="mb-4 border-b pb-4 text-sm">
              <p>Đang xem phiên bản cũ</p>
              <button
                onClick={() => setRevisionPreview(null)}
                className="mt-2 underline"
              >
                Quay lại bản nháp
              </button>
            </div>
          )}
          {showHistory ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Lịch sử xuất bản</h2>
                <button onClick={() => setShowHistory(false)} aria-label="Đóng">
                  <X size={18} />
                </button>
              </div>
              <div className="mt-5 space-y-4">
                {revisions.map((item) => (
                  <div key={item.version} className="border-b pb-3 text-sm">
                    <p className="font-medium">Phiên bản {item.version}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.publishedAt).toLocaleString("vi-VN")}
                    </p>
                    {item.note && <p className="mt-1">{item.note}</p>}
                    <div className="mt-2 flex gap-3">
                      <button
                        className="underline"
                        onClick={() => void previewRevision(item.version)}
                      >
                        Xem
                      </button>
                      <button
                        className="underline"
                        onClick={() => void restore(item.version)}
                      >
                        Khôi phục
                      </button>
                    </div>
                  </div>
                ))}
                {!revisions.length && (
                  <p className="text-sm text-muted-foreground">
                    Chưa có phiên bản.
                  </p>
                )}
              </div>
            </>
          ) : showSeo ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">SEO trang chủ</h2>
                <button onClick={() => setShowSeo(false)} aria-label="Đóng">
                  <X size={18} />
                </button>
              </div>
              <div className="mt-5 space-y-4">
                {Object.entries(snapshot.seo).map(([key, value]) => (
                  <Field
                    key={key}
                    name={key}
                    value={value}
                    onChange={(changed) =>
                      change({
                        ...snapshot,
                        seo: { ...snapshot.seo, [key]: changed },
                      })
                    }
                    onMedia={(apply) =>
                      setPicker({
                        onPick: (ref, url) => {
                          setMediaUrls((old) => ({ ...old, [ref]: url }));
                          apply(ref, url);
                        },
                      })
                    }
                  />
                ))}
                <div className="border-t pt-4">
                  <p className="text-xs text-muted-foreground">
                    Xem trước kết quả tìm kiếm
                  </p>
                  <p className="mt-2 text-lg text-blue-700">
                    {snapshot.seo.title}
                  </p>
                  <p className="text-sm text-green-800">
                    {snapshot.seo.canonicalUrl || "/"}
                  </p>
                  <p className="text-sm">{snapshot.seo.description}</p>
                </div>
              </div>
            </>
          ) : showGlobal ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Cài đặt chung</h2>
                <button onClick={() => setShowGlobal(false)} aria-label="Đóng">
                  <X size={18} />
                </button>
              </div>
              <div className="mt-5 space-y-4">
                {(
                  [
                    "studioName",
                    "logoUrl",
                    "introduction",
                    "address",
                    "contactEmail",
                    "contactPhone",
                    "footerTagline",
                    "footerNote",
                  ] as const
                ).map((key) => (
                  <Field
                    key={key}
                    name={key}
                    value={global[key]}
                    onChange={(value) => updateGlobalField(key, value)}
                    onMedia={(apply) => setPicker({ onPick: apply })}
                  />
                ))}
                <div className="border-t pt-4">
                  <p className="mb-2 text-sm font-medium">
                    Logo từ thư viện Media
                  </p>
                  <button
                    onClick={() =>
                      setPicker({
                        onPick: (ref, url) =>
                          setGlobal((old) =>
                            old
                              ? {
                                  ...old,
                                  logoMediaId: ref.slice(6),
                                  resolvedLogoUrl: url,
                                }
                              : old,
                          ),
                      })
                    }
                    className="rounded-md border px-3 py-2 text-sm"
                  >
                    Chọn logo
                  </button>
                  {global.logoMediaId && (
                    <button
                      onClick={() =>
                        setGlobal((old) =>
                          old
                            ? {
                                ...old,
                                logoMediaId: null,
                                resolvedLogoUrl: old.logoUrl,
                              }
                            : old,
                        )
                      }
                      className="ml-2 text-xs underline"
                    >
                      Bỏ ảnh
                    </button>
                  )}
                </div>
                {(["navigation", "footerLinks"] as const).map((key) => (
                  <Field
                    key={key}
                    name={key}
                    value={global[key]}
                    onChange={(value) => updateGlobalField(key, value)}
                    onMedia={(apply) => setPicker({ onPick: apply })}
                  />
                ))}
                <button
                  disabled={working}
                  onClick={() => void saveGlobal()}
                  className="w-full rounded-md bg-[#8e6126] px-4 py-2 text-sm font-semibold text-white"
                >
                  Lưu cài đặt
                </button>
              </div>
            </>
          ) : selected ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8e6126]">
                Thiết lập section
              </p>
              <h2 className="mt-2 text-2xl font-[family-name:var(--font-cormorant)]">
                {types.find((meta) => meta.type === selected.type)?.label}
              </h2>
              <div className="mt-5 space-y-5">
                {selected.type === "gallery" && (
                  <label className="block text-sm">
                    Bố cục
                    <select
                      value={selected.variant}
                      onChange={(event) =>
                        updateSection(
                          selected.id,
                          (old) =>
                            ({
                              ...old,
                              variant: event.target.value as "grid" | "masonry",
                              updatedAt: new Date().toISOString(),
                            }) as WebsiteSection,
                        )
                      }
                      className="mt-1 w-full rounded-md border px-3 py-2"
                    >
                      <option value="grid">Lưới</option>
                      <option value="masonry">Masonry</option>
                    </select>
                  </label>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.visible}
                    onChange={(event) =>
                      updateSection(selected.id, (old) => ({
                        ...old,
                        visible: event.target.checked,
                        updatedAt: new Date().toISOString(),
                      }))
                    }
                  />{" "}
                  Hiển thị section
                </label>
                {Object.entries(selected.config).map(([key, value]) =>
                  key === "featuredPackageId" ? (
                    <label key={key} className="block text-sm">
                      Gói nổi bật
                      <select
                        value={String(value ?? "")}
                        onChange={(event) =>
                          updateSection(
                            selected.id,
                            (old) =>
                              ({
                                ...old,
                                config: {
                                  ...old.config,
                                  featuredPackageId: event.target.value || null,
                                },
                              }) as WebsiteSection,
                          )
                        }
                        className="mt-1 w-full rounded-md border px-3 py-2"
                      >
                        <option value="">Gói giữa mặc định</option>
                        {publicPage.data.packages.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <Field
                      key={key}
                      name={key}
                      value={value}
                      onChange={(changed) =>
                        updateSection(
                          selected.id,
                          (old) =>
                            ({
                              ...old,
                              config: { ...old.config, [key]: changed },
                              updatedAt: new Date().toISOString(),
                            }) as WebsiteSection,
                        )
                      }
                      onMedia={(apply) =>
                        setPicker({
                          onPick: (ref, url) => {
                            setMediaUrls((old) => ({ ...old, [ref]: url }));
                            apply(ref, url);
                          },
                        })
                      }
                    />
                  ),
                )}
                <SourceEditor
                  section={selected}
                  data={publicPage.data}
                  onChange={(source) =>
                    updateSection(selected.id, (old) => ({
                      ...old,
                      source,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Chọn một section để chỉnh sửa.
            </p>
          )}
        </aside>
      </div>
      {picker && (
        <MediaPicker onPick={picker.onPick} onClose={() => setPicker(null)} />
      )}
    </div>
  );
}
