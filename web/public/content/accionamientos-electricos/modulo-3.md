# Módulo 3: Variadores de frecuencia (VFD): control escalar V/f constante

**Objetivo:** Relación tensión/frecuencia para mantener flujo constante, rampa de aceleración y boost de par.

#### Problema de apertura
En una aplicación real de **VFD Escalar V/f**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Variadores de frecuencia (VFD): control escalar V/f constante**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Relación tensión/frecuencia para mantener flujo constante, rampa de aceleración y boost de par.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Variadores de frecuencia (VFD): control escalar V/f constante):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de control de velocidad y par de motores mediante VFD, servo y FOC centrada en **Variadores de frecuencia (VFD): control escalar V/f constante**. |
| **Para qué sirve** | Para posicionar y regular cargas mecánicas industriales con respuesta dinámica precisa dentro del flujo de Variadores de frecuencia (VFD): control escalar V/f constante. |
| **De dónde sale** | Surge de las transformadas Clarke/Park y la electrónica de potencia aplicada. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Variadores de frecuencia (VFD): control escalar V/f constante** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba límites de corriente, rampa de par y lazo de velocidad. |


### Tema 1: Variadores de frecuencia (VFD): control escalar V/f constante · Aplicación · 2,5 h

Relación tensión/frecuencia para mantener flujo constante, rampa de aceleración y boost de par.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **VFD Escalar V/f**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Variadores de frecuencia (VFD): control escalar V/f constante** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **VFD Escalar V/f** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Variadores de frecuencia (VFD): control escalar V/f constante** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Variadores de frecuencia (VFD): control escalar V/f constante**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Variadores de frecuencia (VFD): control escalar V/f constante**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Variadores de frecuencia (VFD): control escalar V/f constante** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Variadores de frecuencia (VFD): control escalar V/f constante** consolidado, avanzas al siguiente eslabón de la ruta.
