import { CheckCircle2, CircleDotDashed, Clock3 } from "lucide-react";
import type { PageId } from "../components/layout/Sidebar";
import { SOURCE_FILES } from "../lib/developerVariables";
import type { DataSourceType, OfficialWorkbookData } from "../types/developer";

function buildItems(totalRows: number, sourceName: string): Array<{ title: string; status: "completado" | "parcial" | "pendiente"; evidence: string; page: PageId }> {
  return [
    { title: "Fuente oficial", status: "completado", evidence: `${sourceName} cargado desde public/data/stackoverflow/.`, page: "technical" },
    { title: "Muestra fila por fila", status: "completado", evidence: `${totalRows} registros en Muestra_limpia_500 normalizados y explorables.`, page: "data" },
    { title: "Agregados oficiales", status: "completado", evidence: "Conteos, frecuencias, descriptivos, grupos, regresión y probabilidades leídos como resultados oficiales.", page: "dashboard" },
    { title: "Tablas de frecuencia", status: "completado", evidence: "Frecuencias absolutas, relativas, porcentuales y acumuladas para muestra y agregados disponibles.", page: "frequencies" },
    { title: "Medidas descriptivas", status: "completado", evidence: "Media, mediana, moda, cuartiles, percentiles, dispersión, sesgo, curtosis, Gini e IQR según variable.", page: "descriptive" },
    { title: "Comparaciones salariales", status: "completado", evidence: "Comparación por modalidad, IA, país e industria con separación muestra/agregado.", page: "salary" },
    { title: "Regresión y correlación", status: "completado", evidence: "Modelo salario-experiencia oficial y modelo recalculado desde pares válidos en muestra.", page: "regression" },
    { title: "Probabilidades", status: "completado", evidence: "Probabilidades simples, conjuntas y condicionales recalculadas como numerador / denominador.", page: "probabilities" },
    { title: "Conclusiones finales", status: "parcial", evidence: "La app genera lecturas determinísticas; la conclusión oral debe mantener lenguaje no causal.", page: "dashboard" },
  ];
}

function StatusIcon({ status }: { status: "completado" | "parcial" | "pendiente" }) {
  if (status === "completado") return <CheckCircle2 className="h-5 w-5 accent-text" />;
  if (status === "parcial") return <CircleDotDashed className="h-5 w-5 text-amber-600" />;
  return <Clock3 className="h-5 w-5 text-slate-400" />;
}

interface TechnicalSheetProps {
  onNavigate: (page: PageId) => void;
  totalRows: number;
  sourceName?: string;
  sourceType?: DataSourceType;
  official: OfficialWorkbookData;
}

export function TechnicalSheet({ onNavigate, totalRows, sourceName = "Workbook oficial", sourceType = "official", official }: TechnicalSheetProps) {
  const items = buildItems(totalRows, sourceName);
  return (
    <>
      <section className="app-card p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Ficha técnica del proyecto</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Tema: {official.metadata.title}. Fuente activa: {sourceType === "uploaded" ? "workbook cargado por el usuario" : "workbook oficial"}. El diseño separa muestra de 500, agregados oficiales y validaciones de referencia.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SOURCE_FILES.map((file) => (
            <span key={file} className="accent-pill">
              {file}
            </span>
          ))}
          <span className="accent-pill">sample_500</span>
          <span className="accent-pill">official_aggregate</span>
          <span className="accent-pill">validated_reference</span>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="app-card p-5">
          <h3 className="font-bold text-slate-950 dark:text-white">Hojas leídas</h3>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
            {[
              "Portada: metadata y notas metodológicas",
              "Diccionario: variables y escalas",
              "Conteos_base: conteos oficiales",
              "Frecuencias: agregados oficiales",
              "Descriptiva: descriptivos oficiales",
              "Grupos_salario: comparaciones salariales oficiales",
              "Satisfaccion: comparaciones de satisfacción",
              "Correl_Regresion: correlación y regresión oficial",
              "Probabilidades: referencia validada por B/C",
              "Datos_graficas: datos agregados para visualización",
              "Muestra_limpia_500: única hoja fila por fila",
            ].map((item) => <p key={item}>{item}</p>)}
          </div>
        </article>
        <article className="app-card p-5">
          <h3 className="font-bold text-slate-950 dark:text-white">Limitaciones metodológicas</h3>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <p>El Excel no trae las 65,437 filas crudas; por eso la app no afirma recalcular el universo completo.</p>
            <p>La muestra de 500 contiene pocos salarios válidos, por lo que sus resultados salariales son exploratorios.</p>
            <p>La columna Probabilidad Excel está fuera del rango [0,1] y se ignora; se usa numerador / denominador.</p>
            <p>Las relaciones se describen como asociaciones, no como causalidad.</p>
          </div>
        </article>
      </section>

      <section className="grid gap-4">
        {items.map((item) => (
          <article key={item.title} className="app-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex gap-3">
                <StatusIcon status={item.status} />
                <div>
                  <h3 className="font-bold text-slate-950 dark:text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.evidence}</p>
                </div>
              </div>
              <button type="button" className="primary-button" onClick={() => onNavigate(item.page)}>
                Ir a sección
              </button>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
