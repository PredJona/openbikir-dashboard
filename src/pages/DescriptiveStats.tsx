import { useMemo, useState } from "react";
import type { SurveyResponse, SurveyVariableId } from "../types/survey";
import { DescriptiveTable } from "../components/tables/DescriptiveTable";
import { VARIABLES, VARIABLE_BY_ID, getVariableValue } from "../lib/encodings";
import { buildDescriptiveMeasures } from "../lib/stats";

export function DescriptiveStats({ rows }: { rows: SurveyResponse[] }) {
  const [variableId, setVariableId] = useState<SurveyVariableId>("sleepHours");
  const variable = VARIABLE_BY_ID[variableId];
  const labels = useMemo(() => rows.map((row) => getVariableValue(row, variableId)).filter(Boolean), [rows, variableId]);
  const numeric = useMemo(() => {
    if (!variable.valueField) return [];
    return rows.map((row) => row[variable.valueField!]).filter((value): value is number => Number.isFinite(value));
  }, [rows, variable.valueField]);
  const measures = useMemo(() => buildDescriptiveMeasures(variable, labels, numeric), [labels, numeric, variable]);

  return (
    <>
      <section className="app-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">Medidas descriptivas</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Las medidas se activan según el tipo de variable para evitar cálculos no defendibles.</p>
          </div>
          <select className="control" value={variableId} onChange={(event) => setVariableId(event.target.value as SurveyVariableId)}>
            {VARIABLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div className="mt-4 rounded-2xl tinted-panel p-4 text-sm leading-6 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          Tipo de variable: <strong className="capitalize">{variable.kind}</strong>. {variable.kind === "nominal" ? "Solo se calculan frecuencias y moda." : "Las categorías se interpretan con codificación o marcas de clase aproximadas."}
        </div>
      </section>
      <section className="app-card p-5">
        <DescriptiveTable rows={measures} />
      </section>
    </>
  );
}
