"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { mergeAttributes } from "@tiptap/core";
import ImageExtension from "@tiptap/extension-image";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { articleAssetUrl, type ArticleDocument } from "@/lib/articles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ArticleImage = ImageExtension.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "img",
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
        src: articleAssetUrl(String(HTMLAttributes.src ?? "")),
      }),
    ];
  },
});

export function ArticleRichEditor({
  value,
  onChange,
  onUpload,
  disabled,
}: {
  value: ArticleDocument;
  onChange: (value: ArticleDocument) => void;
  onUpload: (file: File) => Promise<string>;
  disabled?: boolean;
}) {
  const imageInput = useRef<HTMLInputElement>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [showLink, setShowLink] = useState(false);
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      ArticleImage,
    ],
    content: value,
    editorProps: {
      attributes: { class: "article-prose min-h-80 px-5 py-5 outline-none" },
    },
    onUpdate: ({ editor: current }) =>
      onChange(current.getJSON() as ArticleDocument),
  });

  useEffect(() => {
    if (editor && JSON.stringify(editor.getJSON()) !== JSON.stringify(value))
      editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  async function upload(file?: File) {
    if (!file || !editor) return;
    setUploading(true);
    try {
      const assetId = await onUpload(file);
      editor
        .chain()
        .focus()
        .setImage({ src: `article-asset:${assetId}`, alt: file.name })
        .run();
      toast.success("Đã chèn ảnh vào bài viết.");
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Không tải được ảnh.",
      );
    } finally {
      setUploading(false);
      if (imageInput.current) imageInput.current.value = "";
    }
  }

  if (!editor)
    return <div className="h-80 animate-pulse rounded-lg bg-muted" />;
  const tools = [
    {
      label: "Đậm",
      icon: Bold,
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      label: "Nghiêng",
      icon: Italic,
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      label: "Gạch chân",
      icon: Underline,
      active: editor.isActive("underline"),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      label: "Gạch ngang",
      icon: Strikethrough,
      active: editor.isActive("strike"),
      run: () => editor.chain().focus().toggleStrike().run(),
    },
    {
      label: "Tiêu đề 2",
      icon: Heading2,
      active: editor.isActive("heading", { level: 2 }),
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: "Tiêu đề 3",
      icon: Heading3,
      active: editor.isActive("heading", { level: 3 }),
      run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      label: "Danh sách",
      icon: List,
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      label: "Danh sách số",
      icon: ListOrdered,
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: "Trích dẫn",
      icon: Quote,
      active: editor.isActive("blockquote"),
      run: () => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      label: "Mã",
      icon: Code2,
      active: editor.isActive("codeBlock"),
      run: () => editor.chain().focus().toggleCodeBlock().run(),
    },
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-2">
        {tools.map(({ label, icon: Icon, active, run }) => (
          <Button
            key={label}
            type="button"
            size="icon-sm"
            variant={active ? "secondary" : "ghost"}
            title={label}
            aria-label={label}
            onClick={run}
          >
            <Icon className="size-4" />
          </Button>
        ))}
        <span className="mx-1 h-6 w-px bg-border" />
        <Button
          type="button"
          size="icon-sm"
          variant={editor.isActive("link") ? "secondary" : "ghost"}
          aria-label="Chèn liên kết"
          title="Chèn liên kết"
          onClick={() => {
            setLinkUrl(editor.getAttributes("link").href ?? "");
            setShowLink(!showLink);
          }}
        >
          <Link2 className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          disabled={disabled || uploading}
          aria-label="Chèn ảnh"
          title={disabled ? "Lưu bản nháp trước khi chèn ảnh" : "Chèn ảnh"}
          onClick={() => imageInput.current?.click()}
        >
          <ImagePlus className="size-4" />
        </Button>
        <input
          ref={imageInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <span className="mx-1 h-6 w-px bg-border" />
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Hoàn tác"
          title="Hoàn tác"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Làm lại"
          title="Làm lại"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 className="size-4" />
        </Button>
      </div>
      {showLink && (
        <div className="flex gap-2 border-b p-2">
          <Input
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder="https://..."
            aria-label="Đường dẫn liên kết"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (linkUrl && !/^https?:\/\//i.test(linkUrl))
                return toast.error(
                  "Liên kết phải bắt đầu bằng http:// hoặc https://",
                );
              if (linkUrl)
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .setLink({ href: linkUrl })
                  .run();
              else
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
              setShowLink(false);
            }}
          >
            Áp dụng
          </Button>
        </div>
      )}
      <EditorContent editor={editor} />
      <div className="border-t px-4 py-2 text-xs text-muted-foreground">
        Chọn đoạn văn để định dạng. Ảnh tối đa 10 MB; hãy lưu bản nháp trước khi
        tải ảnh.
      </div>
    </div>
  );
}
