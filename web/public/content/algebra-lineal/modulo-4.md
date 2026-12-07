# Módulo 4: Determinantes e inversa de una matriz

**Objetivo:** Determinante 2×2 y 3×3 (expansión por cofactores), interpretación de área/volumen e inversa \(A^{-1}\).

#### Problema de apertura
En Control debes calcular la matriz de controlabilidad y verificar si es invertible. ¿Qué prueba rápida lo decide?

#### Marco teórico y modelo mental
El determinante \(\det(A)\) mide el factor de escala de área/volumen de la transformación \(A\). Si \(\det(A) = 0\), la transformación colapsa el espacio a una dimensión menor y **no existe matriz inversa**.

**Ficha conceptual (las 5 preguntas clave para Determinantes e inversa de una matriz):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Aplicación de espacios vectoriales, matrices y transformaciones lineales centrada en **Determinantes e inversa de una matriz**. |
| **Para qué sirve** | Para resolver sistemas de ecuaciones, descomponer datos y analizar estabilidad dentro del flujo de Determinantes e inversa de una matriz. |
| **De dónde sale** | Surge de la linealidad y conservación de combinaciones lineales. |
| **Por qué se aplica aquí** | Porque permite diseñar, analizar y depurar **Determinantes e inversa de una matriz** con criterio cuantitativo y sin atajos. |
| **Cómo se comprueba** | Se comprueba verificando casos límite y aplicando el criterio clave: verifica dimensiones, rango y Ax = b. |


### Tema 1: Determinantes e inversa de una matriz · Aplicación · 2 h

El determinante \(\det(A)\) mide el factor de escala de área/volumen de la transformación \(A\). Si \(\det(A) = 0\), la transformación colapsa el espacio a una dimensión menor y **no existe matriz inversa**.

#### Procedimiento y ejemplo resuelto paso a paso

Para \(A = \begin{pmatrix}4 & 2\\ 1 & 3\end{pmatrix}\): Paso 1: \(\det(A) = 4(3) - 2(1) = 10 \neq 0\) (invertible). Paso 2: \(A^{-1} = \frac{1}{10}\begin{pmatrix}3 & -2\\ -1 & 4\end{pmatrix}\). Paso 3: verifica \(A A^{-1} = I_2\).

#### Práctica guiada (predice antes de desplegar)
Si multiplicas una fila de \(A\) por 3, ¿por cuánto cambia \(\det(A)\)?

<details>
<summary>Comprobar predicción</summary>

El determinante queda multiplicado por 3 (es multilineal por filas).

</details>

#### Detecta el error
Un estudiante calcula \(\det(2A) = 2\det(A)\) para una matriz \(3\times 3\). Corrige usando \(\det(cA) = c^n \det(A) = 2^3 \det(A)\).

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Determinantes e inversa de una matriz** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Determinantes e inversa de una matriz** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** El determinante queda multiplicado por 3 (es multilineal por filas).
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante calcula \(\det(2A) = 2\det(A)\) para una matriz \(3\times 3\). Corrige usando \(\det(cA) = c^n \det(A) = 2^3 \det(A)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante calcula \(\det(2A) = 2\det(A)\) para una matriz \(3\times 3\). Corrige usando \(\det(cA) = c^n \det(A) = 2^3 \det(A)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Determinantes e inversa de una matriz** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Determinantes e inversa de una matriz** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Determinantes e inversa de una matriz** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
