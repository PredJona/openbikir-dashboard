import { CheckCircle2, CircleDotDashed, Clock3 } from "lucide-react";
import type { PageId } from "../components/layout/Sidebar";
import { SOURCE_FILES } from "../lib/developerVariables";
import type { DataSourceType, DeveloperResponse, OfficialWorkbookData } from "../types/developer";
import { DataQualityTable } from "../components/tables/DataQualityTable";
import { buildDataQualityRows } from "../lib/dataQuality";

function buildItems(totalRows: number, sampleRows: number, sourceName: string): Array<{ title: string; status: "completado" | "parcial" | "pendiente"; evidence: string; page: PageId }> {
  return [
    { title: "Fuente principal", status: "completado", evidence: `${sourceName} cargado desde public/data/stackoverflow/ con ${totalRows.toLocaleString("es-PA")} filas activas.`, page: "technical" },
    { title: "Muestra activa", status: "completado", evidence: `${sampleRows.toLocaleString("es-PA")} registros en Muestra_limpia_500 controlan la UI y los cálculos principales.`, page: "data" },
    { title: "Agregados históricos", status: "completado", evidence: "Conteos, frecuencias, descriptivos, grupos, regresión y probabilidades del workbook quedan como contraste, no como fuente principal.", page: "dashboard" },
    { title: "Tablas de frecuencia", status: "completado", evidence: "Frecuencias absolutas, relativas, porcentuales y acumuladas recalculadas desde sample_500.", page: "frequencies" },
    { title: "Medidas descriptivas", status: "completado", evidence: "Media, mediana, moda, cuartiles, percentiles, dispersión, sesgo, curtosis, Gini e IQR según variable.", page: "descriptive" },
    { title: "Comparaciones salariales", status: "completado", evidence: "Comparación por modalidad, IA, país e industria usando ConvertedCompYearlyP99.", page: "salary" },
    { title: "Regresión y correlación", status: "completado", evidence: "Modelo salario P99-experiencia recalculado desde pares válidos de sample_500.", page: "regression" },
    { title: "Probabilidades", status: "completado", evidence: "Probabilidades simples, conjuntas y condicionales recalculadas desde sample_500 como numerador / denominador.", page: "probabilities" },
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
  sampleRows: number;
  sourceName?: string;
  sourceType?: DataSourceType;
  referenceSourceName?: string;
  referenceSourceType?: Extract<DataSourceType, "official" | "uploaded">;
  official: OfficialWorkbookData;
  rows: DeveloperResponse[];
}

export function TechnicalSheet({
  onNavigate,
  totalRows,
  sampleRows,
  sourceName = "Excel datos de semestral esatdistik.xlsx",
  sourceType = "official",
  referenceSourceName = "Excel datos de semestral esatdistik.xlsx",
  referenceSourceType = "official",
  official,
  rows,
}: TechnicalSheetProps) {
  const items = buildItems(totalRows, sampleRows, sourceName);
  const methodology = [
    {
      title: "Unidad de análisis",
      text: "Cada fila representa una respuesta individual de un desarrollador o persona vinculada con programación.",
    },
    {
      title: "Población de interés",
      text: "Desarrolladores y personas relacionadas con programación que respondieron la encuesta Stack Overflow Developer Survey 2024.",
    },
    {
      title: "Muestra usada",
      text: `${sampleRows.toLocaleString("es-PA")} registros limpios de la hoja Muestra_limpia_500.`,
    },
    {
      title: "Tipo de estudio",
      text: "Investigación cuantitativa, descriptiva, correlacional y no experimental.",
    },
    {
      title: "Fuente de datos",
      text: "Stack Overflow Developer Survey 2024, procesada en un archivo Excel del proyecto semestral.",
    },
    {
      title: "Alcance",
      text: "Los resultados describen asociaciones observadas en sample_500; no prueban causalidad.",
    },
  ];

  return (
    <>
      <section className="app-card p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Ficha técnica del proyecto</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Tema: {official.metadata.title}. Fuente principal activa: {sourceType === "uploaded" ? "workbook cargado por el usuario" : "workbook Excel oficial"}, hoja Muestra_limpia_500. Referencia Excel: {referenceSourceType === "uploaded" ? "workbook cargado por el usuario" : referenceSourceName}. El diseño separa la muestra activa de 500, los agregados históricos y los archivos reproducibles no usados por la UI.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SOURCE_FILES.map((file) => (
            <span key={file} className="accent-pill">
              {file}
            </span>
          ))}
          <span className="accent-pill">sample_500</span>
          <span className="accent-pill">historical_reference</span>
          <span className="accent-pill">validated_reference</span>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {methodology.map((item) => (
          <article key={item.title} className="app-card p-5">
            <p className="muted-label">{item.title}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.text}</p>
          </article>
        ))}
      </section>

      <DataQualityTable rows={buildDataQualityRows(rows)} description="Válidos y faltantes por variable usada en los análisis principales." />

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="app-card p-5">
          <h3 className="font-bold text-slate-950 dark:text-white">Fuentes leídas</h3>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
            {[
              "Muestra_limpia_500: fuente principal fila por fila",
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
              "stackoverflow_clean.json/csv: archivos reproducibles de limpieza, no usados por la UI activa",
            ].map((item) => <p key={item}>{item}</p>)}
          </div>
        </article>
        <article className="app-card p-5">
          <h3 className="font-bold text-slate-950 dark:text-white">Limitaciones metodológicas</h3>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            <p>La app recalcula desde sample_500, no desde los agregados del Excel ni desde las 65k respuestas.</p>
            <p>La encuesta es voluntaria y la muestra usada es de 500 registros.</p>
            <p>Hay datos faltantes en salario, satisfacción e industria, además de valores extremos en salario.</p>
            <p>Algunos grupos pueden tener pocos casos válidos y deben interpretarse con cautela.</p>
            <p>La columna Probabilidad Excel histórica está fuera del rango [0,1] y se ignora; se usa numerador / denominador.</p>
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
