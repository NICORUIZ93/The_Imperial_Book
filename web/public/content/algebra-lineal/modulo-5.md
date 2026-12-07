# Módulo 5: Rango, independencia lineal y bases

**Objetivo:** Combinaciones lineales, independencia lineal, rango de una matriz, espacio nulo y Teorema Rango-Nulidad.

#### Problema de apertura
Tienes una matriz de controlabilidad \(\mathcal{C}\) de \(3\times 3\) y solo tiene 2 pivotes. ¿Qué te dice eso sobre las direcciones alcanzables del sistema?

#### Marco teórico y modelo mental
Un conjunto de vectores es linealmente independiente si ningún vector es redundante (ninguno puede construirse como combinación de los demás). El **rango** de \(A\) es el número de pivotes y coincide con la dimensión del espacio columna.

**Ficha conceptual (las 5 preguntas clave para Rango, independencia lineal y bases):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de espacios vectoriales, matrices y transformaciones lineales centrada en **Rango, independencia lineal y bases**. |
| **Para qué sirve** | Para resolver sistemas de ecuaciones, descomponer datos y analizar estabilidad dentro del flujo de Rango, independencia lineal y bases. |
| **De dónde sale** | Surge de la linealidad y conservación de combinaciones lineales. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Rango, independencia lineal y bases** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica dimensiones, rango y Ax = b. |


### Tema 1: Rango, independencia lineal y bases · Integración · 2,5 h

Un conjunto de vectores es linealmente independiente si ningún vector es redundante (ninguno puede construirse como combinación de los demás). El **rango** de \(A\) es el número de pivotes y coincide con la dimensión del espacio columna.

#### Procedimiento y ejemplo resuelto paso a paso

Sea \(A = \begin{pmatrix}1 & 2 & 3\\ 2 & 4 & 6\end{pmatrix}\). Paso 1: \(F_2 \leftarrow F_2 - 2F_1\) da una sola fila no nula, luego \(\operatorname{rango}(A) = 1\). Paso 2: por Rango-Nulidad (\(n=3\)), \(\dim(\ker A) = 3 - 1 = 2\).

#### Práctica guiada (predice antes de desplegar)
Si tienes 4 vectores en \(\mathbb{R}^3\), ¿pueden ser linealmente independientes?

<details>
<summary>Comprobar predicción</summary>

No. En \(\mathbb{R}^3\) el máximo número de vectores linealmente independientes es 3.

</details>

#### Detecta el error
Un estudiante confunde el número de filas de una matriz con su rango sin escalonarla primero. Muestra con un contraejemplo por qué falla.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Rango, independencia lineal y bases** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Rango, independencia lineal y bases** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** No.
- **Paso 2 · Despeje y cálculo:** En \(\mathbb{R}^3\) el máximo número de vectores linealmente independientes es 3.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde el número de filas de una matriz con su rango sin escalonarla primero. Muestra con un contraejemplo por qué falla.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde el número de filas de una matriz con su rango sin escalonarla primero. Muestra con un contraejemplo por qué falla. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Rango, independencia lineal y bases** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Rango, independencia lineal y bases** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Rango, independencia lineal y bases** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
