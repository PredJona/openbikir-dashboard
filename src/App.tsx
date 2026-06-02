import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";
import type { ReactElement } from "react";
import { DashboardShell } from "./components/layout/DashboardShell";
import type { PageId } from "./components/layout/Sidebar";
import { PreferencesProvider } from "./hooks/usePreferences";
import { useSurveyData } from "./hooks/useSurveyData";
import { Charts } from "./pages/Charts";
import { Dashboard } from "./pages/Dashboard";
import { DataExplorer } from "./pages/DataExplorer";
import { DescriptiveStats } from "./pages/DescriptiveStats";
import { FrequencyAnalysis } from "./pages/FrequencyAnalysis";
import { RegressionCorrelation } from "./pages/RegressionCorrelation";
import { SettingsPage } from "./pages/Settings";
import { TechnicalSheet } from "./pages/TechnicalSheet";

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>("dashboard");
  const survey = useSurveyData();

  if (survey.loading) {
    return (
      <div className="app-shell grid min-h-screen place-items-center text-slate-900 dark:text-white">
        <div className="app-card max-w-sm p-6 text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin accent-text" />
          <h1 className="mt-4 text-lg font-bold">Cargando datos reales</h1>
          <p className="mt-2 text-sm text-slate-500">Leyendo el Excel de respuestas incluido en el ZIP.</p>
        </div>
      </div>
    );
  }

  if (survey.error && !survey.rows.length) {
    return (
      <div className="app-shell grid min-h-screen place-items-center px-4 text-slate-900 dark:text-white">
        <div className="app-card max-w-lg border-amber-200 p-6">
          <AlertTriangle className="h-8 w-8 text-amber-600" />
          <h1 className="mt-4 text-lg font-bold">No se pudo cargar la encuesta</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{survey.error}</p>
        </div>
      </div>
    );
  }

  const pages: Record<PageId, ReactElement> = {
    dashboard: <Dashboard rows={survey.rows} summary={survey.summary} warnings={survey.warnings} />,
    data: <DataExplorer rows={survey.rows} warnings={survey.warnings} />,
    frequencies: <FrequencyAnalysis rows={survey.rows} />,
    charts: <Charts rows={survey.rows} />,
    descriptive: <DescriptiveStats rows={survey.rows} />,
    regression: <RegressionCorrelation rows={survey.rows} />,
    technical: <TechnicalSheet onNavigate={setActivePage} totalRows={survey.rows.length} sourceName={survey.source?.sourceName} sourceType={survey.source?.sourceType} />,
    settings: <SettingsPage />,
  };

  return (
    <DashboardShell
      activePage={activePage}
      onChangePage={setActivePage}
      sourceName={survey.source?.sourceName}
      sourceType={survey.source?.sourceType}
      totalRows={survey.rows.length}
      dataBusy={survey.uploading}
      onUploadFile={survey.loadUploadedFile}
      onResetExample={survey.resetToExample}
    >
      {survey.error ? (
        <section className="app-card border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          {survey.error}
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
