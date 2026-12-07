# Módulo 7: Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente

**Objetivo:** Generación de portadora triangular, armónicos y lazo cerrado en fuentes conmutadas.

#### Problema de apertura
En una aplicación real de **PWM y Control**, ¿qué criterio técnico o ecuación física determina que el diseño funcione sin fallos ni sobredimensionamientos?

#### Marco teórico y modelo mental
En **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente**, cada parámetro de diseño responde a una restricción física, eléctrica o normativa medible (Generación de portadora triangular, armónicos y lazo cerrado en fuentes conmutadas.). Antes de calcular o cablear, define tus hipótesis de operación, límites térmicos/eléctricos y márgenes de seguridad.

**Ficha conceptual (las 5 preguntas clave para Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de convertidores conmutados (rectificadores, DC-DC, inversores PWM) centrada en **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente**. |
| **Para qué sirve** | Para transformar energía eléctrica con alta eficiencia hacia cargas y motores dentro del flujo de Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente. |
| **De dónde sale** | Surge del balance volt-segundo en inductores y carga en capacitores. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica ciclo útil D en (0,1), rizado y pérdidas térmicas. |


### Tema 1: Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente · Integración · 2 h

Generación de portadora triangular, armónicos y lazo cerrado en fuentes conmutadas.

#### Procedimiento y ejemplo resuelto paso a paso

- **Paso 1 — Identifica el régimen de operación y las magnitudes de entrada/salida** propias de **PWM y Control**.
- **Paso 2 — Aplica el modelo o norma correspondiente** verificando unidades del SI, signos y condiciones de frontera.
- **Paso 3 — Valida el margen de seguridad:** comprueba que el resultado no viola límites de corriente, tensión, estabilidad o tiempo de ciclo.

#### Práctica guiada (predice antes de desplegar)
Antes de abrir la solución, predice qué parámetro es el más crítico para validar **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente** en campo o simulación.

<details>
<summary>Comprobar predicción</summary>

El parámetro crítico depende de la restricción física dominante en **PWM y Control** (estabilidad/margen, disipación térmica, relación señal-ruido o tiempo de ciclo determinista).

</details>

#### Detecta el error
Un error frecuente en **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente** es aplicar una fórmula simplificada o ideal ignorando pérdidas reales, saturación, ruido o el tiempo de muestreo/scan.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 2 · Aplicación)
Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente**.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Plantea y resuelve un caso práctico verificable aplicando el procedimiento completo de **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente**. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Define datos nominales y condiciones límite. **Paso 2:** Ejecuta el cálculo o diagrama siguiendo el procedimiento del módulo. **Paso 3:** Verifica dimensionalmente y comprueba márgenes de operación segura.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el fundamento físico/técnico de **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente** sin memorizar recetas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Ejecuté el procedimiento paso a paso verificando unidades y límites? — Si fallas, repite el *Procedimiento*.
3. **Criterio 3:** ¿Identifiqué el error típico y su prevención? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Modulación por Ancho de Pulso (PWM) y control modo voltaje/corriente** consolidado, avanzas al siguiente eslabón de la ruta.
