import Image from "next/image";
import {
  articleAssetUrl,
  type ArticleDocument,
  type ArticleNode,
} from "@/lib/articles";

function renderNode(node: ArticleNode, key: number): React.ReactNode {
  const children = node.content?.map(renderNode);
  switch (node.type) {
    case "text": {
      let result: React.ReactNode = node.text ?? "";
      for (const mark of node.marks ?? []) {
        if (mark.type === "bold") result = <strong>{result}</strong>;
        if (mark.type === "italic") result = <em>{result}</em>;
        if (mark.type === "underline") result = <u>{result}</u>;
        if (mark.type === "strike") result = <s>{result}</s>;
        if (mark.type === "code") result = <code>{result}</code>;
        if (
          mark.type === "link" &&
          /^https?:\/\//i.test(mark.attrs?.href ?? "")
        )
          result = (
            <a
              href={mark.attrs?.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {result}
            </a>
          );
      }
      return <span key={key}>{result}</span>;
    }
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "heading":
      return node.attrs?.level === 3 ? (
        <h3 key={key}>{children}</h3>
      ) : (
        <h2 key={key}>{children}</h2>
      );
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = articleAssetUrl(node.attrs?.src ?? "");
      return src ? (
        <figure key={key}>
          <Image
            src={src}
            alt={node.attrs?.alt ?? "Ảnh bài viết"}
            width={1200}
            height={800}
            unoptimized
            className="h-auto w-full rounded-xl object-cover"
          />
          <figcaption>{node.attrs?.alt}</figcaption>
        </figure>
      ) : null;
    }
    default:
      return null;
  }
}

export function ArticleContent({ document }: { document: ArticleDocument }) {
  return (
    <div className="article-prose">{document.content?.map(renderNode)}</div>
  );
}
