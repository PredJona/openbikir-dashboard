import type { NumericField, SurveyResponse, SurveyVariableId, VariableDefinition } from "../types/survey";

export const DATA_FILE = "/data/OpenBiKir/openbikir-encuesta.xlsx";

export const SOURCE_FILES = [
  "openbikir-encuesta.xlsx",
  "Recolección y Organización de Datos.xlsx",
  "Medidas Descriptivas.xlsx",
  "Ficha_Tecnica_Proyecto_Estadistica_Aplicada-2026 (2).docx",
  "Presentacion Encuesta Estadistica.pdf",
];

export const RAW_COLUMNS = {
  timestamp: "Marca temporal",
  age: "Edad",
  sex: "Sexo",
  shift: "Turno en que estudias",
  sleepHours: "¿Cuántas horas duermes en promedio por noche?",
  aiFrequency: "¿Con qué frecuencia usas herramientas de inteligencia artificial para estudiar?",
  aiTool: "¿Qué herramienta de inteligencia artificial usas con mayor frecuencia?",
  studyHours: "¿Cuántas horas estudias fuera del aula a la semana?",
  caffeine: "¿Cuántas bebidas con cafeína consumes al día?",
  academicIndex: "¿Cuál es tu promedio académico actual?",
  academicPerformance: "¿Cómo consideras tu rendimiento académico actual?",
  sleepAffects: "¿Consideras que dormir poco afecta tu rendimiento académico?",
  influentialFactor: "¿Cuál de estos factores consideras que influye más en tu rendimiento académico?",
} as const;

const commonCharts = ["bar", "pie", "pareto", "pictogram"] as const;

export const VARIABLES: VariableDefinition[] = [
  {
    id: "age",
    label: "Edad",
    shortLabel: "Edad",
    sourceColumn: RAW_COLUMNS.age,
    kind: "quantitative",
    valueField: "age",
    recommendedCharts: ["bar", "histogram", "polygon", "ogive", "stemLeaf", "point", "box"],
  },
  {
    id: "sex",
    label: "Sexo",
    shortLabel: "Sexo",
    sourceColumn: RAW_COLUMNS.sex,
    kind: "nominal",
    recommendedCharts: [...commonCharts],
  },
  {
    id: "shift",
    label: "Turno en que estudias",
    shortLabel: "Turno",
    sourceColumn: RAW_COLUMNS.shift,
    kind: "nominal",
    recommendedCharts: [...commonCharts],
  },
  {
    id: "sleepHours",
    label: "Horas de sueño",
    shortLabel: "Sueño",
    sourceColumn: RAW_COLUMNS.sleepHours,
    kind: "ordinal",
    valueField: "sleepHoursValue",
    order: ["Menos de 5 horas", "5 a 6 horas", "7 a 8 horas", "Más de 8 horas"],
    recommendedCharts: ["bar", "histogram", "polygon", "ogive", "point", "box"],
  },
  {
    id: "aiFrequency",
    label: "Uso de IA",
    shortLabel: "Uso IA",
    sourceColumn: RAW_COLUMNS.aiFrequency,
    kind: "ordinal",
    valueField: "aiFrequencyValue",
    order: ["Nunca", "Rara vez", "A veces", "Frecuentemente", "Siempre"],
    recommendedCharts: ["bar", "pie", "pareto", "ogive", "point"],
  },
  {
    id: "aiTool",
    label: "IA más utilizada",
    shortLabel: "IA usada",
    sourceColumn: RAW_COLUMNS.aiTool,
    kind: "nominal",
    recommendedCharts: [...commonCharts],
  },
  {
    id: "studyHours",
    label: "Horas de estudio",
    shortLabel: "Estudio",
    sourceColumn: RAW_COLUMNS.studyHours,
    kind: "ordinal",
    valueField: "studyHoursValue",
    order: ["Menos de 2 horas", "2 a 4 horas", "5 a 7 horas", "8 horas o más"],
    recommendedCharts: ["bar", "histogram", "polygon", "ogive", "point", "box"],
  },
  {
    id: "caffeine",
    label: "Consumo de cafeína",
    shortLabel: "Cafeína",
    sourceColumn: RAW_COLUMNS.caffeine,
    kind: "ordinal",
    valueField: "caffeineValue",
    order: ["Ninguna", "1", "2", "3 o más"],
    recommendedCharts: ["bar", "pie", "histogram", "polygon", "ogive", "point", "box"],
  },
  {
    id: "academicIndex",
    label: "Índice académico",
    shortLabel: "Índice",
    sourceColumn: RAW_COLUMNS.academicIndex,
    kind: "ordinal",
    valueField: "academicIndexValue",
    order: ["Menos de 1.50", "1.50 a 1.99", "2.00 a 2.49", "2.50 a 3.00"],
    recommendedCharts: ["bar", "histogram", "polygon", "ogive", "point", "box"],
  },
  {
    id: "academicPerformance",
    label: "Rendimiento académico",
    shortLabel: "Rendimiento",
    sourceColumn: RAW_COLUMNS.academicPerformance,
    kind: "ordinal",
    valueField: "academicPerformanceValue",
    order: ["Bajo", "Regular", "Bueno", "Muy bueno", "Excelente"],
    recommendedCharts: ["bar", "pie", "pareto", "ogive", "point"],
  },
  {
    id: "sleepAffects",
    label: "Dormir poco afecta",
    shortLabel: "Dormir poco",
    sourceColumn: RAW_COLUMNS.sleepAffects,
    kind: "ordinal",
    valueField: "sleepAffectsValue",
    order: ["No", "A veces", "Sí"],
    recommendedCharts: ["bar", "pie", "pareto", "ogive", "point"],
  },
  {
    id: "influentialFactor",
    label: "Factor influyente",
    shortLabel: "Factor",
    sourceColumn: RAW_COLUMNS.influentialFactor,
    kind: "nominal",
    recommendedCharts: [...commonCharts],
  },
];

export const VARIABLE_BY_ID = Object.fromEntries(VARIABLES.map((item) => [item.id, item])) as Record<
  SurveyVariableId,
  VariableDefinition
>;

export const NUMERIC_LABELS: Record<NumericField, string> = {
  age: "Edad",
  sleepHoursValue: "Horas de sueño",
  aiFrequencyValue: "Uso de IA",
  studyHoursValue: "Horas de estudio",
  caffeineValue: "Cafeína diaria",
  academicIndexValue: "Índice académico",
  academicPerformanceValue: "Rendimiento académico",
  sleepAffectsValue: "Dormir poco afecta",
};

export const VALUE_ENCODINGS: Partial<Record<NumericField, Record<string, number>>> = {
  sleepHoursValue: {
    "Menos de 5 horas": 4.5,
    "5 a 6 horas": 5.5,
    "7 a 8 horas": 7.5,
    "Más de 8 horas": 8.5,
  },
  aiFrequencyValue: {
    Nunca: 0,
    "Rara vez": 1,
    "A veces": 2,
    Frecuentemente: 3,
    Siempre: 4,
  },
  studyHoursValue: {
    "Menos de 2 horas": 1,
    "2 a 4 horas": 3,
    "5 a 7 horas": 6,
    "8 horas o más": 8,
  },
  caffeineValue: {
    Ninguna: 0,
    "0": 0,
    "1": 1,
    "2": 2,
    "3 o más": 3,
  },
  academicIndexValue: {
    "Menos de 1.50": 1.25,
    "1.50 a 1.99": 1.75,
    "2.00 a 2.49": 2.25,
    "2.50 a 3.00": 2.75,
  },
  academicPerformanceValue: {
    Bajo: 1,
    Regular: 2,
    Bueno: 3,
    "Muy bueno": 4,
    Excelente: 5,
  },
  sleepAffectsValue: {
    No: 0,
    "A veces": 1,
    Sí: 2,
    Si: 2,
  },
};

function repairMojibake(value: string): string {
  if (!/[ÃÂ]/.test(value)) return value;
  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return value;
  }
}

export function normalizeText(value: unknown): string {
  const cleaned = String(value ?? "")
    .replace(/\uFFFD/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return repairMojibake(cleaned).replace(/\s+/g, " ").trim();
}

export function normalizeKey(value: unknown): string {
  return normalizeText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[¿?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getVariableValue(row: SurveyResponse, variableId: SurveyVariableId): string {
  return String(row[variableId] ?? "");
}
