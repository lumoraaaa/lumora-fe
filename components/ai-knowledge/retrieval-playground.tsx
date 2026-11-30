"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, RotateCcw, Search, Square } from "lucide-react";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
import { ChatBlock } from "@/components/ai-assistant/chat-blocks";
import { MessageText } from "@/components/ai-assistant/message-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  citationNumbers,
  knownBlocks,
  streamMessage,
  type UiBlock,
} from "@/lib/ai-assistant";
import {
  knowledgeApi,
  type KnowledgeCategory,
  type PlaygroundTrace,
  type RetrievalTestResult,
} from "@/lib/ai-knowledge";

const PLAYGROUND_PATH = "/admin/ai/playground/conversations";

function RetrievalTab({ categories }: { categories: KnowledgeCategory[] }) {
  const [query, setQuery] = useState("");
  const [previous, setPrevious] = useState("");
  const [category, setCategory] = useState("");
  const [topK, setTopK] = useState("");
  const [minScore, setMinScore] = useState("");
  const [hybrid, setHybrid] = useState<boolean | null>(null);
  const [result, setResult] = useState<RetrievalTestResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function search(event: FormEvent) {
    event.preventDefault();
    if (query.trim().length < 2 || busy) return;
    setBusy(true);
    setError("");
    try {
      setResult(
        await knowledgeApi.search({
          query: query.trim(),
          ...(previous.trim() ? { previousMessage: previous.trim() } : {}),
          ...(category ? { categorySlug: category } : {}),
          ...(topK ? { topK: Number(topK) } : {}),
          ...(minScore !== "" ? { minScore: Number(minScore) } : {}),
          ...(hybrid !== null ? { hybrid } : {}),
        }),
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tra cứu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="h-fit">
        <CardContent>
          <form onSubmit={search} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pg-query">Câu hỏi</Label>
              <Textarea
                id="pg-query"
                value={query}
                maxLength={500}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="VD: Đổi lịch trước bao lâu?"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pg-previous">Tin nhắn trước (tùy chọn)</Label>
              <Input
                id="pg-previous"
                value={previous}
                maxLength={500}
                onChange={(event) => setPrevious(event.target.value)}
                placeholder="Để thử câu hỏi tiếp nối"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pg-category">Danh mục</Label>
              <NativeSelect
                id="pg-category"
                className="w-full"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <NativeSelectOption value="">Tất cả</NativeSelectOption>
                {categories.map((item) => (
                  <NativeSelectOption key={item.id} value={item.slug}>
                    {item.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="pg-topk">Top K</Label>
                <Input
                  id="pg-topk"
                  type="number"
                  min={1}
                  max={20}
                  placeholder="mặc định"
                  value={topK}
                  onChange={(event) => setTopK(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pg-min">Ngưỡng cosine</Label>
                <Input
                  id="pg-min"
                  type="number"
                  min={-1}
                  max={1}
                  step={0.01}
                  placeholder="mặc định"
                  value={minScore}
                  onChange={(event) => setMinScore(event.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <Label htmlFor="pg-hybrid">Xếp hạng lai (hybrid)</Label>
              <NativeSelect
                id="pg-hybrid"
                value={hybrid === null ? "" : hybrid ? "on" : "off"}
                onChange={(event) =>
                  setHybrid(
                    event.target.value === ""
                      ? null
                      : event.target.value === "on",
                  )
                }
              >
                <NativeSelectOption value="">Theo cấu hình</NativeSelectOption>
                <NativeSelectOption value="on">Bật</NativeSelectOption>
                <NativeSelectOption value="off">Tắt</NativeSelectOption>
              </NativeSelect>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={busy || query.trim().length < 2}
            >
              <Search className="size-4" />
              {busy ? "Đang tra cứu…" : "Tra cứu"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-4">
        <AdminMessage error={error} />
        {!result && !error && (
          <Card className="p-6 text-sm text-muted-foreground">
            Kết quả tra cứu sẽ hiện ở đây: các đoạn tri thức, điểm tương đồng và
            đúng ngữ cảnh sẽ gửi cho model. Lượt thử được ghi nhật ký với nguồn
            “Playground”, không tính vào số liệu chat.
          </Card>
        )}
        {result && (
          <>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="outline">
                {result.embedding.model} · {result.embedding.dimensions} chiều
              </Badge>
              <Badge variant="outline">{result.latencyMs} ms</Badge>
              <Badge variant="outline">
                {result.results.length} đoạn · {result.contextTokens} token ngữ
                cảnh
              </Badge>
              <Badge variant="outline">
                top {result.options.topK} · ngưỡng {result.options.minScore} ·
                hybrid {result.options.hybrid ? "bật" : "tắt"}
              </Badge>
              {result.errorCode && (
                <Badge variant="destructive">{result.errorCode}</Badge>
              )}
            </div>
            {!result.embedding.semantic && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Đang dùng embedding cục bộ (so khớp từ vựng, không hiểu nghĩa).
                Điểm và thứ hạng sẽ khác khi chuyển sang model embedding thật.
              </p>
            )}
            {result.contextual && (
              <p className="text-sm text-slate-600">
                Câu hỏi được hiểu là tiếp nối; truy vấn thực tế:{" "}
                <span className="font-medium">“{result.searchQuery}”</span>
              </p>
            )}
            {!result.results.length && (
              <Card className="p-6 text-sm text-muted-foreground">
                Không có đoạn nào vượt ngưỡng. Trợ lý sẽ nói chưa có thông tin
                và đề nghị liên hệ studio.
              </Card>
            )}
            {result.results.map((row) => (
              <Card key={row.chunkId} className="gap-2 py-4">
                <CardContent className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <Badge>{row.citationId}</Badge>
                    <span className="font-semibold text-slate-800">
                      {row.documentTitle}
                    </span>
                    <span>v{row.documentVersion}</span>
                    <span>· {row.category.name}</span>
                    {row.headingPath.length > 0 && (
                      <span>· {row.headingPath.join(" › ")}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <Badge variant="secondary">
                      cosine {row.similarityScore.toFixed(3)}
                    </Badge>
                    <Badge variant="secondary">
                      từ khóa{" "}
                      {row.keywordRank ? `#${row.keywordRank}` : "không khớp"}
                    </Badge>
                    <Badge variant="secondary">{row.tokenCount} token</Badge>
                    {row.sourceUrl && (
                      <Badge variant="outline">
                        {row.sourceUrl}
                        {row.sourcePublic ? "" : " (nội bộ)"}
                      </Badge>
                    )}
                  </div>
                  <p className="whitespace-pre-line text-sm leading-6 text-slate-700">
                    {row.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

type Turn = {
  id: string;
  role: "user" | "assistant";
  text: string;
  blocks: UiBlock[];
  tools: string[];
  error?: string;
};

function AnswerTab() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trace, setTrace] = useState<PlaygroundTrace | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  function reset() {
    abort.current?.abort();
    setConversationId(null);
    setTurns([]);
    setTrace(null);
    setError("");
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    setError("");
    setInput("");
    const answerId = `a-${Date.now()}`;
    setTurns((current) => [
      ...current,
      { id: `u-${Date.now()}`, role: "user", text, blocks: [], tools: [] },
      { id: answerId, role: "assistant", text: "", blocks: [], tools: [] },
    ]);
    const patch = (change: (turn: Turn) => Turn) =>
      setTurns((current) =>
        current.map((turn) => (turn.id === answerId ? change(turn) : turn)),
      );
    const controller = new AbortController();
    abort.current = controller;
    try {
      let id = conversationId;
      if (!id) {
        id = (await knowledgeApi.playgroundStart()).id;
        setConversationId(id);
      }
      await streamMessage(
        id,
        text,
        (streamed) => {
          if (streamed.type === "text.delta")
            patch((turn) => ({ ...turn, text: turn.text + streamed.text }));
          else if (streamed.type === "ui.block")
            patch((turn) => ({
              ...turn,
              blocks: [...turn.blocks, ...knownBlocks([streamed.block])],
            }));
          else if (
            streamed.type === "tool.status" &&
            streamed.state !== "running"
          )
            patch((turn) => ({
              ...turn,
              tools: [...turn.tools, `${streamed.name}: ${streamed.state}`],
            }));
          else if (streamed.type === "error")
            patch((turn) => ({
              ...turn,
              error: `${streamed.code}: ${streamed.message}`,
            }));
        },
        controller.signal,
        PLAYGROUND_PATH,
      );
      setTrace(await knowledgeApi.playgroundTrace(id));
    } catch (cause) {
      if (!controller.signal.aborted)
        setError(cause instanceof Error ? cause.message : "Không gửi được.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <Card className="min-h-[560px]">
        <CardHeader className="border-b">
          <CardTitle>Thử câu trả lời</CardTitle>
          <CardDescription>
            Chạy đúng luồng của trợ lý trên website (model, công cụ, tri thức,
            trích nguồn) nhưng không tính vào số liệu chat.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <AdminMessage error={error} />
          <div className="flex-1 space-y-4">
            {!turns.length && (
              <p className="text-sm text-muted-foreground">
                Ví dụ: “Hủy lịch có mất phí không?”, “Sau buổi chụp bao lâu có
                ảnh?”.
              </p>
            )}
            {turns.map((turn) =>
              turn.role === "user" ? (
                <p
                  key={turn.id}
                  className="ml-auto w-fit max-w-[80%] rounded-2xl bg-slate-900 px-3.5 py-2 text-sm text-white"
                >
                  {turn.text}
                </p>
              ) : (
                <div key={turn.id} className="max-w-[90%] space-y-2">
                  {turn.tools.length > 0 && (
                    <p className="text-xs text-slate-500">
                      {turn.tools.join(" · ")}
                    </p>
                  )}
                  {turn.text ? (
                    <div className="rounded-2xl border bg-white px-3.5 py-2.5 text-sm leading-6">
                      <MessageText
                        text={turn.text}
                        citations={citationNumbers(turn.blocks)}
                      />
                    </div>
                  ) : (
                    busy && (
                      <p className="text-xs text-slate-400">Đang trả lời…</p>
                    )
                  )}
                  {turn.blocks.map((block, index) => (
                    <ChatBlock key={`${turn.id}-${index}`} block={block} />
                  ))}
                  {turn.error && (
                    <p className="text-xs text-red-600">{turn.error}</p>
                  )}
                </div>
              ),
            )}
          </div>
          <form onSubmit={send} className="flex gap-2">
            <Input
              value={input}
              maxLength={1000}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Nhập câu hỏi như một khách hàng…"
            />
            {busy ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => abort.current?.abort()}
                aria-label="Dừng"
              >
                <Square className="size-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={!input.trim()} aria-label="Gửi">
                <ArrowUp className="size-4" />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={reset}
              aria-label="Cuộc thử mới"
              title="Cuộc thử mới"
            >
              <RotateCcw className="size-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="h-fit">
        <CardHeader className="border-b">
          <CardTitle>Trace câu trả lời gần nhất</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {!trace?.message && (
            <p className="text-muted-foreground">Chưa có câu trả lời.</p>
          )}
          {trace?.message && (
            <>
              <div className="flex flex-wrap gap-1.5 text-xs">
                <Badge variant="outline">{trace.message.model ?? "—"}</Badge>
                <Badge variant="outline">
                  {trace.message.latencyMs ?? "—"} ms
                </Badge>
                <Badge variant="outline">
                  {trace.message.inputTokens ?? 0} in ·{" "}
                  {trace.message.outputTokens ?? 0} out
                </Badge>
                {(trace.message.groundingFlags ?? []).map((flag) => (
                  <Badge key={flag} variant="destructive">
                    {flag}
                  </Badge>
                ))}
              </div>
              <div className="space-y-2">
                <p className="font-medium">
                  Công cụ đã gọi ({trace.toolCalls.length})
                </p>
                {trace.toolCalls.map((call) => (
                  <details key={call.id} className="rounded-lg border p-2">
                    <summary className="cursor-pointer text-xs">
                      {call.name} · {call.status}
                      {call.durationMs != null
                        ? ` · ${call.durationMs} ms`
                        : ""}
                    </summary>
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap text-[11px] text-slate-600">
                      {JSON.stringify(
                        { input: call.input, output: call.output },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                ))}
              </div>
              <div className="space-y-2">
                <p className="font-medium">
                  Lượt truy xuất ({trace.retrievals.length})
                </p>
                {trace.retrievals.map((log) => (
                  <div key={log.id} className="rounded-lg border p-2 text-xs">
                    <p>
                      “{log.searchQuery}” → {log.resultCount} đoạn
                      {log.topScore != null
                        ? ` · cao nhất ${log.topScore.toFixed(3)}`
                        : ""}{" "}
                      · {log.latencyMs} ms
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function RetrievalPlayground() {
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  useEffect(() => {
    knowledgeApi
      .categories()
      .then(setCategories)
      .catch(() => undefined);
  }, []);
  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Retrieval Playground"
        description="Kiểm tra trợ lý tìm được đoạn tri thức nào và trả lời ra sao trước khi đổi tài liệu hoặc cấu hình."
      />
      <Tabs defaultValue="retrieval">
        <TabsList>
          <TabsTrigger value="retrieval">Chỉ truy xuất</TabsTrigger>
          <TabsTrigger value="answer">Câu trả lời của trợ lý</TabsTrigger>
        </TabsList>
        <TabsContent value="retrieval" className="mt-4">
          <RetrievalTab categories={categories} />
        </TabsContent>
        <TabsContent value="answer" className="mt-4">
          <AnswerTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
