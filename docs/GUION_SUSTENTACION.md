# Guion de Sustentación - 10 a 12 minutos

## 0. Apertura breve

Buenos días. Nuestro proyecto se titula **"Relación entre experiencia profesional, modalidad laboral, adopción de inteligencia artificial y compensación anual en desarrolladores: un análisis estadístico aplicado con datos de Stack Overflow Developer Survey 2024"**.

El objetivo no fue crear solo una aplicación, sino usar un dashboard como herramienta para aplicar Estadística Aplicada sobre un problema real del ámbito TIC.

## 1. Contexto del problema

En el sector de software hay cambios importantes: más trabajo remoto, más uso de herramientas de inteligencia artificial, diferencias salariales por experiencia y perfiles profesionales muy diversos.

La pregunta general fue: **¿qué asociaciones se observan entre experiencia profesional, modalidad laboral, adopción de IA, salario y satisfacción laboral dentro de una muestra de desarrolladores?**

Desde el inicio aclaramos que el análisis es descriptivo y exploratorio. No buscamos probar causalidad ni representar a todos los desarrolladores del mundo.

## 2. Fuente de datos

La fuente activa usada por la app y por el informe es el archivo:

```text
public/data/stackoverflow/Excel datos de semestral esatdistik.xlsx
Hoja: Muestra_limpia_500
```

Esta hoja contiene 500 registros. Es la base principal del dashboard.

Existen archivos reproducibles del dataset completo, pero se conservan solo como evidencia técnica. Las conclusiones visibles salen de la muestra de 500 registros.

## 3. Variables analizadas

Las variables principales fueron:

- País.
- Modalidad laboral.
- Tipo de desarrollador.
- Industria.
- Adopción de IA.
- Años de experiencia profesional.
- Salario anual en USD.
- Salario filtrado por P99.
- Satisfacción laboral.
- Grupo de edad.

La unidad de análisis es una respuesta individual de la encuesta.

## 4. Módulo I: conceptos fundamentales

Aplicamos conceptos básicos:

- Población de interés: desarrolladores y profesionales TIC.
- Muestra: 500 respuestas limpias.
- Unidad de análisis: cada desarrollador encuestado.
- Variables nominales: país, modalidad, industria, IA.
- Variables cuantitativas: experiencia, salario, satisfacción.
- Variable ordinal: edad por grupo.

También consideramos una limitación importante: Stack Overflow es una encuesta voluntaria, por lo que no se debe interpretar como muestra probabilística universal.

## 5. Módulo II: organización y representación

En frecuencias encontramos:

- Trabajo remoto: 180 respuestas, 36.0%.
- Trabajo híbrido: 170 respuestas, 34.0%.
- Presencial: 72 respuestas, 14.4%.
- Sin dato en modalidad: 78 respuestas, 15.6%.

En adopción de IA:

- Sí usa IA: 270 respuestas, 54.0%.
- No usa y no planea usar: 169 respuestas, 33.8%.
- No usa, pero planea usar pronto: 61 respuestas, 12.2%.

El dashboard muestra estas distribuciones en tablas y gráficas de barras/circulares para facilitar la lectura.

## 6. Módulo III: medidas descriptivas

Para experiencia profesional:

- n válido: 434.
- Media: 12.78 años.
- Mediana: 10 años.
- Q1: 5 años.
- Q3: 19 años.
- Desviación estándar: 9.69.

Para salario anual filtrado:

- n válido: 51.
- Media: USD 103,705.98.
- Mediana: USD 93,000.00.
- Q1: USD 54,240.00.
- Q3: USD 145,747.00.
- Desviación estándar: USD 68,373.87.

Aquí es importante explicar que la mediana es más representativa que la media porque los salarios suelen tener valores extremos. Por eso, en comparaciones salariales priorizamos la mediana.

Para satisfacción laboral:

- n válido: 262.
- Media: 6.91.
- Mediana: 7.
- Q1: 6.
- Q3: 8.

Esto sugiere una satisfacción medio-alta entre quienes respondieron esa pregunta.

## 7. Comparaciones salariales

Por modalidad laboral:

- Remoto: mediana USD 102,000.00, n=27.
- Híbrido: mediana USD 100,000.00, n=15.
- Presencial: mediana USD 57,999.00, n=9.

Se observa que remoto e híbrido tienen medianas más altas dentro de los salarios válidos. Pero debemos tener cuidado: no podemos decir que trabajar remoto cause mayor salario, porque no controlamos país, industria, seniority ni empresa.

Por adopción de IA:

- Sí usa IA: mediana USD 96,500.00, n=32.
- No usa y no planea usar: mediana USD 85,000.00, n=13.
- No usa, pero planea usar pronto: mediana USD 148,703.00, n=6.

El último grupo tiene mediana alta, pero solo 6 salarios válidos. Por eso se interpreta con cautela.

## 8. Módulo IV: regresión y correlación

La regresión principal fue:

```text
Salario anual P99 = 62619.384 + 2762.579 * Experiencia profesional
```

Resultados:

- n válido: 51.
- Pearson: 0.406.
- R²: 0.165.

Interpretación:

Existe una asociación positiva moderada entre experiencia profesional y salario dentro de los casos válidos. La pendiente indica que, en promedio dentro de esta muestra, un año adicional de experiencia se asocia con USD 2,762.58 adicionales en salario anual estimado.

Pero `R² = 0.165` significa que el modelo solo explica 16.5% de la variación observada. El resto puede depender de país, industria, rol, empresa, moneda y otros factores no incluidos.

Conclusión clave: asociación sí; causalidad no.

## 9. Módulo V: probabilidad

Definimos eventos:

- A: usa IA.
- B: trabaja remoto.
- C: satisfacción laboral alta.
- D: salario por encima del tercer cuartil.
- E: más de 10 años de experiencia.

Resultados:

- P(A) = 270/500 = 54.0%.
- P(B) = 180/500 = 36.0%.
- P(C) = 115/500 = 23.0%.
- P(A ∩ C) = 65/500 = 13.0%.
- P(D | B) = 8/180 = 4.4%.
- P(A | B) = 103/180 = 57.2%.
- P(C | B) = 51/180 = 28.3%.

Esto permite mostrar eventos simples, conjuntos y condicionales. En salario hay muchos faltantes, por lo que las probabilidades relacionadas con D deben interpretarse con cuidado.

## 10. Papel del dashboard

El dashboard organiza y visualiza el análisis. Sus páginas principales son:

- Dashboard general.
- Base de datos.
- Frecuencias.
- Medidas descriptivas.
- Comparaciones salariales.
- Regresión y correlación.
- Probabilidades.
- Ficha técnica.

La app no reemplaza el análisis estadístico; lo hace más claro, verificable y fácil de sustentar.

## 11. Limitaciones

Las principales limitaciones son:

- La muestra activa tiene 500 registros.
- La encuesta es voluntaria.
- Hay muchos faltantes en salario, industria y satisfacción.
- Solo 51 registros tienen salario válido.
- Algunos grupos comparativos tienen n pequeño.
- La regresión es simple, no multivariada.
- No se puede afirmar causalidad.

## 12. Cierre

En conclusión, el proyecto aplica los módulos de Estadística Aplicada sobre un problema TIC real. Se organizaron datos, se calcularon frecuencias, descriptivos, comparaciones, regresiones y probabilidades.

Los resultados sugieren que en la muestra predominan modalidades remota e híbrida, más de la mitad declara usar IA, y la experiencia profesional tiene una asociación positiva moderada con el salario. Sin embargo, todas las conclusiones se limitan a la muestra de 500 registros y deben interpretarse como exploratorias.

## Preguntas posibles y respuestas cortas

**¿Por qué no usan los 65 mil registros como base principal?**  
Porque la entrega y el dashboard activo se definieron sobre `Muestra_limpia_500`. Los archivos completos quedan como trazabilidad, no como fuente visible.

**¿Por qué priorizan la mediana salarial?**  
Porque los salarios tienen alta dispersión y valores extremos; la mediana representa mejor el centro que la media.

**¿El trabajo remoto causa mayor salario?**  
No. Solo se observa una diferencia descriptiva en la muestra. No hay control causal.

**¿La IA mejora la satisfacción laboral?**  
No se puede afirmar. La probabilidad `P(C | A)` es descriptiva y no causal.

**¿Por qué no hicieron regresión múltiple?**  
Porque requeriría codificar variables categóricas con dummies y explicar un modelo más avanzado. Para el alcance semestral se usó regresión lineal simple.

