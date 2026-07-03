# StackDev Stats Dashboard

Aplicacion React/Vite/TypeScript para sustentar un proyecto semestral de Estadistica Aplicada usando variables del **Stack Overflow Developer Survey 2024**.

## Fuente activa

La app usa como base principal la hoja:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
Hoja: Muestra_limpia_500
```

Esa muestra de 500 filas controla dashboard, base de datos, frecuencias, descriptivos, comparaciones salariales, regresion y probabilidades.

## Archivos reproducibles no usados por la UI activa

Estos archivos permanecen en el proyecto como evidencia tecnica de limpieza y trazabilidad, pero no controlan los calculos visibles de la app:

```text
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean.csv
public/data/stackoverflow/stackoverflow_clean_sample_500.csv
public/data/stackoverflow/stackoverflow_aggregates.xlsx
public/data/stackoverflow/stackoverflow_aggregates.json
public/data/stackoverflow/cleaning_report.md
```

## Documentacion

La documentacion completa de la aplicacion esta en:

```text
docs/APP_DOCUMENTATION.md
```

## Comandos

```bash
npm install
npm run dev
npm run test
npm run build
```

Para regenerar los archivos reproducibles desde el ZIP original:

```bash
python scripts/clean_stackoverflow_2024.py
```

Si Python no tiene soporte XLSX instalado:

```bash
pip install -r requirements.txt
```

## Principio metodologico

Los resultados son descriptivos y exploratorios. La app muestra asociaciones observadas dentro de la muestra de 500, no causalidad ni representatividad total del universo Stack Overflow.
