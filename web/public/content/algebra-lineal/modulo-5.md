# Módulo 5: Rango, independencia lineal y bases

**Objetivo:** Combinaciones lineales, independencia lineal, rango de una matriz, espacio nulo y Teorema Rango-Nulidad.

#### Problema de apertura
Tienes una matriz de controlabilidad \(\mathcal{C}\) de \(3\times 3\) y solo tiene 2 pivotes. ¿Qué te dice eso sobre las direcciones alcanzables del sistema?

#### Marco teórico y modelo mental
Un conjunto de vectores es linealmente independiente si ningún vector es redundante (ninguno puede construirse como combinación de los demás). El **rango** de \(A\) es el número de pivotes y coincide con la dimensión del espacio columna.

**Ficha conceptual (las 5 preguntas clave para Rango, independencia lineal y bases):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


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
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** No.
- **Paso 2 · Despeje y cálculo:** En \(\mathbb{R}^3\) el máximo número de vectores linealmente independientes es 3.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde el número de filas de una matriz con su rango sin escalonarla primero. Muestra con un contraejemplo por qué falla.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante confunde el número de filas de una matriz con su rango sin escalonarla primero. Muestra con un contraejemplo por qué falla. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Rango, independencia lineal y bases** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Rango, independencia lineal y bases** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Rango, independencia lineal y bases** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
