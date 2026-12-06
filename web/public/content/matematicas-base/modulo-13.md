# Módulo 13: Autovalores, autovectores y puente al Espacio de Estados

Calcularás autovalores y autovectores comprendiendo que los autovalores de \(A\) son exactamente los polos de un sistema en espacio de estados.

### Tema 1: Teoría puntual y representación visual

Un vector no nulo \(\mathbf{v}\) es autovector de \(A\) con autovalor \(\lambda\) si \(A\mathbf{v} = \lambda\mathbf{v}\), lo que exige \(\det(\lambda I - A) = 0\). Para cualquier matriz \(2\times 2\) se cumple el atajo exacto \(\lambda^2 - \text{tr}(A)\lambda + \det(A) = 0\). Un sistema \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u}\) es estable si todos sus autovalores cumplen \(\text{Re}(\lambda_i) < 0\).

\[
\det(\lambda I - A) = 0 \iff \lambda^2 - \text{tr}(A)\lambda + \det(A) = 0
\]

![Ubicación de autovalores en el plano complejo](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Autovalores por atajo traza–determinante

Halla los autovalores y estabilidad de \(A = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\).

\[
\begin{aligned}
\text{tr}(A) &= -5, \qquad \det(A) = 6 \\ \lambda^2 + 5\lambda + 6 &= (\lambda + 2)(\lambda + 3) = 0 \implies \lambda_1 = -2,\; \lambda_2 = -3 \;(\text{estable})
\end{aligned}
\]

#### Ejemplo 2: Autovalores complejos conjugados

Halla los autovalores de \(A = \begin{pmatrix} 0 & 1 \\ -13 & -4 \end{pmatrix}\).

\[
\begin{aligned}
\lambda^2 + 4\lambda + 13 &= (\lambda + 2)^2 + 3^2 = 0 \implies \lambda = -2 \pm 3j \;(\text{estable, subamortiguado})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Da los autovalores de la matriz diagonal \(\begin{pmatrix} -3 & 0 \\ 0 & -7 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lambda_1 = -3, \quad \lambda_2 = -7
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla los autovalores de \(A = \begin{pmatrix} 0 & 1 \\ -8 & -6 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lambda^2 + 6\lambda + 8 = (\lambda+2)(\lambda+4)=0 \implies -2, -4
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Encuentra un autovector para \(\lambda = -2\) en \(A = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(A + 2I)\mathbf{v} = \begin{pmatrix}2&1\\-6&-3\end{pmatrix}\mathbf{v} = \mathbf{0} \implies \mathbf{v} = \begin{pmatrix}1\\-2\end{pmatrix}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Determina si es estable el sistema con \(A = \begin{pmatrix} 1 & 2 \\ 0 & -4 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lambda_1 = +1,\; \lambda_2 = -4 \implies \text{Inestable (hay polo en } +1 > 0\text{)}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(A = \begin{pmatrix} 0 & 1 \\ -k & -4 \end{pmatrix}\), ¿para qué valores de \(k\) el sistema tiene autovalores complejos conjugados?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\Delta = 16 - 4k < 0 \implies k > 4
\end{aligned}
\]

</details>

**Referencia de estudio:** Lay, *Álgebra Lineal* (4ª ed.), Cap. 5.1–5.2; Ogata, Cap. 9.
