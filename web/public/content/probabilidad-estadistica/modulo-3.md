# Módulo 3: Variables aleatorias, esperanza y varianza

**Objetivo:** Variables aleatorias discretas/continuas, valor esperado \(E[X]\) y varianza \(\operatorname{Var}(X)\).

#### Problema de apertura
Dos rutas de red tienen la misma latencia promedio de 50 ms, pero una tiene desviación estándar de 3 ms y otra de 40 ms. ¿Cuál prefieres para tiempo real?

#### Marco teórico y modelo mental
La esperanza \(E[X] = \sum x\,P(X=x)\) es el centro de masa de la distribución; la varianza \(\sigma^2 = E[(X-\mu)^2] = E[X^2]-\mu^2\) mide qué tan dispersos están los resultados respecto a esa media.

**Ficha conceptual (las 5 preguntas clave para Variables aleatorias, esperanza y varianza):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Variables aleatorias, esperanza y varianza · Aplicación · 2 h

La esperanza \(E[X] = \sum x\,P(X=x)\) es el centro de masa de la distribución; la varianza \(\sigma^2 = E[(X-\mu)^2] = E[X^2]-\mu^2\) mide qué tan dispersos están los resultados respecto a esa media.

#### Procedimiento y ejemplo resuelto paso a paso

Para una variable con valores \(10\,\text{ms}\) (prob 0.8) y \(210\,\text{ms}\) (prob 0.2): Paso 1: \(E[X] = 10(0.8) + 210(0.2) = 50\,\text{ms}\). Paso 2: \(\operatorname{Var}(X) = (10-50)^2(0.8) + (210-50)^2(0.2) = 1280 + 5120 = 6400 \implies \sigma = \mathbf{80\,\text{ms}}\).

#### Práctica guiada (predice antes de desplegar)
Si duplicas todas las medidas \(Y = 2X\), ¿por cuánto se multiplica la varianza?

<details>
<summary>Comprobar predicción</summary>

Por \(2^2 = 4\): \(\operatorname{Var}(aX) = a^2\operatorname{Var}(X)\).

</details>

#### Detecta el error
Un estudiante suma desviaciones estándar directamente: \(\sigma_{X+Y} = \sigma_X + \sigma_Y\). Corrige usando suma de varianzas para independientes.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Variables aleatorias, esperanza y varianza** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Aplica directamente el concepto central de **Variables aleatorias, esperanza y varianza** al caso planteado en la práctica guiada y comprueba tus cálculos.
- **Regla aplicada y por qué:** Axiomas de probabilidad, Teorema de Bayes, distribución o percentil.
- **Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Por \(2^2 = 4\): \(\operatorname{Var}(aX) = a^2\operatorname{Var}(X)\).
- **Comprobación:** Verifica que toda probabilidad esté en [0,1] y la suma total sea 1.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante suma desviaciones estándar directamente: \(\sigma_{X+Y} = \sigma_X + \sigma_Y\). Corrige usando suma de varianzas para independientes.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante suma desviaciones estándar directamente: \(\sigma_{X+Y} = \sigma_X + \sig
- **Regla aplicada y por qué:** Axiomas de probabilidad, Teorema de Bayes, distribución o percentil.
- **Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Variables aleatorias, esperanza y varianza** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que toda probabilidad esté en [0,1] y la suma total sea 1.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Variables aleatorias, esperanza y varianza** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Variables aleatorias, esperanza y varianza** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
