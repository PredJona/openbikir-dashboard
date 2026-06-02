export type VariableKind = "nominal" | "ordinal" | "quantitative";

export type SurveyVariableId =
  | "age"
  | "sex"
  | "shift"
  | "sleepHours"
  | "aiFrequency"
  | "aiTool"
  | "studyHours"
  | "caffeine"
  | "academicIndex"
  | "academicPerformance"
  | "sleepAffects"
  | "influentialFactor";

export type NumericField =
  | "age"
  | "sleepHoursValue"
  | "aiFrequencyValue"
  | "studyHoursValue"
  | "caffeineValue"
  | "academicIndexValue"
  | "academicPerformanceValue"
  | "sleepAffectsValue";

export interface SurveyResponse {
  id: number;
  timestamp: string;
  age: number | null;
  ageRaw: string;
  sex: string;
  shift: string;
  sleepHours: string;
  sleepHoursValue: number | null;
  aiFrequency: string;
  aiFrequencyValue: number | null;
  aiTool: string;
  studyHours: string;
  studyHoursValue: number | null;
  caffeine: string;
  caffeineValue: number | null;
  academicIndex: string;
  academicIndexValue: number | null;
  academicPerformance: string;
  academicPerformanceValue: number | null;
  sleepAffects: string;
  sleepAffectsValue: number | null;
  influentialFactor: string;
  warnings: string[];
}

export interface VariableDefinition {
  id: SurveyVariableId;
  label: string;
  shortLabel: string;
  sourceColumn: string;
  kind: VariableKind;
  valueField?: NumericField;
  order?: string[];
  recommendedCharts: ChartType[];
}

export type ChartType =
  | "bar"
  | "pie"
  | "pareto"
  | "pictogram"
  | "histogram"
  | "polygon"
  | "ogive"
  | "stemLeaf"
  | "point"
  | "box"
  | "scatter";

export interface FrequencyRow {
  category: string;
  absolute: number;
  relative: number;
  percentage: number;
  cumulativeAbsolute: number;
  cumulativeRelative: number;
  cumulativePercentage: number;
}

export interface DescriptiveMeasure {
  name: string;
  value: string;
  formula: string;
  interpretation: string;
  applies: boolean;
}

export interface RegressionPoint {
  x: number;
  y: number;
  label: string;
}

export interface RegressionDiagnostics {
  residuals: Array<{ index: number; residual: number; fitted: number }>;
  residualSkewness: number | null;
  residualKurtosis: number | null;
  durbinWatson: number | null;
  homoscedasticityNote: string;
  normalityNote: string;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  pearson: number;
  rSquared: number;
  equation: string;
  strength: string;
  conclusion: string;
  points: RegressionPoint[];
  line: RegressionPoint[];
  diagnostics: RegressionDiagnostics;
}

export type DataSourceType = "example" | "uploaded";

export interface LoadResult {
  rows: SurveyResponse[];
  warnings: string[];
  sourceName: string;
  sourceType: DataSourceType;
  sheetName: string;
  loadedAt: string;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  accent: string;
  animations: boolean;
  density: "comfortable" | "compact";
  percentStyle: "decimal" | "percent";
}
