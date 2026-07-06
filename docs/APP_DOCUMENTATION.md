# StackDev Stats Dashboard - Documentacion completa

## 1. Resumen ejecutivo

StackDev Stats Dashboard es una aplicacion web React/Vite/TypeScript para apoyar una sustentacion de Estadistica Aplicada con datos del Stack Overflow Developer Survey 2024.

La decision actual de arquitectura es clara: la UI trabaja con la muestra de 500 registros de la hoja `Muestra_limpia_500`. Los archivos derivados del dataset completo permanecen como evidencia reproducible, pero no son la base visible de los calculos.

La aplicacion permite explorar dashboard, base de datos, frecuencias, descriptivos, comparaciones salariales, regresion, correlacion, probabilidades, ficha tecnica y configuracion visual.

## 2. Fuente principal activa

La fuente principal de la aplicacion es:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
Hoja: Muestra_limpia_500
Scope: sample_500
```

Esta hoja alimenta:

- Dashboard.
- Base de datos.
- Frecuencias.
- Medidas descriptivas.
- Comparaciones salariales.
- Regresion y correlacion.
- Probabilidades.

Las conclusiones deben formularse como exploratorias porque el alcance visible es la muestra de 500.

## 3. Archivos reproducibles fuera del flujo principal

El proyecto conserva archivos generados por el script de limpieza:

```text
public/data/stackoverflow/stackoverflow_clean.csv
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean_sample_500.csv
public/data/stackoverflow/stackoverflow_aggregates.xlsx
public/data/stackoverflow/stackoverflow_aggregates.json
public/data/stackoverflow/cleaning_report.md
```

Estos archivos documentan que existio una limpieza reproducible desde el ZIP original, pero la UI no los usa como fuente activa. Sirven para trazabilidad tecnica, auditoria y futuras extensiones.

## 4. Alcances de datos

| Scope | Uso actual | Descripcion |
|---|---|---|
| `sample_500` | Fuente principal visible | 500 filas de `Muestra_limpia_500`; controla los calculos de la app. |
| `historical_reference` | Contraste | Agregados del workbook usados como referencia historica. |
| `validated_reference` | Validacion | Resultados que ayudan a comparar formulas o supuestos. |
| `full_clean_dataset` | Tecnico, no visible | Dataset completo limpio conservado fuera del flujo principal de UI. |

La separacion evita mezclar la muestra de sustentacion con el dataset completo.

## 5. Variables analizadas

Las variables principales son:

- Pais.
- Modalidad laboral.
- Tipo de desarrollador.
- Industria.
- Adopcion de IA.
- Años de experiencia profesional.
- Compensacion anual en USD.
- Compensacion anual filtrada por P99.
- Satisfaccion laboral.
- Grupo de edad.

Cada variable tiene metadata en `src/lib/developerVariables.ts`: tipo estadistico, columna fuente, etiqueta, scope y graficas recomendadas.

## 6. Arquitectura

```text
src/
  components/     UI reutilizable
  hooks/          carga de datos, preferencias y estado
  lib/            estadistica, loaders, normalizacion e insights
  pages/          pantallas principales
  tests/          pruebas unitarias
  types/          contratos TypeScript
```

Capas principales:

| Capa | Responsabilidad |
|---|---|
| `workbookLoader` | Lee el Excel, extrae `Muestra_limpia_500` y agregados historicos. |
| `developerNormalization` | Convierte tipos, limpia textos y valida valores. |
| `useWorkbookData` | Expone `rows` como `sampleRows`, junto con resumen y advertencias. |
| `stats`, `frequencies`, `regression`, `probability` | Calculos puros y testeables fuera de React. |
| Pages | Renderizan tablas, graficas, interpretaciones y alcance metodologico. |

## 7. Flujo de carga

1. `useWorkbookData` carga el workbook oficial desde `public/data/stackoverflow/`.
2. `workbookLoader` lee `Muestra_limpia_500`.
3. Las filas se normalizan como `DeveloperResponse[]`.
4. `rows` apunta a `sampleRows`.
5. Las paginas recalculan sus resultados desde esas 500 filas.
6. Los agregados del workbook quedan disponibles como referencia historica.

## 8. Paginas

### Dashboard

Muestra KPIs de la muestra activa: total de filas, variables, adopcion de IA, remoto, salarios validos, pais lider, graficas y resumen descriptivo.

### Base de datos

Muestra las 500 filas normalizadas con busqueda, filtros, ordenamiento, paginacion y exportacion CSV filtrada.

### Frecuencias

Calcula frecuencias absolutas, relativas, porcentajes y acumuladas desde `sample_500`. Cuando existe referencia historica del workbook, la muestra aparte para contraste.

### Medidas descriptivas

Calcula medidas aplicables segun tipo de variable. Nominales y ordinales evitan resumenes numericos inapropiados. Cuantitativas usan valores validos disponibles.

### Comparaciones salariales

Agrupa salario `ConvertedCompYearlyP99` por modalidad, IA, pais e industria. Pais e industria usan minimo n=5 por estabilidad basica dentro de una muestra pequeña.

### Regresion y correlacion

Calcula modelos lineales simples desde pares validos de la muestra. Incluye ecuacion, Pearson, R2, residuos y conclusion no causal.

### Probabilidades

Recalcula eventos simples, conjuntos y condicionales desde las 500 filas. El denominador de eventos simples es 500.

### Ficha tecnica

Documenta fuente activa, archivos leidos, limitaciones, scopes y estado de modulos.

### Configuracion

Permite cambiar tema, acento, densidad, animaciones y formato de porcentaje con persistencia en `localStorage`.

## 9. Calculos estadisticos

La aplicacion recalcula desde `sample_500`:

- Media, mediana, moda.
- Q1, Q2, Q3, P90, P99.
- Rango, varianza muestral, desviacion estandar.
- Coeficiente de variacion.
- Sesgo y curtosis.
- IQR y outliers 1.5 IQR.
- Frecuencias y acumuladas.
- Pearson, regresion lineal, R2 y residuos.
- Probabilidades por numerador / denominador.

## 10. Limitaciones

1. La base visible contiene 500 registros, no el total del survey.
2. La encuesta de Stack Overflow es voluntaria.
3. No se debe afirmar causalidad.
4. Salario, industria y satisfaccion tienen faltantes.
5. Grupos pequeños pueden producir medias o medianas inestables.
6. Los archivos del dataset completo son trazabilidad, no base activa de UI.

## 11. Script de limpieza reproducible

El script:

```text
scripts/clean_stackoverflow_2024.py
```

lee el ZIP original y genera archivos limpios y agregados. Se conserva porque demuestra reproducibilidad, aunque la app actual no usa el dataset completo como fuente principal visible.

## 12. Pruebas

Comandos esperados:

```bash
npm run test
npm run build
```

Las pruebas cubren estadistica, frecuencias, regresion, probabilidad, normalizacion, loader de workbook y validaciones del loader del dataset completo como evidencia tecnica.

## 13. Guia para sustentacion

Inicio recomendado:

> La aplicacion analiza una muestra limpia de 500 respuestas del Stack Overflow Developer Survey 2024. El objetivo es aplicar estadistica descriptiva, probabilidad y regresion en un contexto TIC real, manteniendo conclusiones exploratorias y no causales.

Fuente:

> La fuente activa es la hoja `Muestra_limpia_500` del Excel del proyecto. Los archivos del dataset completo se conservan como evidencia de limpieza reproducible, pero no controlan los calculos visibles.

Regresion:

> Pearson mide asociacion y R2 indica variacion explicada por el modelo lineal. No se interpreta como efecto causal.

Probabilidad:

> Cada probabilidad se calcula como numerador dividido entre denominador. Para eventos simples, el denominador es 500.

## 14. Archivos importantes

```text
README.md
docs/APP_DOCUMENTATION.md
scripts/clean_stackoverflow_2024.py
requirements.txt
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
public/data/stackoverflow/cleaning_report.md
src/hooks/useWorkbookData.ts
src/lib/workbookLoader.ts
src/lib/developerNormalization.ts
src/lib/developerVariables.ts
src/lib/stats.ts
src/lib/frequencies.ts
src/lib/regression.ts
src/lib/probability.ts
src/pages/Dashboard.tsx
src/pages/DataExplorer.tsx
src/pages/FrequencyAnalysis.tsx
src/pages/DescriptiveStats.tsx
src/pages/SalaryComparisons.tsx
src/pages/RegressionCorrelation.tsx
src/pages/ProbabilityAnalysis.tsx
src/pages/TechnicalSheet.tsx
```

## 15. Estado actual

La aplicacion esta configurada para usar `sample_500` como fuente principal visible. El dataset completo limpio queda documentado como insumo reproducible no usado por la UI activa.

## 16. Checklist visual y responsive

Antes de cerrar cambios visuales del dashboard, revisar manualmente:

| Página | Criterios de aceptación visual |
|---|---|
| Dashboard | KPIs legibles, gráficos con etiquetas no superpuestas y tabla de datos con scroll interno. |
| Base de datos | Filtros, paginación y tabla ancha sin romper el ancho de pantalla. |
| Frecuencias | Variables con muchas categorías usan barras horizontales o Top N + Otros; tooltip conserva etiqueta completa. |
| Medidas descriptivas | Histograma, boxplot y tabla de medidas mantienen altura suficiente en laptop y móvil. |
| Comparaciones salariales | Selector Top 5 / Top 10 / Todos funciona; mediana es la métrica principal; grupos pequeños muestran cautela. |
| Regresión y correlación | Scatter ocupa ancho amplio, puntos no saturan la vista, recta de regresión visible y ecuación en formato `ŷ = a + bx`. |
| Probabilidades | Eventos simples, conjuntos, condicionales y referencia histórica están separados visualmente; tablas usan scroll horizontal. |
| Ficha técnica | Tarjetas y tablas no quedan comprimidas en móvil. |
| Configuración | Densidad cómoda aumenta espacio visual; densidad compacta no rompe etiquetas ni tablas. |

Viewports mínimos:

- Laptop/escritorio: ancho igual o mayor a 1280 px.
- Tablet: ancho aproximado 768 px.
- Móvil: ancho aproximado 390 px.

Verificaciones globales:

- No modificar `useWorkbookData`, loaders, normalización ni fórmulas estadísticas durante mejoras visuales.
- Confirmar que la fuente activa visible sigue siendo `Muestra_limpia_500` con scope `sample_500`.
- Confirmar dark mode en tooltips, tablas y tarjetas.
- Confirmar que no aparece lenguaje causal nuevo en comparaciones o regresión.
