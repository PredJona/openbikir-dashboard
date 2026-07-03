import { AlertTriangle } from "lucide-react";
import { DATA_SOURCE } from "../config/dataSource";

interface DataLoadErrorProps {
  message: string;
  compact?: boolean;
}

export function DataLoadError({ message, compact = false }: DataLoadErrorProps) {
  return (
    <section className={`app-card border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100 ${compact ? "p-4 text-sm" : "max-w-lg p-6"}`}>
      <div className="flex gap-3">
        <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-200" />
        <div>
          <h1 className="font-bold">No se pudo cargar el workbook</h1>
          <p className="mt-2 text-sm leading-6">{message}</p>
          <p className="mt-3 text-sm leading-6">
            Verifique que el archivo exista en <strong>{DATA_SOURCE.workbookPath}</strong> y que contenga la hoja <strong>{DATA_SOURCE.activeSheet}</strong>.
          </p>
        </div>
      </div>
    </section>
  );
}

