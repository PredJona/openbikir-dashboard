const CATEGORY_LABELS: Record<string, string> = {
  Remote: "Remoto",
  "Hybrid (some remote, some in-person)": "Hibrido",
  "In-person": "Presencial",
  Yes: "Si",
  No: "No",
  "In progress": "En progreso",
  "Sin dato": "No contestado",
  "United States of America": "USA",
  "United Kingdom of Great Britain and Northern Ireland": "Reino Unido",
  Germany: "Alemania",
  France: "Francia",
  Italy: "Italia",
  Ukraine: "Ucrania",
  Canada: "Canada",
};

export function translateCategory(value: string | null | undefined): string {
  const cleaned = value?.trim() ?? "";
  return CATEGORY_LABELS[cleaned] ?? cleaned;
}

export function translateName<T extends { name: string }>(item: T): T {
  return { ...item, name: translateCategory(item.name) };
}

export function translateCategoryField<T extends { category: string }>(item: T): T {
  return { ...item, category: translateCategory(item.category) };
}
