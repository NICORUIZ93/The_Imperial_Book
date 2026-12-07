# Módulo 2: Probabilidad condicional, independencia y Teorema de Bayes

**Objetivo:** Probabilidad condicional \(P(A|B)\), independencia y actualización de creencias con Bayes.

#### Problema de apertura
Un detector de intrusiones alerta con 95 % de sensibilidad, pero las intrusiones reales son raras (1 %). Si salta una alerta, ¿cuál es la probabilidad real de ataque?

#### Marco teórico y modelo mental
La información nueva restringe el espacio muestral al evento observado \(B\): \(P(A|B) = \frac{P(A\cap B)}{P(B)}\). El Teorema de Bayes invierte el condicionamiento para diagnosticar causas probables a partir de síntomas o alertas.

**Ficha conceptual (las 5 preguntas clave para Probabilidad condicional, independencia y Teorema de Bayes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de modelos probabilísticos, distribuciones e inferencia estadística centrada en **Probabilidad condicional, independencia y Teorema de Bayes**. |
| **Para qué sirve** | Para cuantificar incertidumbre, ruido en señales y confiabilidad de sistemas dentro del flujo de Probabilidad condicional, independencia y Teorema de Bayes. |
| **De dónde sale** | Surge de los axiomas de Kolmogorov y el teorema de Bayes. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Probabilidad condicional, independencia y Teorema de Bayes** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica probabilidades en [0,1] y suma/integral unitaria. |


### Tema 1: Probabilidad condicional, independencia y Teorema de Bayes · Aplicación · 2,5 h

La información nueva restringe el espacio muestral al evento observado \(B\): \(P(A|B) = \frac{P(A\cap B)}{P(B)}\). El Teorema de Bayes invierte el condicionamiento para diagnosticar causas probables a partir de síntomas o alertas.

#### Procedimiento y ejemplo resuelto paso a paso

Sean \(P(I)=0.01\), \(P(A|I)=0.95\) y falso positivo \(P(A|\neg I)=0.05\). Paso 1: \(P(A) = 0.01(0.95) + 0.99(0.05) = 0.059\). Paso 2: \(P(I|A) = \frac{0.0095}{0.059} \approx \mathbf{16.1\%}\). La mayoría de alertas son falsos positivos por baja tasa base.

#### Práctica guiada (predice antes de desplegar)
¿Cuándo dos eventos \(A\) y \(B\) son independientes?

<details>
<summary>Comprobar predicción</summary>

Cuando \(P(A\cap B) = P(A)\cdot P(B)\), es decir, saber que ocurrió \(B\) no cambia la probabilidad de \(A\).

</details>

#### Detecta el error
Un estudiante confunde \(P(\text{Alerta}|\text{Ataque})\) con \(P(\text{Ataque}|\text{Alerta})\) (falacia del fiscal).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Probabilidad condicional, independencia y Teorema de Bayes** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Probabilidad condicional, independencia y Teorema de Bayes** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El cálculo de probabilidades exige definir el espacio muestral, verificar independencia o aplicar Teorema de Bayes para probabilidades condicionales. Las variables aleatorias se caracterizan por su esperanza, varianza y distribución acumulada.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Cuando \(P(A\cap B) = P(A)\cdot P(B)\), es decir, saber que ocurrió \(B\) no cambia la probabilidad de \(A\).
- **Comprobación:** Comprueba que toda probabilidad pertenezca a \([0, 1]\) y que la suma o integral sobre todo el espacio sea \(1\).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde \(P(\text{Alerta}|\text{Ataque})\) con \(P(\text{Ataque}|\text{Alerta})\) (falacia del fiscal).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde \(P(\text{Alerta}|\text{Ataque})\) con \(P(\text{Ataque}|\text{Alerta})\) (falacia del fiscal). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Probabilidad condicional, independencia y Teorema de Bayes** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Probabilidad condicional, independencia y Teorema de Bayes** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Probabilidad condicional, independencia y Teorema de Bayes** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
