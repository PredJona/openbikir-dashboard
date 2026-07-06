import type { FrequencyRow } from "../../types/survey";

export function FrequencyTable({ rows }: { rows: FrequencyRow[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
      <table className="min-w-[760px] divide-y divide-slate-200 text-sm dark:divide-slate-700">
        <thead className="table-head">
          <tr>
            {["Categoria", "fi", "hi", "%", "Fi", "Hi", "% acum."].map((header, index) => (
              <th key={header} className={`px-4 py-3 font-bold ${index > 0 ? "num-cell" : "text-left"}`}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="table-body">
          {rows.map((row) => (
            <tr key={row.category}>
              <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.category}</td>
              <td className="px-4 py-3 num-cell">{row.absolute}</td>
              <td className="px-4 py-3 num-cell">{row.relative.toFixed(3)}</td>
              <td className="px-4 py-3 num-cell">{row.percentage.toFixed(1)}%</td>
              <td className="px-4 py-3 num-cell">{row.cumulativeAbsolute}</td>
              <td className="px-4 py-3 num-cell">{row.cumulativeRelative.toFixed(3)}</td>
              <td className="px-4 py-3 num-cell">{row.cumulativePercentage.toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
