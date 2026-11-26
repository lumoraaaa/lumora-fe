import type { ReactNode } from "react";

/** Card surface used across the customer account area. */
export const panelClass =
  "rounded-[20px] border border-[#ded3bf] bg-[#fffaf0] p-5 sm:p-6";

export function AccountHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8e6126]">
            {eyebrow}
          </p>
        )}
        <h1 className="lm-display mt-2 text-4xl sm:text-5xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm text-[#2f2117]/70">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  );
}
