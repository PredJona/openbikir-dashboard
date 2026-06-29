import { useCallback, useEffect, useMemo, useState } from "react";
import type { LoadResult, SurveyResponse } from "../types/survey";
import { loadSurveyWorkbookFromFile, loadSurveyWorkbookFromUrl, parseSurveyWorkbook } from "../lib/excelLoader";
import { mean } from "../lib/stats";
import { buildFrequencyTable, dominantCategory } from "../lib/frequencies";

const UPLOADED_WORKBOOK_KEY = "sofia-stats-uploaded-workbook";
const EXCEL_EXTENSIONS = /\.(xlsx|xls)$/i;

interface StoredWorkbook {
  name: string;
  dataUrl: string;
  savedAt: string;
}

export interface SurveySummary {
  totalResponses: number;
  variablesAnalyzed: number;
  dominantVariable: string;
  sleepAffectsPercent: number;
  topAiTool: string;
  sleepAverage: number | null;
  studyAverage: number | null;
  academicIndexAverage: number | null;
}

export function buildSurveySummary(rows: SurveyResponse[]): SurveySummary {
  const sleepAffects = rows.filter((row) => row.sleepAffects === "Sí").length;
  const aiTool = dominantCategory(buildFrequencyTable(rows.map((row) => row.aiTool)));
  const dominant = [
    ["Sexo", rows.map((row) => row.sex)],
    ["Turno", rows.map((row) => row.shift)],
    ["IA utilizada", rows.map((row) => row.aiTool)],
    ["Factor influyente", rows.map((row) => row.influentialFactor)],
  ]
    .map(([label, values]) => {
      const top = dominantCategory(buildFrequencyTable(values as string[]));
      return { label, top, percentage: top?.percentage ?? 0 };
    })
    .sort((a, b) => b.percentage - a.percentage)[0];

  return {
    totalResponses: rows.length,
    variablesAnalyzed: 12,
    dominantVariable: dominant?.top ? `${dominant.label}: ${dominant.top.category}` : "Sin datos",
    sleepAffectsPercent: rows.length ? (sleepAffects / rows.length) * 100 : 0,
    topAiTool: aiTool?.category ?? "Sin datos",
    sleepAverage: mean(rows.map((row) => row.sleepHoursValue).filter((value): value is number => Number.isFinite(value))),
    studyAverage: mean(rows.map((row) => row.studyHoursValue).filter((value): value is number => Number.isFinite(value))),
    academicIndexAverage: mean(rows.map((row) => row.academicIndexValue).filter((value): value is number => Number.isFinite(value))),
  };
}

function readStoredWorkbook(): StoredWorkbook | null {
  try {
    const raw = localStorage.getItem(UPLOADED_WORKBOOK_KEY);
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

export function useSurveyData() {
  const [result, setResult] = useState<LoadResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadExample = useCallback(async () => {
    const payload = await loadSurveyWorkbookFromUrl();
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
            const payload = parseSurveyWorkbook(buffer, stored.name, "uploaded");
            if (active) {
              setResult(payload);
              setError("");
            }
            return;
          } catch {
            localStorage.removeItem(UPLOADED_WORKBOOK_KEY);
            if (active) setError("No se pudo restaurar el Excel cargado anteriormente. Se cargó la base de ejemplo.");
          }
        }
        const payload = await loadSurveyWorkbookFromUrl();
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
      const [payload, dataUrl] = await Promise.all([loadSurveyWorkbookFromFile(file), fileToDataUrl(file)]);
      localStorage.setItem(UPLOADED_WORKBOOK_KEY, JSON.stringify({ name: file.name, dataUrl, savedAt: new Date().toISOString() }));
      setResult(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el Excel seleccionado.");
    } finally {
      setUploading(false);
    }
  }, []);

  const resetToExample = useCallback(async () => {
    try {
      setUploading(true);
      localStorage.removeItem(UPLOADED_WORKBOOK_KEY);
      await loadExample();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo restaurar la base de ejemplo.");
    } finally {
      setUploading(false);
    }
  }, [loadExample]);

  const rows = result?.rows ?? [];
  const summary = useMemo(() => buildSurveySummary(rows), [rows]);

  return {
    rows,
    summary,
    warnings: result?.warnings ?? [],
    source: result,
    loading,
    uploading,
    error,
    loadUploadedFile,
    resetToExample,
  };
}
