# Módulo 2: Factorización y fracciones algebraicas

**Vienes de:** [Matemáticas Base, módulo 1](/curso/matematicas-base/1) — ya desarrollas productos notables y divides polinomios.
**Necesitas:** Productos notables y división de polinomios.
**Al terminar podrás:**
- Factorizar por factor común, agrupación, diferencia de cuadrados y trinomios.
- Demostrar y aplicar el teorema del residuo y del factor para polinomios cúbicos.
- Simplificar y sumar fracciones algebraicas (incluyendo fracciones complejas de redes eléctricas).

### Tema 1: Factor común, agrupación y diferencia de cuadrados · Básico · 30 min

#### Idea intuitiva
Factorizar es el proceso inverso de multiplicar: escribir una suma como un producto de factores más simples. Esto será indispensable en Cálculo y Laplace para encontrar raíces de denominadores (los **polos** de un sistema).

#### Ejemplo resuelto 1.1: Agrupación y diferencia de cuadrados
Factoriza completamente \(P(x) = x^3 - 2x^2 - 9x + 18\).

**Planteamiento:** Agrupamos de dos en dos para extraer factor común, y luego factorizamos la diferencia de cuadrados resultante.

**Solución paso a paso:**

\[
\begin{aligned}
P(x) &= x^2(x - 2) - 9(x - 2) && \text{(factor común por parejas)} \\
     &= (x - 2)(x^2 - 9) && \text{(factor común \(x-2\))} \\
     &= \mathbf{(x - 2)(x - 3)(x + 3)} && \text{(diferencia de cuadrados \(x^2 - 3^2\))}
\end{aligned}
\]

**Comprobación:** Las raíces son \(x = 2, 3, -3\); evaluando \(P(2) = 8 - 8 - 18 + 18 = 0\).

#### Errores frecuentes
- Dejar \(x^2 - 9\) sin factorizar cuando el enunciado pide factorización completa.

### Tema 2: Trinomios \(x^2+bx+c\) y \(ax^2+bx+c\) · Básico · 35 min

#### Idea intuitiva
De multiplicar \((x+p)(x+q) = x^2 + (p+q)x + pq\) se lee al instante el método: para factorizar \(x^2 + bx + c\), buscamos dos números \(p\) y \(q\) cuya suma sea \(b\) y cuyo producto sea \(c\). Cuando hay un coeficiente \(a \neq 1\) en \(ax^2 + bx + c\), multiplicamos y dividimos por \(a\) (o descomponemos \(bx\) en dos términos cuyo producto de coeficientes sea \(ac\)).

#### Ejemplo resuelto 2.1: Trinomio con \(a \neq 1\)
Factoriza \(6s^2 + 11s + 3\).

**Planteamiento:** Buscamos dos números que sumen \(11\) y multipliquen \(a \cdot c = 6 \cdot 3 = 18\). Son \(9\) y \(2\).

**Solución paso a paso:**

\[
\begin{aligned}
6s^2 + 11s + 3 &= 6s^2 + 9s + 2s + 3 && \text{(descomponemos \(11s = 9s + 2s\))} \\
               &= 3s(2s + 3) + 1(2s + 3) && \text{(agrupamos por parejas)} \\
               &= \mathbf{(3s + 1)(2s + 3)}
\end{aligned}
\]

**Comprobación:** \((3s+1)(2s+3) = 6s^2 + 9s + 2s + 3 = 6s^2 + 11s + 3\).

#### Errores frecuentes
- Confundir el producto requerido: cuando \(a \neq 1\), el producto buscado es \(a\cdot c\), no solo \(c\).

### Tema 3: Teorema del factor y raíces racionales · Intermedio · 35 min

#### De dónde sale el Teorema del Residuo y del Factor
Por el algoritmo de la división ([Módulo 1](/curso/matematicas-base/1)), al dividir \(P(x)\) entre \(x - a\) (grado 1), el residuo \(R\) debe tener grado 0, es decir, es una constante:

\[
\begin{aligned}
P(x) &= (x - a)Q(x) + R \\
P(a) &= (a - a)Q(a) + R = 0 + R = R && \text{(evaluamos en \(x = a\))}
\end{aligned}
\]

Por tanto, **el residuo de dividir \(P(x)\) entre \(x - a\) es \(P(a)\)**. En particular, \((x - a)\) es un factor exacto de \(P(x)\) si y solo si \(P(a) = 0\) (**Teorema del Factor**). Además, si los coeficientes son enteros, cualquier raíz racional irreducible \(p/q\) cumple que \(p\) divide al término independiente y \(q\) divide al coeficiente líder.

#### Ejemplo resuelto 3.1: Factorización de un polinomio cúbico
Factoriza \(P(s) = s^3 + 4s^2 + s - 6\).

**Planteamiento:** Los divisores de \(-6\) son \(\pm 1, \pm 2, \pm 3, \pm 6\). Probamos valores hasta hallar \(P(a) = 0\).

**Solución paso a paso:**

1. Probamos \(s = 1\): \(P(1) = 1 + 4 + 1 - 6 = 0\). Luego \((s - 1)\) es factor.
2. Dividimos \(P(s)\) entre \(s - 1\) (división larga o sintética):

\[
s^3 + 4s^2 + s - 6 = (s - 1)(s^2 + 5s + 6)
\]

3. Factorizamos el trinomio buscando suma \(5\) y producto \(6\) (\(2\) y \(3\)):

\[
P(s) = \mathbf{(s - 1)(s + 2)(s + 3)}
\]

**Comprobación:** \(P(-2) = -8 + 16 - 2 - 6 = 0\) y \(P(-3) = -27 + 36 - 3 - 6 = 0\).

#### Errores frecuentes
- Olvidar cambiar el signo del factor: si \(s = -2\) es raíz, el factor es \((s + 2)\), no \((s - 2)\).

### Tema 4: Fracciones algebraicas: simplificar, sumar y fracciones complejas · Intermedio · 40 min

#### Idea intuitiva
Una fracción algebraica se simplifica **factorizando primero** numerador y denominador para cancelar únicamente **factores comunes**, nunca sumandos.

#### Ejemplo resuelto 4.1: Fracción compleja de dos resistencias en paralelo
Simplifica la expresión de impedancia equivalente \(Z(s) = \dfrac{1}{\dfrac{1}{s + 2} + \dfrac{1}{s + 4}}\).

**Planteamiento:** Sumamos las fracciones del denominador buscando su mínimo común denominador \((s+2)(s+4)\), y luego invertimos.

**Solución paso a paso:**

\[
\begin{aligned}
\frac{1}{s + 2} + \frac{1}{s + 4} &= \frac{(s + 4) + (s + 2)}{(s + 2)(s + 4)} = \frac{2s + 6}{(s + 2)(s + 4)} \\
Z(s) &= \frac{(s + 2)(s + 4)}{2(s + 3)} = \mathbf{\frac{s^2 + 6s + 8}{2s + 6}}
\end{aligned}
\]

**Comprobación:** Para \(s = 0\), \(\frac{1}{1/2 + 1/4} = \frac{1}{3/4} = \frac{4}{3}\); nuestra fórmula da \(\frac{8}{6} = \frac{4}{3}\).

#### Errores frecuentes
- Simplificar \(\frac{s^2 - 4}{s - 2}\) tachando la \(s\) con \(s^2\) en lugar de factorizar \((s-2)(s+2)/(s-2) = s+2\).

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
| \(P(a) = R\) | Teorema del residuo al dividir entre \(x-a\) | Tema 3 |
| \((x-a)\mid P(x) \iff P(a)=0\) | Teorema del factor | Tema 3 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. R.6–R.7.
