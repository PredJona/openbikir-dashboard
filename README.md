# StackDev Stats Dashboard

Aplicación React/Vite/TypeScript para sustentar un proyecto semestral de Estadística Aplicada usando el **Stack Overflow Developer Survey 2024**.

La app ya no depende del Excel agregado como fuente principal. La fuente operativa actual es el dataset limpio completo:

```text
public/data/stackoverflow/stackoverflow_clean.json
public/data/stackoverflow/stackoverflow_clean.csv
```

El Excel anterior se conserva como referencia histórica y validación:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
```

## Documentación

La documentación completa de la aplicación está en:

```text
docs/APP_DOCUMENTATION.md
```

Incluye objetivo del proyecto, fuentes de datos, proceso de limpieza, arquitectura, páginas, cálculos estadísticos, flujo de uso, limitaciones, pruebas y guía para sustentación.

## Comandos

```bash
npm install
npm run dev
npm run test
npm run build
```

Para regenerar los datos limpios desde el ZIP original:

```bash
python scripts/clean_stackoverflow_2024.py
```

Si Python no tiene soporte XLSX instalado:

```bash
pip install -r requirements.txt
```

## Estado validado

- Dataset limpio: `65,437` filas.
- Salarios válidos: `23,435`.
- Salarios usados en cálculos principales, filtrados por P99: `23,200`.
- JobSat válido: `29,126`.
- Tests: `npm run test`.
- Build: `npm run build`.

## Principio metodológico

Los resultados son descriptivos y exploratorios. La app muestra asociaciones observadas, no causalidad.
