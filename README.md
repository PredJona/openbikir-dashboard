# StackDev Stats Dashboard

Aplicación React/Vite/TypeScript para sustentar un proyecto semestral de Estadística Aplicada con datos del **Stack Overflow Developer Survey 2024**.

## Fuente de datos

El workbook oficial está en:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
```

La app trata ese Excel como fuente oficial y separa tres alcances:

- `sample_500`: cálculos reproducibles desde `Muestra_limpia_500`, la única hoja con filas individuales.
- `official_aggregate`: resultados oficiales calculados en el Excel sobre 65,437 respuestas.
- `validated_reference`: resultados usados para validar o contrastar, como probabilidades recalculadas.

El Excel no contiene las 65,437 filas crudas; por eso la app no afirma recalcular todo el dataset completo.

## Hojas usadas

- `Portada`: metadata y notas metodológicas.
- `Diccionario`: variables, escalas y procedencia.
- `Conteos_base`: conteos oficiales.
- `Frecuencias`: frecuencias oficiales.
- `Descriptiva`: descriptivos oficiales.
- `Grupos_salario`: comparaciones salariales oficiales.
- `Satisfaccion`: comparaciones de satisfacción.
- `Correl_Regresion`: matriz de correlación y regresión oficial.
- `Probabilidades`: probabilidades de referencia.
- `Datos_graficas`: datos agregados para visualización.
- `Muestra_limpia_500`: muestra limpia fila por fila.

## Cálculos implementados

- Frecuencias absolutas, relativas, porcentajes y acumuladas.
- Media, mediana, moda, cuartiles, P90, P99, rango, varianza, desviación estándar, CV, sesgo, curtosis, IQR, outliers 1.5 IQR y Gini.
- Comparaciones salariales por modalidad, IA, país e industria.
- Regresión lineal simple salario-experiencia con Pearson, R², residuos, histograma de residuos y Durbin-Watson.
- Probabilidades simples, conjuntas y condicionales recalculadas como `Numerador / Denominador`.

La columna `Probabilidad Excel` del workbook se ignora porque contiene fórmulas incorrectas fuera del rango válido `[0,1]`.

## Tecnologías

- Vite, React y TypeScript estricto
- Tailwind CSS
- Recharts
- TanStack Table
- Framer Motion
- `xlsx`
- lucide-react
- Vitest

## Comandos

```bash
npm install
npm run dev
npm run test
npm run build
```

## Limitaciones

La muestra fila por fila tiene 500 registros y pocos salarios válidos. Las conclusiones deben presentarse como descriptivas y exploratorias, no causales. Los agregados oficiales se muestran como resultados del workbook, no como datos crudos.
