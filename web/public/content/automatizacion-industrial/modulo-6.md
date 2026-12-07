# Módulo 6: Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)

**Objetivo:** Conversión de cuentas crudas (0–27648 / 4–20 mA) a unidades de ingeniería reales y detección de fallas.

#### Problema de apertura
En una aplicación real de **Analógicas en PLC**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Conversión de cuentas crudas (0–27648 / 4–20 mA) a unidades de ingeniería reales y detección de fallas.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de autómatas programables (PLC), lenguajes IEC 61131-3 y seguridad centrada en **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)**. |
| **Para qué sirve** | Para secuenciar y controlar procesos industriales en tiempo real determinista dentro del flujo de Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X). |
| **De dónde sale** | Surge del ciclo de scan determinista, GRAFCET y enclavamientos fail-safe. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba parada de emergencia NC y transición entre estados. |


### Tema 1: Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X) · Integración · 2 h

Conversión de cuentas crudas (0–27648 / 4–20 mA) a unidades de ingeniería reales y detección de fallas.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Analógicas en PLC**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Analógicas en PLC** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo diferencial e integral modela tasas de cambio instantáneas y acumulación continua. Para resolver límites indeterminados se factoriza o aplica L'Hôpital; en integrales se busca una antiderivada por sustitución o partes; en EDOs se separa o usa ecuación característica.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Deriva la antiderivada hallada o sustituye la función solución en la EDO original para verificar la identidad.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Procesamiento de entradas/salidas analógicas (escalado NORM_X/SCALE_X)** consolidado, avanzas al siguiente eslabón de la ruta.
