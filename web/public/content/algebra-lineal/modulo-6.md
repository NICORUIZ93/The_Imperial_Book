# Módulo 6: Autovalores, autovectores y diagonalización

**Objetivo:** Ecuación característica \(\det(A - \lambda I) = 0\), autovectores, diagonalización \(A = PDP^{-1}\) y conexión con EDOs y Control.

#### Problema de apertura
¿Cómo predices si un sistema matricial \(\dot{\mathbf{x}} = A\mathbf{x}\) es estable sin resolver las ecuaciones acopladas?

#### Marco teórico y modelo mental
Un autovector \(\mathbf{v} \neq \mathbf{0}\) es una dirección privilegiada que no rota al aplicar \(A\): solo se estira por su autovalor \(\lambda\) (\(A\mathbf{v} = \lambda\mathbf{v}\)). En sistemas dinámicos \(\dot{\mathbf{x}} = A\mathbf{x}\), los autovalores de \(A\) son exactamente los polos del sistema.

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

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** Crece exponencialmente con el tiempo, haciendo el sistema inestable.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

