import * as XLSX from "xlsx";
import type {
  DictionaryRow,
  OfficialCountRow,
  OfficialDescriptiveRow,
  OfficialFrequencySection,
  OfficialGroupRow,
  OfficialGroupSection,
  OfficialRegressionSummary,
  OfficialWorkbookData,
  WorkbookLoadResult,
  WorkbookMetadata,
  DataSourceType,
} from "../types/developer";
import { buildProbabilityRow } from "./probability";
import { DATA_FILE, REQUIRED_SHEETS, normalizeKey, normalizeText } from "./developerVariables";
import { missingSampleColumns, normalizeDeveloperRow, parseNumber, resolveSampleColumns } from "./developerNormalization";
import { DATA_SOURCE } from "../config/dataSource";

type SheetRows = unknown[][];
type RowObject = Record<string, unknown>;

function nonEmpty(value: unknown): boolean {
  return normalizeText(value).length > 0;
}

function asNumber(value: unknown): number | null {
  return parseNumber(value);
}

function mustNumber(value: unknown): number {
  return asNumber(value) ?? 0;
}

function sheetRows(workbook: XLSX.WorkBook, name: string): SheetRows {
  const sheet = workbook.Sheets[name];
  if (!sheet) throw new Error(`Falta la hoja requerida "${name}".`);
  return XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: false });
}

function sheetObjects(workbook: XLSX.WorkBook, name: string): RowObject[] {
  const sheet = workbook.Sheets[name];
  if (!sheet) throw new Error(`Falta la hoja requerida "${name}".`);
  return XLSX.utils.sheet_to_json<RowObject>(sheet, { defval: "", raw: false });
}

function validateSheets(workbook: XLSX.WorkBook) {
  const available = new Set(workbook.SheetNames.map(normalizeKey));
  const missing = REQUIRED_SHEETS.filter((name) => !available.has(normalizeKey(name)));
  if (missing.length) {
    throw new Error(`El workbook no contiene las hojas requeridas: ${missing.join(", ")}.`);
  }
}

function parseMetadata(rows: SheetRows): WorkbookMetadata {
  const title = normalizeText(rows[4]?.[0]).replace(/^Tema:\s*/i, "") || "StackDev Stats Dashboard";
  const source = normalizeText(rows[5]?.[0]).replace(/^Fuente:\s*/i, "");
  const notes = rows
    .slice(9)
    .map((row) => normalizeText(row[0]))
    .filter((text) => /^\d+\./.test(text));
  return { title, source, notes };
}

function parseDictionary(rows: RowObject[]): DictionaryRow[] {
  return rows
    .map((row) => ({
      variable: normalizeText(row.Variable),
      typeScale: normalizeText(row["Tipo/Escala"]),
      description: normalizeText(row["Descripción"]),
      source: normalizeText(row.Procedencia),
    }))
    .filter((row) => row.variable.length > 0);
}

function parseCounts(rows: RowObject[]): OfficialCountRow[] {
  return rows
    .map((row) => ({
      indicator: normalizeText(row.Indicador),
      value: mustNumber(row.Valor),
      source: normalizeText(row.Procedencia),
    }))
    .filter((row) => row.indicator.length > 0);
}

function variableFromTitle(title: string): string {
  const key = normalizeKey(title);
  if (key.includes("pais")) return "Country";
  if (key.includes("modalidad")) return "RemoteWork";
  if (key.includes("adopcion") || key.includes("ia")) return "AISelect";
  if (key.includes("edad")) return "Age";
  if (key.includes("industria")) return "Industry";
  if (key.includes("satisfaccion")) return "JobSat";
  return title;
}

function parseFrequencySections(rows: SheetRows): OfficialFrequencySection[] {
  const sections: OfficialFrequencySection[] = [];
  let index = 0;

  while (index < rows.length) {
    const title = normalizeText(rows[index]?.[0]);
    const next = rows[index + 1] ?? [];
    const hasHeader = normalizeKey(next[0]) === "categoria" && normalizeKey(next[1]) === "frecuencia";
    if (!title || !hasHeader) {
      index += 1;
      continue;
    }

    const rawFrequencyRows: Array<{ category: string; absolute: number; relative: number; percentage: number }> = [];
    let cursor = index + 2;
    while (cursor < rows.length && nonEmpty(rows[cursor]?.[0])) {
      rawFrequencyRows.push({
        category: normalizeText(rows[cursor][0]),
        absolute: mustNumber(rows[cursor][1]),
        relative: mustNumber(rows[cursor][2]),
        percentage: mustNumber(rows[cursor][3]),
      });
      cursor += 1;
    }

    let cumulativeAbsolute = 0;
    let cumulativeRelative = 0;
    const frequencyRows = rawFrequencyRows.map((row) => {
      cumulativeAbsolute += row.absolute;
      cumulativeRelative += row.relative;
      return {
        ...row,
        cumulativeAbsolute,
        cumulativeRelative,
        cumulativePercentage: cumulativeRelative * 100,
      };
    });

    sections.push({
      title,
      variable: variableFromTitle(title),
      rows: frequencyRows,
      scope: "official_aggregate",
    });
    index = cursor + 1;
  }

  return sections;
}

function parseDescriptives(rows: RowObject[]): OfficialDescriptiveRow[] {
  return rows
    .map((row) => ({
      variable: normalizeText(row.Variable),
      n: mustNumber(row.n),
      mean: asNumber(row.media),
      median: asNumber(row.mediana),
      mode: asNumber(row.moda),
      min: asNumber(row.min),
      q1: asNumber(row.q1),
      q3: asNumber(row.q3),
      max: asNumber(row.max),
      range: asNumber(row.rango),
      variance: asNumber(row.varianza),
      standardDeviation: asNumber(row.desv_est),
      coefficientOfVariation: asNumber(row.cv),
      skewness: asNumber(row.sesgo),
      kurtosis: asNumber(row.curtosis),
      source: normalizeText(row["Fuente de cálculo"]),
    }))
    .filter((row) => row.variable.length > 0);
}

function parseGroupSections(rows: SheetRows, metric: OfficialGroupSection["metric"]): OfficialGroupSection[] {
  const sections: OfficialGroupSection[] = [];
  let index = 0;

  while (index < rows.length) {
    const title = normalizeText(rows[index]?.[0]);
    const header = rows[index + 1] ?? [];
    const categoryHeader = normalizeText(header[0]);
    const hasHeader = categoryHeader.length > 0 && normalizeKey(header[1]) === "n";
    if (!title || !hasHeader) {
      index += 1;
      continue;
    }

    const headerIndex = new Map(header.map((value, headerIndex) => [normalizeKey(value), headerIndex]));
    const getAt = (row: unknown[], name: string) => {
      const position = headerIndex.get(normalizeKey(name));
      return position === undefined ? null : asNumber(row[position]);
    };
    const groupRows: OfficialGroupRow[] = [];
    let cursor = index + 2;
    while (cursor < rows.length && nonEmpty(rows[cursor]?.[0])) {
      const row = rows[cursor];
      groupRows.push({
        category: normalizeText(row[0]),
        n: getAt(row, "n") ?? 0,
        mean: getAt(row, "media"),
        median: getAt(row, "mediana"),
        q1: getAt(row, "q1"),
        q3: getAt(row, "q3"),
        standardDeviation: getAt(row, "desv"),
      });
      cursor += 1;
    }

    sections.push({
      title,
      variable: categoryHeader,
      metric,
      rows: groupRows,
      scope: "official_aggregate",
    });
    index = cursor + 1;
  }

  return sections;
}

function parseRegression(rows: SheetRows): OfficialRegressionSummary {
  const matrixHeader = (rows[1] ?? []).map(normalizeText);
  const correlationMatrix = rows.slice(2, 5).map((row) => {
    const record: Record<string, string | number> = { variable: normalizeText(row[0]) };
    matrixHeader.slice(1, 4).forEach((header, index) => {
      record[header] = mustNumber(row[index + 1]);
    });
    return record;
  });

  const details = rows
    .slice(8)
    .filter((row) => nonEmpty(row[0]))
    .map((row) => ({
      element: normalizeText(row[0]),
      value: asNumber(row[1]) ?? normalizeText(row[1]),
      formula: normalizeText(row[2]),
    }));

  const byElement = new Map(details.map((item) => [normalizeKey(item.element), item.value]));
  const get = (name: string) => {
    const value = byElement.get(normalizeKey(name));
    return typeof value === "number" ? value : 0;
  };
  const getMaybe = (name: string) => {
    const value = byElement.get(normalizeKey(name));
    return typeof value === "number" ? value : null;
  };
  const equationValue = byElement.get(normalizeKey("Modelo lineal"));

  return {
    correlationMatrix,
    n: get("n usado en regresión salario~experiencia"),
    slope: get("Pendiente b"),
    intercept: get("Intercepto a"),
    pearson: get("Coeficiente r"),
    rSquared: get("R cuadrado"),
    equation: typeof equationValue === "string" ? equationValue : "Salario = a + b*(experiencia)",
    logIntercept: getMaybe("Intercepto log"),
    logSlope: getMaybe("Pendiente log"),
    logRSquared: getMaybe("R cuadrado log"),
    details,
    scope: "official_aggregate",
  };
}

function parseProbabilities(rows: RowObject[]) {
  return rows
    .map((row) => {
      const event = normalizeText(row.Evento);
      if (!event) return null;
      return buildProbabilityRow({
        event,
        numerator: mustNumber(row.Numerador),
        denominator: mustNumber(row.Denominador),
        workbookProbability: asNumber(row.Probabilidad),
        workbookPercentage: asNumber(row.Porcentaje),
        formula: normalizeText(row["Fórmula"]),
        definition: normalizeText(row["Definición"]),
        excelProbability: asNumber(row["Probabilidad Excel"]),
      });
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
}

function parseSample(workbook: XLSX.WorkBook) {
  const rawRows = sheetObjects(workbook, DATA_SOURCE.activeSheet);
  if (!rawRows.length) throw new Error(`La hoja "${DATA_SOURCE.activeSheet}" no contiene filas.`);
  const headers = Object.keys(rawRows[0] ?? {});
  const columns = resolveSampleColumns(headers);
  const missing = missingSampleColumns(columns);
  if (missing.length) {
    throw new Error(`Faltan columnas requeridas en ${DATA_SOURCE.activeSheet}: ${missing.map((label) => `"${label}"`).join(", ")}.`);
  }
  const rows = rawRows.map((row, index) => normalizeDeveloperRow(row, columns, index));
  return rows;
}

function fileNameFromUrl(fileUrl: string): string {
  try {
    const url = new URL(fileUrl, window.location.origin);
    return decodeURIComponent(url.pathname.split("/").pop() ?? "Excel");
  } catch {
    return fileUrl.split("/").pop() ?? "Excel";
  }
}

export function parseWorkbook(buffer: ArrayBuffer, sourceName: string, sourceType: DataSourceType): WorkbookLoadResult {
  const workbook = XLSX.read(buffer, { type: "array" });
  validateSheets(workbook);

  const sampleRows = parseSample(workbook);
  const official: OfficialWorkbookData = {
    metadata: parseMetadata(sheetRows(workbook, "Portada")),
    dictionary: parseDictionary(sheetObjects(workbook, "Diccionario")),
    counts: parseCounts(sheetObjects(workbook, "Conteos_base")),
    frequencies: parseFrequencySections(sheetRows(workbook, "Frecuencias")),
    descriptives: parseDescriptives(sheetObjects(workbook, "Descriptiva")),
    salaryGroups: parseGroupSections(sheetRows(workbook, "Grupos_salario"), "salary"),
    satisfactionGroups: parseGroupSections(sheetRows(workbook, "Satisfaccion"), "satisfaction"),
    regressionSummary: parseRegression(sheetRows(workbook, "Correl_Regresion")),
    probabilities: parseProbabilities(sheetObjects(workbook, "Probabilidades")),
    chartData: parseGroupSections(sheetRows(workbook, "Datos_graficas"), "chart"),
  };

  const rowWarnings = sampleRows.flatMap((row) => row.warnings);
  const probabilityWarnings = official.probabilities.flatMap((row) => (row.warning ? [`${row.event}: ${row.warning}`] : []));

  return {
    cleanRows: sampleRows,
    sampleRows,
    official,
    warnings: [...rowWarnings, ...probabilityWarnings],
    sourceName,
    sourceType,
    referenceSourceName: sourceName,
    referenceSourceType: sourceType === "uploaded" ? "uploaded" : "official",
    sheetName: DATA_SOURCE.activeSheet,
    loadedAt: new Date().toISOString(),
  };
}

export async function loadWorkbookFromUrl(fileUrl = DATA_FILE): Promise<WorkbookLoadResult> {
  const response = await fetch(encodeURI(fileUrl));
  if (!response.ok) throw new Error(`No se pudo cargar el workbook de referencia desde ${fileUrl}.`);
  const buffer = await response.arrayBuffer();
  return parseWorkbook(buffer, fileNameFromUrl(fileUrl), "official");
}

export async function loadWorkbookFromFile(file: File): Promise<WorkbookLoadResult> {
  const buffer = await file.arrayBuffer();
  return parseWorkbook(buffer, file.name, "uploaded");
}
