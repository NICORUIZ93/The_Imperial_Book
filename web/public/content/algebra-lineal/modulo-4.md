# Módulo 4: Determinantes e inversa de una matriz

**Objetivo:** Determinante 2×2 y 3×3 (expansión por cofactores), interpretación de área/volumen e inversa \(A^{-1}\).

#### Problema de apertura
En Control debes calcular la matriz de controlabilidad y verificar si es invertible. ¿Qué prueba rápida lo decide?

#### Marco teórico y modelo mental
El determinante \(\det(A)\) mide el factor de escala de área/volumen de la transformación \(A\). Si \(\det(A) = 0\), la transformación colapsa el espacio a una dimensión menor y **no existe matriz inversa**.

**Ficha conceptual (las 5 preguntas clave para Determinantes e inversa de una matriz):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** El determinante queda multiplicado por 3 (es multilineal por filas).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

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
