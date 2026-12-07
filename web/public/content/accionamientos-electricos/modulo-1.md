# Módulo 1: Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante

**Objetivo:** Inercia reflejada \(J_{\text{eq}} = J_m + J_L/N^2\), cuadrantes de operación y regeneración.

#### Problema de apertura
En una aplicación real de **Cargas Mecánicas**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Inercia reflejada \(J_{\text{eq}} = J_m + J_L/N^2\), cuadrantes de operación y regeneración.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de control de velocidad y par de motores mediante VFD, servo y FOC centrada en **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante**. |
| **Para qué sirve** | Para posicionar y regular cargas mecánicas industriales con respuesta dinámica precisa dentro del flujo de Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante. |
| **De dónde sale** | Surge de las transformadas Clarke/Park y la electrónica de potencia aplicada. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba límites de corriente, rampa de par y lazo de velocidad. |


### Tema 1: Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante · Fundamentos · 2 h

Inercia reflejada \(J_{\text{eq}} = J_m + J_L/N^2\), cuadrantes de operación y regeneración.

![Diagrama de accionamientos-electricos](/content/figures/fundamentos/gap-accionamientos-electricos.svg)

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Cargas Mecánicas**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Cargas Mecánicas** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Dinámica de cargas mecánicas: par constante, cuadrático y potencia constante** consolidado, avanzas al siguiente eslabón de la ruta.
