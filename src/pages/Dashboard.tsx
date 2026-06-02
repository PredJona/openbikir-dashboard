import { Bot, Brain, Clock, Database, GraduationCap, Moon, Percent, Sigma } from "lucide-react";
import type { SurveyResponse } from "../types/survey";
import type { SurveySummary } from "../hooks/useSurveyData";
import { StatCard } from "../components/cards/StatCard";
import { InsightCard } from "../components/cards/InsightCard";
import { BarChartCard } from "../components/charts/BarChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { DataTable } from "../components/tables/DataTable";
import { VARIABLES, VARIABLE_BY_ID } from "../lib/encodings";
import { categorySeries } from "../lib/chartHelpers";
import { dashboardInsight } from "../lib/interpretations";
import { formatNumber } from "../lib/stats";

interface DashboardProps {
  rows: SurveyResponse[];
  summary: SurveySummary;
  warnings: string[];
}

export function Dashboard({ rows, summary, warnings }: DashboardProps) {
  return (
    <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total respuestas" value={String(summary.totalResponses)} detail="Registros cargados desde Excel." icon={Database} />
        <StatCard title="Variables analizadas" value={String(summary.variablesAnalyzed)} detail="Incluye nominales, ordinales y cuantitativas codificadas." icon={Sigma} />
        <StatCard title="Dominancia" value={summary.dominantVariable} detail="Mayor concentración categórica detectada." icon={Percent} />
        <StatCard title="Dormir poco afecta" value={`${summary.sleepAffectsPercent.toFixed(1)}%`} detail="Respuestas directas marcadas como Sí." icon={Moon} />
        <StatCard title="IA más utilizada" value={summary.topAiTool} detail="Herramienta dominante en la muestra." icon={Bot} />
        <StatCard title="Sueño promedio" value={formatNumber(summary.sleepAverage)} detail="Horas estimadas por marcas de clase." icon={Clock} />
        <StatCard title="Estudio promedio" value={formatNumber(summary.studyAverage)} detail="Horas semanales fuera del aula." icon={Brain} />
        <StatCard title="Índice promedio" value={formatNumber(summary.academicIndexAverage)} detail="Promedio académico estimado por intervalo." icon={GraduationCap} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <InsightCard title="Lectura ejecutiva">
          <p>{dashboardInsight(rows)}</p>
          {warnings.length ? (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 font-semibold text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              Se detectaron {warnings.length} advertencias de calidad de datos. La app conserva la fila y evita usar el dato inválido en cálculos numéricos.
            </p>
          ) : null}
        </InsightCard>
        <InsightCard title="Cobertura de ficha técnica">
          <p>
            El dashboard recalcula frecuencias, medidas descriptivas, gráficas, correlación y regresión a partir de la base cruda. Los archivos trabajados quedan como evidencia del proyecto.
          </p>
        </InsightCard>
      </div>

      <section className="grid gap-5 xl:grid-cols-2">
        <BarChartCard title="Distribución de horas de sueño" data={categorySeries(rows, VARIABLE_BY_ID.sleepHours)} />
        <PieChartCard title="Uso de IA" data={categorySeries(rows, VARIABLE_BY_ID.aiFrequency)} />
        <BarChartCard title="Herramienta de IA más usada" data={categorySeries(rows, VARIABLE_BY_ID.aiTool)} />
        <BarChartCard title="Índice académico" data={categorySeries(rows, VARIABLE_BY_ID.academicIndex)} />
        <BarChartCard title="Factor más influyente" data={categorySeries(rows, VARIABLE_BY_ID.influentialFactor)} />
        <BarChartCard title="Variables con orden académico" data={VARIABLES.filter((item) => item.kind !== "nominal").map((item) => ({ name: item.shortLabel, value: item.order?.length ?? 1 }))} />
      </section>

      <DataTable rows={rows} compact />
    </>
  );
}
