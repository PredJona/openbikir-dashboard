# Sofia Stats Dashboard

Aplicación web para el proyecto **Análisis estadístico de factores académicos y hábitos de vida en estudiantes de Ingeniería en Sistemas**.

## Objetivo estadístico

La app carga la encuesta real incluida en `public/data/OpenBiKir/openbikir-encuesta.xlsx`, permite subir un Excel compatible desde la interfaz, normaliza sus columnas, recalcula tablas de frecuencia, medidas descriptivas, gráficas, correlación y regresión. No usa datos inventados ni gráficas estáticas.

## Tecnologías

- Vite, React y TypeScript estricto
- Tailwind CSS
- Recharts
- TanStack Table
- Framer Motion
- `xlsx`
- lucide-react
- Vitest

## Cómo instalar

```bash
npm install
```

## Cómo ejecutar

```bash
npm run dev
```

## Comandos útiles

```bash
npm run build
npm run test
npm run preview
```

## Archivos Excel

Los archivos originales del ZIP están en:

```text
public/data/OpenBiKir/
```

La aplicación lee el archivo de respuestas en el navegador. Si una columna requerida falta, muestra un error claro. Si aparece un dato inválido, por ejemplo una edad no numérica, lo conserva en tabla pero lo excluye de cálculos numéricos. El último Excel subido se conserva localmente para la siguiente visita y puede restablecerse al ejemplo base.

## Estructura

```text
src/
  components/
    cards/
    charts/
    layout/
    settings/
    tables/
  hooks/
  lib/
    excelLoader.ts
    stats.ts
    frequencies.ts
    regression.ts
    chartHelpers.ts
    encodings.ts
    interpretations.ts
  pages/
  tests/
  types/
```

## Fórmulas implementadas

- Media aritmética, ponderada, geométrica y armónica
- Mediana, moda, cuartiles, deciles y percentiles
- Rango, varianza muestral, desviación estándar y coeficiente de variación
- Sesgo, curtosis y coeficiente de Gini exploratorio
- Frecuencias absoluta, relativa, porcentual y acumuladas
- Regresión lineal simple, Pearson, R² y Durbin-Watson

## Capturas sugeridas (buscar en presentación o generar desde la app)

- Dashboard principal con KPI y gráficas
- Tabla de respuestas con filtros activos
- Frecuencias de horas de sueño o uso de IA
- Medidas descriptivas de índice académico
- Regresión de horas de estudio vs índice académico
- Checklist de ficha técnica

## Limitaciones

La muestra tiene 45 respuestas, por lo que las conclusiones deben presentarse como exploratorias. Varias variables son ordinales y se calculan mediante marcas de clase o codificaciones aproximadas, lo cual se explica en la app.

## Mejoras futuras

- Exportar reportes PDF
- Añadir intervalos de confianza
- Comparar resultados contra los libros de Excel pretrabajados
- Exportar el Excel normalizado además del CSV
