# Módulo 3: Respuesta en frecuencia de amplificadores BJT y MOSFET

**Objetivo:** Polos por capacitores de acoplo/desacople (baja frecuencia) y capacitancias parásitas + efecto Miller (alta frecuencia).

#### Problema de apertura
En una aplicación real de **Freq. Amplif.**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Respuesta en frecuencia de amplificadores BJT y MOSFET**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Polos por capacitores de acoplo/desacople (baja frecuencia) y capacitancias parásitas + efecto Miller (alta frecuencia).). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Respuesta en frecuencia de amplificadores BJT y MOSFET):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de etapas amplificadoras reales, realimentación y respuesta en frecuencia centrada en **Respuesta en frecuencia de amplificadores BJT y MOSFET**. |
| **Para qué sirve** | Para procesar señales analógicas débiles controlando ganancia, ancho de banda y ruido dentro del flujo de Respuesta en frecuencia de amplificadores BJT y MOSFET. |
| **De dónde sale** | Surge de los modelos incrementales de BJT/MOSFET y Op-Amp con GBWP finito. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Respuesta en frecuencia de amplificadores BJT y MOSFET** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba margen de fase, excursión sin recorte y estabilidad. |


### Tema 1: Respuesta en frecuencia de amplificadores BJT y MOSFET · Aplicación · 2,5 h

Polos por capacitores de acoplo/desacople (baja frecuencia) y capacitancias parásitas + efecto Miller (alta frecuencia).

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Freq. Amplif.**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Respuesta en frecuencia de amplificadores BJT y MOSFET** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Freq. Amplif.** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Respuesta en frecuencia de amplificadores BJT y MOSFET** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Respuesta en frecuencia de amplificadores BJT y MOSFET**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Respuesta en frecuencia de amplificadores BJT y MOSFET**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Respuesta en frecuencia de amplificadores BJT y MOSFET** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Respuesta en frecuencia de amplificadores BJT y MOSFET** consolidado, avanzas al siguiente eslabón de la ruta.
