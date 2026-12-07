# Módulo 6: Autovalores, autovectores y diagonalización

**Objetivo:** Ecuación característica \(\det(A - \lambda I) = 0\), autovectores, diagonalización \(A = PDP^{-1}\) y conexión con EDOs y Control.

#### Problema de apertura
¿Cómo predices si un sistema matricial \(\dot{\mathbf{x}} = A\mathbf{x}\) es estable sin resolver las ecuaciones acopladas?

#### Marco teórico y modelo mental
Un autovector \(\mathbf{v} \neq \mathbf{0}\) es una dirección privilegiada que no rota al aplicar \(A\): solo se estira por su autovalor \(\lambda\) (\(A\mathbf{v} = \lambda\mathbf{v}\)). En sistemas dinámicos \(\dot{\mathbf{x}} = A\mathbf{x}\), los autovalores de \(A\) son exactamente los polos del sistema.

**Ficha conceptual (las 5 preguntas clave para Autovalores, autovectores y diagonalización):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Principio técnico y modelo cuantitativo del módulo aplicado a sistemas físicos o industriales. |
| **Para qué sirve** | Resolver problemas de dimensionamiento, análisis y diagnóstico con criterios verificables. |
| **De dónde sale** | De leyes físicas de conservación, normas técnicas (ISA/IEC) y modelos matemáticos validados. |
| **Por qué se aplica aquí** | Porque garantiza que el diseño opere dentro de márgenes seguros sin depender de prueba y error. |
| **Cómo se comprueba** | Contrastando unidades del SI, casos extremos y límites nominales de operación. |


### Tema 1: Autovalores, autovectores y diagonalización · Experto · 3 h

Un autovector \(\mathbf{v} \neq \mathbf{0}\) es una dirección privilegiada que no rota al aplicar \(A\): solo se estira por su autovalor \(\lambda\) (\(A\mathbf{v} = \lambda\mathbf{v}\)). En sistemas dinámicos \(\dot{\mathbf{x}} = A\mathbf{x}\), los autovalores de \(A\) son exactamente los polos del sistema.

#### Procedimiento y ejemplo resuelto paso a paso

Halla autovalores de \(A = \begin{pmatrix}0 & 1\\ -6 & -5\end{pmatrix}\). Paso 1: \(\det(A-\lambda I) = \lambda(\lambda+5) + 6 = \lambda^2 + 5\lambda + 6 = 0\). Paso 2: raíces \(\lambda_1 = -2, \lambda_2 = -3\) (ambas negativas \(\implies\) sistema estable). Paso 3: para \(\lambda_1=-2\), \((A+2I)\mathbf{v}=\mathbf{0} \implies \mathbf{v}_1 = (1,-2)^T\).

#### Práctica guiada (predice antes de desplegar)
Si un autovalor tiene parte real positiva (\(\operatorname{Re}(\lambda) > 0\)), ¿qué hace el modo \(e^{\lambda t}\)?

<details>
<summary>Comprobar predicción</summary>

Crece exponencialmente con el tiempo, haciendo el sistema inestable.

</details>

#### Detecta el error
Un alumno busca autovectores resolviendo \(A\mathbf{v} = \mathbf{0}\) en vez de \((A - \lambda I)\mathbf{v} = \mathbf{0}\). Corrige la ecuación.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Autovalores, autovectores y diagonalización** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Aplica directamente el concepto central de **Autovalores, autovectores y diagonalización** al caso planteado en la práctica guiada y comprueba tus cálculos.
- **Regla aplicada y por qué:** Operaciones elementales por fila, determinante o ecuación característica det(A-λI)=0.
- **Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Crece exponencialmente con el tiempo, haciendo el sistema inestable.
- **Comprobación:** Multiplica A·x o verifica A·A⁻¹ = I y que A·v = λ·v.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno busca autovectores resolviendo \(A\mathbf{v} = \mathbf{0}\) en vez de \((A - \lambda I)\mathbf{v} = \mathbf{0}\). Corrige la ecuación.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un alumno busca autovectores resolviendo \(A\mathbf{v} = \mathbf{0}\) en vez de \((A - 
- **Regla aplicada y por qué:** Operaciones elementales por fila, determinante o ecuación característica det(A-λI)=0.
- **Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Autovalores, autovectores y diagonalización** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Multiplica A·x o verifica A·A⁻¹ = I y que A·v = λ·v.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Autovalores, autovectores y diagonalización** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Autovalores, autovectores y diagonalización** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
