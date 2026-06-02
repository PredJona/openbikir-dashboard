import { Circle } from "lucide-react";
import type { FrequencyRow } from "../../types/survey";
import { ChartCard } from "./ChartCard";

export function PictogramCard({ title, rows, warning }: { title: string; rows: FrequencyRow[]; warning?: string | null }) {
  const max = Math.max(1, ...rows.map((row) => row.absolute));
  return (
    <ChartCard title={title} description="Cada símbolo representa una proporción de respuestas." warning={warning}>
      <div className="space-y-3 overflow-auto pr-2">
        {rows.map((row) => (
          <div key={row.category}>
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>{row.category}</span>
              <span>{row.absolute}</span>
            </div>
            <div className="mt-1 flex gap-1">
              {Array.from({ length: Math.max(1, Math.round((row.absolute / max) * 12)) }).map((_, index) => (
                <Circle key={index} className="h-4 w-4 fill-[var(--accent)] text-[var(--accent)]" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

export function StemLeafCard({ title, values, warning }: { title: string; values: number[]; warning?: string | null }) {
  const stems = new Map<number, number[]>();
  values.forEach((value) => {
    const scaled = Math.round(value * 10);
    const stem = Math.floor(scaled / 10);
    const leaf = scaled % 10;
    stems.set(stem, [...(stems.get(stem) ?? []), leaf]);
  });

  return (
    <ChartCard title={title} description="Diagrama de tallo y hoja con valores codificados." warning={warning}>
      <div className="h-full overflow-auto rounded-2xl tinted-panel p-4 font-mono text-sm dark:bg-slate-900">
        {[...stems.entries()].sort((a, b) => a[0] - b[0]).map(([stem, leaves]) => (
          <div key={stem} className="flex gap-3 border-b accent-border py-2 dark:border-slate-800">
            <span className="w-10 font-bold accent-text">{stem}</span>
            <span>{leaves.sort((a, b) => a - b).join(" ")}</span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
