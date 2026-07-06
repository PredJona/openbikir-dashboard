import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import { useState } from "react";
import { Sidebar, type PageId } from "./Sidebar";
import { Header } from "./Header";
import { usePreferences } from "../../hooks/usePreferences";
import type { DataSourceType } from "../../types/developer";

interface DashboardShellProps {
  activePage: PageId;
  onChangePage: (page: PageId) => void;
  sourceName?: string;
  sourceType?: DataSourceType;
  referenceSourceName?: string;
  referenceSourceType?: Extract<DataSourceType, "official" | "uploaded">;
  totalRows: number;
  dataBusy: boolean;
  onUploadFile: (file: File) => void;
  onResetOfficial: () => void;
  children: ReactNode;
}

export function DashboardShell({
  activePage,
  onChangePage,
  sourceName,
  sourceType,
  referenceSourceName,
  referenceSourceType,
  totalRows,
  dataBusy,
  onUploadFile,
  onResetOfficial,
  children,
}: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { preferences } = usePreferences();
  const transition = preferences.animations ? { duration: 0.24 } : { duration: 0 };

  return (
    <div className={`app-shell density-${preferences.density} min-h-screen text-slate-900 dark:text-slate-100`}>
      {menuOpen ? <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú" /> : null}
      <div className="flex">
        <Sidebar activePage={activePage} onChangePage={onChangePage} open={menuOpen} onClose={() => setMenuOpen(false)} totalRows={totalRows} sourceType={sourceType} />
        <main className="min-w-0 max-w-full flex-1 overflow-x-hidden">
          <Header
            activePage={activePage}
            sourceName={sourceName}
            sourceType={sourceType}
            referenceSourceName={referenceSourceName}
            referenceSourceType={referenceSourceType}
            totalRows={totalRows}
            dataBusy={dataBusy}
            onUploadFile={onUploadFile}
            onResetOfficial={onResetOfficial}
            onOpenMenu={() => setMenuOpen(true)}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: preferences.animations ? 10 : 0 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: preferences.animations ? -8 : 0 }}
              transition={transition}
              className={`mx-auto w-full max-w-7xl min-w-0 px-4 py-6 sm:px-6 ${preferences.density === "compact" ? "space-y-4" : "space-y-6"}`}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
