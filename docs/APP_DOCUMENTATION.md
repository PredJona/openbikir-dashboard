# StackDev Stats Dashboard - Documentacion completa

## 1. Resumen ejecutivo

StackDev Stats Dashboard es una aplicacion web para analizar datos del Stack Overflow Developer Survey 2024 con enfoque de Estadistica Aplicada.

El objetivo principal es apoyar una sustentacion academica: mostrar datos reales, explicar como fueron limpiados, calcular indicadores estadisticos y presentar resultados de forma clara, reproducible y no causal.

La aplicacion permite explorar:

- Resumen general del dataset.
- Base de datos limpia.
- Tablas de frecuencia.
- Medidas descriptivas.
- Comparaciones salariales.
- Regresion y correlacion.
- Probabilidades simples, conjuntas y condicionales.
- Ficha tecnica.
- Configuracion visual.

## 2. Alcance del proyecto

La app analiza variables TIC relacionadas con desarrolladores:

- Pais.
- Modalidad laboral.
- Tipo de desarrollador.
- Industria.
- Uso o adopcion de IA.
- Años de experiencia profesional.
- Compensacion anual en USD.
- Satisfaccion laboral.
- Grupo de edad.

El proyecto no busca predecir causalidad ni demostrar efectos directos. Las conclusiones deben leerse como asociaciones descriptivas dentro de una encuesta voluntaria.

## 3. Fuentes de datos

### Fuente principal actual

La fuente principal de la aplicacion es el dataset limpio completo:

```text
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean.csv
```

Estos archivos fueron generados desde:

```text
C:\Users\jr215\Downloads\archive.zip
```

El ZIP original no se modifica. El script de limpieza lo lee y genera archivos normalizados dentro del proyecto.

### Archivos generados por limpieza

```text
public/data/stackoverflow/stackoverflow_clean.csv
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean_sample_500.csv
public/data/stackoverflow/stackoverflow_aggregates.xlsx
public/data/stackoverflow/stackoverflow_aggregates.json
public/data/stackoverflow/cleaning_report.md
```

### Referencia historica

El Excel anterior queda como referencia historica y validacion:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
```

La app ya no depende de ese Excel como fuente principal para dashboard, frecuencias, descriptivos, regresion o probabilidades.

## 4. Diferencia entre dataset limpio, muestra y Excel

La app distingue tres niveles de datos:

| Alcance | Uso actual | Descripcion |
|---|---|---|
| `full_clean_dataset` | Fuente principal | 65,437 filas limpias desde `stackoverflow_clean.json`. |
| `sample_500` | Referencia historica | Muestra de 500 registros conservada para validacion y comparacion. |
| `historical_reference` | Evidencia secundaria | Resultados del Excel anterior; no controlan el calculo principal. |

Esta separacion es importante para la sustentacion: antes el Excel tenia agregados y una muestra de 500; ahora la app puede recalcular desde el dataset limpio completo.

## 5. Proceso de limpieza de datos

El script principal es:

```text
scripts/clean_stackoverflow_2024.py
```

El script hace lo siguiente:

1. Lee `archive.zip`.
2. Extrae `survey_results_public.csv`.
3. Selecciona variables relevantes.
4. Normaliza valores vacios como `null`.
5. Recorta espacios y conserva categorias originales.
6. Convierte `YearsCodePro` a `YearsCodeProNum`.
7. Valida salario anual positivo.
8. Calcula el percentil 99 salarial.
9. Crea `ConvertedCompYearlyP99`.
10. Valida `JobSat` entre 0 y 10.
11. Genera agregados, probabilidades y reporte.

### Validaciones clave

| Indicador | Valor |
|---|---:|
| Filas totales | 65,437 |
| Duplicados ResponseId | 0 |
| Salario valido | 23,435 |
| Salario menor o igual a P99 | 23,200 |
| JobSat valido | 29,126 |

### Regla salarial

`ConvertedCompYearly` conserva el salario positivo original.

`ConvertedCompYearlyP99` se usa para calculos principales de salario. Excluye salarios superiores al percentil 99 para reducir influencia de extremos.

La app no winsoriza ni reemplaza extremos. Simplemente excluye los valores superiores al P99 en la columna limpia para calculos principales.

## 6. Arquitectura general

La aplicacion esta organizada por capas:

```text
src/
  components/     UI reutilizable
  hooks/          carga de datos, preferencias y estado
  lib/            logica estadistica, limpieza, loaders e interpretaciones
  pages/          pantallas principales
  tests/          pruebas unitarias
  types/          tipos TypeScript del dominio
```

### Capas principales

| Capa | Responsabilidad |
|---|---|
| Datos publicos | Archivos CSV, JSON y Excel dentro de `public/data/stackoverflow`. |
| Loader | Lee JSON limpio y workbook de referencia. |
| Normalizacion | Convierte filas a tipos internos seguros. |
| Motor estadistico | Calcula frecuencias, descriptivos, probabilidades, regresion y agrupaciones. |
| Hooks | Exponen datos listos para React. |
| UI | Renderiza paginas, tablas, tarjetas y graficas. |
| Tests | Verifican calculos y carga de datos. |

## 7. Modulos tecnicos principales

### Tipos

```text
src/types/developer.ts
```

Define los contratos principales:

- `DeveloperResponse`
- `VariableDefinition`
- `FrequencyRow`
- `DescriptiveMeasure`
- `RegressionResult`
- `RegressionDiagnostics`
- `ReferenceProbabilityRow`
- `WorkbookLoadResult`
- `WorkbookSummary`
- `UserPreferences`

### Loader del dataset limpio

```text
src/lib/cleanDatasetLoader.ts
```

Responsabilidades:

- Cargar `stackoverflow_clean.json`.
- Validar columnas esperadas.
- Normalizar filas a `DeveloperResponse`.
- Recalcular probabilidades desde el dataset completo.

### Loader del Excel de referencia

```text
src/lib/workbookLoader.ts
```

Responsabilidades:

- Leer el Excel historico.
- Extraer la muestra de 500.
- Extraer agregados historicos.
- Conservar esos resultados solo como referencia.

### Hook principal

```text
src/hooks/useWorkbookData.ts
```

Este hook coordina la carga de:

- Dataset limpio completo.
- Muestra de 500.
- Excel historico.
- Resumen general.
- Advertencias.

La propiedad `rows` representa actualmente el dataset limpio completo, no la muestra de 500.

## 8. Paginas de la aplicacion

### Dashboard

Archivo:

```text
src/pages/Dashboard.tsx
```

Muestra:

- Total de filas limpias.
- Muestra de referencia.
- Numero de variables.
- Porcentaje de adopcion de IA.
- Porcentaje de trabajo remoto.
- Salarios validos menores o iguales a P99.
- Pais lider del dataset.
- Pais lider de la muestra.
- Graficas de IA, modalidad laboral, paises y salario.
- Resumen descriptivo recalculado.

Fuente principal:

```text
full_clean_dataset
```

### Base de datos

Archivo:

```text
src/pages/DataExplorer.tsx
```

Permite:

- Ver filas limpias.
- Filtrar por pais, modalidad, adopcion IA y edad.
- Buscar texto global.
- Ordenar columnas.
- Descargar CSV filtrado.

La tabla usa TanStack Table y paginacion para manejar el dataset completo.

### Frecuencias

Archivo:

```text
src/pages/FrequencyAnalysis.tsx
```

Calcula desde el dataset completo:

- Frecuencia absoluta.
- Frecuencia relativa.
- Porcentaje.
- Frecuencia acumulada.
- Frecuencia relativa acumulada.
- Porcentaje acumulado.

Tambien muestra, cuando existe, la referencia historica del Excel.

### Medidas descriptivas

Archivo:

```text
src/pages/DescriptiveStats.tsx
```

Calcula medidas segun tipo de variable:

- Nominal: frecuencias y moda.
- Ordinal: medidas con advertencia de interpretacion.
- Cuantitativa: resumen numerico completo.

Medidas disponibles:

- Media.
- Mediana.
- Moda.
- Cuartiles.
- Percentil 90.
- Percentil 99.
- Rango.
- IQR.
- Outliers 1.5 IQR.
- Varianza muestral.
- Desviacion estandar.
- Coeficiente de variacion.
- Sesgo.
- Curtosis.
- Gini.

Para salario, el calculo principal usa:

```text
ConvertedCompYearlyP99
```

### Comparaciones salariales

Archivo:

```text
src/pages/SalaryComparisons.tsx
```

Compara salarios por:

- Modalidad laboral.
- Adopcion de IA.
- Pais.
- Industria.

Para pais e industria se exige un minimo de 150 salarios validos por grupo. Esto evita conclusiones debiles sobre categorias con muy pocos datos.

La lectura es descriptiva. No se afirma que una categoria cause mayor salario.

### Regresion y correlacion

Archivo:

```text
src/pages/RegressionCorrelation.tsx
```

Modelos disponibles:

- Salario anual P99 vs experiencia profesional.
- Satisfaccion laboral vs experiencia profesional.

Calcula:

- Pendiente.
- Intercepto.
- Ecuacion.
- Pearson.
- R cuadrado.
- Linea de regresion.
- Residuos.
- Histograma de residuos.
- Durbin-Watson.
- Sesgo y curtosis de residuos.

La regresion es lineal simple y exploratoria.

### Probabilidades

Archivo:

```text
src/pages/ProbabilityAnalysis.tsx
```

Recalcula desde el dataset limpio:

- Probabilidades simples.
- Probabilidades conjuntas.
- Probabilidades condicionales.

Eventos definidos:

| Evento | Definicion |
|---|---|
| A | Usa herramientas de IA: `AISelect = Yes`. |
| B | Trabaja remoto: `RemoteWork = Remote`. |
| C | Satisfaccion alta: `JobSat >= 8`. |
| D | Salario limpio sobre Q3 de `ConvertedCompYearlyP99`. |
| E | Experiencia profesional mayor a 10 años. |

Ejemplos:

- `P(A)`.
- `P(B)`.
- `P(A ∩ B)`.
- `P(D | B)`.
- `P(A | B)`.

La formula siempre es:

```text
Probabilidad = numerador / denominador
```

La columna historica `Probabilidad Excel` se conserva solo para mostrar que fue ignorada por estar fuera del rango valido.

### Ficha tecnica

Archivo:

```text
src/pages/TechnicalSheet.tsx
```

Resume:

- Fuente principal.
- Fuente historica.
- Alcances de datos.
- Variables.
- Limitaciones.
- Estado de cada modulo.

### Configuracion

Archivo:

```text
src/pages/Settings.tsx
```

Permite ajustar:

- Tema claro, oscuro o sistema.
- Color de acento.
- Animaciones.
- Densidad visual.
- Formato de porcentajes.
- Reset de preferencias.

Las preferencias se guardan en `localStorage`.

## 9. Motor estadistico

### Frecuencias

Archivo:

```text
src/lib/frequencies.ts
```

Funcion principal:

```text
buildFrequencyTable
```

Produce filas con:

- `absolute`
- `relative`
- `percentage`
- `cumulativeAbsolute`
- `cumulativeRelative`
- `cumulativePercentage`

### Estadistica descriptiva

Archivo:

```text
src/lib/stats.ts
```

Funciones principales:

- `mean`
- `median`
- `mode`
- `quantile`
- `variance`
- `standardDeviation`
- `coefficientOfVariation`
- `skewness`
- `kurtosis`
- `gini`
- `descriptiveSummary`

### Regresion

Archivo:

```text
src/lib/regression.ts
```

Funciones principales:

- `pearsonCorrelation`
- `linearRegression`
- `durbinWatson`

### Agrupaciones

Archivo:

```text
src/lib/groupedAnalysis.ts
```

Calcula resumen numerico por grupo:

- n total.
- n valido.
- faltantes.
- media.
- mediana.
- Q1.
- Q3.
- desviacion estandar.

### Probabilidad

Archivo:

```text
src/lib/probability.ts
```

Valida que la probabilidad este en `[0,1]` y recalcula con:

```text
numerador / denominador
```

## 10. Diseño visual y experiencia de usuario

La app usa una direccion visual tipo SaaS dashboard:

- Fondo claro pastel.
- Tarjetas blancas.
- Bordes redondeados.
- Sidebar fija en desktop.
- Menu adaptable en mobile.
- Modo oscuro completo.
- Iconos lucide.
- Graficas Recharts.
- Transiciones Framer Motion.

La UI esta pensada para sustentacion: debe permitir explicar rapidamente de donde salen los datos, que calcula cada pagina y que limitaciones existen.

## 11. Stack tecnologico

| Tecnologia | Uso |
|---|---|
| React | Interfaz de usuario. |
| Vite | Desarrollo y build. |
| TypeScript | Tipado estricto. |
| Tailwind CSS | Estilos. |
| Recharts | Graficas estadisticas. |
| TanStack Table | Tabla interactiva. |
| Framer Motion | Animaciones. |
| xlsx | Lectura de Excel historico. |
| lucide-react | Iconos. |
| Vitest | Pruebas unitarias. |
| Python | Script reproducible de limpieza. |
| openpyxl | Generacion de XLSX en limpieza. |

## 12. Comandos de uso

Instalar dependencias:

```bash
npm install
```

Ejecutar en desarrollo:

```bash
npm run dev
```

Ejecutar pruebas:

```bash
npm run test
```

Construir produccion:

```bash
npm run build
```

Regenerar datos limpios:

```bash
python scripts/clean_stackoverflow_2024.py
```

Instalar dependencia Python para XLSX:

```bash
pip install -r requirements.txt
```

## 13. Pruebas implementadas

Carpeta:

```text
src/tests/
```

Cobertura:

- Normalizacion de desarrolladores.
- Frecuencias.
- Estadistica descriptiva.
- Regresion.
- Probabilidad.
- Loader del Excel historico.
- Loader del dataset limpio completo.

Validaciones recientes:

```text
npm run test
7 archivos de test pasaron
66 pruebas pasaron
```

```text
npm run build
Build exitoso
```

## 14. Limitaciones metodologicas

1. La encuesta de Stack Overflow es voluntaria.
2. No debe interpretarse como muestra probabilistica universal.
3. Los salarios tienen faltantes importantes.
4. Los salarios extremos superiores a P99 se excluyen del calculo principal.
5. Las asociaciones no demuestran causalidad.
6. Variables como industria y pais tienen muchas categorias.
7. Para grupos pequeños, la mediana o media puede ser inestable.
8. La satisfaccion laboral es autorreportada.
9. La adopcion de IA es declarada por el encuestado.

## 15. Guia para sustentacion

### Que decir al iniciar

La aplicacion analiza el Stack Overflow Developer Survey 2024 desde un dataset limpio de 65,437 respuestas. El objetivo es aplicar herramientas de estadistica descriptiva, probabilidad y regresion en un problema real del area TIC.

### Como explicar la fuente

La fuente principal es `stackoverflow_clean.json`, generado por un script reproducible desde el ZIP original. El Excel anterior queda como evidencia historica y validacion, pero los calculos principales se hacen desde el dataset completo limpio.

### Como explicar la limpieza

Se conservaron los faltantes, se normalizaron textos, se convirtio experiencia profesional a numero, se validaron salarios positivos, se filtro salario principal por P99 y se valido satisfaccion laboral entre 0 y 10.

### Como explicar frecuencias

Las tablas muestran cuantas respuestas hay por categoria y que porcentaje representan. Tambien muestran acumulados para leer distribuciones.

### Como explicar descriptivos

No todas las variables admiten las mismas medidas. Para nominales se usan frecuencias y moda. Para cuantitativas se calculan medias, dispersion, percentiles y forma de la distribucion.

### Como explicar regresion

La regresion estima una relacion lineal entre dos variables, por ejemplo experiencia y salario. Pearson mide fuerza y direccion de asociacion; R cuadrado indica cuanta variacion explica el modelo. No implica causalidad.

### Como explicar probabilidades

Las probabilidades se calculan con numerador dividido entre denominador. Se incluyen eventos simples, conjuntos y condicionales.

### Cierre recomendado

El proyecto demuestra que una aplicacion web puede integrar limpieza reproducible, estadistica aplicada y visualizacion interactiva para analizar un dataset real. Las conclusiones son descriptivas y deben interpretarse con cuidado por la naturaleza voluntaria de la encuesta.

## 16. Mantenimiento

Si se actualiza el dataset:

1. Reemplazar o actualizar el ZIP fuente.
2. Ejecutar `scripts/clean_stackoverflow_2024.py`.
3. Verificar `cleaning_report.md`.
4. Ejecutar `npm run test`.
5. Ejecutar `npm run build`.
6. Revisar dashboard y probabilidades en navegador.

Si se agregan variables:

1. Actualizar `src/types/developer.ts`.
2. Actualizar `src/lib/developerVariables.ts`.
3. Ajustar loader si la columna nueva viene del JSON.
4. Agregar pruebas.
5. Agregar UI solo si aporta al analisis.

## 17. Archivos importantes

```text
README.md
docs/APP_DOCUMENTATION.md
scripts/clean_stackoverflow_2024.py
requirements.txt
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean.csv
public/data/stackoverflow/cleaning_report.md
src/hooks/useWorkbookData.ts
src/lib/cleanDatasetLoader.ts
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

## 18. Estado actual de la aplicacion

La aplicacion esta integrada con el dataset limpio completo. El flujo principal no depende del Excel agregado. Las paginas principales recalculan desde `full_clean_dataset` y muestran el Excel anterior solo como referencia historica.
