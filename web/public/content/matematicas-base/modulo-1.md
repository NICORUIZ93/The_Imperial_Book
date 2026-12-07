# Módulo 1: Expresiones algebraicas, polinomios y productos notables

**Vienes de:** [Matemáticas Base, módulo 0](/curso/matematicas-base/0) — ya operas con signos, fracciones y leyes de exponentes.
**Necesitas:** Leyes de los exponentes y propiedad distributiva.
**Al terminar podrás:**
- Operar polinomios (suma, resta, multiplicación y división larga).
- Deducir geométrica y algebraicamente los productos notables fundamentales.
- Ejecutar división sintética (Ruffini) para dividir entre \(x - a\) con rapidez.

### Tema 1: Variables, términos semejantes y evaluación de expresiones · Básico · 30 min

#### Idea intuitiva
Un **polinomio** en la variable \(x\) es una suma de términos de la forma \(c_k x^k\) donde cada exponente \(k\) es un entero no negativo (\(0, 1, 2, \dots\)). Solo se pueden sumar o restar **términos semejantes**, es decir, aquellos que tienen exactamente la misma parte literal y el mismo exponente, porque comparten el mismo factor común: \(3x^2 + 5x^2 = (3+5)x^2 = 8x^2\).

#### Ejemplo resuelto 1.1: Reducción y evaluación
Simplifica \(P(x) = (4x^3 - 2x^2 + 5x - 1) - (2x^3 + 3x^2 - x + 4)\) y evalúa \(P(-2)\).

**Planteamiento:** El signo menos delante del segundo paréntesis cambia el signo de todos sus términos por la propiedad distributiva de \(-1\).

**Solución paso a paso:**

\[
\begin{aligned}
P(x) &= 4x^3 - 2x^2 + 5x - 1 - 2x^3 - 3x^2 + x - 4 \\
     &= (4-2)x^3 + (-2-3)x^2 + (5+1)x + (-1-4) \\
     &= \mathbf{2x^3 - 5x^2 + 6x - 5} \\
P(-2) &= 2(-2)^3 - 5(-2)^2 + 6(-2) - 5 = -16 - 20 - 12 - 5 = \mathbf{-53}
\end{aligned}
\]

**Comprobación:** En la expresión original, \((4(-8)-2(4)-10-1) - (2(-8)+3(4)+2+4) = (-51) - (2) = -53\).

#### Errores frecuentes
- Olvidar distribuir el signo menos a todos los términos del segundo paréntesis.
- Sumar \(2x^2 + 3x\) como \(5x^3\) (no son semejantes).

### Tema 2: Operaciones con polinomios: suma, producto y división larga · Intermedio · 40 min

#### Idea intuitiva
Multiplicar polinomios aplica repetidamente la distributiva: cada término del primer polinomio multiplica a cada término del segundo. Dividir \(P(x)\) entre \(D(x)\) busca un cociente \(Q(x)\) y un residuo \(R(x)\) de grado menor que \(D(x)\) tales que:

\[
\boxed{\,P(x) = D(x)\,Q(x) + R(x)\,}
\]

#### Ejemplo resuelto 2.1: División larga de polinomios
Divide \(P(x) = 2x^3 - 3x^2 - 5x + 6\) entre \(D(x) = x - 2\).

**Planteamiento:** En cada paso dividimos el término líder actual entre el término líder del divisor (\(x\)), multiplicamos por todo \(x-2\) y restamos.

**Solución paso a paso:**

1. \(\frac{2x^3}{x} = 2x^2\). Multiplicamos \(2x^2(x-2) = 2x^3 - 4x^2\) y restamos: queda \(x^2 - 5x + 6\).
2. \(\frac{x^2}{x} = x\). Multiplicamos \(x(x-2) = x^2 - 2x\) y restamos: queda \(-3x + 6\).
3. \(\frac{-3x}{x} = -3\). Multiplicamos \(-3(x-2) = -3x + 6\) y restamos: residuo \(R(x) = 0\).

\[
\frac{2x^3 - 3x^2 - 5x + 6}{x - 2} = \mathbf{2x^2 + x - 3}
\]

**Comprobación:** \((x-2)(2x^2 + x - 3) = 2x^3 + x^2 - 3x - 4x^2 - 2x + 6 = 2x^3 - 3x^2 - 5x + 6\).

#### Errores frecuentes
- No dejar un espacio (término \(0x^k\)) cuando falta una potencia en el dividendo.
- Olvidar cambiar el signo al restar el producto parcial.

### Tema 3: Productos notables deducidos geométricamente · Básico · 35 min

#### Idea intuitiva y deducción
Un cuadrado de lado \(a + b\) tiene área total \((a+b)^2\). Al partir sus lados en segmentos de longitud \(a\) y \(b\), el cuadrado queda dividido en cuatro regiones: un cuadrado de área \(a^2\), un cuadrado de área \(b^2\) y dos rectángulos de área \(ab\).

![Demostración geométrica del cuadrado de un binomio](/content/figures/matematicas-base/m01-cuadrado-binomio.svg)

Algebraicamente, aplicando la propiedad distributiva se deducen las identidades fundamentales:

\[
\begin{aligned}
(a + b)^2 &= (a+b)(a+b) = a^2 + ab + ba + b^2 = \mathbf{a^2 + 2ab + b^2} \\
(a - b)^2 &= (a-b)(a-b) = a^2 - ab - ba + b^2 = \mathbf{a^2 - 2ab + b^2} \\
(a + b)(a - b) &= a^2 - ab + ba - b^2 = \mathbf{a^2 - b^2} \\
(a + b)^3 &= (a+b)(a^2 + 2ab + b^2) = \mathbf{a^3 + 3a^2b + 3ab^2 + b^3}
\end{aligned}
\]

#### Ejemplo resuelto 3.1: Aplicación rápida de productos notables
Desarrolla y simplifica \((3x - 2)^2 - (2x + 5)(2x - 5)\).

**Planteamiento:** Usamos \((a-b)^2 = a^2 - 2ab + b^2\) en el primer término y \((a+b)(a-b) = a^2 - b^2\) en el segundo.

**Solución paso a paso:**

\[
\begin{aligned}
(3x - 2)^2 - (2x + 5)(2x - 5) &= (9x^2 - 12x + 4) - (4x^2 - 25) \\
&= 9x^2 - 12x + 4 - 4x^2 + 25 \\
&= \mathbf{5x^2 - 12x + 29}
\end{aligned}
\]

**Comprobación:** Para \(x = 1\): \((3-2)^2 - (7)(-3) = 1 + 21 = 22\); resultado \(5(1) - 12(1) + 29 = 22\).

#### Errores frecuentes
- Escribir \((a+b)^2 = a^2 + b^2\), olvidando el doble producto \(2ab\).

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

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
| \((a \pm b)^2 = a^2 \pm 2ab + b^2\) | Cuadrado de un binomio | Tema 3 |
| \((a+b)(a-b) = a^2 - b^2\) | Producto de conjugados | Tema 3 |
| \(P(x) = D(x)Q(x) + R(x)\) | Algoritmo de la división | Tema 2 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. R.4–R.5.
