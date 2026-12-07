# Módulo 8: Máquina síncrona (generadores y motores de imán permanente PMSM)

**Objetivo:** Ángulo de potencia \(\delta\), excitación y curvas V en generadores y servo-motores PMSM.

#### Problema de apertura
En una aplicación real de **Máquina Síncrona**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Máquina síncrona (generadores y motores de imán permanente PMSM)**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Ángulo de potencia \(\delta\), excitación y curvas V en generadores y servo-motores PMSM.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Máquina síncrona (generadores y motores de imán permanente PMSM)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de transformadores y motores/generadores DC, inducción y síncronos centrada en **Máquina síncrona (generadores y motores de imán permanente PMSM)**. |
| **Para qué sirve** | Para convertir energía eléctrica en par mecánico o adaptar niveles de tensión AC dentro del flujo de Máquina síncrona (generadores y motores de imán permanente PMSM). |
| **De dónde sale** | Surge de la inducción electromagnética de Faraday y fuerza de Lorentz. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Máquina síncrona (generadores y motores de imán permanente PMSM)** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica deslizamiento s, eficiencia y circuito equivalente. |


### Tema 1: Máquina síncrona (generadores y motores de imán permanente PMSM) · Experto · 2 h

Ángulo de potencia \(\delta\), excitación y curvas V en generadores y servo-motores PMSM.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Máquina Síncrona**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Máquina síncrona (generadores y motores de imán permanente PMSM)** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Máquina Síncrona** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Máquina síncrona (generadores y motores de imán permanente PMSM)** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Máquina síncrona (generadores y motores de imán permanente PMSM)**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Máquina síncrona (generadores y motores de imán permanente PMSM)**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Máquina síncrona (generadores y motores de imán permanente PMSM)** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Máquina síncrona (generadores y motores de imán permanente PMSM)** consolidado, avanzas al siguiente eslabón de la ruta.
