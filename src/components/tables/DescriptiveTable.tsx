import type { DescriptiveMeasure } from "../../types/survey";

export function DescriptiveTable({ rows }: { rows: DescriptiveMeasure[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
      <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
        <thead className="table-head">
          <tr>
            {["Medida", "Resultado", "Fórmula", "Interpretación"].map((header) => (
              <th key={header} className="px-4 py-3 font-bold">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
          {rows.map((row) => (
            <tr key={row.name} className={row.applies ? "" : "text-slate-400"}>
              <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.name}</td>
              <td className="px-4 py-3">{row.value}</td>
              <td className="px-4 py-3">{row.formula}</td>
              <td className="px-4 py-3">{row.interpretation}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
