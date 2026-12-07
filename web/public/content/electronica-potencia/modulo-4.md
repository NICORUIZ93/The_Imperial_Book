# Módulo 4: Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo

**Objetivo:** Balance volt-segundo en el inductor, ciclo útil \(D = V_o/V_i\) y dimensionado de \(L\) y \(C\).

#### Problema de apertura
En una aplicación real de **Convertidor Buck**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Balance volt-segundo en el inductor, ciclo útil \(D = V_o/V_i\) y dimensionado de \(L\) y \(C\).). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de convertidores conmutados (rectificadores, DC-DC, inversores PWM) centrada en **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo**. |
| **Para qué sirve** | Para transformar energía eléctrica con alta eficiencia hacia cargas y motores dentro del flujo de Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo. |
| **De dónde sale** | Surge del balance volt-segundo en inductores y carga en capacitores. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica ciclo útil D en (0,1), rizado y pérdidas térmicas. |


### Tema 1: Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo · Aplicación · 2,5 h

Balance volt-segundo en el inductor, ciclo útil \(D = V_o/V_i\) y dimensionado de \(L\) y \(C\).

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Convertidor Buck**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Convertidor Buck** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Convertidor DC-DC Reductor (Buck) en modo continuo y discontinuo** consolidado, avanzas al siguiente eslabón de la ruta.
