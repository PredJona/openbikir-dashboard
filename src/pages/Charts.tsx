import { useMemo, useState } from "react";
import { Line, LineChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartType, SurveyResponse, SurveyVariableId } from "../types/survey";
import { BarChartCard } from "../components/charts/BarChartCard";
import { BoxPlotCard } from "../components/charts/BoxPlotCard";
import { ChartCard } from "../components/charts/ChartCard";
import { HistogramCard } from "../components/charts/HistogramCard";
import { OgiveChartCard } from "../components/charts/OgiveChartCard";
import { ParetoChartCard } from "../components/charts/ParetoChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { PictogramCard, StemLeafCard } from "../components/charts/ExtraCharts";
import { ResponsiveChart } from "../components/charts/ResponsiveChart";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/encodings";
import { buildFrequencyTable } from "../lib/frequencies";
import { categorySeries, chartSuitability, numericSeries } from "../lib/chartHelpers";

const CHART_TYPES: Array<{ id: ChartType; label: string }> = [
  { id: "bar", label: "Barras" },
  { id: "pie", label: "Circular" },
  { id: "pareto", label: "Pareto" },
  { id: "pictogram", label: "Pictograma" },
  { id: "histogram", label: "Histograma" },
  { id: "polygon", label: "Polígono" },
  { id: "ogive", label: "Ojiva" },
  { id: "stemLeaf", label: "Tallo y hoja" },
  { id: "point", label: "Puntos" },
  { id: "box", label: "Caja y bigote" },
];

export function Charts({ rows }: { rows: SurveyResponse[] }) {
  const [variableId, setVariableId] = useState<SurveyVariableId>("sleepHours");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const variable = VARIABLE_BY_ID[variableId];
  const frequencies = useMemo(() => buildFrequencyTable(rows.map((row) => getVariableValue(row, variableId)), variable.order), [rows, variable.order, variableId]);
  const categories = categorySeries(rows, variable);
  const numeric = numericSeries(rows, variable).map((item) => item.value);
  const warning = chartSuitability(variable, chartType);

  function renderChart() {
    if (chartType === "bar") return <BarChartCard title={variable.label} data={categories} warning={warning} />;
    if (chartType === "pie") return <PieChartCard title={variable.label} data={categories} warning={warning} />;
    if (chartType === "pareto") return <ParetoChartCard title={variable.label} rows={frequencies} warning={warning} />;
    if (chartType === "pictogram") return <PictogramCard title={variable.label} rows={frequencies} warning={warning} />;
    if (chartType === "histogram") return <HistogramCard title={variable.label} values={numeric} warning={warning} />;
    if (chartType === "ogive") return <OgiveChartCard title={variable.label} rows={frequencies} warning={warning} />;
    if (chartType === "stemLeaf") return <StemLeafCard title={variable.label} values={numeric} warning={warning} />;
    if (chartType === "box") return <BoxPlotCard title={variable.label} values={numeric} warning={warning} />;
    const lineData = frequencies.map((row) => ({ name: row.category, value: row.absolute }));
    return (
      <ChartCard title={variable.label} description={chartType === "polygon" ? "Polígono de frecuencia." : "Gráfico de puntos por categoría."} warning={warning}>
        <ResponsiveChart>
          <LineChart data={lineData} margin={{ top: 8, right: 12, left: -14, bottom: 32 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
            <XAxis dataKey="name" angle={-18} textAnchor="end" interval={0} height={56} tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={chartType === "polygon" ? 3 : 0} dot={{ r: 5, fill: "var(--accent)" }} />
          </LineChart>
        </ResponsiveChart>
      </ChartCard>
    );
  }

  return (
    <>
      <section className="app-card p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <label>
            <span className="muted-label">Variable</span>
            <select className="control mt-2 w-full" value={variableId} onChange={(event) => setVariableId(event.target.value as SurveyVariableId)}>
              {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label>
            <span className="muted-label">Tipo de gráfica</span>
            <select className="control mt-2 w-full" value={chartType} onChange={(event) => setChartType(event.target.value as ChartType)}>
              {CHART_TYPES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </section>
      {renderChart()}
    </>
  );
}
