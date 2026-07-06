import type { ReactNode } from "react";

interface ChartCardProps {
  title: string;
  description?: string;
  subtitle?: string;
  badge?: string;
  warning?: string | null;
  footer?: ReactNode;
  minHeight?: number | string;
  className?: string;
  contentClassName?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  subtitle,
  badge,
  warning,
  footer,
  minHeight,
  className = "",
  contentClassName = "",
  children,
}: ChartCardProps) {
  const resolvedHeight = typeof minHeight === "number" ? `${minHeight}px` : (minHeight ?? "var(--chart-min-height, 19rem)");

  return (
    <section className={`app-card p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-950 dark:text-white">{title}</h3>
          {subtitle || description ? <p className="mt-1 card-subtitle">{subtitle ?? description}</p> : null}
        </div>
        {badge ? <span className="accent-pill shrink-0">{badge}</span> : null}
      </div>
      {warning ? (
        <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {warning}
        </p>
      ) : null}
      <div
        className={`min-w-0 overflow-hidden ${contentClassName}`}
        style={{ minHeight: resolvedHeight, height: resolvedHeight }}
      >
        {children}
      </div>
      {footer ? (
        <div className="mt-4 border-t border-slate-100 pt-3 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:text-slate-300">
          {footer}
        </div>
      ) : null}
    </section>
  );
}
