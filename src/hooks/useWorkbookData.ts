import { useCallback, useEffect, useMemo, useState } from "react";
import type { WorkbookLoadResult, WorkbookSummary } from "../types/developer";
import { loadWorkbookFromFile, loadWorkbookFromUrl, parseWorkbook } from "../lib/workbookLoader";
import { buildFrequencyTable, dominantCategory } from "../lib/frequencies";
import { loadCleanDatasetFromUrl, type CleanDatasetLoadResult } from "../lib/cleanDatasetLoader";

const UPLOADED_WORKBOOK_KEY = "stackdev-stats-uploaded-workbook";
const LEGACY_WORKBOOK_KEYS = ["sofia-stats-uploaded-workbook"];
const EXCEL_EXTENSIONS = /\.(xlsx|xls)$/i;

interface StoredWorkbook {
  name: string;
  dataUrl: string;
  savedAt: string;
}

function categoryPercent(rows: WorkbookLoadResult["cleanRows"], field: keyof WorkbookLoadResult["cleanRows"][number], category: string): number {
  const table = buildFrequencyTable(rows.map((row) => String(row[field] ?? "")));
  return table.find((row) => row.category === category)?.percentage ?? 0;
}

function composeLoadResult(clean: CleanDatasetLoadResult, reference: WorkbookLoadResult): WorkbookLoadResult {
  return {
    cleanRows: clean.rows,
    sampleRows: reference.sampleRows,
    official: reference.official,
    warnings: [...clean.warnings, ...reference.warnings],
    sourceName: clean.sourceName,
    sourceType: "clean_json",
    referenceSourceName: reference.sourceName,
    referenceSourceType: reference.sourceType === "uploaded" ? "uploaded" : "official",
    sheetName: "stackoverflow_clean.json",
    loadedAt: clean.loadedAt,
  };
}

export function buildWorkbookSummary(result: WorkbookLoadResult): WorkbookSummary {
  const rows = result.cleanRows;
  const topCountrySample = dominantCategory(buildFrequencyTable(result.sampleRows.map((row) => row.country)))?.category ?? "Sin dato";
  const topCountryOfficial =
    dominantCategory(buildFrequencyTable(rows.map((row) => row.country)).filter((row) => row.category !== "Sin dato"))?.category ?? "Sin dato";

  return {
    officialTotalResponses: rows.length,
    sampleResponses: result.sampleRows.length,
    variablesAnalyzed: result.official.dictionary.length || 9,
    salaryValidOfficial: rows.filter((row) => row.convertedCompYearlyP99 !== null).length,
    salaryValidSample: result.sampleRows.filter((row) => row.convertedCompYearlyP99 !== null).length,
    jobSatValidOfficial: rows.filter((row) => row.jobSat !== null).length,
    jobSatValidSample: result.sampleRows.filter((row) => row.jobSat !== null).length,
    aiAdoptionPercent: categoryPercent(rows, "aiSelect", "Yes"),
    remoteWorkPercent: categoryPercent(rows, "remoteWork", "Remote"),
    topCountryOfficial,
    topCountrySample,
  };
}

function readStoredWorkbook(): StoredWorkbook | null {
  try {
    const raw =
      localStorage.getItem(UPLOADED_WORKBOOK_KEY) ??
      LEGACY_WORKBOOK_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredWorkbook>;
    if (!parsed.name || !parsed.dataUrl) return null;
    return { name: parsed.name, dataUrl: parsed.dataUrl, savedAt: parsed.savedAt ?? "" };
  } catch {
    return null;
  }
}

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.readAsDataURL(file);
  });
}

function validateWorkbookFile(file: File) {
  if (!EXCEL_EXTENSIONS.test(file.name)) {
    throw new Error("Selecciona un archivo Excel con extensión .xlsx o .xls.");
  }
}

export function useWorkbookData() {
  const [result, setResult] = useState<WorkbookLoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadOfficialReference = useCallback(async () => {
    const reference = await loadWorkbookFromUrl();
    setResult((current) => {
      if (!current) return reference;
      return {
        ...current,
        sampleRows: reference.sampleRows,
        official: reference.official,
        warnings: [...current.cleanRows.flatMap((row) => row.warnings), ...reference.warnings],
        referenceSourceName: reference.sourceName,
        referenceSourceType: "official",
      };
    });
    setError("");
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const clean = await loadCleanDatasetFromUrl();
        const stored = readStoredWorkbook();
        let reference: WorkbookLoadResult;
        if (stored) {
          try {
            const buffer = dataUrlToArrayBuffer(stored.dataUrl);
            reference = parseWorkbook(buffer, stored.name, "uploaded");
          } catch {
            localStorage.removeItem(UPLOADED_WORKBOOK_KEY);
            LEGACY_WORKBOOK_KEYS.forEach((key) => localStorage.removeItem(key));
            if (active) setError("No se pudo restaurar el workbook cargado anteriormente. Se cargó el oficial.");
            reference = await loadWorkbookFromUrl();
          }
        } else {
          reference = await loadWorkbookFromUrl();
        }
        if (active) setResult(composeLoadResult(clean, reference));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudieron cargar los datos.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const loadUploadedFile = useCallback(async (file: File) => {
    try {
      validateWorkbookFile(file);
      setUploading(true);
      setError("");
      const [payload, dataUrl] = await Promise.all([loadWorkbookFromFile(file), fileToDataUrl(file)]);
      localStorage.setItem(UPLOADED_WORKBOOK_KEY, JSON.stringify({ name: file.name, dataUrl, savedAt: new Date().toISOString() }));
      LEGACY_WORKBOOK_KEYS.forEach((key) => localStorage.removeItem(key));
      setResult((current) => {
        if (!current) return payload;
        return {
          ...current,
          sampleRows: payload.sampleRows,
          official: payload.official,
          warnings: [...current.cleanRows.flatMap((row) => row.warnings), ...payload.warnings],
          referenceSourceName: payload.sourceName,
          referenceSourceType: "uploaded",
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el workbook seleccionado.");
    } finally {
      setUploading(false);
    }
  }, []);

  const resetToOfficial = useCallback(async () => {
    try {
      setUploading(true);
      localStorage.removeItem(UPLOADED_WORKBOOK_KEY);
      LEGACY_WORKBOOK_KEYS.forEach((key) => localStorage.removeItem(key));
      await loadOfficialReference();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo restaurar el workbook de referencia.");
    } finally {
      setUploading(false);
    }
  }, [loadOfficialReference]);

  const summary = useMemo(() => (result ? buildWorkbookSummary(result) : null), [result]);

  return {
    workbook: result,
    rows: result?.cleanRows ?? [],
    sampleRows: result?.sampleRows ?? [],
    official: result?.official ?? null,
    summary,
    warnings: result?.warnings ?? [],
    source: result,
    referenceSourceName: result?.referenceSourceName,
    referenceSourceType: result?.referenceSourceType,
    loading,
    uploading,
    error,
    loadUploadedFile,
    resetToOfficial,
  };
}
