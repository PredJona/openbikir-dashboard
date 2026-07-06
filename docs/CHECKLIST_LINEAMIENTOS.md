# Checklist de Lineamientos del Proyecto

## 1. Problema TIC acotado

- [x] El proyecto analiza un problema del ámbito TIC: perfiles de desarrolladores, modalidad laboral, IA, experiencia, salario y satisfacción.
- [x] El título define claramente las variables centrales.
- [x] El informe evita tratar el dashboard como objetivo principal.
- [x] El dashboard se presenta como herramienta de apoyo para visualizar y sustentar resultados.

## 2. Fuente de datos

- [x] Se identifica la fuente activa:
  - `public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx`
  - Hoja: `Muestra_limpia_500`
- [x] Se indica que la muestra activa tiene 500 registros.
- [x] Se aclara que los archivos del dataset completo son evidencia reproducible, no fuente principal visible.
- [x] Se mencionan limitaciones por encuesta voluntaria.
- [x] Se conservan faltantes y se reporta `n válido` por análisis.

## 3. Conceptos estadísticos

### Módulo I: Conceptos fundamentales

- [x] Población de interés.
- [x] Muestra.
- [x] Unidad de análisis.
- [x] Variables.
- [x] Tipos de variables.
- [x] Niveles de medición.
- [x] Limitación por encuesta voluntaria.

### Módulo II: Organización y representación de datos

- [x] Tablas de frecuencia.
- [x] Frecuencia absoluta.
- [x] Frecuencia relativa.
- [x] Frecuencia porcentual.
- [x] Frecuencias acumuladas en la app.
- [x] Gráficos de barras.
- [x] Gráficos circulares.
- [x] Histogramas.
- [x] Diagramas de dispersión.
- [x] Diagramas de caja.

### Módulo III: Medidas descriptivas

- [x] Media.
- [x] Mediana.
- [x] Moda.
- [x] Cuartiles.
- [x] Percentiles.
- [x] Rango.
- [x] Varianza.
- [x] Desviación estándar.
- [x] Coeficiente de variación.
- [x] Sesgo.
- [x] Curtosis.
- [x] Justificación de mediana salarial por valores extremos.

### Módulo IV: Regresión y correlación

- [x] Correlación de Pearson.
- [x] Diagrama de dispersión.
- [x] Regresión lineal simple.
- [x] Ecuación de mejor ajuste.
- [x] Coeficiente de determinación R².
- [x] Residuos.
- [x] Interpretación no causal.
- [x] Relación principal: experiencia profesional vs salario anual.
- [x] Relación secundaria: salario anual vs satisfacción laboral.

### Módulo V: Probabilidad

- [x] Eventos simples.
- [x] Eventos compuestos.
- [x] Probabilidad marginal.
- [x] Probabilidad conjunta.
- [x] Probabilidad condicional.
- [x] Tabla de eventos A-E.
- [x] Denominadores visibles.

## 4. Software usado

- [x] React.
- [x] TypeScript.
- [x] Vite.
- [x] Tailwind CSS.
- [x] Recharts.
- [x] TanStack Table.
- [x] `xlsx`.
- [x] Vitest.
- [x] Script reproducible de limpieza en Python.

## 5. Resultados y visualización

- [x] Perfil general de la muestra.
- [x] Frecuencia de modalidad laboral.
- [x] Frecuencia de adopción de IA.
- [x] Frecuencia de país e industria.
- [x] Medidas descriptivas de experiencia.
- [x] Medidas descriptivas de salario.
- [x] Medidas descriptivas de satisfacción laboral.
- [x] Comparación salarial por modalidad laboral.
- [x] Comparación salarial por adopción de IA.
- [x] Comparación salarial por experiencia.
- [x] Regresión salario vs experiencia.
- [x] Probabilidades P(A), P(B), P(C), P(A ∩ C), P(D | B), P(A | B), P(C | B).

## 6. Conclusiones

- [x] Las conclusiones son exploratorias.
- [x] No se afirma causalidad.
- [x] No se generaliza a todos los desarrolladores.
- [x] Se mencionan faltantes.
- [x] Se advierte sobre grupos con pocos casos.
- [x] Se conecta el análisis con el ámbito TIC.

## 7. Anexos de código

- [x] Se referencia `src/config/dataSource.ts`.
- [x] Se referencia `src/hooks/useWorkbookData.ts`.
- [x] Se referencia `src/lib/workbookLoader.ts`.
- [x] Se referencia `src/lib/stats.ts`.
- [x] Se referencia `src/lib/frequencies.ts`.
- [x] Se referencia `src/lib/regression.ts`.
- [x] Se referencia `src/lib/probability.ts`.
- [x] Se referencia `src/pages/Dashboard.tsx`.
- [x] Se referencia `src/pages/FrequencyAnalysis.tsx`.
- [x] Se referencia `src/pages/DescriptiveStats.tsx`.
- [x] Se referencia `src/pages/SalaryComparisons.tsx`.
- [x] Se referencia `src/pages/RegressionCorrelation.tsx`.
- [x] Se referencia `src/pages/ProbabilityAnalysis.tsx`.
- [x] Se referencia `src/pages/TechnicalSheet.tsx`.

## 8. Revisión de calidad

- [x] El informe no es un manual técnico.
- [x] El dashboard se trata como herramienta de visualización.
- [x] La muestra de 500 es el centro del análisis.
- [x] No se inventan resultados.
- [x] Se usan resultados calculados desde el Excel activo.
- [x] Se explican limitaciones.
- [x] El lenguaje es formal y compatible con entrega universitaria.
- [x] El guion oral permite defender el proyecto en 10 a 12 minutos.
