# Módulo 2: Ondas senoidales: amplitud, frecuencia y desfase

**Objetivo:** Lectura y graficación de \(A\sin(\omega t + \phi)\) y relación entre \(T, f, \omega\).

#### Problema de apertura
Una señal eléctrica de 60 Hz tiene amplitud 170 V. Halla su frecuencia angular \(\omega\) y periodo \(T\).

#### Marco teórico y modelo mental
En \(v(t) = A\cos(\omega t + \phi)\), \(A\) es la amplitud pico, \(\omega = 2\pi f = 2\pi/T\) la frecuencia angular en rad/s y \(\phi\) el ángulo de fase que desplaza la onda en el tiempo.

**Ficha conceptual (las 5 preguntas clave para Ondas senoidales: amplitud, frecuencia y desfase):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Ondas senoidales: amplitud, frecuencia y desfase · Aplicación · 2 h

En \(v(t) = A\cos(\omega t + \phi)\), \(A\) es la amplitud pico, \(\omega = 2\pi f = 2\pi/T\) la frecuencia angular en rad/s y \(\phi\) el ángulo de fase que desplaza la onda en el tiempo.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(T = 1/60 \approx 16.67\,\text{ms}\). **Paso 2:** \(\omega = 2\pi(60) = 120\pi \approx 377\,\text{rad/s}\).

#### Práctica guiada (predice antes de desplegar)
Si \(\phi > 0\) en \(\cos(\omega t + \phi)\), ¿la onda se adelanta o se atrasa?

<details>
<summary>Comprobar predicción</summary>

Se adelanta hacia la izquierda en el eje temporal.

</details>

#### Detecta el error
Un estudiante confunde frecuencia \(f\) (Hz) con frecuencia angular \(\omega\) (rad/s) omitiendo el factor \(2\pi\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **Ondas senoidales: amplitud, frecuencia y desfase** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **Ondas senoidales: amplitud, frecuencia y desfase** justificando cada paso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Se adelanta hacia la izquierda en el eje temporal.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un estudiante confunde frecuencia \(f\) (Hz) con frecuencia angular \(\omega\) (rad/s) omitiendo el factor \(2\pi\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un estudiante confunde frecuencia \(f\) (Hz) con frecuencia angular \(\omega\) (rad/s) omitiendo el factor \(2\pi\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **Ondas senoidales: amplitud, frecuencia y desfase** y aplica la regla correcta.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **Ondas senoidales: amplitud, frecuencia y desfase** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Ondas senoidales: amplitud, frecuencia y desfase** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
