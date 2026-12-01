"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bot,
  Gauge,
  MessagesSquare,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import { AdminMessage } from "@/components/admin-message";
import { AdminPageHeader } from "@/components/admin-page-header";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type AiSettings = {
  enabled: boolean;
  adminEnabled: boolean;
  envEnabled: boolean;
  guestEnabled: boolean;
  provider: string;
  model: string;
  temperature: number;
  maxOutputTokens: number;
  maxToolCallsPerTurn: number;
  maxModelCallsPerTurn: number;
  maxUserTurns: number;
  maxContextTokens: number;
  maxLookaheadDays: number;
  dailyBudgetMicroUsd: number;
  conversationBudgetMicroUsd: number;
  providers: {
    id: string;
    configured: boolean;
    defaultModel: string;
    models: string[];
  }[];
  spentTodayMicroUsd: number;
  ragTopK: number;
  ragMinScore: number;
  ragMaxContextTokens: number;
  ragHybrid: boolean;
  scopeStrictness: ScopeLevel;
  updatedAt: string | null;
};

type ScopeLevel = "FREE" | "FLEXIBLE" | "BALANCED" | "STRICT";

const SCOPE_LEVELS: {
  value: ScopeLevel;
  label: string;
  description: string;
  allows: string[];
}[] = [
  {
    value: "FREE",
    label: "Tự do",
    description:
      "Trả lời cả câu hỏi ngoài nghiệp vụ studio, rồi mời khách quay lại dịch vụ.",
    allows: ["Nghiệp vụ", "Xã giao", "Nhiếp ảnh", "Phổ thông", "Ngoài lề"],
  },
  {
    value: "FLEXIBLE",
    label: "Linh hoạt",
    description:
      "Trả lời ngắn kiến thức phổ thông đơn giản; từ chối việc ngoài nghiệp vụ phức tạp như viết code, làm bài, tư vấn chuyên môn.",
    allows: ["Nghiệp vụ", "Xã giao", "Nhiếp ảnh", "Phổ thông"],
  },
  {
    value: "BALANCED",
    label: "Cân bằng",
    description:
      "Chỉ hỗ trợ nghiệp vụ Lumora, kiến thức nhiếp ảnh, chủ đề liên quan buổi chụp và giao tiếp xã giao.",
    allows: ["Nghiệp vụ", "Xã giao", "Nhiếp ảnh"],
  },
  {
    value: "STRICT",
    label: "Nghiêm ngặt",
    description:
      "Chỉ hỗ trợ nghiệp vụ Lumora và chào hỏi cơ bản; từ chối mọi câu hỏi ngoài phạm vi.",
    allows: ["Nghiệp vụ", "Xã giao"],
  },
];

type Form = {
  adminEnabled: boolean;
  guestEnabled: boolean;
  provider: string;
  model: string;
  temperature: string;
  maxOutputTokens: string;
  maxToolCallsPerTurn: string;
  maxModelCallsPerTurn: string;
  maxUserTurns: string;
  maxLookaheadDays: string;
  dailyBudgetUsd: string;
  conversationBudgetUsd: string;
  ragTopK: string;
  ragMinScore: string;
  ragMaxContextTokens: string;
  ragHybrid: boolean;
  scopeStrictness: ScopeLevel;
};

const PROVIDER_LABELS: Record<string, string> = {
  anthropic: "Anthropic (Claude)",
  openai: "OpenAI (GPT)",
  fake: "Demo cục bộ (không gọi AI)",
};

const usd = (micro: number) =>
  (micro / 1_000_000).toFixed(micro < 10_000 ? 4 : 2);

function toForm(settings: AiSettings): Form {
  return {
    adminEnabled: settings.adminEnabled,
    guestEnabled: settings.guestEnabled,
    provider: settings.provider,
    model: settings.model,
    temperature: String(settings.temperature),
    maxOutputTokens: String(settings.maxOutputTokens),
    maxToolCallsPerTurn: String(settings.maxToolCallsPerTurn),
    maxModelCallsPerTurn: String(settings.maxModelCallsPerTurn),
    maxUserTurns: String(settings.maxUserTurns),
    maxLookaheadDays: String(settings.maxLookaheadDays),
    dailyBudgetUsd: usd(settings.dailyBudgetMicroUsd),
    conversationBudgetUsd: usd(settings.conversationBudgetMicroUsd),
    ragTopK: String(settings.ragTopK),
    ragMinScore: String(settings.ragMinScore),
    ragMaxContextTokens: String(settings.ragMaxContextTokens),
    ragHybrid: settings.ragHybrid,
    scopeStrictness: settings.scopeStrictness,
  };
}

function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="number"
          required
          min={min}
          max={max}
          step={step}
          className="w-32"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function AiSettingsPage() {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<AiSettings>("/admin/ai/settings")
      .then((data) => {
        setSettings(data);
        setForm(toForm(data));
      })
      .catch(() => setError("Không tải được cấu hình trợ lý AI."));
  }, []);

  const update = (patch: Partial<Form>) => {
    setForm((current) => (current ? { ...current, ...patch } : current));
    setSuccess("");
  };

  const dirty =
    settings && form
      ? JSON.stringify(toForm(settings)) !== JSON.stringify(form)
      : false;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await api<AiSettings>("/admin/ai/settings", {
        method: "PATCH",
        body: JSON.stringify({
          enabled: form.adminEnabled,
          guestEnabled: form.guestEnabled,
          provider: form.provider,
          model: form.model.trim(),
          temperature: Number(form.temperature),
          maxOutputTokens: Number(form.maxOutputTokens),
          maxToolCallsPerTurn: Number(form.maxToolCallsPerTurn),
          maxModelCallsPerTurn: Number(form.maxModelCallsPerTurn),
          maxUserTurns: Number(form.maxUserTurns),
          maxLookaheadDays: Number(form.maxLookaheadDays),
          dailyBudgetMicroUsd: Math.round(
            Number(form.dailyBudgetUsd) * 1_000_000,
          ),
          conversationBudgetMicroUsd: Math.round(
            Number(form.conversationBudgetUsd) * 1_000_000,
          ),
          ragTopK: Number(form.ragTopK),
          ragMinScore: Number(form.ragMinScore),
          ragMaxContextTokens: Number(form.ragMaxContextTokens),
          ragHybrid: form.ragHybrid,
          scopeStrictness: form.scopeStrictness,
        }),
      });
      setSettings(updated);
      setForm(toForm(updated));
      setSuccess("Đã lưu cấu hình trợ lý.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Không thể lưu cấu hình.",
      );
    } finally {
      setSaving(false);
    }
  }

  const provider = settings?.providers.find(
    (item) => item.id === form?.provider,
  );
  const saveButton = (
    <Button
      type="submit"
      form="ai-settings"
      disabled={!form || !dirty || saving}
    >
      {saving ? "Đang lưu…" : "Lưu thay đổi"}
    </Button>
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      <AdminPageHeader
        title="Trợ lý AI"
        description="Bật/tắt trợ lý tư vấn trên website, chọn model và giới hạn chi phí."
        actions={saveButton}
      />
      <div className="max-w-5xl space-y-4">
        <AdminMessage error={error} success={success} />
        {!form && !error && (
          <Card className="p-6 text-sm text-muted-foreground">
            Đang tải cấu hình…
          </Card>
        )}
        {settings && form && (
          <form id="ai-settings" onSubmit={save} className="space-y-4">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <Bot className="size-4" aria-hidden /> Trạng thái
                </CardTitle>
                <CardDescription>
                  Trợ lý chỉ hiện trên website khi biến môi trường
                  AI_CHAT_ENABLED bật, công tắc bên dưới bật và nhà cung cấp đã
                  có API key.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2 text-sm">
                  <Badge
                    variant={
                      settings.enabled && provider?.configured
                        ? "default"
                        : "secondary"
                    }
                  >
                    {settings.enabled && provider?.configured
                      ? "Đang hoạt động"
                      : "Đang tắt"}
                  </Badge>
                  <Badge variant="outline">
                    AI_CHAT_ENABLED: {settings.envEnabled ? "bật" : "tắt"}
                  </Badge>
                  <Badge variant="outline">
                    API key:{" "}
                    {provider?.configured ? "đã cấu hình" : "chưa cấu hình"}
                  </Badge>
                  <Badge variant="outline">
                    Chi phí hôm nay: ${usd(settings.spentTodayMicroUsd)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
                  <div>
                    <Label htmlFor="ai-enabled">Bật trợ lý trên website</Label>
                    <p className="text-xs text-muted-foreground">
                      Tắt để ẩn ngay widget với mọi khách.
                    </p>
                  </div>
                  <Switch
                    id="ai-enabled"
                    checked={form.adminEnabled}
                    onCheckedChange={(value) => update({ adminEnabled: value })}
                  />
                </div>
                <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
                  <div>
                    <Label htmlFor="ai-guest">
                      Cho phép khách chưa đăng nhập
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Tắt khi bị spam; khách phải đăng nhập mới chat được.
                    </p>
                  </div>
                  <Switch
                    id="ai-guest"
                    checked={form.guestEnabled}
                    onCheckedChange={(value) => update({ guestEnabled: value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <MessagesSquare className="size-4" aria-hidden /> Phạm vi hội
                  thoại
                </CardTitle>
                <CardDescription>
                  Mức trợ lý được phép trả lời ngoài nghiệp vụ studio. Áp dụng
                  ngay từ tin nhắn tiếp theo sau khi lưu. Quy tắc bảo mật, dữ
                  liệu và phân quyền giữ nguyên ở mọi mức.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={form.scopeStrictness}
                  onValueChange={(value) =>
                    update({ scopeStrictness: value as ScopeLevel })
                  }
                  className="grid gap-3 sm:grid-cols-2"
                  aria-label="Phạm vi hội thoại"
                >
                  {SCOPE_LEVELS.map((level) => (
                    <Label
                      key={level.value}
                      htmlFor={`scope-${level.value}`}
                      className={cn(
                        "flex cursor-pointer flex-col items-start gap-2 rounded-lg border p-4 font-normal transition-colors",
                        form.scopeStrictness === level.value
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50",
                      )}
                    >
                      <span className="flex w-full items-center gap-2">
                        <RadioGroupItem
                          id={`scope-${level.value}`}
                          value={level.value}
                        />
                        <span className="font-medium">{level.label}</span>
                        {level.value === "BALANCED" && (
                          <Badge variant="secondary" className="ml-auto">
                            Mặc định
                          </Badge>
                        )}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {level.description}
                      </span>
                      <span className="flex flex-wrap gap-1">
                        {level.allows.map((item) => (
                          <Badge
                            key={item}
                            variant="outline"
                            className="font-normal"
                          >
                            {item}
                          </Badge>
                        ))}
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="size-4" aria-hidden /> Model
                </CardTitle>
                <CardDescription>
                  API key chỉ cấu hình bằng biến môi trường ở backend
                  (AI_ANTHROPIC_API_KEY, AI_OPENAI_API_KEY), không lưu trong hệ
                  thống.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ai-provider">Nhà cung cấp</Label>
                  <NativeSelect
                    id="ai-provider"
                    className="w-full"
                    value={form.provider}
                    onChange={(event) => {
                      const next = settings.providers.find(
                        (item) => item.id === event.target.value,
                      );
                      // Keep a custom model only if it belongs to the new provider.
                      update({
                        provider: event.target.value,
                        ...(next && !next.models.includes(form.model)
                          ? { model: next.defaultModel }
                          : {}),
                      });
                    }}
                  >
                    {settings.providers.map((item) => (
                      <NativeSelectOption key={item.id} value={item.id}>
                        {PROVIDER_LABELS[item.id] ?? item.id}
                        {item.configured ? "" : " — chưa có key"}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ai-model">Model</Label>
                  <Input
                    id="ai-model"
                    required
                    list="ai-model-options"
                    value={form.model}
                    onChange={(event) => update({ model: event.target.value })}
                  />
                  <datalist id="ai-model-options">
                    {provider?.models.map((model) => (
                      <option key={model} value={model} />
                    ))}
                  </datalist>
                  <p className="text-xs text-muted-foreground">
                    Mặc định {provider?.defaultModel ?? "—"}
                    {provider && provider.models.length > 1
                      ? ` · gợi ý: ${provider.models.join(", ")}`
                      : ""}
                    . Chạy bộ eval trước khi đổi model.
                  </p>
                  {form.provider === "openai" &&
                    /^(gpt-[5-9]|o\d)/i.test(form.model) && (
                      <p className="text-xs text-muted-foreground">
                        Model suy luận của OpenAI không nhận temperature; hệ
                        thống dùng mức suy luận thấp để trả lời nhanh.
                      </p>
                    )}
                </div>
                <NumberField
                  id="ai-temperature"
                  label="Temperature"
                  value={form.temperature}
                  onChange={(value) => update({ temperature: value })}
                  min={0}
                  max={1}
                  step={0.1}
                />
                <NumberField
                  id="ai-output"
                  label="Độ dài tối đa mỗi lượt"
                  value={form.maxOutputTokens}
                  onChange={(value) => update({ maxOutputTokens: value })}
                  min={100}
                  max={4000}
                  unit="token"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="size-4" aria-hidden /> Giới hạn và chi phí
                </CardTitle>
                <CardDescription>
                  Khi vượt ngân sách, trợ lý chuyển sang chế độ dự phòng: chỉ
                  hiện liên kết gói chụp, đặt lịch và liên hệ.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <NumberField
                  id="ai-daily"
                  label="Ngân sách mỗi ngày"
                  value={form.dailyBudgetUsd}
                  onChange={(value) => update({ dailyBudgetUsd: value })}
                  min={0}
                  max={1000}
                  step={0.01}
                  unit="USD"
                />
                <NumberField
                  id="ai-conversation"
                  label="Ngân sách mỗi cuộc trò chuyện"
                  value={form.conversationBudgetUsd}
                  onChange={(value) => update({ conversationBudgetUsd: value })}
                  min={0}
                  max={100}
                  step={0.001}
                  unit="USD"
                />
                <NumberField
                  id="ai-turns"
                  label="Số tin nhắn tối đa mỗi cuộc trò chuyện"
                  value={form.maxUserTurns}
                  onChange={(value) => update({ maxUserTurns: value })}
                  min={5}
                  max={200}
                />
                <NumberField
                  id="ai-tools"
                  label="Số lần tra cứu tối đa mỗi tin nhắn"
                  value={form.maxToolCallsPerTurn}
                  onChange={(value) => update({ maxToolCallsPerTurn: value })}
                  min={1}
                  max={12}
                />
                <NumberField
                  id="ai-calls"
                  label="Số lần gọi model tối đa mỗi tin nhắn"
                  value={form.maxModelCallsPerTurn}
                  onChange={(value) => update({ maxModelCallsPerTurn: value })}
                  min={1}
                  max={8}
                />
                <NumberField
                  id="ai-lookahead"
                  label="Tra cứu lịch trống tối đa"
                  value={form.maxLookaheadDays}
                  onChange={(value) => update({ maxLookaheadDays: value })}
                  min={7}
                  max={365}
                  unit="ngày tới"
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="size-4" aria-hidden /> Tra cứu tri thức
                  (RAG)
                </CardTitle>
                <CardDescription>
                  Áp dụng cho công cụ search_studio_knowledge. Hãy thử ngưỡng
                  mới ở{" "}
                  <Link
                    href="/admin/ai/playground"
                    className="underline underline-offset-2"
                  >
                    Retrieval Playground
                  </Link>{" "}
                  và chạy bộ đánh giá trước khi đổi.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <NumberField
                  id="rag-topk"
                  label="Số đoạn tối đa mỗi lần tra cứu (top K)"
                  value={form.ragTopK}
                  onChange={(value) => update({ ragTopK: value })}
                  min={1}
                  max={10}
                />
                <NumberField
                  id="rag-min-score"
                  label="Ngưỡng tương đồng cosine tối thiểu"
                  hint="Đoạn có điểm thấp hơn bị loại. Điểm cosine không phải xác suất; ngưỡng phù hợp phụ thuộc model embedding."
                  value={form.ragMinScore}
                  onChange={(value) => update({ ragMinScore: value })}
                  min={-1}
                  max={1}
                  step={0.01}
                />
                <NumberField
                  id="rag-context"
                  label="Giới hạn ngữ cảnh tri thức"
                  value={form.ragMaxContextTokens}
                  onChange={(value) => update({ ragMaxContextTokens: value })}
                  min={300}
                  max={6000}
                  unit="token"
                />
                <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
                  <div>
                    <Label htmlFor="rag-hybrid">Xếp hạng lai (hybrid)</Label>
                    <p className="text-xs text-muted-foreground">
                      Kết hợp từ khóa để xếp hạng lại; việc nhận hay loại đoạn
                      vẫn do ngưỡng cosine quyết định.
                    </p>
                  </div>
                  <Switch
                    id="rag-hybrid"
                    checked={form.ragHybrid}
                    onCheckedChange={(value) => update({ ragHybrid: value })}
                  />
                </div>
              </CardContent>
            </Card>
            <div className="flex justify-end">{saveButton}</div>
          </form>
        )}
      </div>
    </div>
  );
}
