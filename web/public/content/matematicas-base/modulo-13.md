# Módulo 13: Autovalores y autovectores

**Vienes de:** [Matemáticas Base, módulo 12](/curso/matematicas-base/12) — ya dominas matrices e inversas.
**Necesitas:** Determinantes ([Módulo 11](/curso/matematicas-base/11)) y raíces de polinomios ([Módulo 5](/curso/matematicas-base/5)).
**Al terminar podrás:**
- Comprender geométricamente qué es un autovector y un autovalor.
- Deducir la ecuación característica \(\det(A - \lambda I) = 0\) desde cero.
- Calcular autovalores reales y complejos y diagonalizar matrices 2×2.

### Tema 1: Idea geométrica: vectores que la matriz solo estira · Básico · 25 min

#### Idea intuitiva
Cuando una matriz \(A\) multiplica a un vector cualquiera, normalmente lo estira y le cambia la dirección. Sin embargo, existen direcciones privilegiadas llamadas **autovectores** (\(\mathbf{v} \neq \mathbf{0}\)) que \(A\) deja exactamente sobre la misma recta, multiplicándolos apenas por un factor escalar \(\lambda\) llamado **autovalor**:

![Autovector: A·v conserva la dirección](/content/figures/matematicas-base/m13-autovectores.svg)

### Tema 2: Polinomio característico det(A - λI) = 0 deducido · Intermedio · 35 min

#### De dónde sale \(\det(A - \lambda I) = 0\)
Buscamos un vector no nulo \(\mathbf{v} \neq \mathbf{0}\) que cumpla:

\[
\begin{aligned}
A\mathbf{v} &= \lambda \mathbf{v} = (\lambda I)\mathbf{v} && \text{(insertamos la identidad \(I\))} \\
(A - \lambda I)\mathbf{v} &= \mathbf{0}
\end{aligned}
\]

Si la matriz \(M = A - \lambda I\) tuviera inversa \(M^{-1}\), multiplicaríamos por \(M^{-1}\) y obtendríamos \(\mathbf{v} = M^{-1}\mathbf{0} = \mathbf{0}\), que no sirve. Por lo tanto, para que exista solución \(\mathbf{v} \neq \mathbf{0}\), la matriz \((A - \lambda I)\) **no puede ser invertible**, es decir, su determinante debe ser cero:

\[
\boxed{\,\det(A - \lambda I) = 0\,}
\]

### Tema 3: Autovalores, autovectores y diagonalización 2×2 · Intermedio · 35 min

#### Ejemplo resuelto 3.1: Autovalores y autovectores de una matriz de estado
Halla los autovalores y autovectores de \(A = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\).

**Solución paso a paso:**

1. Planteamos el polinomio característico:

\[
\det(A - \lambda I) = \det\begin{pmatrix} -\lambda & 1 \\ -6 & -5-\lambda \end{pmatrix} = \lambda(\lambda + 5) + 6 = \lambda^2 + 5\lambda + 6 = (\lambda + 2)(\lambda + 3) = 0
\]

Autovalores: \(\mathbf{\lambda_1 = -2, \quad \lambda_2 = -3}\). (En espacio de estados de Ogata, estos son exactamente los **polos** del sistema.)

2. Para \(\lambda_1 = -2\): \((A + 2I)\mathbf{v}_1 = \begin{pmatrix} 2 & 1 \\ -6 & -3 \end{pmatrix}\begin{pmatrix} v_x \\ v_y \end{pmatrix} = \mathbf{0} \implies 2v_x + v_y = 0 \implies \mathbf{v}_1 = \begin{pmatrix} 1 \\ -2 \end{pmatrix}\).
3. Para \(\lambda_2 = -3\): \((A + 3I)\mathbf{v}_2 = \begin{pmatrix} 3 & 1 \\ -6 & -2 \end{pmatrix}\begin{pmatrix} v_x \\ v_y \end{pmatrix} = \mathbf{0} \implies 3v_x + v_y = 0 \implies \mathbf{v}_2 = \begin{pmatrix} 1 \\ -3 \end{pmatrix}\).

Si formamos \(P = \begin{pmatrix} \mathbf{v}_1 & \mathbf{v}_2 \end{pmatrix}\), entonces \(P^{-1} A P = \begin{pmatrix} -2 & 0 \\ 0 & -3 \end{pmatrix}\) (**diagonalización**).

### Tema 4: Autovalores complejos y su significado (rotación) · Intermedio · 25 min

Una matriz real puede tener autovalores complejos conjugados \(\lambda = \sigma \pm j\omega\). En lugar de estirar un eje fijo, la matriz **rota y escala** el plano (por ejemplo, una matriz de rotación pura tiene \(\lambda = e^{\pm j\theta}\), con parte real nula cuando \(\theta = 90^\circ\)).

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
| \(\det(A - \lambda I) = 0\) | Ecuación característica | Tema 2 |
| \(P^{-1}AP = D\) | Diagonalización con autovectores | Tema 3 |

## Bibliografía
- Lay, D. *Álgebra lineal y sus aplicaciones*, Pearson, Cap. 5.
