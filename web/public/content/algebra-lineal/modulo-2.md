# Módulo 2: Matrices y transformaciones lineales

**Objetivo:** Operaciones matriciales, producto matriz-vector \(A\mathbf{x}\) como combinación lineal de columnas y composición.

#### Problema de apertura
Necesitas rotar y escalar coordenadas 2D en un videojuego o robot. ¿Cómo aplicas ambas transformaciones en un solo producto matricial?

#### Marco teórico y modelo mental
Una matriz \(A\) de \(m\times n\) codifica una transformación lineal que lleva vectores de \(\mathbb{R}^n\) a \(\mathbb{R}^m\). Multiplicar \(A\mathbf{x}\) equivale a combinar linealmente las columnas de \(A\) usando las entradas de \(\mathbf{x}\) como pesos.

**Ficha conceptual (las 5 preguntas clave para Matrices y transformaciones lineales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Matrices y transformaciones lineales · Fundamentos · 2 h

Una matriz \(A\) de \(m\times n\) codifica una transformación lineal que lleva vectores de \(\mathbb{R}^n\) a \(\mathbb{R}^m\). Multiplicar \(A\mathbf{x}\) equivale a combinar linealmente las columnas de \(A\) usando las entradas de \(\mathbf{x}\) como pesos.

#### Procedimiento y ejemplo resuelto paso a paso

Sean \(A = \begin{pmatrix}2 & 1\\ 0 & 3\end{pmatrix}\) y \(\mathbf{x} = \begin{pmatrix}4\\ -1\end{pmatrix}\). Paso 1: verifica dimensiones (\(2\times 2\) por \(2\times 1 \to 2\times 1\)). Paso 2: \(A\mathbf{x} = 4\begin{pmatrix}2\\0\end{pmatrix} + (-1)\begin{pmatrix}1\\3\end{pmatrix} = \begin{pmatrix}7\\ -3\end{pmatrix}\).

#### Práctica guiada (predice antes de desplegar)
Si \(A\) es \(3\times 2\) y \(B\) es \(2\times 4\), ¿qué dimensión tiene \(AB\) y existe \(BA\)?

<details>
<summary>Comprobar predicción</summary>

\(AB\) es \(3\times 4\); \(BA\) no existe porque las dimensiones internas \(4 \neq 3\) no coinciden.

</details>

#### Detecta el error
Un estudiante asume que \(AB = BA\) para cualesquiera matrices cuadradas. Muestra por qué la multiplicación matricial no es conmutativa.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Matrices y transformaciones lineales** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Matrices y transformaciones lineales** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Planteamiento y cálculo:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** \(AB\) es \(3\times 4\); \(BA\) no existe porque las dimensiones internas \(4 \neq 3\) no coinciden.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante asume que \(AB = BA\) para cualesquiera matrices cuadradas. Muestra por qué la multiplicación matricial no es conmutativa.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un estudiante asume que \(AB = BA\) para cualesquiera matrices cuadradas. Muestra por qué la multiplicación matricial no es conmutativa. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Matrices y transformaciones lineales** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Matrices y transformaciones lineales** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Matrices y transformaciones lineales** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
