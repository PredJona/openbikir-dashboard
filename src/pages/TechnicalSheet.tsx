import { CheckCircle2, CircleDotDashed, Clock3 } from "lucide-react";
import type { PageId } from "../components/layout/Sidebar";
import { SOURCE_FILES } from "../lib/encodings";
import type { DataSourceType } from "../types/survey";

function buildItems(totalRows: number, sourceName: string): Array<{ title: string; status: "completado" | "parcial" | "pendiente"; evidence: string; page: PageId }> {
  return [
  { title: "Datos generales del proyecto", status: "completado", evidence: "Nombre, tema y fuente del proyecto visibles en el dashboard.", page: "dashboard" },
  { title: "Planteamiento inicial", status: "completado", evidence: "Tema aplicado a hábitos de vida y factores académicos.", page: "dashboard" },
  { title: "Población, muestra y variables", status: "completado", evidence: `${totalRows} respuestas y 12 variables analizadas desde ${sourceName}.`, page: "data" },
  { title: "Recolección y organización de datos", status: "completado", evidence: "Tabla filtrable, búsqueda, ordenamiento, paginación y exportación.", page: "data" },
  { title: "Tablas de frecuencia", status: "completado", evidence: "Frecuencias absolutas, relativas, porcentuales y acumuladas.", page: "frequencies" },
  { title: "Gráficas", status: "completado", evidence: "Barras, circular, Pareto, pictograma, histograma, polígono, ojiva, tallo y hoja, puntos, caja y dispersión.", page: "charts" },
  { title: "Medidas descriptivas", status: "completado", evidence: "Medidas calculadas según tipo de variable y advertencias de no aplica.", page: "descriptive" },
  { title: "Regresión y correlación", status: "completado", evidence: "Modelo lineal, Pearson, R², residuos, Durbin-Watson y conclusión automática.", page: "regression" },
  { title: "Conclusiones", status: "parcial", evidence: "La app genera conclusiones automáticas exploratorias; la conclusión final puede redactarse para exposición.", page: "regression" },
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
}

export function TechnicalSheet({ onNavigate, totalRows, sourceName = "Excel activo", sourceType = "example" }: TechnicalSheetProps) {
  const items = buildItems(totalRows, sourceName);
  return (
    <>
      <section className="app-card p-5">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Ficha técnica del proyecto</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Esta página funciona como checklist de cumplimiento de la guía oficial y enlaza cada evidencia con la sección correspondiente. Fuente activa: {sourceType === "uploaded" ? "Excel cargado por el usuario" : "Excel base"}.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SOURCE_FILES.map((file) => (
            <span key={file} className="accent-pill">
              {file}
            </span>
          ))}
        </div>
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
