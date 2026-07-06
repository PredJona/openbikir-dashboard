import { boxPlotSummary } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";

interface BoxPlotCardProps {
  title: string;
  values: number[];
  warning?: string | null;
}

export function BoxPlotCard({ title, values, warning }: BoxPlotCardProps) {
  const summary = boxPlotSummary(values);
  const range = summary ? summary.max - summary.min : 0;
  const toPercent = (value: number) => (summary && range > 0 ? ((value - summary.min) / range) * 100 : 50);
  const q1Percent = summary ? toPercent(summary.q1) : 0;
  const q3Percent = summary ? toPercent(summary.q3) : 0;
  const medianPercent = summary ? toPercent(summary.median) : 50;
  const boxWidthPercent = Math.max(0, q3Percent - q1Percent);

  return (
    <ChartCard
      title={title}
      description="Caja y bigote con posiciones proporcionales a los cinco números."
      warning={warning}
      minHeight={340}
    >
      {summary ? (
        <div className="flex h-full flex-col justify-center gap-5">
          <div className="relative mx-3 h-28 sm:mx-6">
            <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full tinted-panel dark:bg-slate-700" />
            <div
              className="absolute top-1/2 h-16 -translate-y-1/2 rounded-2xl border-2 accent-border accent-soft-strong"
              style={{ left: `${q1Percent}%`, width: `${boxWidthPercent}%`, minWidth: 14 }}
            />
            <div
              className="absolute top-4 h-16 w-1 -translate-x-1/2 rounded bg-[var(--accent-hover)]"
              style={{ left: `${medianPercent}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-5">
            {Object.entries(summary).map(([key, value]) => (
              <div key={key} className="min-w-0 rounded-xl tinted-panel px-2 py-3 dark:bg-slate-800">
                <p className="font-semibold uppercase text-slate-500">{key}</p>
                <p className="mt-1 text-sm font-bold text-slate-950 dark:text-white">{value.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid h-full place-items-center text-sm text-slate-500">No hay datos numéricos.</div>
      )}
    </ChartCard>
  );
}
