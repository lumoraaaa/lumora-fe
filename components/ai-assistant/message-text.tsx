import { Fragment, type ReactNode } from "react";

type Citations = Map<string, number>;

/**
 * Citation markers become superscript numbers of the source list. A marker
 * without a matching source (or while the reply is still streaming) is
 * hidden rather than shown as raw text.
 */
function withCitations(
  text: string,
  key: string,
  citations: Citations,
): ReactNode[] {
  const nodes: ReactNode[] = [];
  let shown = new Set<number>();
  text.split(/(\s?\[K\d+\])/g).forEach((part, index) => {
    const marker = /^\s?\[(K\d+)\]$/.exec(part);
    if (!marker) {
      if (part) shown = new Set();
      nodes.push(<Fragment key={`${key}-c${index}`}>{part}</Fragment>);
      return;
    }
    const number = citations.get(marker[1]);
    if (!number || shown.has(number)) return;
    shown.add(number);
    nodes.push(
      <sup
        key={`${key}-c${index}`}
        className="ml-0.5 text-[10px] font-semibold text-[#8e6126]"
        aria-label={`Nguồn ${number}`}
      >
        {number}
      </sup>,
    );
  });
  return nodes;
}

/** Renders `**bold**` as <strong>; everything else stays plain text. */
function inline(text: string, key: string, citations: Citations): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={`${key}-${index}`} className="font-semibold">
        {withCitations(part.slice(2, -2), `${key}-${index}`, citations)}
      </strong>
    ) : (
      <Fragment key={`${key}-${index}`}>
        {withCitations(part, `${key}-${index}`, citations)}
      </Fragment>
    ),
  );
}

const NO_CITATIONS: Citations = new Map();

/**
 * Minimal, safe formatting for assistant replies: paragraphs, "- " bullet
 * lists and bold. No HTML is ever interpreted.
 */
export function MessageText({
  text,
  citations = NO_CITATIONS,
}: {
  text: string;
  citations?: Citations;
}) {
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  let paragraph: string[] = [];
  const flushParagraph = () => {
    if (!paragraph.length) return;
    const key = `p${blocks.length}`;
    blocks.push(
      <p key={key} className="whitespace-pre-line">
        {inline(paragraph.join("\n"), key, citations)}
      </p>,
    );
    paragraph = [];
  };
  const flushBullets = () => {
    if (!bullets.length) return;
    const key = `l${blocks.length}`;
    blocks.push(
      <ul key={key} className="list-disc space-y-1 pl-5">
        {bullets.map((item, index) => (
          <li key={`${key}-${index}`}>
            {inline(item, `${key}-${index}`, citations)}
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };
  for (const line of text.split("\n")) {
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    if (bullet) {
      flushParagraph();
      bullets.push(bullet[1]);
    } else if (!line.trim()) {
      flushParagraph();
      flushBullets();
    } else {
      flushBullets();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushBullets();
  return <div className="space-y-2">{blocks}</div>;
}
