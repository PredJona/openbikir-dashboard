# Relación entre experiencia profesional, modalidad laboral, adopción de inteligencia artificial y compensación anual en desarrolladores

## 1. Título del Proyecto

**Relación entre experiencia profesional, modalidad laboral, adopción de inteligencia artificial y compensación anual en desarrolladores: un análisis estadístico aplicado con datos de Stack Overflow Developer Survey 2024.**

## 2. Resumen Ejecutivo

Este proyecto analiza una muestra limpia de **500 respuestas** del Stack Overflow Developer Survey 2024 con el propósito de aplicar conceptos de Estadística Aplicada a un problema del ámbito TIC: la relación entre experiencia profesional, modalidad laboral, adopción de herramientas de inteligencia artificial, salario anual y satisfacción laboral en desarrolladores.

La fuente activa del análisis es el archivo `public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx`, hoja `Muestra_limpia_500`. El dashboard desarrollado en React, Vite y TypeScript se utiliza como herramienta de apoyo para organizar, recalcular y visualizar los resultados; no constituye el objeto central del estudio.

Dentro de la muestra se observan 500 registros, 434 respuestas válidas para experiencia profesional, 262 respuestas válidas para satisfacción laboral y 51 salarios válidos. La modalidad laboral más frecuente es el trabajo remoto con 180 respuestas (36.0%), seguida por modalidad híbrida con 170 respuestas (34.0%). La adopción de IA aparece en 270 respuestas (54.0%). El salario anual filtrado por P99 presenta media de USD 103,705.98 y mediana de USD 93,000.00, por lo que la mediana se considera más representativa ante la presencia de dispersión salarial.

La regresión principal entre experiencia profesional y salario anual muestra una asociación positiva moderada dentro de la muestra salarial válida: `y = 2762.579x + 62619.384`, con Pearson `r = 0.406` y `R² = 0.165`. Esto sugiere que, en los datos analizados, mayor experiencia se asocia con mayor salario estimado, pero **no permite afirmar causalidad**. Las probabilidades se calcularon como numerador dividido entre denominador; por ejemplo, `P(A)` para uso de IA es 270/500 = 54.0%, y `P(B)` para trabajo remoto es 180/500 = 36.0%.

Los resultados deben interpretarse como exploratorios y limitados a la muestra de 500 registros. La encuesta es voluntaria, existen valores faltantes importantes en salario, industria y satisfacción laboral, y algunos grupos tienen tamaños reducidos.

## 3. Introducción

### 3.1 Problema/Escenario

El sector de desarrollo de software cambia con rapidez por la expansión del trabajo remoto, la adopción de inteligencia artificial generativa, la especialización de perfiles técnicos y las diferencias salariales entre países, industrias y niveles de experiencia. Para equipos TIC, estudiantes de Ingeniería de Software y organizaciones tecnológicas, resulta útil analizar cómo se distribuyen estas variables y qué asociaciones se observan entre ellas.

El problema estadístico consiste en organizar y analizar datos reales de desarrolladores para responder preguntas como:

- ¿Qué modalidad laboral predomina dentro de la muestra?
- ¿Qué proporción declara usar herramientas de IA?
- ¿Cómo se distribuyen experiencia profesional, salario y satisfacción laboral?
- ¿Existe asociación lineal entre experiencia profesional y salario anual?
- ¿Qué probabilidades simples, conjuntas y condicionales se observan en eventos relacionados con IA, remoto, satisfacción, salario y experiencia?

El escenario no busca demostrar relaciones causales. El análisis se limita a describir patrones observados dentro de una muestra limpia de 500 respuestas.

### 3.2 Objetivo del Análisis

El objetivo general es aplicar métodos de Estadística Aplicada para describir y analizar relaciones entre variables profesionales de desarrolladores encuestados en Stack Overflow Developer Survey 2024.

Objetivos específicos:

- Organizar la muestra mediante tablas de frecuencia y visualizaciones.
- Calcular medidas descriptivas para experiencia, salario y satisfacción laboral.
- Comparar salario por modalidad laboral, adopción de IA, país, industria, tipo de desarrollador y bandas de experiencia.
- Evaluar asociaciones lineales mediante correlación de Pearson y regresión lineal simple.
- Calcular probabilidades marginales, conjuntas y condicionales sobre eventos TIC definidos.
- Comunicar resultados de forma clara, prudente y no causal mediante un dashboard interactivo.

## 4. Marco Teórico y Metodología

### 4.1 Conceptos de Estadística Aplicados

**Población de interés.** La población de interés son desarrolladores y profesionales TIC que participan o podrían participar en encuestas globales de Stack Overflow. Sin embargo, por tratarse de una encuesta voluntaria y una muestra reducida, los resultados no deben generalizarse a todos los desarrolladores del mundo.

**Muestra.** La muestra activa contiene 500 registros de la hoja `Muestra_limpia_500`. Esta muestra controla los cálculos visibles del dashboard y del presente informe.

**Unidad de análisis.** Cada fila representa una respuesta individual de un desarrollador o participante de la encuesta.

**Variables y niveles de medición.**

| Variable | Descripción | Tipo/Nivel |
|---|---|---|
| `Country` | País declarado | Nominal |
| `RemoteWork` | Modalidad laboral | Nominal |
| `DevType` | Perfil de desarrollador | Nominal |
| `Industry` | Industria laboral | Nominal |
| `AISelect` | Uso o intención de uso de IA | Nominal |
| `YearsCodeProNum` | Años de experiencia profesional convertidos a número | Cuantitativa |
| `ConvertedCompYearly` | Compensación anual en USD | Cuantitativa |
| `ConvertedCompYearlyP99` | Salario anual filtrado para reducir extremos superiores | Cuantitativa |
| `JobSat` | Satisfacción laboral de 0 a 10 | Cuantitativa discreta/ordinal aproximada |
| `Age` | Grupo etario | Ordinal |

**Organización y representación de datos.** Se aplicaron frecuencias absolutas, relativas, porcentuales y acumuladas. Para visualización se usaron gráficos de barras, circulares, histogramas, diagramas de caja y diagramas de dispersión.

**Medidas descriptivas.** Se calcularon media, mediana, moda, cuartiles, percentiles, rango, varianza muestral, desviación estándar, coeficiente de variación, sesgo y curtosis cuando el tipo de variable lo permite. En salarios, la mediana es especialmente importante porque la compensación suele presentar valores extremos y alta dispersión.

**Regresión y correlación.** Se aplicó correlación de Pearson y regresión lineal simple. La relación principal fue experiencia profesional como variable independiente (`x`) y salario anual filtrado como variable dependiente (`y`). También se revisaron relaciones secundarias entre salario y satisfacción laboral, y entre experiencia y satisfacción laboral. La interpretación es asociativa, no causal.

**Probabilidad.** Se definieron eventos simples, compuestos y condicionales:

- A: usa herramientas de IA.
- B: trabaja remoto.
- C: satisfacción laboral alta (`JobSat >= 8`).
- D: salario por encima del tercer cuartil salarial de la muestra válida.
- E: más de 10 años de experiencia profesional.

### 4.2 Descripción de la Recopilación de Datos o Fuente de Datos

La fuente original corresponde al Stack Overflow Developer Survey 2024. Para la entrega del proyecto se usa como fuente activa el workbook:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
Hoja: Muestra_limpia_500
```

La muestra contiene 500 respuestas y conserva faltantes cuando el participante no contestó una variable. Los cálculos excluyen valores faltantes solo cuando la medida lo requiere, por ejemplo en salario, satisfacción o experiencia.

También existen archivos reproducibles generados desde el dataset completo, como `stackoverflow_clean.csv`, `stackoverflow_clean.json` y `cleaning_report.md`. Estos archivos son evidencia técnica de limpieza y trazabilidad, pero no son la fuente principal del análisis visible ni de las conclusiones de este informe.

### 4.3 Herramientas de Software

El dashboard fue desarrollado con:

- React, TypeScript y Vite para la interfaz.
- Tailwind CSS para estilos.
- Recharts para visualizaciones.
- TanStack Table para exploración tabular.
- `xlsx` para leer el workbook en navegador.
- Vitest para pruebas unitarias.

La lógica estadística se mantiene fuera de los componentes React en módulos reutilizables como `stats.ts`, `frequencies.ts`, `regression.ts` y `probability.ts`. Esta separación permite que los cálculos sean verificables y no dependan de la presentación visual.

## 5. Resultados y Análisis

### 5.1 Presentación de Resultados Clave

#### Perfil general de la muestra

| Indicador | Resultado |
|---|---:|
| Total de registros | 500 |
| Experiencia profesional válida | 434 |
| Salario anual válido | 51 |
| Satisfacción laboral válida | 262 |
| Industria válida | 262 |
| Modalidad laboral válida | 422 |

Los países principales dentro de la muestra son Estados Unidos con 106 respuestas (21.2%), Reino Unido con 49 (9.8%), Alemania con 39 (7.8%), India con 29 (5.8%) y Francia con 25 (5.0%). Por perfil profesional, predomina `Developer, full-stack` con 166 respuestas (33.2%), seguido por `Developer, back-end` con 69 (13.8%).

En edad, el grupo de 25 a 34 años concentra 153 respuestas (30.6%) y el grupo de 35 a 44 años concentra 143 respuestas (28.6%). Esto sugiere que la muestra tiene una presencia importante de perfiles en etapa profesional intermedia.

#### Frecuencias de modalidad laboral

| Modalidad laboral | Frecuencia | Porcentaje |
|---|---:|---:|
| Remoto | 180 | 36.0% |
| Híbrido | 170 | 34.0% |
| Sin dato | 78 | 15.6% |
| Presencial | 72 | 14.4% |

La modalidad remota es la categoría más frecuente dentro de la muestra, aunque la modalidad híbrida se encuentra muy cerca. Esto refleja que, en esta muestra, las formas flexibles de trabajo tienen más presencia que la presencialidad exclusiva.

#### Frecuencias de adopción de IA

| Adopción de IA | Frecuencia | Porcentaje |
|---|---:|---:|
| Sí usa IA | 270 | 54.0% |
| No usa y no planea usar | 169 | 33.8% |
| No usa, pero planea usar pronto | 61 | 12.2% |

La mayoría de la muestra declara usar herramientas de IA. Sin embargo, este resultado no implica que el uso de IA mejore salario, satisfacción o desempeño; solo indica presencia declarada de adopción dentro de la muestra.

#### Industria principal

| Industria | Frecuencia | Porcentaje |
|---|---:|---:|
| Sin dato | 238 | 47.6% |
| Software Development | 103 | 20.6% |
| Other | 31 | 6.2% |
| Internet, Telecomm or Information Services | 21 | 4.2% |
| Fintech | 17 | 3.4% |

La industria tiene muchos faltantes, por lo que las comparaciones por industria deben interpretarse con cautela. Entre respuestas válidas, Software Development es la categoría más visible.

#### Medidas descriptivas

| Variable | n válido | Media | Mediana | Q1 | Q3 | Desv. estándar |
|---|---:|---:|---:|---:|---:|---:|
| Experiencia profesional | 434 | 12.78 | 10.00 | 5.00 | 19.00 | 9.69 |
| Salario anual P99 USD | 51 | 103,705.98 | 93,000.00 | 54,240.00 | 145,747.00 | 68,373.87 |
| Satisfacción laboral | 262 | 6.91 | 7.00 | 6.00 | 8.00 | 2.10 |

La experiencia profesional muestra media superior a la mediana, lo que indica cierta asimetría hacia valores altos. En salario, la media también supera a la mediana y la desviación estándar es elevada, por lo que la mediana de USD 93,000.00 resulta una referencia más estable que el promedio. En satisfacción laboral, la mediana de 7 y Q3 de 8 sugieren concentración en valores medio-altos entre quienes respondieron esa variable.

#### Comparaciones salariales

**Salario por modalidad laboral:**

| Modalidad | n válido salario | Media USD | Mediana USD | Q1 | Q3 |
|---|---:|---:|---:|---:|---:|
| Remoto | 27 | 109,386.33 | 102,000.00 | 65,581.00 | 153,248.00 |
| Híbrido | 15 | 103,283.93 | 100,000.00 | 41,098.00 | 132,470.50 |
| Presencial | 9 | 87,368.33 | 57,999.00 | 29,000.00 | 115,000.00 |

Dentro de los salarios válidos, las medianas de remoto e híbrido son superiores a la presencial. No obstante, el tamaño muestral salarial es pequeño, especialmente en presencial, por lo que se interpreta como comparación descriptiva, no como evidencia causal.

**Salario por adopción de IA:**

| Adopción de IA | n válido salario | Media USD | Mediana USD | Q1 | Q3 |
|---|---:|---:|---:|---:|---:|
| Sí usa IA | 32 | 98,904.25 | 96,500.00 | 57,193.50 | 129,879.50 |
| No usa y no planea usar | 13 | 91,150.38 | 85,000.00 | 44,586.00 | 140,000.00 |
| No usa, pero planea usar pronto | 6 | 156,519.00 | 148,703.00 | 86,462.25 | 193,750.00 |

La categoría "No usa, pero planea usar pronto" presenta la mediana salarial más alta, pero solo cuenta con 6 salarios válidos. Por tanto, este resultado debe tratarse como señal exploratoria inestable.

**Salario por experiencia profesional:**

| Banda de experiencia | n válido salario | Media USD | Mediana USD |
|---|---:|---:|---:|
| 0-2 años | 4 | 12,310.75 | 10,047.50 |
| 3-5 años | 3 | 69,864.00 | 66,592.00 |
| 6-10 años | 14 | 90,123.93 | 95,647.50 |
| 11-20 años | 18 | 118,052.78 | 102,934.00 |
| 21+ años | 12 | 136,957.08 | 115,509.00 |

La comparación por bandas muestra una tendencia ascendente general en la mediana salarial conforme aumenta la experiencia. Los grupos de 0-2 y 3-5 años tienen pocos casos válidos, por lo que requieren cautela.

#### Regresión y correlación

Modelo principal:

```text
Salario anual P99 = 62619.384 + 2762.579 * Experiencia profesional
```

| Modelo | n válido | Pearson r | R² | Interpretación |
|---|---:|---:|---:|---|
| Salario anual P99 vs experiencia profesional | 51 | 0.406 | 0.165 | Asociación positiva moderada. |
| Satisfacción laboral vs salario anual P99 | 39 | -0.084 | 0.007 | Asociación muy débil. |
| Satisfacción laboral vs experiencia profesional | 254 | 0.085 | 0.007 | Asociación muy débil. |

En el modelo principal, `R² = 0.165` indica que la regresión lineal simple explica aproximadamente 16.5% de la variación observada del salario dentro de los casos válidos. La pendiente positiva sugiere que cada año adicional de experiencia se asocia con un aumento estimado de USD 2,762.58 en el salario anual, dentro de esta muestra. Esta lectura no prueba causalidad y no controla otras variables como país, rol, industria o nivel de seniority.

#### Probabilidad

| Evento | Numerador | Denominador | Probabilidad | Porcentaje |
|---|---:|---:|---:|---:|
| P(A): usa IA | 270 | 500 | 0.540 | 54.0% |
| P(B): trabaja remoto | 180 | 500 | 0.360 | 36.0% |
| P(C): satisfacción alta | 115 | 500 | 0.230 | 23.0% |
| P(A ∩ C): usa IA y satisfacción alta | 65 | 500 | 0.130 | 13.0% |
| P(D \| B): salario alto dado remoto | 8 | 180 | 0.044 | 4.4% |
| P(A \| B): usa IA dado remoto | 103 | 180 | 0.572 | 57.2% |
| P(D \| E): salario alto dado más de 10 años | 11 | 211 | 0.052 | 5.2% |
| P(C \| A): satisfacción alta dado uso de IA | 65 | 270 | 0.241 | 24.1% |
| P(C \| B): satisfacción alta dado remoto | 51 | 180 | 0.283 | 28.3% |

El tercer cuartil salarial usado para definir salario alto fue USD 145,747.00 sobre salarios válidos. En probabilidades condicionales como `P(D | B)` y `P(D | E)`, el denominador corresponde al evento condicionante. Debido a los faltantes de salario, quienes no tienen salario válido no entran como salario alto; por eso estas probabilidades deben leerse con cautela.

### 5.2 Interpretación de los Resultados y Conclusiones Directas

Los resultados sugieren que, dentro de la muestra analizada, predominan perfiles con modalidad remota o híbrida y una adopción relevante de herramientas de IA. El trabajo remoto aparece como la modalidad más frecuente, pero la diferencia con modalidad híbrida es pequeña.

En salarios, la dispersión es alta y el tamaño válido es reducido. La media salarial de USD 103,705.98 supera a la mediana de USD 93,000.00, lo cual confirma que los valores altos influyen en el promedio. Por esto, las comparaciones salariales deben priorizar la mediana y los cuartiles.

La regresión entre experiencia y salario muestra una asociación positiva moderada, pero el modelo explica una parte limitada de la variación salarial. Esto es esperable porque el salario depende de múltiples factores no incluidos en una regresión simple: país, industria, seniority, especialización, empresa, moneda, tamaño de organización y mercado laboral.

La satisfacción laboral muestra asociaciones muy débiles con salario y experiencia en los modelos secundarios. Por tanto, con estos datos no hay evidencia descriptiva suficiente para afirmar que mayor salario o mayor experiencia se relacionen fuertemente con mayor satisfacción laboral.

## 6. Conclusiones y Recomendaciones

### 6.1 Resumen de Hallazgos

1. La muestra activa contiene 500 registros y permite aplicar conceptos fundamentales de Estadística Aplicada sobre un problema TIC real.
2. La modalidad remota es la más frecuente con 36.0%, seguida por modalidad híbrida con 34.0%.
3. El 54.0% de la muestra declara usar herramientas de IA.
4. Los salarios válidos son pocos en relación con el total de la muestra: 51 de 500 registros.
5. El salario anual tiene alta dispersión; la mediana de USD 93,000.00 es más estable que la media.
6. La experiencia profesional tiene media de 12.78 años y mediana de 10 años.
7. La satisfacción laboral válida presenta media de 6.91 y mediana de 7.
8. La regresión principal muestra asociación positiva moderada entre experiencia y salario, con `r = 0.406` y `R² = 0.165`.
9. Las relaciones entre satisfacción laboral, salario y experiencia son muy débiles dentro de la muestra.
10. Las probabilidades calculadas permiten practicar eventos simples, conjuntos y condicionales, pero deben interpretarse con denominadores claros y sin causalidad.

### 6.2 Implicaciones para el Ámbito TIC

Para el ámbito TIC, el análisis muestra cómo una encuesta profesional puede transformarse en información organizada mediante procesos de limpieza, validación, análisis estadístico y visualización. La experiencia profesional aparece asociada con mayores salarios dentro de los casos válidos, lo cual es coherente con dinámicas laborales del sector, pero no suficiente para explicar toda la variación salarial.

La presencia de IA en más de la mitad de la muestra evidencia que estas herramientas ya forman parte del entorno de desarrollo de software. Sin embargo, no se observa una conclusión causal sobre satisfacción o salario asociada al uso de IA. Esto refuerza la necesidad de diferenciar entre descripción estadística y explicación causal.

Como recomendación metodológica, futuros análisis deberían incorporar más registros salariales válidos, controlar variables por país e industria, y considerar modelos multivariados solo si se explica adecuadamente la codificación de variables categóricas. Para la sustentación semestral, el enfoque actual es adecuado porque cubre organización de datos, medidas descriptivas, regresión, correlación y probabilidad con una herramienta interactiva verificable.

## 7. Referencias

- Stack Overflow. (2024). *Stack Overflow Developer Survey 2024*. Fuente original de datos del proyecto.
- Proyecto local `OpenByKir`: `README.md`, `docs/APP_DOCUMENTATION.md` y `public/data/stackoverflow/cleaning_report.md`.
- Código fuente del dashboard: `src/lib/stats.ts`, `src/lib/frequencies.ts`, `src/lib/regression.ts`, `src/lib/probability.ts`, `src/lib/workbookLoader.ts`.
- Workbook activo: `public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx`, hoja `Muestra_limpia_500`.

## 8. Anexos: código obligatorio y evidencia del dashboard

El detalle técnico se separa en `docs/ANEXO_TECNICO_DASHBOARD.md`. Como evidencia principal:

- `src/config/dataSource.ts` define la hoja activa `Muestra_limpia_500`.
- `src/hooks/useWorkbookData.ts` expone `rows` desde `sampleRows`.
- `src/lib/workbookLoader.ts` lee el workbook y valida columnas requeridas.
- `src/lib/stats.ts` implementa medidas descriptivas.
- `src/lib/frequencies.ts` implementa tablas de frecuencia.
- `src/lib/regression.ts` implementa Pearson, regresión lineal, R² y residuos.
- `src/lib/probability.ts` implementa probabilidad como numerador/denominador.
- Las páginas del dashboard visualizan los módulos: Dashboard, Frecuencias, Medidas descriptivas, Comparaciones salariales, Regresión/correlación y Probabilidades.

El dashboard se presenta como herramienta de comunicación estadística, no como sustituto del análisis.
