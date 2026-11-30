import { Fragment, type ReactNode } from "react";

function inline(text: string, key: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, index) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
        <strong key={`${key}-${index}`}>{part.slice(2, -2)}</strong>
      ) : (
        <Fragment key={`${key}-${index}`}>{part}</Fragment>
      ),
    );
}

/**
 * Read-only preview of knowledge Markdown: headings, lists, bold and
 * paragraphs. Text is never interpreted as HTML.
 */
export function MarkdownPreview({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) {
      const key = `p${nodes.length}`;
      nodes.push(
        <p key={key} className="whitespace-pre-line">
          {inline(paragraph.join("\n"), key)}
        </p>,
      );
      paragraph = [];
    }
    if (list) {
      const key = `l${nodes.length}`;
      const items = list.items.map((item, index) => (
        <li key={`${key}-${index}`}>{inline(item, `${key}-${index}`)}</li>
      ));
      nodes.push(
        list.ordered ? (
          <ol key={key} className="list-decimal space-y-1 pl-6">
            {items}
          </ol>
        ) : (
          <ul key={key} className="list-disc space-y-1 pl-6">
            {items}
          </ul>
        ),
      );
      list = null;
    }
  };
  for (const line of text.split("\n")) {
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const key = `h${nodes.length}`;
      const size =
        heading[1].length === 1
          ? "text-xl"
          : heading[1].length === 2
            ? "text-lg"
            : "text-base";
      nodes.push(
        <p key={key} className={`${size} font-semibold text-slate-900`}>
          {inline(heading[2], key)}
        </p>,
      );
    } else if (bullet || numbered) {
      const ordered = !!numbered;
      if (paragraph.length || (list && list.ordered !== ordered)) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else if (!line.trim()) {
      flush();
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return (
    <div className="space-y-3 text-sm leading-6 text-slate-700">
      {nodes.length ? (
        nodes
      ) : (
        <p className="text-slate-400">Chưa có nội dung.</p>
      )}
    </div>
  );
}
