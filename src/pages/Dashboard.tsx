import { BadgeDollarSign, Bot, Database, Globe2, Percent, Rows3, Sigma, Users } from "lucide-react";
import type { WorkbookLoadResult, WorkbookSummary } from "../types/developer";
import { StatCard } from "../components/cards/StatCard";
import { InsightCard } from "../components/cards/InsightCard";
import { BarChartCard } from "../components/charts/BarChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { DataTable } from "../components/tables/DataTable";
import { VARIABLE_BY_ID } from "../lib/developerVariables";
import { categorySeries } from "../lib/chartHelpers";
import { dashboardInsight, dataQualityInsight, salaryInsight } from "../lib/insights";
import { formatNumber } from "../lib/stats";

interface DashboardProps {
  workbook: WorkbookLoadResult;
  summary: WorkbookSummary;
  warnings: string[];
}

function scopePill(label: string) {
  return <span className="accent-pill">{label}</span>;
}

export function Dashboard({ workbook, summary, warnings }: DashboardProps) {
  const rows = workbook.sampleRows;
  const officialAi = workbook.official.frequencies.find((section) => section.variable === "AISelect")?.rows ?? [];
  const officialRemote = workbook.official.frequencies.find((section) => section.variable === "RemoteWork")?.rows ?? [];
  const remoteSalary = workbook.official.salaryGroups.find((section) => section.variable === "RemoteWork")?.rows ?? [];

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total oficial" value={summary.officialTotalResponses.toLocaleString("es-PA")} detail="Agregado oficial del workbook." icon={Database} />
        <StatCard title="Muestra fila por fila" value={String(summary.sampleResponses)} detail="Hoja Muestra_limpia_500." icon={Rows3} />
        <StatCard title="Variables" value={String(summary.variablesAnalyzed)} detail="Diccionario oficial del Excel." icon={Sigma} />
        <StatCard title="IA: Yes" value={`${summary.aiAdoptionPercent.toFixed(1)}%`} detail="Agregado oficial sobre 65,437 respuestas." icon={Bot} />
        <StatCard title="Remote" value={`${summary.remoteWorkPercent.toFixed(1)}%`} detail="Frecuencia oficial de trabajo remoto." icon={Percent} />
        <StatCard title="Salarios válidos" value={summary.salaryValidOfficial.toLocaleString("es-PA")} detail={`Muestra con salario: ${summary.salaryValidSample}.`} icon={BadgeDollarSign} />
        <StatCard title="País líder oficial" value={summary.topCountryOfficial} detail="Mayor frecuencia sin contar Sin dato." icon={Globe2} />
        <StatCard title="País líder muestra" value={summary.topCountrySample} detail="Dominante dentro de 500 filas." icon={Users} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <InsightCard title="Lectura ejecutiva">
          <div className="mb-3 flex flex-wrap gap-2">
            {scopePill("official_aggregate")}
            {scopePill("sample_500")}
          </div>
          <p>{dashboardInsight(summary)}</p>
          <p className="mt-2">{dataQualityInsight(rows)}</p>
          {warnings.length ? (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              Se detectaron {warnings.length} advertencias. La app conserva las filas y excluye valores inválidos solo del cálculo afectado.
            </p>
          ) : null}
        </InsightCard>
        <InsightCard title="Regla metodológica">
          <p>
            El Excel no contiene las 65,437 filas crudas. Por eso la app recalcula desde la muestra de 500 y usa las hojas agregadas oficiales como resultados de referencia, sin presentarlas como datos crudos.
          </p>
          <p className="mt-2">{salaryInsight(workbook.official)}</p>
        </InsightCard>
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <PieChartCard title="Adopción de IA oficial" data={officialAi.map((row) => ({ name: row.category, value: row.absolute }))} />
        <BarChartCard title="Modalidad laboral oficial" data={officialRemote.map((row) => ({ name: row.category, value: row.absolute }))} />
        <BarChartCard title="Países en muestra 500" data={categorySeries(rows, VARIABLE_BY_ID.country).slice(0, 8)} />
        <BarChartCard title="Mediana salarial por modalidad" data={remoteSalary.map((row) => ({ name: row.category, value: row.median ?? 0 }))} />
      </section>

      <section className="app-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Resumen de descriptivos oficiales</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Scope: official_aggregate.</p>
          </div>
          <span className="text-sm font-semibold accent-text">Salario medio oficial: {formatNumber(workbook.official.descriptives[0]?.mean ?? null)}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {workbook.official.descriptives.map((row) => (
            <div key={row.variable} className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">
              <p className="muted-label">{row.variable}</p>
              <p className="mt-1 text-xl font-bold">{formatNumber(row.mean)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">n = {row.n.toLocaleString("es-PA")} · mediana {formatNumber(row.median)}</p>
            </div>
          ))}
        </div>
      </section>

      <DataTable rows={rows} compact />
    </>
  );
}
