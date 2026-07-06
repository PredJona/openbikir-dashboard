import type { DescriptiveMeasure } from "../../types/survey";

export function DescriptiveTable({ rows }: { rows: DescriptiveMeasure[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
      <table className="min-w-[860px] divide-y divide-slate-200 text-sm dark:divide-slate-700">
        <thead className="table-head">
          <tr>
            {["Medida", "Resultado", "Formula", "Interpretacion"].map((header) => (
              <th key={header} className="px-4 py-3 font-bold">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="table-body">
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
