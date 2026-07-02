import { BadgeDollarSign, Bot, Database, Globe2, Percent, Rows3, Sigma, Users } from "lucide-react";
import { useMemo } from "react";
import type { WorkbookLoadResult, WorkbookSummary } from "../types/developer";
import { StatCard } from "../components/cards/StatCard";
import { InsightCard } from "../components/cards/InsightCard";
import { BarChartCard } from "../components/charts/BarChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { DataTable } from "../components/tables/DataTable";
import { VARIABLE_BY_ID } from "../lib/developerVariables";
import { categorySeries } from "../lib/chartHelpers";
import { dashboardInsight, dataQualityInsight, salaryInsight } from "../lib/insights";
import { descriptiveSummary, finiteNumbers, formatNumber } from "../lib/stats";
import { buildFrequencyTable } from "../lib/frequencies";
import { groupedNumericSummary, topGroups } from "../lib/groupedAnalysis";

interface DashboardProps {
  workbook: WorkbookLoadResult;
  summary: WorkbookSummary;
  warnings: string[];
}

function scopePill(label: string) {
  return <span className="accent-pill">{label}</span>;
}

export function Dashboard({ workbook, summary, warnings }: DashboardProps) {
  const rows = workbook.cleanRows;
  const aiRows = useMemo(() => buildFrequencyTable(rows.map((row) => row.aiSelect)), [rows]);
  const remoteRows = useMemo(() => buildFrequencyTable(rows.map((row) => row.remoteWork)), [rows]);
  const remoteSalary = useMemo(() => topGroups(groupedNumericSummary(rows, "remoteWork", "convertedCompYearlyP99", 1), 4), [rows]);
  const descriptiveCards = useMemo(
    () => [
      { label: "ConvertedCompYearlyP99", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.convertedCompYearlyP99))) },
      { label: "YearsCodeProNum", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.yearsCodeProNum))) },
      { label: "JobSat", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.jobSat))) },
    ],
    [rows],
  );

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Dataset limpio" value={summary.officialTotalResponses.toLocaleString("es-PA")} detail="Filas completas desde stackoverflow_clean.json." icon={Database} />
        <StatCard title="Muestra referencia" value={String(summary.sampleResponses)} detail="Muestra_limpia_500 del Excel histórico." icon={Rows3} />
        <StatCard title="Variables" value={String(summary.variablesAnalyzed)} detail="Variables principales integradas." icon={Sigma} />
        <StatCard title="IA: Yes" value={`${summary.aiAdoptionPercent.toFixed(1)}%`} detail="Recalculado desde dataset limpio." icon={Bot} />
        <StatCard title="Remote" value={`${summary.remoteWorkPercent.toFixed(1)}%`} detail="Frecuencia recalculada desde JSON." icon={Percent} />
        <StatCard title="Salarios <= P99" value={summary.salaryValidOfficial.toLocaleString("es-PA")} detail={`Referencia 500: ${summary.salaryValidSample}.`} icon={BadgeDollarSign} />
        <StatCard title="País líder dataset" value={summary.topCountryOfficial} detail="Mayor frecuencia sin contar Sin dato." icon={Globe2} />
        <StatCard title="País líder muestra" value={summary.topCountrySample} detail="Dominante dentro de la muestra 500." icon={Users} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <InsightCard title="Lectura ejecutiva">
          <div className="mb-3 flex flex-wrap gap-2">
            {scopePill("full_clean_dataset")}
            {scopePill("sample_500")}
            {scopePill("historical_reference")}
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
            La app usa el dataset limpio completo como fuente principal. El Excel anterior se conserva solo como evidencia histórica y validación con muestra de 500.
          </p>
          <p className="mt-2">{salaryInsight(workbook.official)}</p>
        </InsightCard>
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <PieChartCard title="Adopción de IA - dataset limpio" data={aiRows.map((row) => ({ name: row.category, value: row.absolute }))} />
        <BarChartCard title="Modalidad laboral - dataset limpio" data={remoteRows.map((row) => ({ name: row.category, value: row.absolute }))} />
        <BarChartCard title="Países - dataset limpio" data={categorySeries(rows, VARIABLE_BY_ID.country).slice(0, 8)} />
        <BarChartCard title="Mediana salarial P99 por modalidad" data={remoteSalary.map((row) => ({ name: row.category, value: row.median ?? 0 }))} />
      </section>

      <section className="app-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Resumen descriptivo recalculado</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Scope: full_clean_dataset. Salario usa ConvertedCompYearlyP99.</p>
          </div>
          <span className="text-sm font-semibold accent-text">Salario medio P99: {formatNumber(descriptiveCards[0]?.summary.mean ?? null)}</span>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {descriptiveCards.map((row) => (
            <div key={row.label} className="rounded-2xl tinted-panel p-4 dark:bg-slate-900">
              <p className="muted-label">{row.label}</p>
              <p className="mt-1 text-xl font-bold">{formatNumber(row.summary.mean)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">n = {row.summary.n.toLocaleString("es-PA")} · mediana {formatNumber(row.summary.median)}</p>
            </div>
          ))}
        </div>
      </section>

      <DataTable rows={rows} compact />
    </>
  );
}
