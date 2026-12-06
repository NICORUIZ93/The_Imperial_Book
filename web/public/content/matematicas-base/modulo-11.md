# Módulo 11: Vectores y sistemas de ecuaciones lineales (Gauss-Jordan)

Resolverás sistemas \(2\times 2\) y \(3\times 3\) procedentes de mallas, nodos y estática usando eliminación de Gauss-Jordan.

### Tema 1: Teoría puntual y representación visual

Un sistema lineal \(A\mathbf{x} = \mathbf{b}\) se resuelve aplicando operaciones elementales sobre filas de la matriz aumentada \([A \mid \mathbf{b}]\) hasta lograr forma escalonada reducida. En vectores, el producto punto \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i\) vale cero exactamente cuando son perpendiculares.

\[
\mathbf{u}\cdot\mathbf{v} = u_1 v_1 + u_2 v_2 + u_3 v_3 = |\mathbf{u}||\mathbf{v}|\cos\theta
\]

![Sistemas lineales como intersección de rectas](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Eliminación de Gauss en sistema de mallas

Resuelve \(2I_1 - I_2 = 5\), \(-I_1 + 3I_2 = 5\).

\[
\begin{aligned}
\left(\begin{array}{cc|c} 2 & -1 & 5 \\ -1 & 3 & 5 \end{array}\right) \xrightarrow{2F_2 + F_1} \left(\begin{array}{cc|c} 2 & -1 & 5 \\ 0 & 5 & 15 \end{array}\right) \\ I_2 &= 3\,\text{A}, \qquad 2I_1 - 3 = 5 \implies I_1 = 4\,\text{A}
\end{aligned}
\]

#### Ejemplo 2: Producto punto y ángulo entre vectores

Halla el ángulo entre \(\mathbf{u} = (1, 1)\) y \(\mathbf{v} = (1, 0)\).

\[
\begin{aligned}
\cos\theta &= \frac{1(1) + 1(0)}{\sqrt{2}\cdot 1} = \frac{1}{\sqrt{2}} \implies \theta = 45^\circ
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \((1, 2, 3)\cdot(4, -1, 2)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
4 - 2 + 6 = 8
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(x + y = 10\), \(x - y = 4\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2x = 14 \implies x = 7, \quad y = 3
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Comprueba si \((3, -6)\) y \((2, 1)\) son ortogonales.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(3)(2) + (-6)(1) = 0 \implies \text{Sí, son ortogonales}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Resuelve por Gauss \(3x + 2y = 12\), \(x + y = 5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x = 2, \quad y = 3
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve el sistema \(3\times 3\): \(x + y + z = 6\), \(2y + z = 5\), \(z = 3\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
z = 3 \implies 2y = 2 \implies y = 1 \implies x = 6 - 1 - 3 = 2
\end{aligned}
\]

</details>

**Referencia de estudio:** Lay, *Álgebra Lineal y sus Aplicaciones* (4ª ed.), Cap. 1.1–1.3.
