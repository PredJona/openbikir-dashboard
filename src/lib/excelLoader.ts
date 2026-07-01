import type { DataSourceType, WorkbookLoadResult } from "../types/developer";
import { DATA_FILE } from "./developerVariables";
import { loadWorkbookFromFile, loadWorkbookFromUrl, parseWorkbook } from "./workbookLoader";

export function parseSurveyWorkbook(buffer: ArrayBuffer, sourceName: string, sourceType: DataSourceType): WorkbookLoadResult {
  return parseWorkbook(buffer, sourceName, sourceType);
}

export async function loadSurveyWorkbookFromUrl(fileUrl = DATA_FILE): Promise<WorkbookLoadResult> {
  return loadWorkbookFromUrl(fileUrl);
}

export async function loadSurveyWorkbookFromFile(file: File): Promise<WorkbookLoadResult> {
  return loadWorkbookFromFile(file);
}

export async function loadSurveyWorkbook(fileUrl = DATA_FILE): Promise<WorkbookLoadResult> {
  return loadWorkbookFromUrl(fileUrl);
}
