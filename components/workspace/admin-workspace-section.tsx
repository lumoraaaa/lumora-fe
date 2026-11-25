"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import {
  errorMessage,
  workspaceApi,
  type WorkspaceMode,
  type WorkspaceOverview,
} from "@/lib/workspace";
import { WorkspaceTabs } from "@/components/workspace/shoot-workspace";
import { ErrorState, LoadingState } from "@/components/workspace/states";

/**
 * Project workspace embedded in the admin booking page: photos, selection on
 * the customer's behalf, revisions, messages with internal notes, checklist
 * and the activity log.
 */
export function AdminWorkspaceSection({
  id,
  version,
  mode = "admin",
  title = "Không gian dự án",
  description,
}: {
  id: string;
  /** Changes when the parent booking changes so the workspace reloads. */
  version: string;
  mode?: Exclude<WorkspaceMode, "staff">;
  title?: string;
  description?: string;
}) {
  const [overview, setOverview] = useState<WorkspaceOverview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    workspaceApi
      .overview(id)
      .then((value) => {
        setOverview(value);
        setError("");
      })
      .catch((cause) =>
        setError(errorMessage(cause, "Không tải được không gian dự án.")),
      );
  }, [id]);

  useEffect(() => {
    load();
  }, [load, version]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!overview) return <LoadingState variant="cards" />;
  return (
    <section aria-label={title} className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <Suspense fallback={<LoadingState variant="cards" />}>
        <WorkspaceTabs overview={overview} mode={mode} onChanged={load} />
      </Suspense>
    </section>
  );
}
