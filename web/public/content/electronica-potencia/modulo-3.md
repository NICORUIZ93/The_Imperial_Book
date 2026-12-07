# Módulo 3: Rectificadores no controlados y controlados (Tiristores/SCR)

**Objetivo:** Puentes monofásicos/trifásicos, rizado, filtrado capacitivo y ángulo de disparo \(\alpha\).

#### Problema de apertura
En una aplicación real de **Rectificadores**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Rectificadores no controlados y controlados (Tiristores/SCR)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Puentes monofásicos/trifásicos, rizado, filtrado capacitivo y ángulo de disparo \(\alpha\).). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Rectificadores no controlados y controlados (Tiristores/SCR)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de convertidores conmutados (rectificadores, DC-DC, inversores PWM) centrada en **Rectificadores no controlados y controlados (Tiristores/SCR)**. |
| **Para qué sirve** | Para transformar energía eléctrica con alta eficiencia hacia cargas y motores dentro del flujo de Rectificadores no controlados y controlados (Tiristores/SCR). |
| **De dónde sale** | Surge del balance volt-segundo en inductores y carga en capacitores. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Rectificadores no controlados y controlados (Tiristores/SCR)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica ciclo útil D en (0,1), rizado y pérdidas térmicas. |


### Tema 1: Rectificadores no controlados y controlados (Tiristores/SCR) · Aplicación · 2 h

Puentes monofásicos/trifásicos, rizado, filtrado capacitivo y ángulo de disparo \(\alpha\).

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Rectificadores**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Rectificadores no controlados y controlados (Tiristores/SCR)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Rectificadores** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Rectificadores no controlados y controlados (Tiristores/SCR)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Rectificadores no controlados y controlados (Tiristores/SCR)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Rectificadores no controlados y controlados (Tiristores/SCR)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En rectificación, cada diodo en serie descuenta \(\approx 0.7\,\text{V}\) al pico senoidal \(V_{s,\text{pico}} = V_{\text{rms}}\sqrt{2}\). Con filtro capacitivo, entre picos el capacitor sostiene la carga descargándose casi linealmente: \(V_r \approx \frac{I_L}{f_{\text{riz}} C}\).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que la tensión pico en la carga sea menor que el pico del secundario y que las unidades de \(I_L/(f_{\text{riz}} C)\) den voltios.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Rectificadores no controlados y controlados (Tiristores/SCR)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Rectificadores no controlados y controlados (Tiristores/SCR)** consolidado, avanzas al siguiente eslabón de la ruta.
