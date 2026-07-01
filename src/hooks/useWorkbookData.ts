import { useCallback, useEffect, useMemo, useState } from "react";
import type { OfficialWorkbookData, WorkbookLoadResult, WorkbookSummary } from "../types/developer";
import { loadWorkbookFromFile, loadWorkbookFromUrl, parseWorkbook } from "../lib/workbookLoader";
import { buildFrequencyTable, dominantCategory } from "../lib/frequencies";

const UPLOADED_WORKBOOK_KEY = "stackdev-stats-uploaded-workbook";
const LEGACY_WORKBOOK_KEYS = ["sofia-stats-uploaded-workbook"];
const EXCEL_EXTENSIONS = /\.(xlsx|xls)$/i;

interface StoredWorkbook {
  name: string;
  dataUrl: string;
  savedAt: string;
}

function countValue(official: OfficialWorkbookData, indicator: string): number {
  const row = official.counts.find((item) => item.indicator.toLowerCase() === indicator.toLowerCase());
  return row?.value ?? 0;
}

function officialFrequencyPercent(official: OfficialWorkbookData, variable: string, category: string): number {
  const section = official.frequencies.find((item) => item.variable === variable);
  const row = section?.rows.find((item) => item.category === category);
  return row?.percentage ?? 0;
}

export function buildWorkbookSummary(result: WorkbookLoadResult): WorkbookSummary {
  const rows = result.sampleRows;
  const topCountrySample = dominantCategory(buildFrequencyTable(rows.map((row) => row.country)))?.category ?? "Sin dato";
  const countrySection = result.official.frequencies.find((item) => item.variable === "Country");
  const topCountryOfficial = countrySection?.rows.find((row) => row.category !== "Sin dato")?.category ?? "Sin dato";

  return {
    officialTotalResponses: countValue(result.official, "Total respuestas"),
    sampleResponses: rows.length,
    variablesAnalyzed: result.official.dictionary.length,
    salaryValidOfficial: countValue(result.official, "Respuestas con salario anual válido"),
    salaryValidSample: rows.filter((row) => row.convertedCompYearly !== null).length,
    jobSatValidOfficial: countValue(result.official, "Respuestas con satisfacción laboral"),
    jobSatValidSample: rows.filter((row) => row.jobSat !== null).length,
    aiAdoptionPercent: officialFrequencyPercent(result.official, "AISelect", "Yes"),
    remoteWorkPercent: officialFrequencyPercent(result.official, "RemoteWork", "Remote"),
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

  const loadOfficial = useCallback(async () => {
    const payload = await loadWorkbookFromUrl();
    setResult(payload);
    setError("");
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const stored = readStoredWorkbook();
        if (stored) {
          try {
            const buffer = dataUrlToArrayBuffer(stored.dataUrl);
            const payload = parseWorkbook(buffer, stored.name, "uploaded");
            if (active) {
              setResult(payload);
              setError("");
            }
            return;
          } catch {
            localStorage.removeItem(UPLOADED_WORKBOOK_KEY);
            LEGACY_WORKBOOK_KEYS.forEach((key) => localStorage.removeItem(key));
            if (active) setError("No se pudo restaurar el workbook cargado anteriormente. Se cargó el oficial.");
          }
        }
        const payload = await loadWorkbookFromUrl();
        if (active) setResult(payload);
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
      setResult(payload);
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
      await loadOfficial();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo restaurar el workbook oficial.");
    } finally {
      setUploading(false);
    }
  }, [loadOfficial]);

  const summary = useMemo(() => (result ? buildWorkbookSummary(result) : null), [result]);

  return {
    workbook: result,
    rows: result?.sampleRows ?? [],
    official: result?.official ?? null,
    summary,
    warnings: result?.warnings ?? [],
    source: result,
    loading,
    uploading,
    error,
    loadUploadedFile,
    resetToOfficial,
  };
}
