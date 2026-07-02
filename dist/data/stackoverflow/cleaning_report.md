# Cleaning Report - Stack Overflow Developer Survey 2024

- Archivo de entrada: `C:\Users\jr215\Downloads\archive.zip`
- Filas originales: `65,437`
- Filas finales: `65,437`
- Columnas fuente detectadas: `114`
- Generado: `2026-07-01T22:16:06`

## Archivos generados

- `stackoverflow_clean.csv`
- `stackoverflow_clean.json`
- `stackoverflow_clean_sample_500.csv`
- `stackoverflow_aggregates.json`
- `stackoverflow_aggregates.xlsx`

## Columnas conservadas

- `ResponseId`
- `Country`
- `RemoteWork`
- `DevType`
- `Industry`
- `AISelect`
- `YearsCodePro`
- `ConvertedCompYearly`
- `JobSat`
- `Age`

## Columnas creadas

- `YearsCodeProNum`
- `HasValidSalary`
- `ConvertedCompYearlyP99`
- `HasValidJobSat`

## Reglas aplicadas

- Strings vacíos, NA, N/A, None, null, nan y variantes se convirtieron a null.
- Textos fueron recortados con trim y espacios internos normalizados.
- Las categorías originales se conservaron sin traducción.
- No se imputaron valores faltantes.
- `YearsCodePro` se convirtió a `YearsCodeProNum` con reglas especiales para Less than 1 year y More than 50 years.
- `ConvertedCompYearly` conserva solo valores numéricos positivos.
- `ConvertedCompYearlyP99` conserva salarios <= P99; no winsoriza valores extremos.
- `JobSat` conserva solo valores entre 0 y 10.

## Validaciones

- ResponseId duplicados: `0` claves / `0` filas.
- Salarios válidos: `23,435`.
- Salarios <= P99: `23,200`.
- Salarios removidos por P99: `235`.
- JobSat válidos: `29,126`.
- YearsCodeProNum válidos: `51,610`.
- ConvertedCompYearlyP99 <= ConvertedCompYearly válido: `True`.

## Faltantes por variable principal

| Variable | Faltantes |
|---|---:|
| ResponseId | 0 |
| Country | 6,507 |
| RemoteWork | 10,631 |
| DevType | 5,992 |
| Industry | 36,579 |
| AISelect | 4,530 |
| YearsCodePro | 13,827 |
| ConvertedCompYearly | 42,002 |
| JobSat | 36,311 |
| Age | 0 |

## Percentil salarial

- P99 salarial calculado: `393,751.06`.
- Q3 salarial sobre `ConvertedCompYearlyP99`: `107,406.00`.

## Conteos base

| Indicador | Valor |
|---|---:|
| Total respuestas | 65,437 |
| Respuestas con país | 58,930 |
| Respuestas con modalidad laboral | 54,806 |
| Respuestas con selección de IA | 60,907 |
| Respuestas con salario anual válido | 23,435 |
| Respuestas con salario <= percentil 99 | 23,200 |
| Respuestas con satisfacción laboral | 29,126 |
| Respuestas con salario y experiencia válidos | 23,114 |
| Respuestas con salario y satisfacción válidos | 15,926 |

## Advertencias

- No se detectaron advertencias críticas en las reglas solicitadas.

## Limitaciones metodológicas

- La encuesta es voluntaria y no debe interpretarse como muestra probabilística universal.
- Las relaciones entre salario, experiencia, modalidad laboral e IA son asociaciones descriptivas, no causalidad.
- Los salarios extremos superiores a P99 se excluyen de `ConvertedCompYearlyP99`, pero el valor original queda en `ConvertedCompYearly` si era positivo.
- Países e industrias no se agrupan en la base limpia; solo se filtran por mínimo n en agregados auxiliares.
