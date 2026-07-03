import { useMemo, useState } from "react";
import { BarChartCard } from "../components/charts/BarChartCard";
import { StatCard } from "../components/cards/StatCard";
import type { DeveloperResponse, OfficialWorkbookData, OfficialGroupSection } from "../types/developer";
import { groupedNumericSummary, topGroups } from "../lib/groupedAnalysis";
import { formatNumber } from "../lib/stats";
import { salaryInsight } from "../lib/insights";
import { BadgeDollarSign, Database, Rows3, TriangleAlert } from "lucide-react";

const OFFICIAL_OPTIONS = [
  { key: "RemoteWork", label: "Modalidad laboral" },
  { key: "AISelect", label: "Adopción IA" },
  { key: "Country", label: "País" },
  { key: "Industry", label: "Industria" },
];

const SAMPLE_GROUPS = [
  { key: "remoteWork", label: "Modalidad laboral" },
  { key: "aiSelect", label: "Adopción IA" },
  { key: "country", label: "País" },
  { key: "industry", label: "Industria" },
] as const;

function findSection(official: OfficialWorkbookData, variable: string): OfficialGroupSection | null {
  return official.salaryGroups.find((section) => section.variable === variable) ?? null;
}

export function SalaryComparisons({ rows, official }: { rows: DeveloperResponse[]; official: OfficialWorkbookData }) {
  const [officialVariable, setOfficialVariable] = useState("RemoteWork");
  const [sampleGroup, setSampleGroup] = useState<(typeof SAMPLE_GROUPS)[number]["key"]>("remoteWork");
  const officialSection = findSection(official, officialVariable);
  const minimumN = sampleGroup === "country" || sampleGroup === "industry" ? 5 : 1;
  const sampleRows = useMemo(
    () => topGroups(groupedNumericSummary(rows, sampleGroup, "convertedCompYearlyP99", minimumN), 10),
    [minimumN, rows, sampleGroup],
  );
  const salaryN = rows.filter((row) => row.convertedCompYearlyP99 !== null).length;
  const referenceN = official.counts.find((row) => row.indicator === "Respuestas con salario <= percentil 99")?.value ?? 0;

  return (
    <>
      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Salarios <= P99" value={salaryN.toLocaleString("es-PA")} detail="Scope: sample_500." icon={Database} />
        <StatCard title="Referencia Excel" value={referenceN.toLocaleString("es-PA")} detail="Histórico/validación, no fuente principal." icon={Rows3} />
        <StatCard title="Regla de lectura" value="No causal" detail="Comparaciones descriptivas por grupo." icon={TriangleAlert} />
      </section>

      <section className="app-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Comparaciones salariales</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              El cálculo principal usa salarios limpios menores o iguales al P99 dentro de Muestra_limpia_500. Los resultados dependen del n válido de la muestra y no representan al total de Stack Overflow. {salaryInsight(official)}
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
              <p className="text-sm text-slate-500 dark:text-slate-400">Scope: historical_reference.</p>
            </div>
            <select className="control" value={officialVariable} onChange={(event) => setOfficialVariable(event.target.value)}>
              {OFFICIAL_OPTIONS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>{["Grupo", "n", "Media", "Mediana", "Q1", "Q3", "Desv."].map((header) => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
                {(officialSection?.rows ?? []).map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-3 font-semibold">{row.category}</td>
                    <td className="px-4 py-3">{row.n.toLocaleString("es-PA")}</td>
                    <td className="px-4 py-3">{formatNumber(row.mean)}</td>
                    <td className="px-4 py-3">{formatNumber(row.median)}</td>
                    <td className="px-4 py-3">{formatNumber(row.q1)}</td>
                    <td className="px-4 py-3">{formatNumber(row.q3)}</td>
                    <td className="px-4 py-3">{formatNumber(row.standardDeviation)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <BarChartCard
          title={`Mediana salarial referencia: ${OFFICIAL_OPTIONS.find((item) => item.key === officialVariable)?.label ?? officialVariable}`}
          data={(officialSection?.rows ?? []).map((row) => ({ name: row.category, value: row.median ?? 0 }))}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="app-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-950 dark:text-white">Recálculo desde sample_500</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Scope: sample_500; país/industria requieren n de al menos 5.</p>
            </div>
            <select className="control" value={sampleGroup} onChange={(event) => setSampleGroup(event.target.value as typeof sampleGroup)}>
              {SAMPLE_GROUPS.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
              <thead className="table-head">
                <tr>{["Grupo", "n grupo", "n salario", "Media", "Mediana", "Faltantes"].map((header) => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-ink-800">
                {sampleRows.map((row) => (
                  <tr key={row.category}>
                    <td className="px-4 py-3 font-semibold">{row.category}</td>
                    <td className="px-4 py-3">{row.n}</td>
                    <td className="px-4 py-3">{row.validN}</td>
                    <td className="px-4 py-3">{formatNumber(row.mean)}</td>
                    <td className="px-4 py-3">{formatNumber(row.median)}</td>
                    <td className="px-4 py-3">{row.missingN}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <BarChartCard title="Mediana salarial P99 recalculada" data={sampleRows.map((row) => ({ name: row.category, value: row.median ?? 0 }))} />
      </div>
    </>
  );
}
