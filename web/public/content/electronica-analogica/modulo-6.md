# Módulo 6: Filtros activos de orden superior (Sallen-Key y MFB)

**Objetivo:** Diseño de filtros pasa-bajos, pasa-altos y pasa-banda Butterworth/Chebyshev de 2.º orden.

#### Problema de apertura
En una aplicación real de **Filtros Activos**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Filtros activos de orden superior (Sallen-Key y MFB)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Diseño de filtros pasa-bajos, pasa-altos y pasa-banda Butterworth/Chebyshev de 2.º orden.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Filtros activos de orden superior (Sallen-Key y MFB)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de etapas amplificadoras reales, realimentación y respuesta en frecuencia centrada en **Filtros activos de orden superior (Sallen-Key y MFB)**. |
| **Para qué sirve** | Para procesar señales analógicas débiles controlando ganancia, ancho de banda y ruido dentro del flujo de Filtros activos de orden superior (Sallen-Key y MFB). |
| **De dónde sale** | Surge de los modelos incrementales de BJT/MOSFET y Op-Amp con GBWP finito. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Filtros activos de orden superior (Sallen-Key y MFB)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba margen de fase, excursión sin recorte y estabilidad. |


### Tema 1: Filtros activos de orden superior (Sallen-Key y MFB) · Integración · 2 h

Diseño de filtros pasa-bajos, pasa-altos y pasa-banda Butterworth/Chebyshev de 2.º orden.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Filtros Activos**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Filtros activos de orden superior (Sallen-Key y MFB)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Filtros Activos** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Filtros activos de orden superior (Sallen-Key y MFB)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Filtros activos de orden superior (Sallen-Key y MFB)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Filtros activos de orden superior (Sallen-Key y MFB)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo diferencial e integral modela tasas de cambio instantáneas y acumulación continua. Para resolver límites indeterminados se factoriza o aplica L'Hôpital; en integrales se busca una antiderivada por sustitución o partes; en EDOs se separa o usa ecuación característica.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Deriva la antiderivada hallada o sustituye la función solución en la EDO original para verificar la identidad.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Filtros activos de orden superior (Sallen-Key y MFB)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Filtros activos de orden superior (Sallen-Key y MFB)** consolidado, avanzas al siguiente eslabón de la ruta.
