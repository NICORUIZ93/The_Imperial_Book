# Módulo 11: Vectores, matrices y determinantes

**Vienes de:** [Matemáticas Base, módulo 10](/curso/matematicas-base/10) — ya manejas complejos y geometría en el plano.
**Necesitas:** Sistemas lineales 2×2 y 3×3 ([Módulo 4](/curso/matematicas-base/4)).
**Al terminar podrás:**
- Sumar vectores y calcular su magnitud y producto punto.
- Multiplicar matrices y escribir sistemas lineales en forma matricial \(A\mathbf{x} = \mathbf{b}\).
- Calcular determinantes 2×2 y 3×3 y deducir la regla de Cramer.

### Tema 1: Vectores en el plano y el espacio · Básico · 25 min

#### Idea intuitiva
Un **vector** \(\mathbf{u} = (u_x, u_y)\) representa una magnitud con dirección y sentido. Se suman componente a componente (regla cabeza-cola) y su **producto punto** \(\mathbf{u} \cdot \mathbf{v} = u_x v_x + u_y v_y = \lvert\mathbf{u}\rvert \lvert\mathbf{v}\rvert \cos\theta\) mide qué tan alineados están (es cero cuando son perpendiculares).

![Suma geométrica de vectores u + v](/content/figures/matematicas-base/m11-vectores.svg)

### Tema 2: Matrices: suma, producto y por qué el producto no conmuta · Básico · 35 min

#### Idea intuitiva
Una matriz \(A\) de tamaño \(m \times n\) es un arreglo rectangular de \(m\) filas y \(n\) columnas. Para multiplicar \(A \cdot B\) el número de columnas de \(A\) debe igualar al de filas de \(B\): la entrada \((i,j)\) del producto es el **producto punto** de la fila \(i\) de \(A\) por la columna \(j\) de \(B\). En general \(AB \neq BA\). La **matriz identidad** \(I\) (unos en la diagonal y ceros fuera) cumple \(AI = IA = A\).

Un sistema lineal se escribe de forma compacta como \(A\mathbf{x} = \mathbf{b}\):

\[
\begin{cases} a_{11} x_1 + a_{12} x_2 = b_1 \\ a_{21} x_1 + a_{22} x_2 = b_2 \end{cases} \iff \begin{pmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = \begin{pmatrix} b_1 \\ b_2 \end{pmatrix}
\]

### Tema 3: Determinantes 2×2 y 3×3 (Sarrus y cofactores) · Intermedio · 30 min

Para una matriz \(2\times 2\), el determinante es \(\det(A) = a_{11}a_{22} - a_{12}a_{21}\). Para \(3\times 3\) desarrollamos por cofactores a lo largo de la primera fila (con signos alternados \(+,-,+\)):

\[
\det\begin{pmatrix} a & b & c \\ d & e & f \\ g & h & i \end{pmatrix} = a(ei - fh) - b(di - fg) + c(dh - eg)
\]

### Tema 4: Regla de Cramer deducida · Intermedio · 30 min

#### De dónde sale la regla de Cramer
Resuelve el sistema general \(2\times 2\) por eliminación ([Módulo 4](/curso/matematicas-base/4)): multiplica la ec. 1 por \(a_{22}\) y réstale la ec. 2 multiplicada por \(a_{12}\):

\[
\begin{aligned}
(a_{11}a_{22} - a_{12}a_{21}) x_1 &= b_1 a_{22} - a_{12} b_2 \\
\end{aligned}
\]

¡El paréntesis izquierdo es exactamente \(\det(A)\) y el lado derecho es \(\det(A_1)\), donde \(A_1\) reemplaza la columna 1 por \(\mathbf{b}\)! Así se deduce:

\[
\boxed{\,x_k = \frac{\det(A_k)}{\det(A)} \qquad (\det(A) \neq 0)\,}
\]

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
| \(\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc\) | Determinante 2×2 | Tema 3 |
| \(x_k = \det(A_k)/\det(A)\) | Regla de Cramer | Tema 4 |

## Bibliografía
- Lay, D. *Álgebra lineal y sus aplicaciones*, Pearson, Caps. 1–3.
