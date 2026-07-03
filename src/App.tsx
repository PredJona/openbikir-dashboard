import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import { DashboardShell } from "./components/layout/DashboardShell";
import type { PageId } from "./components/layout/Sidebar";
import { PreferencesProvider } from "./hooks/usePreferences";
import { useWorkbookData } from "./hooks/useWorkbookData";
import { Dashboard } from "./pages/Dashboard";
import { DataExplorer } from "./pages/DataExplorer";
import { DescriptiveStats } from "./pages/DescriptiveStats";
import { FrequencyAnalysis } from "./pages/FrequencyAnalysis";
import { ProbabilityAnalysis } from "./pages/ProbabilityAnalysis";
import { RegressionCorrelation } from "./pages/RegressionCorrelation";
import { SalaryComparisons } from "./pages/SalaryComparisons";
import { SettingsPage } from "./pages/Settings";
import { TechnicalSheet } from "./pages/TechnicalSheet";

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const data = useWorkbookData();

  if (data.loading) {
    return (
      <div className="app-shell grid min-h-screen place-items-center text-slate-900 dark:text-white">
        <div className="app-card max-w-sm p-6 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin accent-text" />
          <h1 className="mt-4 text-lg font-bold">Cargando muestra activa</h1>
          <p className="mt-2 text-sm text-slate-500">Leyendo Muestra_limpia_500 desde el workbook Excel.</p>
        </div>
      </div>
    );
  }

  if (data.error && !data.rows.length) {
    return (
      <div className="app-shell grid min-h-screen place-items-center px-4 text-slate-900 dark:text-white">
        <div className="app-card max-w-lg border-amber-200 p-6">
          <AlertTriangle className="h-8 w-8 text-amber-600" />
          <h1 className="mt-4 text-lg font-bold">No se pudo cargar el dataset</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{data.error}</p>
        </div>
      </div>
    );
  }

  if (!data.workbook || !data.summary || !data.official) {
    return null;
  }

  const pages: Record<PageId, ReactElement> = {
    dashboard: <Dashboard workbook={data.workbook} summary={data.summary} warnings={data.warnings} onNavigate={setActivePage} />,
    data: <DataExplorer rows={data.rows} warnings={data.warnings} />,
    frequencies: <FrequencyAnalysis rows={data.rows} official={data.official} />,
    descriptive: <DescriptiveStats rows={data.rows} official={data.official} />,
    salary: <SalaryComparisons rows={data.rows} official={data.official} />,
    regression: <RegressionCorrelation rows={data.rows} official={data.official} />,
    probabilities: <ProbabilityAnalysis rows={data.rows} official={data.official} />,
    technical: (
      <TechnicalSheet
        onNavigate={setActivePage}
        totalRows={data.rows.length}
        sampleRows={data.sampleRows.length}
        sourceName={data.source?.sourceName}
        sourceType={data.source?.sourceType}
        referenceSourceName={data.referenceSourceName}
        referenceSourceType={data.referenceSourceType}
        official={data.official}
      />
    ),
    settings: <SettingsPage />,
  };

  return (
    <DashboardShell
      activePage={activePage}
      onChangePage={setActivePage}
      sourceName={data.source?.sourceName}
      sourceType={data.source?.sourceType}
      referenceSourceName={data.referenceSourceName}
      referenceSourceType={data.referenceSourceType}
      totalRows={data.rows.length}
      dataBusy={data.uploading}
      onUploadFile={data.loadUploadedFile}
      onResetOfficial={data.resetToOfficial}
    >
      {data.error ? (
        <section className="app-card border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          {data.error}
        </section>
      ) : null}
      {pages[activePage]}
    </DashboardShell>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AppContent />
    </PreferencesProvider>
  );
}
