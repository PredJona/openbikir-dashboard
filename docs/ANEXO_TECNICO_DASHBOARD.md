# Anexo Técnico del Dashboard

## 1. Propósito del anexo

Este anexo resume la estructura técnica del dashboard usado para sustentar el proyecto semestral de Estadística Aplicada. No reemplaza el informe académico; documenta cómo la aplicación carga los datos, recalcula resultados y presenta evidencia visual.

## 2. Estructura del proyecto

```text
OpenByKir/
  README.md
  docs/
    APP_DOCUMENTATION.md
    INFORME_FINAL_ESTADISTICA.md
    ANEXO_TECNICO_DASHBOARD.md
    GUION_SUSTENTACION.md
    CHECKLIST_LINEAMIENTOS.md
  public/data/stackoverflow/
    Excel datos de semestral esatdistik.xlsx
    cleaning_report.md
    stackoverflow_clean.csv
    stackoverflow_clean.json
    stackoverflow_clean_sample_500.csv
    stackoverflow_aggregates.xlsx
    stackoverflow_aggregates.json
  scripts/
    clean_stackoverflow_2024.py
  src/
    config/
    hooks/
    lib/
    pages/
    components/
    tests/
    types/
```

## 3. Fuente activa de datos

La fuente activa del dashboard es:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
Hoja: Muestra_limpia_500
Scope: sample_500
```

El archivo `src/config/dataSource.ts` centraliza esta configuración:

```ts
export const DATA_SOURCE = {
  workbookPath: "/data/stackoverflow/Excel datos de semestral esatdistik.xlsx",
  activeSheet: "Muestra_limpia_500",
  sampleScope: "sample_500",
} as const;
```

## 4. Evidencia de que la app usa la muestra de 500

La evidencia principal está en `src/hooks/useWorkbookData.ts`:

```ts
const rows = result.sampleRows;

return {
  rows: result?.sampleRows ?? [],
  sampleRows: result?.sampleRows ?? [],
};
```

Esto significa que las páginas reciben `rows` como las filas de `Muestra_limpia_500`, no como el dataset completo de 65,437 respuestas.

En `src/lib/workbookLoader.ts`, la carga usa `DATA_SOURCE.activeSheet`:

```ts
const rawRows = sheetObjects(workbook, DATA_SOURCE.activeSheet);
```

El loader valida columnas, normaliza filas y devuelve `sampleRows`.

## 5. Archivos clave

| Archivo | Función |
|---|---|
| `src/config/dataSource.ts` | Define ruta del workbook y hoja activa. |
| `src/hooks/useWorkbookData.ts` | Expone filas, resumen, errores y advertencias. |
| `src/lib/workbookLoader.ts` | Lee Excel, valida hojas y columnas. |
| `src/lib/developerNormalization.ts` | Convierte tipos, limpia faltantes y valida valores. |
| `src/lib/developerVariables.ts` | Define variables, tipos y metadata estadística. |
| `src/lib/stats.ts` | Calcula media, mediana, cuartiles, percentiles, varianza, desviación, CV, sesgo y curtosis. |
| `src/lib/frequencies.ts` | Calcula frecuencia absoluta, relativa, porcentual y acumulada. |
| `src/lib/regression.ts` | Calcula Pearson, regresión lineal, R², residuos y diagnósticos. |
| `src/lib/probability.ts` | Calcula probabilidades con numerador y denominador. |
| `src/lib/groupedAnalysis.ts` | Agrupa variables para comparaciones salariales. |

## 6. Páginas implementadas

| Página | Módulo estadístico que apoya |
|---|---|
| Dashboard | Resumen general, KPIs y lectura ejecutiva. |
| Base de datos | Exploración de registros normalizados. |
| Frecuencias | Organización y representación de datos. |
| Medidas descriptivas | Media, mediana, cuartiles, dispersión y forma. |
| Comparaciones salariales | Comparaciones por grupos y mediana salarial. |
| Regresión y correlación | Pearson, recta de regresión, R² y residuos. |
| Probabilidades | Eventos simples, conjuntos y condicionales. |
| Ficha técnica | Fuente, muestra, limitaciones y alcance. |
| Configuración | Tema, densidad, animaciones y preferencias. |

## 7. Resultados base verificados desde la muestra

| Indicador | Valor |
|---|---:|
| Registros activos | 500 |
| Salarios válidos | 51 |
| Satisfacción laboral válida | 262 |
| Experiencia profesional válida | 434 |
| Modalidad laboral válida | 422 |
| Industria válida | 262 |

Resultados principales:

- Modalidad remota: 180 respuestas (36.0%).
- Modalidad híbrida: 170 respuestas (34.0%).
- Uso de IA: 270 respuestas (54.0%).
- Salario medio válido: USD 103,705.98.
- Salario mediano válido: USD 93,000.00.
- Experiencia media: 12.78 años.
- Satisfacción laboral media: 6.91.
- Regresión salario vs experiencia: `y = 2762.579x + 62619.384`, Pearson `0.406`, `R² = 0.165`.

## 8. Carga de datos

Flujo:

1. El navegador descarga el workbook desde `public/data/stackoverflow/`.
2. `xlsx` lee las hojas del archivo.
3. `workbookLoader` localiza `Muestra_limpia_500`.
4. `developerNormalization` convierte números guardados como texto, limpia faltantes y agrega advertencias.
5. `useWorkbookData` entrega `rows` a las páginas.
6. Cada página recalcula sus resultados desde `rows`.

## 9. Comandos para ejecutar

Instalar dependencias:

```bash
npm install
```

Ejecutar app en desarrollo:

```bash
npm run dev
```

Ejecutar pruebas:

```bash
npm run test
```

Crear build de producción:

```bash
npm run build
```

Regenerar archivos reproducibles desde el ZIP original:

```bash
python scripts/clean_stackoverflow_2024.py
```

## 10. Archivos reproducibles no usados como fuente principal

El proyecto conserva archivos del dataset completo:

```text
stackoverflow_clean.csv
stackoverflow_clean.json
stackoverflow_clean_sample_500.csv
stackoverflow_aggregates.xlsx
stackoverflow_aggregates.json
cleaning_report.md
```

Estos archivos sirven como evidencia de limpieza y trazabilidad. La app visible y el informe académico usan `Muestra_limpia_500` como base principal.

## 11. Limitaciones técnicas y metodológicas

- No hay backend; la carga ocurre en navegador.
- La muestra activa contiene 500 registros, no el dataset completo.
- Salario, satisfacción e industria tienen faltantes.
- Los grupos con pocos salarios válidos pueden producir comparaciones inestables.
- Las regresiones son lineales simples y no controlan múltiples variables.
- El dashboard no afirma causalidad.

## 12. Resumen de módulos implementados

| Módulo de Estadística Aplicada | Evidencia en el dashboard |
|---|---|
| Conceptos fundamentales | Ficha técnica, variables, muestra, unidad de análisis. |
| Organización de datos | Frecuencias, tablas, barras, pie charts. |
| Medidas descriptivas | Media, mediana, cuartiles, desviación, CV, sesgo, curtosis. |
| Regresión y correlación | Pearson, ecuación, R², residuos y dispersión. |
| Probabilidad | P(A), P(B), P(C), eventos conjuntos y condicionales. |

