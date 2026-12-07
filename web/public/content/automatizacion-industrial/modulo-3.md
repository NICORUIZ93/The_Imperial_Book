# Módulo 3: Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)

**Objetivo:** Secuencias temporizadas sin bloqueos y conteo de piezas/ciclos.

#### Problema de apertura
En una aplicación real de **Timers/Counters**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Secuencias temporizadas sin bloqueos y conteo de piezas/ciclos.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de autómatas programables (PLC), lenguajes IEC 61131-3 y seguridad centrada en **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)**. |
| **Para qué sirve** | Para secuenciar y controlar procesos industriales en tiempo real determinista dentro del flujo de Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD). |
| **De dónde sale** | Surge del ciclo de scan determinista, GRAFCET y enclavamientos fail-safe. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba parada de emergencia NC y transición entre estados. |


### Tema 1: Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD) · Aplicación · 2 h

Secuencias temporizadas sin bloqueos y conteo de piezas/ciclos.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Timers/Counters**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Timers/Counters** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En rectificación, cada diodo en serie descuenta \(\approx 0.7\,\text{V}\) al pico senoidal \(V_{s,\text{pico}} = V_{\text{rms}}\sqrt{2}\). Con filtro capacitivo, entre picos el capacitor sostiene la carga descargándose casi linealmente: \(V_r \approx \frac{I_L}{f_{\text{riz}} C}\).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que la tensión pico en la carga sea menor que el pico del secundario y que las unidades de \(I_L/(f_{\text{riz}} C)\) den voltios.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Temporizadores (TON, TOF, TP) y Contadores (CTU, CTD)** consolidado, avanzas al siguiente eslabón de la ruta.
