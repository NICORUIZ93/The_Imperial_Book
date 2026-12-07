# Módulo 1: Espacio muestral, conteo y axiomas de probabilidad

**Objetivo:** Espacio muestral \(\Omega\), axiomas de Kolmogórov, complemento y regla de la suma.

#### Problema de apertura
Un sistema falla si cae la base de datos (\(P=0.02\)) o la red (\(P=0.01\)), y ambos coinciden con \(P=0.002\). ¿Cuál es la probabilidad de fallo?

#### Marco teórico y modelo mental
Toda probabilidad cumple tres axiomas: \(0 \le P(A) \le 1\), \(P(\Omega) = 1\) y para eventos mutuamente excluyentes \(P(A\cup B)=P(A)+P(B)\). Si los eventos se traslapan, debes restar la intersección \(P(A\cap B)\).

**Ficha conceptual (las 5 preguntas clave para Espacio muestral, conteo y axiomas de probabilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Espacio muestral, conteo y axiomas de probabilidad · Fundamentos · 2 h

Toda probabilidad cumple tres axiomas: \(0 \le P(A) \le 1\), \(P(\Omega) = 1\) y para eventos mutuamente excluyentes \(P(A\cup B)=P(A)+P(B)\). Si los eventos se traslapan, debes restar la intersección \(P(A\cap B)\).

![Distribución acampanada y cola de percentiles p95/p99](/content/figures/fundamentos/prob-normal.svg)

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: aplica regla de la suma: \(P(A\cup B) = P(A) + P(B) - P(A\cap B)\). Paso 2: \(0.02 + 0.01 - 0.002 = \mathbf{0.028}\) (\(2.8\%\)).

#### Práctica guiada (predice antes de desplegar)
Si la probabilidad de éxito de una petición es \(0.995\), ¿cuál es la probabilidad de fallo?

<details>
<summary>Comprobar predicción</summary>

Por complemento: \(1 - 0.995 = 0.005\) (\(0.5\%\)).

</details>

#### Detecta el error
Un alumno calcula \(P(A\cup B) = 0.6 + 0.7 = 1.3\) olvidando restar \(P(A\cap B)\). Explica por qué ninguna probabilidad puede superar 1.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Espacio muestral, conteo y axiomas de probabilidad** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Espacio muestral, conteo y axiomas de probabilidad** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Por complemento: \(1 - 0.995 = 0.005\) (\(0.5\%\)).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno calcula \(P(A\cup B) = 0.6 + 0.7 = 1.3\) olvidando restar \(P(A\cap B)\). Explica por qué ninguna probabilidad puede superar 1.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno calcula \(P(A\cup B) = 0.6 + 0.7 = 1.3\) olvidando restar \(P(A\cap B)\). Explica por qué ninguna probabilidad puede superar 1. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Espacio muestral, conteo y axiomas de probabilidad** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Espacio muestral, conteo y axiomas de probabilidad** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Espacio muestral, conteo y axiomas de probabilidad** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
