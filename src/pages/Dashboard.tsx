import { BadgeDollarSign, Bot, ClipboardCheck, Database, FileSpreadsheet, Globe2, LineChart, Percent, Rows3, Sigma, Users } from "lucide-react";
import { useMemo } from "react";
import type { WorkbookLoadResult, WorkbookSummary } from "../types/developer";
import type { PageId } from "../components/layout/Sidebar";
import { StatCard } from "../components/cards/StatCard";
import { InsightCard } from "../components/cards/InsightCard";
import { BarChartCard } from "../components/charts/BarChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { DataTable } from "../components/tables/DataTable";
import { DataQualityTable } from "../components/tables/DataQualityTable";
import { VARIABLE_BY_ID } from "../lib/developerVariables";
import { categorySeries } from "../lib/chartHelpers";
import { dashboardInsight, dataQualityInsight, salaryInsight } from "../lib/insights";
import { descriptiveSummary, finiteNumbers, formatNumber } from "../lib/stats";
import { buildFrequencyTable } from "../lib/frequencies";
import { groupedNumericSummary, topGroups } from "../lib/groupedAnalysis";
import { buildDataQualityRows } from "../lib/dataQuality";
import { translateCategory, translateName } from "../lib/categoryLabels";

interface DashboardProps {
  workbook: WorkbookLoadResult;
  summary: WorkbookSummary;
  warnings: string[];
  onNavigate: (page: PageId) => void;
}

function scopePill(label: string) {
  return <span className="accent-pill">{label}</span>;
}

const analysisRoute: Array<{ page: PageId; title: string; detail: string; icon: typeof FileSpreadsheet }> = [
  { page: "frequencies", title: "Frecuencias", detail: "Distribución por categorías.", icon: FileSpreadsheet },
  { page: "descriptive", title: "Medidas descriptivas", detail: "Centro, dispersión y forma.", icon: Sigma },
  { page: "salary", title: "Comparaciones salariales", detail: "Medianas y grupos.", icon: BadgeDollarSign },
  { page: "regression", title: "Regresión y correlación", detail: "Asociaciones lineales.", icon: LineChart },
  { page: "probabilities", title: "Probabilidad", detail: "Eventos simples y condicionales.", icon: Percent },
  { page: "technical", title: "Ficha técnica", detail: "Fuente, muestra y límites.", icon: ClipboardCheck },
];

export function Dashboard({ workbook, summary, warnings, onNavigate }: DashboardProps) {
  const rows = workbook.sampleRows;
  const aiRows = useMemo(() => buildFrequencyTable(rows.map((row) => row.aiSelect)), [rows]);
  const remoteRows = useMemo(() => buildFrequencyTable(rows.map((row) => row.remoteWork)), [rows]);
  const remoteSalary = useMemo(() => topGroups(groupedNumericSummary(rows, "remoteWork", "convertedCompYearlyP99", 1), 4), [rows]);
  const qualityRows = useMemo(() => buildDataQualityRows(rows), [rows]);
  const descriptiveCards = useMemo(
    () => [
      { label: "Salario anual P99", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.convertedCompYearlyP99))) },
      { label: "Anios experiencia pro", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.yearsCodeProNum))) },
      { label: "Satisfaccion laboral", summary: descriptiveSummary(finiteNumbers(rows.map((row) => row.jobSat))) },
    ],
    [rows],
  );

  return (
    <>
      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <article className="app-card-hero p-5">
          <p className="muted-label">Pregunta de investigación</p>
          <h2 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">Relaciones estadísticas en perfiles de desarrolladores</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Este dashboard analiza una muestra limpia de 500 respuestas del Stack Overflow Developer Survey 2024 para estudiar asociaciones entre experiencia profesional, modalidad laboral, adopción de IA, salario anual y satisfacción laboral. Los resultados son descriptivos y exploratorios; no prueban causalidad.
          </p>
        </article>

        <article className="app-card p-5">
          <p className="muted-label">Contexto de la muestra</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
            <p><strong>Fuente:</strong> Muestra_limpia_500 del workbook Excel del proyecto.</p>
            <p><strong>Tamaño:</strong> {summary.sampleResponses.toLocaleString("es-PA")} registros limpios.</p>
            <p><strong>Variables:</strong> país, modalidad, perfil, industria, IA, experiencia, salario, satisfacción y edad.</p>
            <p><strong>Salarios válidos:</strong> {summary.salaryValidSample.toLocaleString("es-PA")} · <strong>JobSat válido:</strong> {summary.jobSatValidSample.toLocaleString("es-PA")}.</p>
            <p className="rounded-xl bg-amber-50 px-3 py-2 font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              Los faltantes se conservan en la base y se excluyen solo del cálculo donde no aplican.
            </p>
          </div>
        </article>
      </section>

      <section className="app-card p-5">
        <div className="mb-4">
          <p className="muted-label">Ruta del análisis</p>
          <h2 className="mt-1 text-base font-bold text-slate-950 dark:text-white">Secuencia recomendada para la sustentación</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {analysisRoute.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.page}
                type="button"
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-soft dark:border-slate-700 dark:bg-ink-800"
                onClick={() => onNavigate(item.page)}
              >
                <Icon className="h-5 w-5 accent-text" />
                <p className="mt-3 font-bold text-slate-950 dark:text-white">{item.title}</p>
                <p className="mt-1 card-subtitle">{item.detail}</p>
              </button>
            );
          })}
        </div>
      </section>

      <DataQualityTable rows={qualityRows} description="Explica por qué algunos análisis tienen menor n válido que la muestra total de 500." />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Muestra activa" value={summary.sampleResponses.toLocaleString("es-PA")} detail="Filas desde Muestra_limpia_500." icon={Database} />
        <StatCard title="Fuente Excel" value="Excel" detail="Workbook oficial del proyecto." icon={Rows3} />
        <StatCard title="Variables" value={String(summary.variablesAnalyzed)} detail="Variables principales integradas." icon={Sigma} />
        <StatCard title="IA: Si" value={`${summary.aiAdoptionPercent.toFixed(1)}%`} detail="Recalculado desde la muestra." icon={Bot} />
        <StatCard title="Remoto" value={`${summary.remoteWorkPercent.toFixed(1)}%`} detail="Frecuencia recalculada desde sample_500." icon={Percent} />
        <StatCard title="Salarios <= P99" value={summary.salaryValidSample.toLocaleString("es-PA")} detail="n válido dentro de la muestra." icon={BadgeDollarSign} />
        <StatCard title="País líder" value={translateCategory(summary.topCountrySample)} detail="Mayor frecuencia sin contar Sin dato." icon={Globe2} />
        <StatCard title="Alcance" value="Exploratorio" detail="La muestra no se presenta como censo." icon={Users} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <InsightCard title="Lectura ejecutiva">
          <div className="mb-3 flex flex-wrap gap-2">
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
            La app usa Muestra_limpia_500 como fuente principal. Los agregados del workbook se conservan como referencia histórica para contraste.
          </p>
          <p className="mt-2">{salaryInsight(workbook.official)}</p>
        </InsightCard>
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <PieChartCard title="Adopcion de IA - muestra 500" data={aiRows.map((row) => ({ name: translateCategory(row.category), value: row.absolute, percentage: row.percentage }))} topN="all" />
        <BarChartCard title="Modalidad laboral - muestra 500" data={remoteRows.map((row) => ({ name: translateCategory(row.category), value: row.absolute, percentage: row.percentage }))} multiColor topN="all" />
        <BarChartCard title="Paises - muestra 500" data={categorySeries(rows, VARIABLE_BY_ID.country).map(translateName)} multiColor />
        <BarChartCard title="Mediana salarial P99 por modalidad" data={remoteSalary.map((row) => ({ name: translateCategory(row.category), value: row.median ?? 0, fullName: translateCategory(row.category) }))} multiColor topN="all" valueFormatter={(value) => formatNumber(value)} />
      </section>

      <section className="app-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Resumen estadistico</h2>
            <p className="mt-1 card-subtitle">Scope: sample_500. Salario usa Salario anual P99.</p>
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
