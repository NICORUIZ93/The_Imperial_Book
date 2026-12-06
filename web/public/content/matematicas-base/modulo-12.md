# Módulo 12: Matrices, determinantes, regla de Cramer y matriz inversa

Operarás matrices, calcularás determinantes e inversas \(A^{-1}\) para dominar el lenguaje matricial del espacio de estados.

### Tema 1: Teoría puntual y representación visual

En el producto \(AB\), la entrada \((i,j)\) es el producto punto de la fila \(i\) de \(A\) con la columna \(j\) de \(B\) (en general \(AB \neq BA\)). Una matriz cuadrada tiene inversa \(A^{-1}\) si y solo si \(\det(A) \neq 0\).

\[
A = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \implies \det(A) = ad - bc, \qquad A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}
\]

![Transformaciones lineales y determinante](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Inversa \(2\times 2\) y verificación \(A A^{-1} = I\)

Halla la inversa de \(A = \begin{pmatrix} 4 & 1 \\ 2 & 1 \end{pmatrix}\).

\[
\begin{aligned}
\det(A) &= 4(1) - 1(2) = 2 \\ A^{-1} &= \frac{1}{2}\begin{pmatrix} 1 & -1 \\ -2 & 4 \end{pmatrix} = \begin{pmatrix} 0.5 & -0.5 \\ -1 & 2 \end{pmatrix}
\end{aligned}
\]

#### Ejemplo 2: Matriz característica \(sI - A\) (puente directo al Ogata)

Para \(A = \begin{pmatrix} 0 & 1 \\ -2 & -3 \end{pmatrix}\), calcula \(\det(sI - A)\).

\[
\begin{aligned}
sI - A &= \begin{pmatrix} s & -1 \\ 2 & s + 3 \end{pmatrix} \implies \det(sI - A) = s(s+3) + 2 = s^2 + 3s + 2
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\det\begin{pmatrix} 5 & 2 \\ 3 & 4 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
20 - 6 = 14
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Multiplica \(\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 3 \\ 4 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\begin{pmatrix} 11 \\ 4 \end{pmatrix}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla \(A^{-1}\) para \(A = \begin{pmatrix} 3 & 2 \\ 1 & 4 \end{pmatrix}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\det(A) = 10 \implies A^{-1} = \begin{pmatrix} 0.4 & -0.2 \\ -0.1 & 0.3 \end{pmatrix}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Tiene inversa \(B = \begin{pmatrix} 2 & 4 \\ 1 & 2 \end{pmatrix}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\det(B) = 4 - 4 = 0 \implies \text{No (matriz singular)}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Usa regla de Cramer para hallar \(x\) en \(3x + 2y = 12\), \(x + 4y = 14\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x = \frac{\det\begin{pmatrix}12&2\\14&4\end{pmatrix}}{\det\begin{pmatrix}3&2\\1&4\end{pmatrix}} = \frac{48 - 28}{10} = 2
\end{aligned}
\]

</details>

**Referencia de estudio:** Lay, *Álgebra Lineal* (4ª ed.), Caps. 2–3.
