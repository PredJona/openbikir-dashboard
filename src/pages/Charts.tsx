import { useMemo, useState } from "react";
import type { DeveloperResponse, DeveloperVariableId } from "../types/developer";
import { BarChartCard } from "../components/charts/BarChartCard";
import { PieChartCard } from "../components/charts/PieChartCard";
import { ParetoChartCard } from "../components/charts/ParetoChartCard";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/developerVariables";
import { buildFrequencyTable } from "../lib/frequencies";
import { categorySeries } from "../lib/chartHelpers";
import { translateCategoryField, translateName } from "../lib/categoryLabels";

export function Charts({ rows }: { rows: DeveloperResponse[] }) {
  const [variableId, setVariableId] = useState<DeveloperVariableId>("remoteWork");
  const variable = VARIABLE_BY_ID[variableId];
  const frequencies = useMemo(
    () => buildFrequencyTable(rows.map((row) => getVariableValue(row, variableId)), variable.order).map(translateCategoryField),
    [rows, variable.order, variableId],
  );
  const categories = useMemo(() => categorySeries(rows, variable).map(translateName), [rows, variable]);

  return (
    <>
      <section className="app-card-hero p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Gráficas exploratorias</h2>
            <p className="mt-1 card-subtitle">Scope: sample_500.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as DeveloperVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
      </section>
      <section className="grid gap-5 xl:grid-cols-2">
        <BarChartCard title={`Barras: ${variable.shortLabel}`} data={categories} multiColor />
        <PieChartCard title={`Circular: ${variable.shortLabel}`} data={categories} />
        <ParetoChartCard title={`Pareto: ${variable.shortLabel}`} rows={frequencies} />
      </section>
    </>
  );
}
