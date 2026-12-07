# Módulo 8: Seguridad funcional básica: relés de seguridad, paros y enclavamientos

**Objetivo:** Por qué la parada de emergencia cableada NO depende únicamente del software del PLC.

#### Problema de apertura
En una aplicación real de **Seguridad Máquina**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Seguridad funcional básica: relés de seguridad, paros y enclavamientos**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Por qué la parada de emergencia cableada NO depende únicamente del software del PLC.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Seguridad funcional básica: relés de seguridad, paros y enclavamientos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de autómatas programables (PLC), lenguajes IEC 61131-3 y seguridad centrada en **Seguridad funcional básica: relés de seguridad, paros y enclavamientos**. |
| **Para qué sirve** | Para secuenciar y controlar procesos industriales en tiempo real determinista dentro del flujo de Seguridad funcional básica: relés de seguridad, paros y enclavamientos. |
| **De dónde sale** | Surge del ciclo de scan determinista, GRAFCET y enclavamientos fail-safe. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Seguridad funcional básica: relés de seguridad, paros y enclavamientos** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: comprueba parada de emergencia NC y transición entre estados. |


### Tema 1: Seguridad funcional básica: relés de seguridad, paros y enclavamientos · Experto · 2 h

Por qué la parada de emergencia cableada NO depende únicamente del software del PLC.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Seguridad Máquina**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Seguridad funcional básica: relés de seguridad, paros y enclavamientos** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Seguridad Máquina** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Seguridad funcional básica: relés de seguridad, paros y enclavamientos** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Seguridad funcional básica: relés de seguridad, paros y enclavamientos**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Seguridad funcional básica: relés de seguridad, paros y enclavamientos**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Seguridad funcional básica: relés de seguridad, paros y enclavamientos** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Seguridad funcional básica: relés de seguridad, paros y enclavamientos** consolidado, avanzas al siguiente eslabón de la ruta.
