import * as XLSX from "xlsx";
import type { DataSourceType, LoadResult, NumericField, SurveyResponse } from "../types/survey";
import { DATA_FILE, RAW_COLUMNS, VALUE_ENCODINGS, normalizeKey, normalizeText } from "./encodings";

type RawRow = Record<string, unknown>;
type RawField = keyof typeof RAW_COLUMNS;

const REQUIRED_FIELDS = Object.keys(RAW_COLUMNS) as RawField[];
const FIELD_ALIASES: Partial<Record<RawField, string[]>> = {
  timestamp: ["Timestamp", "Fecha", "Hora de envio", "Marca de tiempo"],
  age: ["Edad", "Años", "Anos"],
  sex: ["Sexo", "Genero", "Género"],
  shift: ["Turno", "Turno de estudio"],
  sleepHours: ["Horas de sueño", "Horas de sueno", "Sueño", "Sueno"],
  aiFrequency: ["Uso de IA", "Frecuencia IA", "Frecuencia de uso de IA"],
  aiTool: ["IA usada", "Herramienta IA", "Herramienta de IA"],
  studyHours: ["Horas de estudio", "Estudio semanal"],
  caffeine: ["Cafeina", "Cafeína", "Consumo de cafeina"],
  academicIndex: ["Indice academico", "Índice académico", "Promedio academico"],
  academicPerformance: ["Rendimiento", "Rendimiento academico"],
  sleepAffects: ["Dormir poco afecta", "Afecta el sueño", "Afecta el sueno"],
  influentialFactor: ["Factor influyente", "Factor mas influyente", "Factor más influyente"],
};

const ENCODED_FIELD_SOURCE: Partial<Record<NumericField, RawField>> = {
  sleepHoursValue: "sleepHours",
  aiFrequencyValue: "aiFrequency",
  studyHoursValue: "studyHours",
  caffeineValue: "caffeine",
  academicIndexValue: "academicIndex",
  academicPerformanceValue: "academicPerformance",
  sleepAffectsValue: "sleepAffects",
};

function resolveColumns(headers: string[]): Record<string, string> {
  const byKey = new Map(headers.map((header) => [normalizeKey(header), header]));
  const resolved: Record<string, string> = {};
  REQUIRED_FIELDS.forEach((field) => {
    const aliases = [RAW_COLUMNS[field], ...(FIELD_ALIASES[field] ?? [])];
    const match = aliases.map((alias) => byKey.get(normalizeKey(alias))).find(Boolean);
    if (match) resolved[field] = match;
  });
  return resolved;
}

function encode(field: NumericField, label: string, warnings: string[], rowNumber: number): number | null {
  const encoding = VALUE_ENCODINGS[field];
  if (!encoding) return null;
  const direct = encoding[label];
  if (direct !== undefined) return direct;
  const normalized = normalizeKey(label);
  const match = Object.entries(encoding).find(([key]) => normalizeKey(key) === normalized);
  if (match) return match[1];
  if (label) {
    const sourceField = ENCODED_FIELD_SOURCE[field];
    const columnName = sourceField ? RAW_COLUMNS[sourceField] : field;
    warnings.push(`Fila ${rowNumber}: valor no reconocido en "${columnName}": "${label}".`);
  }
  return null;
}

function parseAge(value: string, warnings: string[], rowNumber: number): number | null {
  const age = Number(value);
  if (Number.isFinite(age) && age >= 15 && age <= 80) return age;
  if (value) warnings.push(`Fila ${rowNumber}: edad inválida "${value}".`);
  return null;
}

function get(row: RawRow, columns: Record<string, string>, field: RawField, warnings: string[], rowNumber: number): string {
  const value = normalizeText(row[columns[field] ?? ""]);
  if (!value && field !== "timestamp") warnings.push(`Fila ${rowNumber}: falta valor en "${RAW_COLUMNS[field]}".`);
  return value;
}

function normalizeRow(row: RawRow, columns: Record<string, string>, index: number): SurveyResponse {
  const warnings: string[] = [];
  const rowNumber = index + 2;
  const ageRaw = get(row, columns, "age", warnings, rowNumber);
  const sleepHours = get(row, columns, "sleepHours", warnings, rowNumber);
  const aiFrequency = get(row, columns, "aiFrequency", warnings, rowNumber);
  const studyHours = get(row, columns, "studyHours", warnings, rowNumber);
  const caffeine = get(row, columns, "caffeine", warnings, rowNumber);
  const academicIndex = get(row, columns, "academicIndex", warnings, rowNumber);
  const academicPerformance = get(row, columns, "academicPerformance", warnings, rowNumber);
  const sleepAffects = get(row, columns, "sleepAffects", warnings, rowNumber);

  return {
    id: index + 1,
    timestamp: get(row, columns, "timestamp", warnings, rowNumber),
    ageRaw,
    age: parseAge(ageRaw, warnings, rowNumber),
    sex: get(row, columns, "sex", warnings, rowNumber),
    shift: get(row, columns, "shift", warnings, rowNumber),
    sleepHours,
    sleepHoursValue: encode("sleepHoursValue", sleepHours, warnings, rowNumber),
    aiFrequency,
    aiFrequencyValue: encode("aiFrequencyValue", aiFrequency, warnings, rowNumber),
    aiTool: get(row, columns, "aiTool", warnings, rowNumber),
    studyHours,
    studyHoursValue: encode("studyHoursValue", studyHours, warnings, rowNumber),
    caffeine,
    caffeineValue: encode("caffeineValue", caffeine, warnings, rowNumber),
    academicIndex,
    academicIndexValue: encode("academicIndexValue", academicIndex, warnings, rowNumber),
    academicPerformance,
    academicPerformanceValue: encode("academicPerformanceValue", academicPerformance, warnings, rowNumber),
    sleepAffects,
    sleepAffectsValue: encode("sleepAffectsValue", sleepAffects, warnings, rowNumber),
    influentialFactor: get(row, columns, "influentialFactor", warnings, rowNumber),
    warnings,
  };
}

function fileNameFromUrl(fileUrl: string): string {
  try {
    const url = new URL(fileUrl, window.location.origin);
    return decodeURIComponent(url.pathname.split("/").pop() ?? "Excel");
  } catch {
    return fileUrl.split("/").pop() ?? "Excel";
  }
}

export function parseSurveyWorkbook(buffer: ArrayBuffer, sourceName: string, sourceType: DataSourceType): LoadResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error("El libro no contiene hojas legibles.");

  const sheet = workbook.Sheets[sheetName];
  const rawRows = XLSX.utils.sheet_to_json<RawRow>(sheet, { defval: "", raw: false });
  if (!rawRows.length) throw new Error("No se encontraron respuestas en la hoja principal.");

  const headers = Object.keys(rawRows[0] ?? {});
  const columns = resolveColumns(headers);
  const missing = REQUIRED_FIELDS.filter((field) => !columns[field]).map((field) => RAW_COLUMNS[field]);
  if (missing.length) {
    throw new Error(`Faltan columnas requeridas: ${missing.map((label) => `"${label}"`).join(", ")}.`);
  }

  const rows = rawRows.map((row, index) => normalizeRow(row, columns, index));
  const warnings = rows.flatMap((row) => row.warnings);

  return {
    rows,
    warnings,
    sourceName,
    sourceType,
    sheetName,
    loadedAt: new Date().toISOString(),
  };
}

export async function loadSurveyWorkbookFromUrl(fileUrl = DATA_FILE): Promise<LoadResult> {
  const response = await fetch(encodeURI(fileUrl));
  if (!response.ok) {
    throw new Error(`No se pudo cargar el archivo Excel desde ${fileUrl}.`);
  }

  const buffer = await response.arrayBuffer();
  return parseSurveyWorkbook(buffer, fileNameFromUrl(fileUrl), "example");
}

export async function loadSurveyWorkbookFromFile(file: File): Promise<LoadResult> {
  const buffer = await file.arrayBuffer();
  return parseSurveyWorkbook(buffer, file.name, "uploaded");
}

export async function loadSurveyWorkbook(fileUrl = DATA_FILE): Promise<LoadResult> {
  return loadSurveyWorkbookFromUrl(fileUrl);
}
