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
        <p className="mt-1 card-subtitle">{description}</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
          <thead className="table-head">
            <tr>
              {["Variable", "Validos", "Faltantes"].map((header, index) => (
                <th key={header} className={`px-4 py-3 font-bold ${index > 0 ? "num-cell" : "text-left"}`}>{header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="table-body">
            {rows.map((row) => (
              <tr key={row.variable}>
                <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{row.variable}</td>
                <td className="px-4 py-3 num-cell">{row.valid.toLocaleString("es-PA")}</td>
                <td className="px-4 py-3 num-cell">{row.missing.toLocaleString("es-PA")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
