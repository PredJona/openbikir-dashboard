import type {
  DeveloperNumericField,
  DeveloperResponse,
  DeveloperVariableId,
  VariableDefinition,
} from "../types/developer";

export const CLEAN_JSON_FILE = "/data/stackoverflow/stackoverflow_clean.json";
export const CLEAN_CSV_FILE = "/data/stackoverflow/stackoverflow_clean.csv";
export const REFERENCE_WORKBOOK_FILE = "/data/stackoverflow/Excel datos de semestral esatdistik.xlsx";
export const DATA_FILE = REFERENCE_WORKBOOK_FILE;

export const SOURCE_FILES = ["stackoverflow_clean.json", "stackoverflow_clean.csv", "Excel datos de semestral esatdistik.xlsx"];

export const REQUIRED_SHEETS = [
  "Portada",
  "Diccionario",
  "Conteos_base",
  "Frecuencias",
  "Descriptiva",
  "Grupos_salario",
  "Satisfaccion",
  "Correl_Regresion",
  "Probabilidades",
  "Datos_graficas",
  "Muestra_limpia_500",
] as const;

export const RAW_COLUMNS = {
  responseId: "ResponseId",
  country: "Country",
  remoteWork: "RemoteWork",
  devType: "DevType",
  industry: "Industry",
  aiSelect: "AISelect",
  yearsCodePro: "YearsCodePro",
  yearsCodeProNum: "YearsCodeProNum",
  convertedCompYearly: "ConvertedCompYearly",
  convertedCompYearlyP99: "ConvertedCompYearlyP99",
  jobSat: "JobSat",
  age: "Age",
} as const;

const categoricalCharts = ["bar", "pie", "pareto"] as const;
const numericCharts = ["histogram", "polygon", "ogive", "point", "box", "scatter"] as const;

export const AGE_ORDER = [
  "Under 18 years old",
  "18-24 years old",
  "25-34 years old",
  "35-44 years old",
  "45-54 years old",
  "55-64 years old",
  "65 years or older",
  "Prefer not to say",
];

export const VARIABLES: VariableDefinition[] = [
  {
    id: "country",
    label: "País",
    shortLabel: "País",
    sourceColumn: RAW_COLUMNS.country,
    kind: "nominal",
    scope: "full_clean_dataset",
    recommendedCharts: [...categoricalCharts],
    description: "País de residencia del desarrollador.",
  },
  {
    id: "remoteWork",
    label: "Modalidad laboral",
    shortLabel: "Modalidad",
    sourceColumn: RAW_COLUMNS.remoteWork,
    kind: "nominal",
    scope: "full_clean_dataset",
    recommendedCharts: [...categoricalCharts],
    description: "Modalidad declarada: remoto, híbrido o presencial.",
  },
  {
    id: "devType",
    label: "Perfil de desarrollador",
    shortLabel: "Perfil",
    sourceColumn: RAW_COLUMNS.devType,
    kind: "nominal",
    scope: "full_clean_dataset",
    recommendedCharts: [...categoricalCharts],
    description: "Tipo de rol o perfil profesional declarado.",
  },
  {
    id: "industry",
    label: "Industria",
    shortLabel: "Industria",
    sourceColumn: RAW_COLUMNS.industry,
    kind: "nominal",
    scope: "full_clean_dataset",
    recommendedCharts: [...categoricalCharts],
    description: "Industria laboral reportada.",
  },
  {
    id: "aiSelect",
    label: "Adopción de IA",
    shortLabel: "IA",
    sourceColumn: RAW_COLUMNS.aiSelect,
    kind: "nominal",
    scope: "full_clean_dataset",
    recommendedCharts: [...categoricalCharts],
    description: "Uso o intención de uso de herramientas de IA.",
  },
  {
    id: "yearsCodeProNum",
    label: "Años de experiencia profesional",
    shortLabel: "Experiencia",
    sourceColumn: RAW_COLUMNS.yearsCodeProNum,
    kind: "quantitative",
    scope: "full_clean_dataset",
    valueField: "yearsCodeProNum",
    recommendedCharts: [...numericCharts],
    description: "YearsCodePro convertido a número.",
  },
  {
    id: "convertedCompYearly",
    label: "Compensación anual USD",
    shortLabel: "Salario",
    sourceColumn: RAW_COLUMNS.convertedCompYearly,
    kind: "quantitative",
    scope: "full_clean_dataset",
    valueField: "convertedCompYearlyP99",
    recommendedCharts: [...numericCharts],
    description: "Compensación anual convertida a USD. Los cálculos principales usan ConvertedCompYearlyP99 para excluir extremos superiores al P99.",
  },
  {
    id: "jobSat",
    label: "Satisfacción laboral",
    shortLabel: "Satisfacción",
    sourceColumn: RAW_COLUMNS.jobSat,
    kind: "quantitative",
    scope: "full_clean_dataset",
    valueField: "jobSat",
    recommendedCharts: ["bar", "histogram", "polygon", "ogive", "point", "box", "scatter"],
    description: "Puntuación de satisfacción laboral entre 0 y 10.",
  },
  {
    id: "age",
    label: "Grupo de edad",
    shortLabel: "Edad",
    sourceColumn: RAW_COLUMNS.age,
    kind: "ordinal",
    scope: "full_clean_dataset",
    order: AGE_ORDER,
    recommendedCharts: ["bar", "pie", "pareto", "ogive"],
    description: "Grupo etario declarado en la encuesta.",
  },
];

export const VARIABLE_BY_ID = Object.fromEntries(VARIABLES.map((item) => [item.id, item])) as Record<
  DeveloperVariableId,
  VariableDefinition
>;

export const NUMERIC_LABELS: Record<DeveloperNumericField, string> = {
  yearsCodeProNum: "Experiencia profesional",
  convertedCompYearly: "Compensación anual USD",
  convertedCompYearlyP99: "Compensación anual USD <= P99",
  jobSat: "Satisfacción laboral",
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

export function getVariableValue(row: DeveloperResponse, variableId: DeveloperVariableId): string {
  const value = row[variableId];
  if (value === null || value === undefined) return "";
  return String(value);
}

export function getNumericValue(row: DeveloperResponse, field: DeveloperNumericField): number | null {
  const value = row[field];
  return Number.isFinite(value) ? value : null;
}
