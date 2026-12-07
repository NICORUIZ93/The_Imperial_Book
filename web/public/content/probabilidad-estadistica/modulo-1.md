# Módulo 1: Espacio muestral, conteo y axiomas de probabilidad

**Objetivo:** Espacio muestral \(\Omega\), axiomas de Kolmogórov, complemento y regla de la suma.

#### Problema de apertura
Un sistema falla si cae la base de datos (\(P=0.02\)) o la red (\(P=0.01\)), y ambos coinciden con \(P=0.002\). ¿Cuál es la probabilidad de fallo?

#### Marco teórico y modelo mental
Toda probabilidad cumple tres axiomas: \(0 \le P(A) \le 1\), \(P(\Omega) = 1\) y para eventos mutuamente excluyentes \(P(A\cup B)=P(A)+P(B)\). Si los eventos se traslapan, debes restar la intersección \(P(A\cap B)\).

**Ficha conceptual (las 5 preguntas clave para Espacio muestral, conteo y axiomas de probabilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de modelos probabilísticos, distribuciones e inferencia estadística centrada en **Espacio muestral, conteo y axiomas de probabilidad**. |
| **Para qué sirve** | Para cuantificar incertidumbre, ruido en señales y confiabilidad de sistemas dentro del flujo de Espacio muestral, conteo y axiomas de probabilidad. |
| **De dónde sale** | Surge de los axiomas de Kolmogorov y el teorema de Bayes. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Espacio muestral, conteo y axiomas de probabilidad** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica probabilidades en [0,1] y suma/integral unitaria. |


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
- **Regla aplicada y por qué (teoría):** El cálculo de probabilidades exige definir el espacio muestral, verificar independencia o aplicar Teorema de Bayes para probabilidades condicionales. Las variables aleatorias se caracterizan por su esperanza, varianza y distribución acumulada.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Por complemento: \(1 - 0.995 = 0.005\) (\(0.5\%\)).
- **Comprobación:** Comprueba que toda probabilidad pertenezca a \([0, 1]\) y que la suma o integral sobre todo el espacio sea \(1\).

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
