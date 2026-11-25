"use client";

import { useCallback, useEffect, useState } from "react";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  errorMessage,
  stageLabels,
  workspaceApi,
  type ChecklistItem,
  type ChecklistStage,
} from "@/lib/workspace";
import {
  ErrorState,
  LoadingState,
  StateBlock,
} from "@/components/workspace/states";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const stages = Object.keys(stageLabels) as ChecklistStage[];

export function ShootChecklist({
  id,
  onChanged,
}: {
  id: string;
  onChanged?: () => void;
}) {
  const [items, setItems] = useState<ChecklistItem[] | null>(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [stage, setStage] = useState<ChecklistStage>("PREPARE");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    workspaceApi
      .checklist(id)
      .then((value) => {
        setItems(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được checklist.")),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<ChecklistItem[]>) {
    setBusy(true);
    try {
      setItems(await action());
      onChanged?.();
    } catch (cause) {
      toast.error(errorMessage(cause, "Không cập nhật được checklist."));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(item: ChecklistItem) {
    // Optimistic so ticking items feels instant.
    setItems(
      (current) =>
        current?.map((entry) =>
          entry.id === item.id ? { ...entry, isDone: !entry.isDone } : entry,
        ) ?? null,
    );
    try {
      setItems(
        await workspaceApi.updateChecklist(id, item.id, {
          isDone: !item.isDone,
        }),
      );
      onChanged?.();
    } catch (cause) {
      toast.error(errorMessage(cause, "Không cập nhật được công việc."));
      load();
    }
  }

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!items) return <LoadingState variant="list" />;

  const done = items.filter((item) => item.isDone).length;

  return (
    <div className="space-y-5">
      {items.length === 0 ? (
        <StateBlock
          icon={ListChecks}
          title="Chưa có checklist"
          description="Dùng mẫu quy trình chuẩn của Lumora hoặc tự thêm công việc."
          action={
            <Button
              disabled={busy}
              onClick={() => void run(() => workspaceApi.applyTemplate(id))}
            >
              Dùng checklist mẫu
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex items-center gap-4">
            <Progress
              value={(done / items.length) * 100}
              className="h-2 flex-1"
              aria-label="Tiến độ checklist"
            />
            <span className="text-sm font-semibold tabular-nums">
              {done}/{items.length}
            </span>
          </div>
          {stages.map((key) => {
            const group = items.filter((item) => item.stage === key);
            if (!group.length) return null;
            return (
              <section key={key} aria-label={stageLabels[key]}>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8e6126]">
                  {stageLabels[key]}
                </h3>
                <ul className="divide-y divide-[#ded3bf]/70 rounded-2xl border border-[#ded3bf] bg-[#fffaf0]">
                  {group.map((item) => (
                    <li
                      key={item.id}
                      className="group flex items-center gap-3 px-4 py-3"
                    >
                      <Checkbox
                        id={`check-${item.id}`}
                        checked={item.isDone}
                        onCheckedChange={() => void toggle(item)}
                      />
                      <label
                        htmlFor={`check-${item.id}`}
                        className={cn(
                          "flex-1 cursor-pointer text-sm",
                          item.isDone && "text-muted-foreground line-through",
                        )}
                      >
                        {item.title}
                      </label>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 opacity-60 hover:opacity-100"
                        aria-label={`Xóa “${item.title}”`}
                        disabled={busy}
                        onClick={() =>
                          void run(() =>
                            workspaceApi.removeChecklist(id, item.id),
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (title.trim().length < 2) return;
          void run(async () => {
            const result = await workspaceApi.addChecklist(
              id,
              title.trim(),
              stage,
            );
            setTitle("");
            return result;
          });
        }}
      >
        <Input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Thêm công việc, ví dụ: Mang thêm phông nền trắng"
          aria-label="Tên công việc"
          maxLength={200}
          className="flex-1"
        />
        <NativeSelect
          aria-label="Giai đoạn"
          value={stage}
          onChange={(event) => setStage(event.target.value as ChecklistStage)}
        >
          {stages.map((key) => (
            <NativeSelectOption key={key} value={key}>
              {stageLabels[key]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button type="submit" disabled={busy || title.trim().length < 2}>
          <Plus className="size-4" /> Thêm
        </Button>
      </form>
    </div>
  );
}
