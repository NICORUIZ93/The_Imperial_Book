# Módulo 1: Vectores en R^n y producto punto

**Objetivo:** Vectores geométricos y algebraicos, norma euclidiana, combinación lineal y producto punto.

#### Problema de apertura
Dos fuerzas actúan sobre una pieza mecánica en direcciones \(\mathbf{u}=(3,4)\) y \(\mathbf{v}=(-4,3)\). ¿Cómo verificas sin dibujar que son perpendiculares?

#### Marco teórico y modelo mental
Un vector representa simultáneamente magnitud y dirección (o una lista ordenada de características/estados). El producto punto \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta\) mide alineación y ortogonalidad.

**Ficha conceptual (las 5 preguntas clave para Vectores en R^n y producto punto):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Vectores en R^n y producto punto · Fundamentos · 2 h

Un vector representa simultáneamente magnitud y dirección (o una lista ordenada de características/estados). El producto punto \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta\) mide alineación y ortogonalidad.

![Vector en el plano y proyección ortogonal](/content/figures/fundamentos/alg-vectores.svg)

#### Procedimiento y ejemplo resuelto paso a paso

Calcula \(\mathbf{u}\cdot\mathbf{v} = 3(-4) + 4(3) = -12 + 12 = 0\). Producto punto cero implica ángulo de \(90^\circ\) (ortogonales). Norma de \(\mathbf{u}\): \(\|\mathbf{u}\| = \sqrt{3^2+4^2} = 5\).

#### Práctica guiada (predice antes de desplegar)
Predice si \((1,2,3)\cdot(2,-1,0)\) es positivo, negativo o cero.

<details>
<summary>Comprobar predicción</summary>

\(1(2) + 2(-1) + 3(0) = 0\): son vectores ortogonales en \(\mathbb{R}^3\).

</details>

#### Detecta el error
Un estudiante calcula la norma de \((3, -4)\) como \(\sqrt{3^2 - 4^2}\). Corrige el signo en la suma de cuadrados.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Vectores en R^n y producto punto** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Vectores en R^n y producto punto** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** \(1(2) + 2(-1) + 3(0) = 0\): son vectores ortogonales en \(\mathbb{R}^3\).
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante calcula la norma de \((3, -4)\) como \(\sqrt{3^2 - 4^2}\). Corrige el signo en la suma de cuadrados.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante calcula la norma de \((3, -4)\) como \(\sqrt{3^2 - 4^2}\). Corrige el signo en la suma de cuadrados. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Vectores en R^n y producto punto** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Vectores en R^n y producto punto** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Vectores en R^n y producto punto** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
