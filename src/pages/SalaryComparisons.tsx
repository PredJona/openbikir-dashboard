import { useMemo, useState } from "react";
import { BarChartCard } from "../components/charts/BarChartCard";
import { StatCard } from "../components/cards/StatCard";
import type { DeveloperResponse, OfficialWorkbookData, OfficialGroupSection } from "../types/developer";
import { groupedNumericSummary, groupedNumericSummaryByCategory, topGroups } from "../lib/groupedAnalysis";
import { formatNumber, median } from "../lib/stats";
import { salaryInsight } from "../lib/insights";
import { BadgeDollarSign, Database, Rows3, TriangleAlert } from "lucide-react";
import { translateCategory } from "../lib/categoryLabels";

const OFFICIAL_OPTIONS = [
  { key: "RemoteWork", label: "Modalidad laboral" },
  { key: "AISelect", label: "Adopción IA" },
  { key: "Country", label: "País" },
  { key: "Industry", label: "Industria" },
  { key: "DevType", label: "Tipo de desarrollador" },
];

const SAMPLE_GROUPS = [
  { key: "remoteWork", label: "Modalidad laboral" },
  { key: "aiSelect", label: "Adopción IA" },
  { key: "country", label: "País" },
  { key: "industry", label: "Industria" },
  { key: "devType", label: "Tipo de desarrollador" },
  { key: "experienceBand", label: "Experiencia profesional" },
] as const;

const METRICS = [
  { key: "convertedCompYearlyP99", label: "Salario anual P99", shortLabel: "salario", unit: "USD" },
  { key: "jobSat", label: "Satisfacción laboral", shortLabel: "satisfacción", unit: "puntos" },
] as const;

const TOP_OPTIONS = [
  { value: "5", label: "Top 5" },
  { value: "10", label: "Top 10" },
  { value: "all", label: "Todos" },
] as const;

function findSection(official: OfficialWorkbookData, variable: string, metric: (typeof METRICS)[number]["key"]): OfficialGroupSection | null {
  const sections = metric === "jobSat" ? official.satisfactionGroups : official.salaryGroups;
  return sections.find((section) => section.variable === variable) ?? null;
}

function experienceBand(row: DeveloperResponse): string {
  const years = row.yearsCodeProNum;
  if (years === null) return "Sin dato";
  if (years <= 2) return "0-2";
  if (years <= 5) return "3-5";
  if (years <= 10) return "6-10";
  if (years <= 20) return "11-20";
  return "21+";
}

export function SalaryComparisons({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [officialVariable, setOfficialVariable] = useState("RemoteWork");
  const [sampleGroup, setSampleGroup] = useState<(typeof SAMPLE_GROUPS)[number]["key"]>("remoteWork");
  const [metric, setMetric] = useState<(typeof METRICS)[number]["key"]>("convertedCompYearlyP99");
  const [topMode, setTopMode] = useState<(typeof TOP_OPTIONS)[number]["value"]>("10");
  const metricInfo = METRICS.find((item) => item.key === metric) ?? METRICS[0];
  const officialSection = findSection(official, officialVariable, metric);
  const baseSampleRows = useMemo(
    () =>
      sampleGroup === "experienceBand"
        ? groupedNumericSummaryByCategory(rows, experienceBand, metric, 1)
        : groupedNumericSummary(rows, sampleGroup, metric, 1),
    [metric, rows, sampleGroup],
  );
  const sampleRows = useMemo(() => {
    const minimumStableRows = topMode === "all" ? baseSampleRows : baseSampleRows.filter((row) => row.validN >= 5);
    return topMode === "all" ? minimumStableRows : topGroups(minimumStableRows, Number(topMode));
  }, [baseSampleRows, topMode]);
  const metricValues = rows.map((row) => row[metric]).filter((value): value is number => Number.isFinite(value));
  const validN = metricValues.length;
  const sampleMedian = median(metricValues);
  const cautionCount = baseSampleRows.filter((row) => row.caution).length;
  const referenceN = official.counts.find((row) => row.indicator === "Respuestas con salario <= percentil 99")?.value ?? 0;
  const selectedGroupLabel = SAMPLE_GROUPS.find((item) => item.key === sampleGroup)?.label ?? "grupo";

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard title={`n válido ${metricInfo.shortLabel}`} value={validN.toLocaleString("es-PA")} detail="Scope: sample_500." icon={Database} />
        <StatCard title={`Mediana ${metricInfo.shortLabel}`} value={formatNumber(sampleMedian)} detail={metricInfo.unit} icon={BadgeDollarSign} />
        <StatCard title="Referencia Excel" value={referenceN.toLocaleString("es-PA")} detail="Histórico/validación, no fuente principal." icon={Rows3} />
        <StatCard title="Grupos con cautela" value={String(cautionCount)} detail="n válido menor que 5." icon={TriangleAlert} />
      </section>

      <section className="app-card-hero p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Comparaciones salariales</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              La comparación prioriza la mediana porque es más robusta ante valores extremos. Los resultados dependen del n válido de la muestra y no representan al total de Stack Overflow. {metric === "convertedCompYearlyP99" ? salaryInsight(official) : "La satisfacción se interpreta como escala perceptual de 0 a 10."}
            </p>
          </div>
          <BadgeDollarSign className="h-6 w-6 accent-text" />
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="app-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white">Referencia histórica del Excel</h3>
              <p className="card-subtitle">Scope: historical_reference.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select className="control" value={metric} onChange={(event) => setMetric(event.target.value as typeof metric)}>
                {METRICS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
              <select className="control" value={officialVariable} onChange={(event) => setOfficialVariable(event.target.value)}>
                {OFFICIAL_OPTIONS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>{["Grupo", "n", "Media", "Mediana", "Q1", "Q3", "Desv."].map((header, index) => <th key={header} className={`px-4 py-3 font-bold ${index > 0 ? "num-cell" : "text-left"}`}>{header}</th>)}</tr>
              </thead>
              <tbody className="table-body">
                {(officialSection?.rows ?? []).map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-3 font-semibold">{translateCategory(row.category)}</td>
                    <td className="px-4 py-3 num-cell">{row.n.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.mean)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.median)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.q1)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.q3)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.standardDeviation)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <BarChartCard
          title={`Mediana referencia: ${OFFICIAL_OPTIONS.find((item) => item.key === officialVariable)?.label ?? officialVariable}`}
          data={(officialSection?.rows ?? []).map((row) => ({ name: translateCategory(row.category), value: row.median ?? 0, fullName: translateCategory(row.category) }))}
          multiColor
          orientation={["Country", "Industry", "DevType"].includes(officialVariable) ? "horizontal" : "auto"}
          valueFormatter={(value) => formatNumber(value)}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="app-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white">Recálculo desde sample_500</h3>
              <p className="card-subtitle">Mediana como metrica principal; grupos con n valido menor que 5 se marcan con cautela.</p>
            </div>
              <select className="control" value={sampleGroup} onChange={(event) => setSampleGroup(event.target.value as typeof sampleGroup)}>
                {SAMPLE_GROUPS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
              </select>
              <select className="control" value={topMode} onChange={(event) => setTopMode(event.target.value as typeof topMode)}>
                {TOP_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>{["Grupo", "n grupo", "n valido", "Media", "Mediana", "Q1", "Q3", "Desv.", "CV", "Alerta"].map((header, index) => <th key={header} className={`px-4 py-3 font-bold ${index > 0 && index < 9 ? "num-cell" : "text-left"}`}>{header}</th>)}</tr>
              </thead>
              <tbody className="table-body">
                {sampleRows.map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-3 font-semibold">{translateCategory(row.category)}</td>
                    <td className="px-4 py-3 num-cell">{row.n}</td>
                    <td className="px-4 py-3 num-cell">{row.validN}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.mean)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.median)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.q1)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.q3)}</td>
                    <td className="px-4 py-3 num-cell">{formatNumber(row.standardDeviation)}</td>
                    <td className="px-4 py-3 num-cell">{row.coefficientOfVariation === null ? "N/A" : `${formatNumber(row.coefficientOfVariation * 100, 1)}%`}</td>
                    <td className="px-4 py-3">{row.caution ? "Interpretar con cautela: grupo con pocos casos válidos." : "OK"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <BarChartCard
          title={`Mediana ${metricInfo.shortLabel} por ${selectedGroupLabel.toLowerCase()}`}
          data={sampleRows.map((row) => ({ name: translateCategory(row.category), value: row.median ?? 0, fullName: translateCategory(row.category) }))}
          multiColor
          topN="all"
          orientation={["country", "industry", "devType"].includes(sampleGroup) ? "horizontal" : "auto"}
          valueFormatter={(value) => formatNumber(value)}
          footer={topMode === "all" ? "Incluye grupos con pocos casos; revise la columna Alerta." : "Vista filtrada por n válido >= 5 para evitar grupos inestables."}
        />
      </div>
    </>
  );
}
