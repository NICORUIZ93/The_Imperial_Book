# Módulo 1: Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN

**Objetivo:** Pérdidas de conducción vs conmutación, área de operación segura (SOA) y recuperación inversa.

#### Problema de apertura
En una aplicación real de **Dispositivos**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Pérdidas de conducción vs conmutación, área de operación segura (SOA) y recuperación inversa.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de convertidores conmutados (rectificadores, DC-DC, inversores PWM) centrada en **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN**. |
| **Para qué sirve** | Para transformar energía eléctrica con alta eficiencia hacia cargas y motores dentro del flujo de Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN. |
| **De dónde sale** | Surge del balance volt-segundo en inductores y carga en capacitores. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica ciclo útil D en (0,1), rizado y pérdidas térmicas. |


### Tema 1: Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN · Fundamentos · 2 h

Pérdidas de conducción vs conmutación, área de operación segura (SOA) y recuperación inversa.

![Diagrama de electronica-potencia](/content/figures/fundamentos/gap-electronica-potencia.svg)

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **Dispositivos**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **Dispositivos** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Por el modelo de caída constante de la unión PN, si la fuente supera la barrera \(V_\gamma\) (\(\approx 0.7\,\text{V}\) en Si, \(1.8\text{–}3.3\,\text{V}\) en LED), el diodo conduce fijando \(V_D = V_\gamma\) y la malla (LKV) determina la corriente \(I_D = (V_i - V_\gamma)/R\).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Confirma que \(I_D > 0\) (sentido ánodo a cátodo) y que la suma de caídas \(I_D R + V_D\) iguala la fuente.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Semiconductores de potencia: Diodos rápidos, MOSFET, IGBT y SiC/GaN** consolidado, avanzas al siguiente eslabón de la ruta.
