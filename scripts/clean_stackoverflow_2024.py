#!/usr/bin/env python3
"""Reproducible cleaning pipeline for Stack Overflow Developer Survey 2024."""

from __future__ import annotations

import argparse
import csv
import json
import math
import random
import statistics
import sys
import zipfile
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any, Iterable


CORE_COLUMNS = [
    "ResponseId",
    "Country",
    "RemoteWork",
    "DevType",
    "Industry",
    "AISelect",
    "YearsCodePro",
    "YearsCodeProNum",
    "ConvertedCompYearly",
    "HasValidSalary",
    "ConvertedCompYearlyP99",
    "JobSat",
    "HasValidJobSat",
    "Age",
]

RAW_REQUIRED_COLUMNS = [
    "ResponseId",
    "Country",
    "RemoteWork",
    "DevType",
    "Industry",
    "AISelect",
    "YearsCodePro",
    "ConvertedCompYearly",
    "JobSat",
    "Age",
]

CREATED_COLUMNS = [
    "YearsCodeProNum",
    "HasValidSalary",
    "ConvertedCompYearlyP99",
    "HasValidJobSat",
]

NULL_TOKENS = {
    "",
    "na",
    "n/a",
    "none",
    "null",
    "nan",
    "not applicable",
    "not available",
}

EVENT_DEFINITION = "A: usa IA; B: remoto; C: JobSat>=8; D: salario>P75 salarial P99; E: experiencia>10"


@dataclass
class CleanResult:
    rows: list[dict[str, Any]]
    schema_rows: list[dict[str, Any]]
    source_headers: list[str]
    salary_p99: float | None
    salary_q3_p99: float | None
    warnings: list[str]


def normalize_text(value: Any) -> str | None:
    if value is None:
        return None
    text = str(value).replace("\ufeff", "").strip()
    if text.lower() in NULL_TOKENS:
        return None
    return " ".join(text.split())


def parse_number(value: Any) -> float | None:
    text = normalize_text(value)
    if text is None:
        return None
    try:
        parsed = float(text.replace(",", ""))
    except ValueError:
        return None
    if not math.isfinite(parsed):
        return None
    return parsed


def parse_years_code_pro(value: Any) -> float | None:
    text = normalize_text(value)
    if text is None:
        return None
    if text == "Less than 1 year":
        return 0.5
    if text == "More than 50 years":
        return 51.0
    return parse_number(text)


def quantile(values: list[float], q: float) -> float | None:
    clean = sorted(v for v in values if isinstance(v, (int, float)) and math.isfinite(v))
    if not clean or q < 0 or q > 1:
        return None
    position = (len(clean) - 1) * q
    lower = math.floor(position)
    upper = math.ceil(position)
    if lower == upper:
        return clean[lower]
    return clean[lower] + (clean[upper] - clean[lower]) * (position - lower)


def mode_value(values: list[float]) -> float | None:
    if not values:
        return None
    counts = Counter(values)
    return counts.most_common(1)[0][0]


def mean(values: list[float]) -> float | None:
    return sum(values) / len(values) if values else None


def variance(values: list[float]) -> float | None:
    if len(values) < 2:
        return None
    avg = mean(values)
    assert avg is not None
    return sum((value - avg) ** 2 for value in values) / (len(values) - 1)


def stdev(values: list[float]) -> float | None:
    var = variance(values)
    return math.sqrt(var) if var is not None else None


def skewness(values: list[float]) -> float | None:
    if len(values) < 3:
        return None
    avg = mean(values)
    sd = statistics.pstdev(values)
    if avg is None or sd == 0:
        return None
    return sum(((value - avg) / sd) ** 3 for value in values) / len(values)


def kurtosis(values: list[float]) -> float | None:
    if len(values) < 4:
        return None
    avg = mean(values)
    sd = statistics.pstdev(values)
    if avg is None or sd == 0:
        return None
    return sum(((value - avg) / sd) ** 4 for value in values) / len(values) - 3


def descriptive_row(variable: str, values: list[float], source: str) -> dict[str, Any]:
    clean = sorted(v for v in values if v is not None and math.isfinite(v))
    avg = mean(clean)
    sd = stdev(clean)
    return {
        "Variable": variable,
        "n": len(clean),
        "media": avg,
        "mediana": quantile(clean, 0.5),
        "moda": mode_value(clean),
        "min": clean[0] if clean else None,
        "q1": quantile(clean, 0.25),
        "q3": quantile(clean, 0.75),
        "max": clean[-1] if clean else None,
        "rango": (clean[-1] - clean[0]) if clean else None,
        "varianza": variance(clean),
        "desv_est": sd,
        "cv": (sd / abs(avg)) if sd is not None and avg not in (None, 0) else None,
        "sesgo": skewness(clean),
        "curtosis": kurtosis(clean),
        "Fuente de cálculo": source,
    }


def frequency_rows(rows: list[dict[str, Any]], column: str, top_n: int | None = None) -> list[dict[str, Any]]:
    total = len(rows)
    counts = Counter(row.get(column) if row.get(column) is not None else "Sin dato" for row in rows)
    items = counts.most_common()
    if top_n is not None and len(items) > top_n:
        head = items[:top_n]
        other_count = sum(count for _, count in items[top_n:])
        items = head + [("Otros", other_count)]
    cumulative = 0
    output = []
    for category, count in items:
        cumulative += count
        relative = count / total if total else 0
        cumulative_relative = cumulative / total if total else 0
        output.append(
            {
                "Categoría": category,
                "Frecuencia": count,
                "Frecuencia relativa": relative,
                "Porcentaje": relative * 100,
                "Frecuencia acumulada": cumulative,
                "Frecuencia relativa acumulada": cumulative_relative,
                "Porcentaje acumulado": cumulative_relative * 100,
            }
        )
    return output


def group_numeric(
    rows: list[dict[str, Any]],
    group_column: str,
    value_column: str,
    min_n: int = 1,
    limit: int | None = None,
) -> list[dict[str, Any]]:
    groups: dict[str, list[float]] = defaultdict(list)
    for row in rows:
        value = row.get(value_column)
        if value is None:
            continue
        category = row.get(group_column) if row.get(group_column) is not None else "Sin dato"
        groups[str(category)].append(float(value))
    output = []
    for category, values in groups.items():
        if len(values) < min_n:
            continue
        output.append(
            {
                group_column: category,
                "n": len(values),
                "media": mean(values),
                "mediana": quantile(values, 0.5),
                "q1": quantile(values, 0.25),
                "q3": quantile(values, 0.75),
                "desv": stdev(values),
            }
        )
    output.sort(key=lambda item: (item["mediana"] is not None, item["mediana"] or 0), reverse=True)
    return output[:limit] if limit is not None else output


def pearson(points: list[tuple[float, float]]) -> float | None:
    if len(points) < 2:
        return None
    xs = [point[0] for point in points]
    ys = [point[1] for point in points]
    avg_x = mean(xs)
    avg_y = mean(ys)
    assert avg_x is not None and avg_y is not None
    numerator = sum((x - avg_x) * (y - avg_y) for x, y in points)
    denominator_x = sum((x - avg_x) ** 2 for x in xs)
    denominator_y = sum((y - avg_y) ** 2 for y in ys)
    denominator = math.sqrt(denominator_x * denominator_y)
    return numerator / denominator if denominator else None


def regression(points: list[tuple[float, float]]) -> dict[str, Any]:
    if len(points) < 2:
        return {
            "n": len(points),
            "slope": None,
            "intercept": None,
            "pearson": None,
            "rSquared": None,
            "sumX": None,
            "sumY": None,
            "sumXY": None,
            "sumX2": None,
            "equation": "No hay datos suficientes",
        }
    xs = [point[0] for point in points]
    ys = [point[1] for point in points]
    avg_x = mean(xs)
    avg_y = mean(ys)
    assert avg_x is not None and avg_y is not None
    numerator = sum((x - avg_x) * (y - avg_y) for x, y in points)
    denominator = sum((x - avg_x) ** 2 for x in xs)
    slope = numerator / denominator if denominator else 0
    intercept = avg_y - slope * avg_x
    r = pearson(points)
    r2 = r * r if r is not None else None
    return {
        "n": len(points),
        "slope": slope,
        "intercept": intercept,
        "pearson": r,
        "rSquared": r2,
        "sumX": sum(xs),
        "sumY": sum(ys),
        "sumXY": sum(x * y for x, y in points),
        "sumX2": sum(x * x for x in xs),
        "equation": f"Salario = {intercept:,.2f} + {slope:,.2f}*(experiencia)",
    }


def probability_row(event: str, numerator: int, denominator: int) -> dict[str, Any]:
    probability = numerator / denominator if denominator else None
    return {
        "Evento": event,
        "Numerador": numerator,
        "Denominador": denominator,
        "Probabilidad": probability,
        "Porcentaje": probability * 100 if probability is not None else None,
        "Fórmula": "Probabilidad = Numerador / Denominador",
        "Definición": EVENT_DEFINITION,
        "Es válida": probability is not None and 0 <= probability <= 1,
    }


def read_schema(zip_file: zipfile.ZipFile) -> list[dict[str, Any]]:
    if "survey_results_schema.csv" not in zip_file.namelist():
        return []
    with zip_file.open("survey_results_schema.csv") as raw:
        text = (line.decode("utf-8-sig") for line in raw)
        return list(csv.DictReader(text))


def clean_from_zip(input_zip: Path) -> CleanResult:
    warnings: list[str] = []
    with zipfile.ZipFile(input_zip) as zip_file:
        if "survey_results_public.csv" not in zip_file.namelist():
            raise FileNotFoundError("survey_results_public.csv no existe dentro del ZIP.")
        schema_rows = read_schema(zip_file)
        with zip_file.open("survey_results_public.csv") as raw:
            text = (line.decode("utf-8-sig") for line in raw)
            reader = csv.DictReader(text)
            headers = reader.fieldnames or []
            missing = [column for column in RAW_REQUIRED_COLUMNS if column not in headers]
            if missing:
                raise ValueError(f"Faltan columnas requeridas: {', '.join(missing)}")

            first_pass_rows = []
            valid_salaries = []
            for source_row in reader:
                salary = parse_number(source_row.get("ConvertedCompYearly"))
                valid_salary = salary is not None and salary > 0
                if valid_salary:
                    valid_salaries.append(float(salary))
                years_num = parse_years_code_pro(source_row.get("YearsCodePro"))
                job_sat = parse_number(source_row.get("JobSat"))
                valid_job_sat = job_sat is not None and 0 <= job_sat <= 10
                clean_row = {
                    "ResponseId": normalize_text(source_row.get("ResponseId")),
                    "Country": normalize_text(source_row.get("Country")),
                    "RemoteWork": normalize_text(source_row.get("RemoteWork")),
                    "DevType": normalize_text(source_row.get("DevType")),
                    "Industry": normalize_text(source_row.get("Industry")),
                    "AISelect": normalize_text(source_row.get("AISelect")),
                    "YearsCodePro": normalize_text(source_row.get("YearsCodePro")),
                    "YearsCodeProNum": years_num if years_num is not None and 0 <= years_num <= 60 else None,
                    "ConvertedCompYearly": float(salary) if valid_salary else None,
                    "HasValidSalary": bool(valid_salary),
                    "ConvertedCompYearlyP99": None,
                    "JobSat": float(job_sat) if valid_job_sat else None,
                    "HasValidJobSat": bool(valid_job_sat),
                    "Age": normalize_text(source_row.get("Age")),
                }
                first_pass_rows.append(clean_row)

    salary_p99 = quantile(valid_salaries, 0.99)
    for row in first_pass_rows:
        salary = row["ConvertedCompYearly"]
        row["ConvertedCompYearlyP99"] = salary if salary is not None and salary_p99 is not None and salary <= salary_p99 else None

    p99_salaries = [row["ConvertedCompYearlyP99"] for row in first_pass_rows if row["ConvertedCompYearlyP99"] is not None]
    salary_q3_p99 = quantile(p99_salaries, 0.75)
    return CleanResult(first_pass_rows, schema_rows, headers, salary_p99, salary_q3_p99, warnings)


def build_aggregates(result: CleanResult, country_min_n: int, industry_min_n: int) -> dict[str, Any]:
    rows = result.rows
    total = len(rows)
    salary_values = [row["ConvertedCompYearly"] for row in rows if row["ConvertedCompYearly"] is not None]
    salary_p99_values = [row["ConvertedCompYearlyP99"] for row in rows if row["ConvertedCompYearlyP99"] is not None]
    years_values = [row["YearsCodeProNum"] for row in rows if row["YearsCodeProNum"] is not None]
    jobsat_values = [row["JobSat"] for row in rows if row["JobSat"] is not None]
    regression_points = [
        (row["YearsCodeProNum"], row["ConvertedCompYearlyP99"])
        for row in rows
        if row["YearsCodeProNum"] is not None and row["ConvertedCompYearlyP99"] is not None
    ]
    reg = regression(regression_points)
    salary_q3 = result.salary_q3_p99

    def valid_count(column: str) -> int:
        return sum(1 for row in rows if row.get(column) is not None)

    counts = [
        {"Indicador": "Total respuestas", "Valor": total, "Procedencia": "Conteo directo del CSV crudo"},
        {"Indicador": "Respuestas con país", "Valor": valid_count("Country"), "Procedencia": "Country no vacío"},
        {"Indicador": "Respuestas con modalidad laboral", "Valor": valid_count("RemoteWork"), "Procedencia": "RemoteWork no vacío"},
        {"Indicador": "Respuestas con selección de IA", "Valor": valid_count("AISelect"), "Procedencia": "AISelect no vacío"},
        {"Indicador": "Respuestas con salario anual válido", "Valor": len(salary_values), "Procedencia": "ConvertedCompYearly > 0"},
        {"Indicador": "Respuestas con salario <= percentil 99", "Valor": len(salary_p99_values), "Procedencia": "ConvertedCompYearlyP99 no vacío"},
        {"Indicador": "Respuestas con satisfacción laboral", "Valor": len(jobsat_values), "Procedencia": "JobSat entre 0 y 10"},
        {"Indicador": "Respuestas con salario y experiencia válidos", "Valor": len(regression_points), "Procedencia": "ConvertedCompYearlyP99 y YearsCodeProNum válidos"},
        {
            "Indicador": "Respuestas con salario y satisfacción válidos",
            "Valor": sum(1 for row in rows if row["ConvertedCompYearlyP99"] is not None and row["JobSat"] is not None),
            "Procedencia": "ConvertedCompYearlyP99 y JobSat válidos",
        },
    ]

    frequencies = {
        "Country": frequency_rows(rows, "Country", top_n=10),
        "RemoteWork": frequency_rows(rows, "RemoteWork"),
        "AISelect": frequency_rows(rows, "AISelect"),
        "Age": frequency_rows(rows, "Age"),
    }
    descriptives = [
        descriptive_row("ConvertedCompYearlyP99", salary_p99_values, "ConvertedCompYearly válido, >0 y <= P99"),
        descriptive_row("YearsCodeProNum", years_values, "YearsCodePro convertido a número, no vacío"),
        descriptive_row("JobSat", jobsat_values, "JobSat no vacío y entre 0 y 10"),
    ]
    salary_groups = {
        "RemoteWork": group_numeric(rows, "RemoteWork", "ConvertedCompYearlyP99"),
        "AISelect": group_numeric(rows, "AISelect", "ConvertedCompYearlyP99"),
        "Country": group_numeric(rows, "Country", "ConvertedCompYearlyP99", min_n=country_min_n, limit=12),
        "Industry": group_numeric(rows, "Industry", "ConvertedCompYearlyP99", min_n=industry_min_n, limit=12),
    }
    satisfaction_groups = {
        "RemoteWork": group_numeric(rows, "RemoteWork", "JobSat"),
        "AISelect": group_numeric(rows, "AISelect", "JobSat"),
    }

    a = [row for row in rows if row["AISelect"] == "Yes"]
    b = [row for row in rows if row["RemoteWork"] == "Remote"]
    c = [row for row in rows if row["JobSat"] is not None and row["JobSat"] >= 8]
    d = [row for row in rows if salary_q3 is not None and row["ConvertedCompYearlyP99"] is not None and row["ConvertedCompYearlyP99"] > salary_q3]
    e = [row for row in rows if row["YearsCodeProNum"] is not None and row["YearsCodeProNum"] > 10]
    set_a = {row["ResponseId"] for row in a}
    set_b = {row["ResponseId"] for row in b}
    set_c = {row["ResponseId"] for row in c}
    set_d = {row["ResponseId"] for row in d}
    set_e = {row["ResponseId"] for row in e}
    probabilities = [
        probability_row("P(A)", len(set_a), total),
        probability_row("P(B)", len(set_b), total),
        probability_row("P(C)", len(set_c), total),
        probability_row("P(D)", len(set_d), total),
        probability_row("P(E)", len(set_e), total),
        probability_row("P(A ∩ B)", len(set_a & set_b), total),
        probability_row("P(A ∩ C)", len(set_a & set_c), total),
        probability_row("P(B ∩ D)", len(set_b & set_d), total),
        probability_row("P(D | B)", len(set_d & set_b), len(set_b)),
        probability_row("P(C | A)", len(set_c & set_a), len(set_a)),
        probability_row("P(D | E)", len(set_d & set_e), len(set_e)),
        probability_row("P(A | B)", len(set_a & set_b), len(set_b)),
    ]

    return {
        "metadata": {
            "generatedAt": datetime.now().isoformat(timespec="seconds"),
            "source": "Stack Overflow Developer Survey 2024",
            "salaryP99": result.salary_p99,
            "salaryQ3P99": result.salary_q3_p99,
            "countryMinN": country_min_n,
            "industryMinN": industry_min_n,
        },
        "counts": counts,
        "frequencies": frequencies,
        "descriptives": descriptives,
        "salaryGroups": salary_groups,
        "satisfactionGroups": satisfaction_groups,
        "regression": reg,
        "probabilities": probabilities,
    }


def csv_value(value: Any) -> Any:
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    return value


def write_csv(path: Path, rows: list[dict[str, Any]], columns: list[str]) -> None:
    with path.open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns)
        writer.writeheader()
        for row in rows:
            writer.writerow({column: csv_value(row.get(column)) for column in columns})


def write_json(path: Path, payload: Any) -> None:
    with path.open("w", encoding="utf-8") as file:
        json.dump(payload, file, ensure_ascii=False, indent=2)


def schema_dictionary(schema_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_name = {row.get("qname"): row for row in schema_rows}
    output = []
    descriptions = {
        "ResponseId": ("Identificador", "Identificador único de respuesta", "CSV original"),
        "ConvertedCompYearly": ("Cuantitativa continua de razón", "Compensación anual convertida a USD", "CSV original"),
        "ConvertedCompYearlyP99": ("Cuantitativa continua de razón", "Salario conservado si <= P99", "Derivada"),
        "YearsCodeProNum": ("Cuantitativa de razón", "Años de experiencia profesional convertido a número", "Derivada"),
        "HasValidSalary": ("Booleana", "Marca salario positivo válido", "Derivada"),
        "HasValidJobSat": ("Booleana", "Marca JobSat válido de 0 a 10", "Derivada"),
    }
    for column in CORE_COLUMNS:
        schema = by_name.get(column)
        if schema:
            output.append(
                {
                    "Variable": column,
                    "Tipo/Escala": schema.get("type") or "",
                    "Descripción": schema.get("question") or "",
                    "Procedencia": "survey_results_schema.csv",
                }
            )
        else:
            type_scale, description, source = descriptions.get(column, ("", "", ""))
            output.append({"Variable": column, "Tipo/Escala": type_scale, "Descripción": description, "Procedencia": source})
    return output


def append_table(ws: Any, title: str, rows: list[dict[str, Any]], headers: list[str] | None = None, blank_rows: int = 2) -> None:
    if title:
        ws.append([title])
    if rows:
        selected_headers = headers or list(rows[0].keys())
        ws.append(selected_headers)
        for row in rows:
            ws.append([row.get(header) for header in selected_headers])
    for _ in range(blank_rows):
        ws.append([])


def write_aggregates_xlsx(path: Path, result: CleanResult, aggregates: dict[str, Any], sample_rows: list[dict[str, Any]], source_zip: Path) -> None:
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Alignment, Font, PatternFill
        from openpyxl.utils import get_column_letter
    except ImportError as exc:
        raise RuntimeError("openpyxl no está instalado. Ejecuta: pip install -r requirements.txt") from exc

    wb = Workbook()
    ws = wb.active
    ws.title = "Portada"
    portada = [
        ["UNIVERSIDAD TECNOLÓGICA DE PANAMÁ"],
        ["Facultad de Ingeniería de Sistemas"],
        ["Estadística Aplicada"],
        ["Proyecto semestral - Dataset limpio reproducible"],
        ["Tema: Relación entre experiencia profesional, modalidad laboral, adopción de IA y compensación anual"],
        [f"Fuente: {source_zip}"],
        ["Notas metodológicas"],
        ["1. El CSV original no se modifica; la limpieza se genera por script reproducible."],
        ["2. Salarios vacíos, <=0 o no numéricos se convierten a null."],
        ["3. ConvertedCompYearlyP99 conserva valores <= P99 y deja outliers superiores como null."],
        ["4. Las conclusiones deben interpretarse como asociaciones descriptivas, no causalidad."],
    ]
    for row in portada:
        ws.append(row)

    ws = wb.create_sheet("Diccionario")
    append_table(ws, "", schema_dictionary(result.schema_rows), ["Variable", "Tipo/Escala", "Descripción", "Procedencia"], blank_rows=0)

    ws = wb.create_sheet("Conteos_base")
    append_table(ws, "", aggregates["counts"], ["Indicador", "Valor", "Procedencia"], blank_rows=0)

    ws = wb.create_sheet("Frecuencias")
    titles = {
        "Country": "Frecuencia por país (Top 10 + Otros)",
        "RemoteWork": "Frecuencia por modalidad laboral",
        "AISelect": "Frecuencia por adopción de IA",
        "Age": "Frecuencia por edad",
    }
    for column in ["Country", "RemoteWork", "AISelect", "Age"]:
        append_table(
            ws,
            titles[column],
            aggregates["frequencies"][column],
            ["Categoría", "Frecuencia", "Frecuencia relativa", "Porcentaje"],
        )

    ws = wb.create_sheet("Descriptiva")
    append_table(
        ws,
        "",
        aggregates["descriptives"],
        ["Variable", "n", "media", "mediana", "moda", "min", "q1", "q3", "max", "rango", "varianza", "desv_est", "cv", "sesgo", "curtosis", "Fuente de cálculo"],
        blank_rows=0,
    )

    ws = wb.create_sheet("Grupos_salario")
    salary_titles = {
        "RemoteWork": "Salario por modalidad laboral",
        "AISelect": "Salario por adopción de IA",
        "Country": "Salario por país (n>=mínimo configurable)",
        "Industry": "Salario por industria (n>=mínimo configurable)",
    }
    for column in ["RemoteWork", "AISelect", "Country", "Industry"]:
        append_table(ws, salary_titles[column], aggregates["salaryGroups"][column], [column, "n", "media", "mediana", "q1", "q3", "desv"])

    ws = wb.create_sheet("Satisfaccion")
    satisfaction_titles = {
        "RemoteWork": "Satisfacción por modalidad laboral",
        "AISelect": "Satisfacción por adopción de IA",
    }
    for column in ["RemoteWork", "AISelect"]:
        append_table(ws, satisfaction_titles[column], aggregates["satisfactionGroups"][column], [column, "n", "media", "mediana", "q1", "q3", "desv"])

    ws = wb.create_sheet("Correl_Regresion")
    matrix_variables = ["ConvertedCompYearlyP99", "YearsCodeProNum", "JobSat"]
    ws.append(["Matriz de correlación: salario P99, experiencia, satisfacción"])
    ws.append(["Variable", *matrix_variables])
    value_map = {
        "ConvertedCompYearlyP99": [row["ConvertedCompYearlyP99"] for row in result.rows],
        "YearsCodeProNum": [row["YearsCodeProNum"] for row in result.rows],
        "JobSat": [row["JobSat"] for row in result.rows],
    }
    for left in matrix_variables:
        line = [left]
        for right in matrix_variables:
            points = [(a, b) for a, b in zip(value_map[left], value_map[right]) if a is not None and b is not None]
            line.append(pearson(points))
        ws.append(line)
    ws.append([])
    ws.append([])
    ws.append(["Elemento", "Valor", "De dónde salió / fórmula"])
    reg = aggregates["regression"]
    regression_rows = [
        ("n usado en regresión salario~experiencia", reg["n"], "Filas con ConvertedCompYearlyP99 y YearsCodeProNum válidos"),
        ("Suma X: experiencia", reg["sumX"], "SUM(YearsCodeProNum)"),
        ("Suma Y: salario", reg["sumY"], "SUM(ConvertedCompYearlyP99)"),
        ("Suma XY", reg["sumXY"], "SUMPRODUCT(X,Y)"),
        ("Suma X^2", reg["sumX2"], "SUMSQ(X)"),
        ("Pendiente b", reg["slope"], "b = cov(X,Y)/var(X)"),
        ("Intercepto a", reg["intercept"], "a = media(Y)-b*media(X)"),
        ("Coeficiente r", reg["pearson"], "CORREL(X,Y)"),
        ("R cuadrado", reg["rSquared"], "r^2 para regresión simple"),
        ("Modelo lineal", reg["equation"], "Interpretación descriptiva, no causal"),
    ]
    for row in regression_rows:
        ws.append(list(row))

    ws = wb.create_sheet("Probabilidades")
    append_table(
        ws,
        "",
        aggregates["probabilities"],
        ["Evento", "Numerador", "Denominador", "Probabilidad", "Porcentaje", "Fórmula", "Definición", "Es válida"],
        blank_rows=0,
    )

    ws = wb.create_sheet("Datos_graficas")
    append_table(ws, "Modalidad laboral", aggregates["frequencies"]["RemoteWork"], ["Categoría", "Frecuencia", "Frecuencia relativa", "Porcentaje"])
    append_table(ws, "Adopción IA", aggregates["frequencies"]["AISelect"], ["Categoría", "Frecuencia", "Frecuencia relativa", "Porcentaje"])
    append_table(ws, "Mediana salario remoto", aggregates["salaryGroups"]["RemoteWork"], ["RemoteWork", "n", "mediana"])
    append_table(ws, "Mediana salario país", aggregates["salaryGroups"]["Country"], ["Country", "n", "mediana"])
    append_table(ws, "Satisfacción por modalidad", aggregates["satisfactionGroups"]["RemoteWork"], ["RemoteWork", "n", "media", "mediana"])

    ws = wb.create_sheet("Muestra_limpia_500")
    append_table(ws, "", sample_rows, CORE_COLUMNS, blank_rows=0)

    header_fill = PatternFill("solid", fgColor="E0F2F1")
    title_fill = PatternFill("solid", fgColor="0F766E")
    title_font = Font(color="FFFFFF", bold=True)
    for sheet in wb.worksheets:
        for row in sheet.iter_rows():
            if row[0].value and all(cell.value is None for cell in row[1:]):
                row[0].fill = title_fill
                row[0].font = title_font
            elif any(cell.value is not None for cell in row):
                values = [cell.value for cell in row]
                if any(str(value) in {"Categoría", "Indicador", "Variable", "Evento", "RemoteWork", "AISelect", "Country", "Industry"} for value in values if value is not None):
                    for cell in row:
                        cell.fill = header_fill
                        cell.font = Font(bold=True)
            for cell in row:
                cell.alignment = Alignment(vertical="top", wrap_text=True)
        for column_index in range(1, min(sheet.max_column, 12) + 1):
            sheet.column_dimensions[get_column_letter(column_index)].width = 22
        sheet.freeze_panes = "A2"

    wb.save(path)


def missing_counts(rows: list[dict[str, Any]]) -> dict[str, int]:
    return {column: sum(1 for row in rows if row.get(column) is None) for column in RAW_REQUIRED_COLUMNS}


def duplicate_response_ids(rows: list[dict[str, Any]]) -> tuple[int, int]:
    counts = Counter(row.get("ResponseId") for row in rows if row.get("ResponseId") is not None)
    duplicated_keys = sum(1 for count in counts.values() if count > 1)
    duplicated_rows = sum(count for count in counts.values() if count > 1)
    return duplicated_keys, duplicated_rows


def build_report(source_zip: Path, result: CleanResult, aggregates: dict[str, Any], generated_files: list[str]) -> str:
    rows = result.rows
    duplicated_keys, duplicated_rows = duplicate_response_ids(rows)
    salary_valid = sum(1 for row in rows if row["ConvertedCompYearly"] is not None)
    salary_p99_valid = sum(1 for row in rows if row["ConvertedCompYearlyP99"] is not None)
    job_sat_valid = sum(1 for row in rows if row["JobSat"] is not None)
    years_valid = sum(1 for row in rows if row["YearsCodeProNum"] is not None)
    missing = missing_counts(rows)
    probability_invalid = [row["Evento"] for row in aggregates["probabilities"] if not row["Es válida"]]
    warnings = []
    if duplicated_keys:
        warnings.append(f"Se detectaron {duplicated_keys} ResponseId duplicados ({duplicated_rows} filas).")
    if probability_invalid:
        warnings.append(f"Probabilidades fuera de rango: {', '.join(probability_invalid)}.")
    if not warnings:
        warnings.append("No se detectaron advertencias críticas en las reglas solicitadas.")

    lines = [
        "# Cleaning Report - Stack Overflow Developer Survey 2024",
        "",
        f"- Archivo de entrada: `{source_zip}`",
        f"- Filas originales: `{len(rows):,}`",
        f"- Filas finales: `{len(rows):,}`",
        f"- Columnas fuente detectadas: `{len(result.source_headers)}`",
        f"- Generado: `{datetime.now().isoformat(timespec='seconds')}`",
        "",
        "## Archivos generados",
        "",
        *[f"- `{file}`" for file in generated_files],
        "",
        "## Columnas conservadas",
        "",
        *[f"- `{column}`" for column in CORE_COLUMNS if column not in CREATED_COLUMNS],
        "",
        "## Columnas creadas",
        "",
        *[f"- `{column}`" for column in CREATED_COLUMNS],
        "",
        "## Reglas aplicadas",
        "",
        "- Strings vacíos, NA, N/A, None, null, nan y variantes se convirtieron a null.",
        "- Textos fueron recortados con trim y espacios internos normalizados.",
        "- Las categorías originales se conservaron sin traducción.",
        "- No se imputaron valores faltantes.",
        "- `YearsCodePro` se convirtió a `YearsCodeProNum` con reglas especiales para Less than 1 year y More than 50 years.",
        "- `ConvertedCompYearly` conserva solo valores numéricos positivos.",
        "- `ConvertedCompYearlyP99` conserva salarios <= P99; no winsoriza valores extremos.",
        "- `JobSat` conserva solo valores entre 0 y 10.",
        "",
        "## Validaciones",
        "",
        f"- ResponseId duplicados: `{duplicated_keys}` claves / `{duplicated_rows}` filas.",
        f"- Salarios válidos: `{salary_valid:,}`.",
        f"- Salarios <= P99: `{salary_p99_valid:,}`.",
        f"- Salarios removidos por P99: `{salary_valid - salary_p99_valid:,}`.",
        f"- JobSat válidos: `{job_sat_valid:,}`.",
        f"- YearsCodeProNum válidos: `{years_valid:,}`.",
        f"- ConvertedCompYearlyP99 <= ConvertedCompYearly válido: `{salary_p99_valid <= salary_valid}`.",
        "",
        "## Faltantes por variable principal",
        "",
        "| Variable | Faltantes |",
        "|---|---:|",
        *[f"| {column} | {count:,} |" for column, count in missing.items()],
        "",
        "## Percentil salarial",
        "",
        f"- P99 salarial calculado: `{result.salary_p99:,.2f}`.",
        f"- Q3 salarial sobre `ConvertedCompYearlyP99`: `{result.salary_q3_p99:,.2f}`.",
        "",
        "## Conteos base",
        "",
        "| Indicador | Valor |",
        "|---|---:|",
        *[f"| {row['Indicador']} | {row['Valor']:,} |" for row in aggregates["counts"]],
        "",
        "## Advertencias",
        "",
        *[f"- {warning}" for warning in warnings],
        "",
        "## Limitaciones metodológicas",
        "",
        "- La encuesta es voluntaria y no debe interpretarse como muestra probabilística universal.",
        "- Las relaciones entre salario, experiencia, modalidad laboral e IA son asociaciones descriptivas, no causalidad.",
        "- Los salarios extremos superiores a P99 se excluyen de `ConvertedCompYearlyP99`, pero el valor original queda en `ConvertedCompYearly` si era positivo.",
        "- Países e industrias no se agrupan en la base limpia; solo se filtran por mínimo n en agregados auxiliares.",
        "",
    ]
    return "\n".join(lines)


def parse_args() -> argparse.Namespace:
    repo_root = Path(__file__).resolve().parents[1]
    return argparse.ArgumentParser(description="Clean Stack Overflow Developer Survey 2024 dataset.").parse_args()


def build_parser() -> argparse.ArgumentParser:
    repo_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description="Clean Stack Overflow Developer Survey 2024 dataset.")
    parser.add_argument("--input-zip", type=Path, default=Path.home() / "Downloads" / "archive.zip")
    parser.add_argument("--output-dir", type=Path, default=repo_root / "public" / "data" / "stackoverflow")
    parser.add_argument("--country-min-n", type=int, default=150)
    parser.add_argument("--industry-min-n", type=int, default=150)
    parser.add_argument("--sample-size", type=int, default=500)
    parser.add_argument("--seed", type=int, default=2024)
    parser.add_argument("--xlsx", action="store_true", default=True)
    parser.add_argument("--no-xlsx", action="store_false", dest="xlsx")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    if not args.input_zip.exists():
        print(f"Input ZIP not found: {args.input_zip}", file=sys.stderr)
        return 1
    args.output_dir.mkdir(parents=True, exist_ok=True)

    result = clean_from_zip(args.input_zip)
    aggregates = build_aggregates(result, args.country_min_n, args.industry_min_n)
    sample_size = min(args.sample_size, len(result.rows))
    sample_rows = random.Random(args.seed).sample(result.rows, sample_size)
    sample_rows.sort(key=lambda row: int(row["ResponseId"]) if str(row["ResponseId"]).isdigit() else str(row["ResponseId"]))

    clean_csv = args.output_dir / "stackoverflow_clean.csv"
    clean_json = args.output_dir / "stackoverflow_clean.json"
    sample_csv = args.output_dir / "stackoverflow_clean_sample_500.csv"
    report_md = args.output_dir / "cleaning_report.md"
    aggregates_json = args.output_dir / "stackoverflow_aggregates.json"
    aggregates_xlsx = args.output_dir / "stackoverflow_aggregates.xlsx"

    write_csv(clean_csv, result.rows, CORE_COLUMNS)
    write_json(clean_json, result.rows)
    write_csv(sample_csv, sample_rows, CORE_COLUMNS)
    write_json(aggregates_json, aggregates)
    generated_files = [
        clean_csv.name,
        clean_json.name,
        sample_csv.name,
        aggregates_json.name,
    ]
    if args.xlsx:
        write_aggregates_xlsx(aggregates_xlsx, result, aggregates, sample_rows, args.input_zip)
        generated_files.append(aggregates_xlsx.name)
    report = build_report(args.input_zip, result, aggregates, generated_files)
    report_md.write_text(report, encoding="utf-8")
    generated_files.append(report_md.name)

    duplicated_keys, _ = duplicate_response_ids(result.rows)
    validations = {
        "rows": len(result.rows),
        "duplicateResponseIds": duplicated_keys,
        "validSalary": sum(1 for row in result.rows if row["ConvertedCompYearly"] is not None),
        "salaryP99": sum(1 for row in result.rows if row["ConvertedCompYearlyP99"] is not None),
        "validJobSat": sum(1 for row in result.rows if row["JobSat"] is not None),
        "probabilitiesValid": all(row["Es válida"] for row in aggregates["probabilities"]),
    }
    print(json.dumps({"outputDir": str(args.output_dir), "generatedFiles": generated_files, "validations": validations}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
