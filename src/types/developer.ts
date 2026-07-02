export type VariableKind = "nominal" | "ordinal" | "quantitative";

export type DataScope = "full_clean_dataset" | "sample_500" | "official_aggregate" | "validated_reference" | "historical_reference";

export type DeveloperVariableId =
  | "country"
  | "remoteWork"
  | "devType"
  | "industry"
  | "aiSelect"
  | "yearsCodeProNum"
  | "convertedCompYearly"
  | "jobSat"
  | "age";

export type DeveloperNumericField = "yearsCodeProNum" | "convertedCompYearly" | "convertedCompYearlyP99" | "jobSat";

export type ChartType =
  | "bar"
  | "pie"
  | "pareto"
  | "histogram"
  | "polygon"
  | "ogive"
  | "point"
  | "box"
  | "scatter";

export interface DeveloperResponse {
  responseId: string;
  country: string;
  remoteWork: string;
  devType: string;
  industry: string;
  aiSelect: string;
  yearsCodePro: string;
  yearsCodeProNum: number | null;
  convertedCompYearly: number | null;
  convertedCompYearlyP99: number | null;
  jobSat: number | null;
  age: string;
  warnings: string[];
}

export interface VariableDefinition {
  id: DeveloperVariableId;
  label: string;
  shortLabel: string;
  sourceColumn: string;
  kind: VariableKind;
  scope: DataScope;
  valueField?: DeveloperNumericField;
  order?: string[];
  recommendedCharts: ChartType[];
  description: string;
}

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

export interface DescriptiveSummary {
  n: number;
  mean: number | null;
  median: number | null;
  mode: number | string | null;
  min: number | null;
  q1: number | null;
  q2: number | null;
  q3: number | null;
  p90: number | null;
  p99: number | null;
  max: number | null;
  range: number | null;
  variance: number | null;
  standardDeviation: number | null;
  coefficientOfVariation: number | null;
  skewness: number | null;
  kurtosis: number | null;
  iqr: number | null;
  lowerFence: number | null;
  upperFence: number | null;
  outlierCount: number;
  gini: number | null;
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
  sampleSize: number;
  scope?: DataScope;
}

export interface WorkbookMetadata {
  title: string;
  source: string;
  notes: string[];
}

export interface DictionaryRow {
  variable: string;
  typeScale: string;
  description: string;
  source: string;
}

export interface OfficialCountRow {
  indicator: string;
  value: number;
  source: string;
}

export interface OfficialFrequencySection {
  title: string;
  variable: string;
  rows: FrequencyRow[];
  scope: DataScope;
}

export interface OfficialDescriptiveRow {
  variable: string;
  n: number;
  mean: number | null;
  median: number | null;
  mode: number | null;
  min: number | null;
  q1: number | null;
  q3: number | null;
  max: number | null;
  range: number | null;
  variance: number | null;
  standardDeviation: number | null;
  coefficientOfVariation: number | null;
  skewness: number | null;
  kurtosis: number | null;
  source: string;
}

export interface OfficialGroupRow {
  category: string;
  n: number;
  mean: number | null;
  median: number | null;
  q1: number | null;
  q3: number | null;
  standardDeviation: number | null;
}

export interface OfficialGroupSection {
  title: string;
  variable: string;
  metric: "salary" | "satisfaction" | "chart";
  rows: OfficialGroupRow[];
  scope: DataScope;
}

export interface OfficialRegressionSummary {
  correlationMatrix: Array<Record<string, string | number>>;
  n: number;
  slope: number;
  intercept: number;
  pearson: number;
  rSquared: number;
  equation: string;
  logIntercept: number | null;
  logSlope: number | null;
  logRSquared: number | null;
  details: Array<{ element: string; value: string | number; formula: string }>;
  scope: DataScope;
}

export interface ReferenceProbabilityRow {
  event: string;
  numerator: number;
  denominator: number;
  probability: number;
  percentage: number;
  formula: string;
  definition: string;
  excelProbability: number | null;
  recalculatedProbability: number;
  recalculatedPercentage: number;
  isValid: boolean;
  warning: string | null;
  scope: DataScope;
}

export interface OfficialWorkbookData {
  metadata: WorkbookMetadata;
  dictionary: DictionaryRow[];
  counts: OfficialCountRow[];
  frequencies: OfficialFrequencySection[];
  descriptives: OfficialDescriptiveRow[];
  salaryGroups: OfficialGroupSection[];
  satisfactionGroups: OfficialGroupSection[];
  regressionSummary: OfficialRegressionSummary;
  probabilities: ReferenceProbabilityRow[];
  chartData: OfficialGroupSection[];
}

export type DataSourceType = "clean_json" | "official" | "uploaded";

export interface WorkbookLoadResult {
  cleanRows: DeveloperResponse[];
  sampleRows: DeveloperResponse[];
  official: OfficialWorkbookData;
  warnings: string[];
  sourceName: string;
  sourceType: DataSourceType;
  referenceSourceName: string;
  referenceSourceType: Extract<DataSourceType, "official" | "uploaded">;
  sheetName: string;
  loadedAt: string;
}

export interface WorkbookSummary {
  officialTotalResponses: number;
  sampleResponses: number;
  variablesAnalyzed: number;
  salaryValidOfficial: number;
  salaryValidSample: number;
  jobSatValidOfficial: number;
  jobSatValidSample: number;
  aiAdoptionPercent: number;
  remoteWorkPercent: number;
  topCountryOfficial: string;
  topCountrySample: string;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  accent: string;
  animations: boolean;
  density: "comfortable" | "compact";
  percentStyle: "decimal" | "percent";
}
