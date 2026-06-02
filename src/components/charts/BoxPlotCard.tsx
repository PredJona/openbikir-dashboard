import { boxPlotSummary } from "../../lib/chartHelpers";
import { ChartCard } from "./ChartCard";

interface BoxPlotCardProps {
  title: string;
  values: number[];
  warning?: string | null;
}

export function BoxPlotCard({ title, values, warning }: BoxPlotCardProps) {
  const summary = boxPlotSummary(values);
  return (
    <ChartCard title={title} description="Caja y bigote simplificada con cinco números." warning={warning}>
      {summary ? (
        <div className="flex h-full flex-col justify-center">
          <div className="relative mx-6 h-24">
            <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full tinted-panel dark:bg-slate-700" />
            <div className="absolute left-[22%] right-[22%] top-1/2 h-16 -translate-y-1/2 rounded-2xl border-2 accent-border accent-soft-strong" />
            <div className="absolute left-1/2 top-4 h-16 w-1 -translate-x-1/2 rounded bg-[var(--accent-hover)]" />
          </div>
          <div className="grid grid-cols-5 gap-2 text-center text-xs">
            {Object.entries(summary).map(([key, value]) => (
              <div key={key} className="rounded-xl tinted-panel px-2 py-3 dark:bg-slate-800">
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
