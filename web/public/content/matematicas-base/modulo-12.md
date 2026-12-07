# Módulo 12: Gauss-Jordan y matriz inversa

**Vienes de:** [Matemáticas Base, módulo 11](/curso/matematicas-base/11) — ya manejas matrices y determinantes.
**Necesitas:** Matrices y sistemas lineales ([Módulo 11](/curso/matematicas-base/11)).
**Al terminar podrás:**
- Transformar cualquier matriz aumentada \([A \mid \mathbf{b}]\) a forma escalonada reducida mediante Gauss-Jordan.
- Calcular la matriz inversa \(A^{-1}\) por Gauss-Jordan y mediante la fórmula cerrada 2×2.
- Diagnosticar sistemas sin solución o con infinitas soluciones.

### Tema 1: Operaciones elementales de fila y forma escalonada · Básico · 25 min

#### Idea intuitiva
Las tres operaciones elementales de fila (intercambiar dos filas, multiplicar una fila por \(k \neq 0\) y sumar a una fila un múltiplo de otra) **no alteran el conjunto de soluciones** de un sistema lineal, porque equivalen a las operaciones válidas de ecuaciones del [Módulo 4](/curso/matematicas-base/4).

### Tema 2: Eliminación de Gauss-Jordan paso a paso · Intermedio · 35 min

#### Ejemplo resuelto 2.1: Sistema 3×3 por Gauss-Jordan
Resuelve \(\begin{cases} x + y + z = 6 \\ 2x - y + z = 3 \\ x + 2y - z = 2 \end{cases}\).

**Solución paso a paso:**

\[
\begin{aligned}
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & -1 & 1 & 3 \\ 1 & 2 & -1 & 2 \end{array}\right)
&\xrightarrow{F_2 - 2F_1,\; F_3 - F_1}
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & -3 & -1 & -9 \\ 0 & 1 & -2 & -4 \end{array}\right) \\
&\xrightarrow{F_2 \leftrightarrow F_3}
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & 1 & -2 & -4 \\ 0 & -3 & -1 & -9 \end{array}\right) \\
&\xrightarrow{F_3 + 3F_2}
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & 1 & -2 & -4 \\ 0 & 0 & -7 & -21 \end{array}\right)
\xrightarrow{-F_3/7}
\left(\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & 1 & -2 & -4 \\ 0 & 0 & 1 & 3 \end{array}\right) \\
&\xrightarrow{F_2+2F_3,\; F_1-F_3,\; F_1-F_2}
\left(\begin{array}{ccc|c} 1 & 0 & 0 & 1 \\ 0 & 1 & 0 & 2 \\ 0 & 0 & 1 & 3 \end{array}\right) \implies \mathbf{(x, y, z) = (1, 2, 3)}
\end{aligned}
\]

### Tema 3: Matriz inversa por Gauss-Jordan y fórmula 2×2 · Intermedio · 35 min

#### De dónde sale \(A^{-1}\)
La inversa \(A^{-1}\) cumple \(A A^{-1} = I\) (existe si y solo si \(\det(A) \neq 0\)). Si aplicamos operaciones de fila a \([A \mid I]\) hasta convertir \(A\) en \(I\), la parte derecha se transforma automáticamente en \(A^{-1}\). Para \(2\times 2\), comprobando el producto se verifica:

\[
\boxed{\,A = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \implies A^{-1} = \frac{1}{ad - bc} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\,}
\]

### Tema 4: Sistemas sin solución o con infinitas soluciones · Intermedio · 25 min

Si al escalonar aparece una fila \([0 \; 0 \; 0 \mid k]\) con \(k \neq 0\), es \(0 = k\): **sistema incompatible (sin solución)**. Si aparece una fila toda de ceros \([0 \; 0 \; 0 \mid 0]\) y quedan menos pivotes que incógnitas, hay variables libres: **infinitas soluciones**.

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \([A \mid I] \to [I \mid A^{-1}]\) | Cálculo universal de la inversa | Tema 3 |
| \(A^{-1} = \frac{1}{ad-bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\) | Inversa cerrada 2×2 | Tema 3 |

## Bibliografía
- Lay, D. *Álgebra lineal y sus aplicaciones*, Pearson, Cap. 1–2.
