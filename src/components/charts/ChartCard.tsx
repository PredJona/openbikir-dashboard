import type { ReactNode } from "react";

interface ChartCardProps {
  title: string;
  description?: string;
  warning?: string | null;
  children: ReactNode;
}

export function ChartCard({ title, description, warning, children }: ChartCardProps) {
  return (
    <section className="app-card p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-950 dark:text-white">{title}</h3>
        {description ? <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
        {warning ? (
          <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            {warning}
          </p>
        ) : null}
      </div>
      <div className="h-72 min-w-0">{children}</div>
    </section>
  );
}
