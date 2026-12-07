# Módulo 5: Estabilidad en amplificadores y compensación dominante

**Objetivo:** Margen de fase en op-amps realimentados, cargas capacitivas y polo dominante.

#### Problema de apertura
En una aplicación real de **Estabilidad**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Estabilidad en amplificadores y compensación dominante**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Margen de fase en op-amps realimentados, cargas capacitivas y polo dominante.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Estabilidad en amplificadores y compensación dominante):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de etapas amplificadoras reales, realimentación y respuesta en frecuencia centrada en **Estabilidad en amplificadores y compensación dominante**. |
| **Para qué sirve** | Para procesar señales analógicas débiles controlando ganancia, ancho de banda y ruido dentro del flujo de Estabilidad en amplificadores y compensación dominante. |
| **De dónde sale** | Surge de los modelos incrementales de BJT/MOSFET y Op-Amp con GBWP finito. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Estabilidad en amplificadores y compensación dominante** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba margen de fase, excursión sin recorte y estabilidad. |


### Tema 1: Estabilidad en amplificadores y compensación dominante · Integración · 2 h

Margen de fase en op-amps realimentados, cargas capacitivas y polo dominante.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Estabilidad**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Estabilidad en amplificadores y compensación dominante** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Estabilidad** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Estabilidad en amplificadores y compensación dominante** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Estabilidad en amplificadores y compensación dominante**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Estabilidad en amplificadores y compensación dominante**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Estabilidad en amplificadores y compensación dominante** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Estabilidad en amplificadores y compensación dominante** consolidado, avanzas al siguiente eslabón de la ruta.
