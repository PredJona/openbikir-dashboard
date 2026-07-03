# Plan de Mejora del Dashboard de Estadística Aplicada

## Proyecto

**StackDev Stats Dashboard**  
Aplicación dashboard para el proyecto semestral de Estadística Aplicada basado en datos del **Stack Overflow Developer Survey 2024**.

## Objetivo general del plan

Mejorar el dashboard para que funcione como una herramienta estadística defendible en la sustentación del semestral, no solo como una página visual con gráficas.

La app debe demostrar de forma clara:

- Organización de datos.
- Clasificación de variables.
- Tablas de frecuencia.
- Medidas descriptivas.
- Comparación de grupos.
- Correlación y regresión.
- Probabilidad simple, conjunta y condicional.
- Interpretación de resultados.
- Limitaciones metodológicas.
- Código limpio y documentado.

---

# 1. Enfoque principal del dashboard

## Problema central

El dashboard debe responder esta pregunta de investigación:

> ¿Cómo se relacionan la experiencia profesional, modalidad laboral, adopción de inteligencia artificial, país e industria con el salario anual y la satisfacción laboral de los desarrolladores encuestados?

## Regla principal

No convertir el proyecto en una aplicación demasiado grande. El objetivo es hacer un análisis estadístico claro, acotado y bien explicado.

El proyecto debe mantenerse dentro de Estadística Aplicada, no transformarse en un proyecto de machine learning, backend empresarial o sistema con login.

---

# 2. Fase 1: Mejorar la pantalla principal

## Problema actual

El dashboard muestra KPIs y gráficas, pero necesita una narrativa estadística más clara. El profesor debe entender desde el inicio qué se está analizando, con qué datos y bajo qué limitaciones.

## Mejoras propuestas

### 2.1. Agregar tarjeta de pregunta de investigación

Crear una tarjeta visible en el dashboard inicial con el texto:

> Este dashboard analiza una muestra limpia de 500 respuestas del Stack Overflow Developer Survey 2024 para estudiar asociaciones entre experiencia profesional, modalidad laboral, adopción de IA, salario anual y satisfacción laboral. Los resultados son descriptivos y exploratorios; no prueban causalidad.

### 2.2. Agregar bloque de contexto de la muestra

Debe mostrar:

- Fuente de datos.
- Tamaño de muestra.
- Variables principales.
- Cantidad de salarios válidos.
- Cantidad de respuestas válidas de satisfacción laboral.
- Advertencia sobre datos faltantes.

### 2.3. Agregar ruta del análisis

Crear tarjetas o botones para navegar a:

- Frecuencias.
- Medidas descriptivas.
- Comparaciones salariales.
- Regresión y correlación.
- Probabilidad.
- Ficha técnica.

## Resultado esperado

La pantalla principal debe funcionar como una introducción académica al análisis, no solo como un resumen visual.

---

# 3. Fase 2: Mejorar la ficha técnica

## Problema actual

La ficha técnica existe, pero debe verse más formal y metodológica.

## Secciones que debe incluir

### 3.1. Unidad de análisis

> Cada fila representa una respuesta individual de un desarrollador o persona vinculada con programación.

### 3.2. Población de interés

> Desarrolladores y personas relacionadas con programación que respondieron la encuesta Stack Overflow Developer Survey 2024.

### 3.3. Muestra usada

> 500 registros limpios de la hoja `Muestra_limpia_500`.

### 3.4. Tipo de estudio

> Investigación cuantitativa, descriptiva, correlacional y no experimental.

### 3.5. Fuente de datos

> Stack Overflow Developer Survey 2024, procesada en un archivo Excel del proyecto semestral.

### 3.6. Limitaciones metodológicas

Incluir claramente:

- La encuesta es voluntaria.
- La muestra usada es de 500 registros.
- Hay datos faltantes en salario, satisfacción e industria.
- Hay valores extremos en salario.
- Las conclusiones son asociaciones observadas, no causalidad.
- Algunos grupos pueden tener pocos casos válidos.

## Resultado esperado

La ficha técnica debe permitir defender el dashboard como una herramienta estadística seria.

---

# 4. Fase 3: Fortalecer medidas descriptivas

## Problema actual

La app calcula muchas medidas, pero cada medida debe responder una pregunta concreta.

## Mejoras propuestas

### 4.1. Para salario anual

Mostrar:

- Media.
- Mediana.
- Moda, si aplica.
- Q1.
- Q3.
- P90.
- P99.
- Rango.
- Varianza.
- Desviación estándar.
- Coeficiente de variación.
- Sesgo.
- Curtosis.
- Cantidad de outliers.

Interpretación sugerida:

> La mediana es más representativa que la media porque los salarios suelen presentar valores extremos altos que distorsionan el promedio.

### 4.2. Para experiencia profesional

Mostrar:

- Histograma.
- Caja y bigote.
- Media.
- Mediana.
- Cuartiles.
- Desviación estándar.

Interpretación sugerida:

> La experiencia profesional permite estudiar si existe asociación con la compensación anual y la satisfacción laboral.

### 4.3. Para satisfacción laboral

Mostrar:

- Gráfico de barras por puntuación.
- Media.
- Mediana.
- Moda.
- Distribución completa.

Interpretación sugerida:

> La satisfacción laboral se analiza como una escala de 0 a 10, pero debe interpretarse con cuidado porque representa una percepción subjetiva del encuestado.

## Visuales recomendados

- Histograma de salario.
- Boxplot de salario.
- Histograma de experiencia.
- Boxplot de experiencia.
- Barras de satisfacción laboral.

## Resultado esperado

La página de descriptivos debe dejar claro por qué se usa cada medida y qué significa cada resultado.

---

# 5. Fase 4: Mejorar comparaciones salariales

## Problema actual

Comparar salarios usando solo la media puede ser engañoso por la presencia de valores extremos.

## Mejora principal

La comparación salarial debe priorizar la **mediana**, no el promedio.

## Comparaciones mínimas

Comparar salario y satisfacción según:

- Modalidad laboral.
- Uso de IA.
- País.
- Industria.
- Tipo de desarrollador.
- Experiencia profesional.

## Indicadores por grupo

Cada grupo debe mostrar:

- n válido.
- Media.
- Mediana.
- Q1.
- Q3.
- Desviación estándar.
- Coeficiente de variación.

## Alertas necesarias

Si un grupo tiene pocos casos válidos, mostrar:

> Interpretar con cautela: grupo con pocos casos válidos.

## Títulos recomendados para gráficas

Usar:

> Mediana salarial por modalidad laboral

No usar como gráfica principal:

> Promedio salarial por modalidad laboral

## Resultado esperado

Las comparaciones deben ser más justas y más fáciles de defender en la sustentación.

---

# 6. Fase 5: Mejorar regresión y correlación

## Problema actual

La regresión simple salario vs. experiencia es útil, pero puede quedarse corta frente a los objetivos de la propuesta.

## Mejora mínima obligatoria

Mantener la regresión:

```text
Salario = a + b(Experiencia)
```

Mostrar:

- Diagrama de dispersión.
- Línea de tendencia.
- Ecuación de regresión.
- Pendiente.
- Intercepto.
- Coeficiente de correlación de Pearson.
- Coeficiente de determinación R².
- Tabla de residuos.
- Interpretación del modelo.
- Advertencia de no causalidad.

## Interpretación sugerida

> La pendiente indica el cambio promedio estimado en el salario por cada año adicional de experiencia profesional dentro de la muestra. El valor de R² indica qué proporción de la variación del salario puede explicarse por el modelo lineal simple. Esta relación no debe interpretarse como causalidad.

## Segunda regresión recomendada

Agregar:

```text
Satisfacción laboral = a + b(Salario)
```

Objetivo:

Analizar si ganar más se asocia con mayor satisfacción laboral dentro de la muestra.

## Mejora avanzada opcional

Agregar regresión múltiple:

```text
Salario = a + b1(Experiencia) + b2(Remoto) + b3(IA)
```

Advertencia:

Solo implementar si el equipo puede explicar variables dummy. Si no se domina, es mejor dejar una regresión simple bien explicada.

## Resultado esperado

La página de regresión debe demostrar dominio de correlación, ecuación de predicción, R, R², residuos y limitaciones del modelo.

---

# 7. Fase 6: Fortalecer probabilidad

## Problema actual

La página de probabilidad puede parecer una calculadora si no se explica el significado de cada evento.

## Eventos recomendados

Definir los siguientes eventos:

```text
A = El desarrollador usa herramientas de IA.
B = El desarrollador trabaja de forma remota.
C = El desarrollador tiene satisfacción laboral alta.
D = El desarrollador tiene salario alto.
E = El desarrollador tiene más de 10 años de experiencia profesional.
```

## Probabilidades mínimas

Calcular:

- P(A)
- P(B)
- P(C)
- P(D)
- P(A ∩ B)
- P(A | B)
- P(D | E)
- P(C | A)
- P(C | B)

## Tabla sugerida

| Evento | Fórmula | Resultado |
|---|---:|---:|
| A | n(A) / 500 | % |
| B | n(B) / 500 | % |
| A ∩ B | n(A ∩ B) / 500 | % |
| A \| B | n(A ∩ B) / n(B) | % |
| D \| E | n(D ∩ E) / n(E) | % |

## Interpretación sugerida

> Si P(D | E) es mayor que P(D), entonces dentro de la muestra los desarrolladores con más de 10 años de experiencia tienen mayor proporción de salarios altos. Esto no prueba causalidad, pero sí muestra una asociación descriptiva.

## Resultado esperado

La página debe demostrar probabilidad simple, conjunta y condicional aplicada a un contexto real de tecnología.

---

# 8. Fase 7: Mejorar aspectos técnicos del código

## 8.1. Renombrar el archivo Excel

Nombre actual:

```text
Excel datos de semestral esatdistik.xlsx
```

Problemas:

- Tiene espacios.
- Tiene error ortográfico.
- No es un nombre profesional.
- Puede causar problemas de ruta en algunos entornos.

Nombre recomendado:

```text
stackoverflow_semester_dataset.xlsx
```

Ruta recomendada:

```text
public/data/stackoverflow/stackoverflow_semester_dataset.xlsx
```

Actualizar en el código:

```ts
export const REFERENCE_WORKBOOK_FILE =
  "/data/stackoverflow/stackoverflow_semester_dataset.xlsx";
```

---

## 8.2. Crear archivo de configuración de datos

Crear:

```text
src/config/dataSource.ts
```

Contenido sugerido:

```ts
export const DATA_SOURCE = {
  workbookPath: "/data/stackoverflow/stackoverflow_semester_dataset.xlsx",
  activeSheet: "Muestra_limpia_500",
  sampleScope: "sample_500",
};
```

Objetivo:

Evitar rutas fijas dispersas en varios archivos.

---

## 8.3. Crear componente de error de carga

Crear:

```text
src/components/DataLoadError.tsx
```

Debe mostrar:

- Archivo que falló.
- Hoja faltante.
- Columna faltante.
- Mensaje de corrección.

Ejemplo de mensaje:

> No se pudo cargar el workbook. Verifique que el archivo exista en `public/data/stackoverflow/` y que contenga la hoja `Muestra_limpia_500`.

---

## 8.4. Mejorar calidad de datos

Agregar una tabla de calidad de datos con:

| Variable | Válidos | Faltantes |
|---|---:|---:|
| Salario | n | n |
| Satisfacción | n | n |
| Industria | n | n |
| Experiencia | n | n |
| Modalidad laboral | n | n |

Objetivo:

Explicar por qué algunos análisis tienen menor cantidad de registros válidos.

---

## 8.5. Mejorar pruebas

Asegurar que pasen:

```bash
npm run test
npm run build
```

Pruebas mínimas:

- `stats.test.ts`
- `frequencies.test.ts`
- `probability.test.ts`
- `regression.test.ts`
- `workbookLoader.test.ts`

Casos que deben probarse:

- La media se calcula correctamente.
- La mediana ignora valores nulos.
- La probabilidad condicional no divide entre cero.
- La regresión no falla con pocos datos.
- El loader informa columnas faltantes.
- Los valores inválidos se excluyen del cálculo correspondiente.

---

# 9. Orden realista de implementación

## Día 1: Mejoras metodológicas visibles

Tareas:

- Agregar tarjeta de pregunta de investigación.
- Mejorar ficha técnica.
- Mostrar advertencia de no causalidad.
- Crear tabla de calidad de datos.
- Renombrar archivo Excel.

Prioridad:

Alta.

Motivo:

Son las mejoras que más impactan visualmente y académicamente.

---

## Día 2: Descriptivos y comparaciones

Tareas:

- Mejorar interpretación de media, mediana y cuartiles.
- Priorizar mediana salarial.
- Agregar alertas para grupos pequeños.
- Mejorar gráficos de salario, experiencia y satisfacción.

Prioridad:

Alta.

---

## Día 3: Regresión y probabilidad

Tareas:

- Mejorar interpretación de Pearson y R².
- Revisar regresión salario vs. experiencia.
- Agregar regresión satisfacción vs. salario.
- Definir eventos A, B, C, D y E.
- Mostrar probabilidades condicionales con explicación.

Prioridad:

Alta.

---

## Día 4: Calidad de código

Tareas:

- Crear `src/config/dataSource.ts`.
- Crear `DataLoadError.tsx`.
- Mejorar normalización.
- Ejecutar `npm run test`.
- Ejecutar `npm run build`.
- Revisar despliegue en Vercel.

Prioridad:

Media-alta.

---

## Día 5: Documentación y sustentación

Tareas:

- Actualizar `README.md`.
- Actualizar `docs/APP_DOCUMENTATION.md`.
- Crear sección de relación con Estadística Aplicada.
- Preparar capturas.
- Preparar guion de exposición de 10 a 12 minutos.

Prioridad:

Alta.

---

# 10. División del trabajo por integrantes

## Jonathan

Responsable de:

- Dashboard principal.
- Ficha técnica.
- Narrativa estadística.
- Textos de interpretación.

Tareas:

- Mejorar pantalla inicial.
- Crear sección de pregunta de investigación.
- Mejorar ficha técnica.
- Revisar que las conclusiones no afirmen causalidad.

---

## Emmanuel

Responsable de:

- Medidas descriptivas.
- Calidad de datos.
- Outliers.

Tareas:

- Crear tabla de válidos y faltantes.
- Mejorar interpretación de media, mediana y cuartiles.
- Revisar boxplots e histogramas.
- Documentar tratamiento de outliers.

---

## Nelfrid

Responsable de:

- Regresión.
- Correlación.
- Interpretación de modelos.

Tareas:

- Revisar salario vs. experiencia.
- Agregar satisfacción vs. salario.
- Interpretar R y R².
- Crear tabla de residuos.
- Agregar advertencia de no causalidad.

---

## David

Responsable de:

- Probabilidad.
- Pruebas.
- Documentación técnica.

Tareas:

- Crear eventos A, B, C, D y E.
- Calcular probabilidades simples, conjuntas y condicionales.
- Revisar tests.
- Actualizar README y documentación final.

---

# 11. Cambios que no se recomiendan ahora

No implementar por ahora:

- Login.
- Base de datos.
- Backend complejo.
- Machine learning.
- Internacionalización completa.
- Sistema de usuarios.
- APIs externas.
- Dashboard empresarial demasiado amplio.

## Justificación

Estas funciones consumen tiempo y no aportan directamente a los criterios del semestral. El profesor evaluará la aplicación correcta de conceptos estadísticos, la claridad de los resultados, el informe, el código y la sustentación.

---

# 12. Entregables finales esperados

Al terminar las mejoras, el proyecto debe tener:

- Dashboard funcional en Vercel.
- Código actualizado en GitHub.
- README mejorado.
- Documentación técnica actualizada.
- Ficha técnica clara.
- Tablas de frecuencia.
- Medidas descriptivas.
- Comparaciones salariales.
- Regresión y correlación.
- Probabilidades simples, conjuntas y condicionales.
- Capturas para el informe.
- Guion para sustentación.
- Evidencia de `npm run test`.
- Evidencia de `npm run build`.

---

# 13. Mensaje final para la sustentación

Este es el mensaje que el equipo debe poder defender:

> Nuestro dashboard analiza una muestra limpia de 500 respuestas del Stack Overflow Developer Survey 2024. Se aplicaron tablas de frecuencia, medidas descriptivas, comparación de grupos, correlación, regresión lineal y probabilidad condicional. El análisis se enfoca en salario anual, satisfacción laboral, experiencia profesional, modalidad de trabajo y adopción de inteligencia artificial. Los resultados son exploratorios porque la encuesta es voluntaria y la muestra no representa de forma perfecta a toda la población de desarrolladores.

---

# 14. Prioridades finales

## Prioridad 1

Mejorar la explicación metodológica y la ficha técnica.

## Prioridad 2

Fortalecer descriptivos, comparaciones salariales y visualizaciones.

## Prioridad 3

Mejorar regresión, correlación y probabilidades.

## Prioridad 4

Mejorar código, pruebas y documentación.

## Prioridad 5

Preparar sustentación y capturas para el informe final.
