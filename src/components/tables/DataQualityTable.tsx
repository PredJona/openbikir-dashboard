import type { DataQualityRow } from "../../lib/dataQuality";

interface DataQualityTableProps {
  rows: DataQualityRow[];
  title?: string;
  description?: string;
}

export function DataQualityTable({
  rows,
  title = "Calidad de datos",
  description = "Válidos y faltantes dentro de sample_500.",
}: DataQualityTableProps) {
  return (
    <section className="app-card p-5">
      <div className="mb-4">
        <p className="muted-label">{title}</p>
        <h2 className="mt-1 text-base font-bold text-slate-950 dark:text-white">Disponibilidad por variable</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
          <thead className="table-head">
            <tr>
              {["Variable", "Válidos", "Faltantes"].map((header) => (
                <th key={header} className="px-4 py-3 font-bold">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
            {rows.map((row) => (
              <tr key={row.variable}>
                <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.variable}</td>
                <td className="px-4 py-3">{row.valid.toLocaleString("es-PA")}</td>
                <td className="px-4 py-3">{row.missing.toLocaleString("es-PA")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

