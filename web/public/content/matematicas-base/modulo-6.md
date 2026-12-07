# Módulo 6: Funciones y gráficas: rectas, parábolas y transformaciones

**Vienes de:** [Matemáticas Base, módulo 5](/curso/matematicas-base/5) — ya resuelves cuadráticas.
**Necesitas:** Plano cartesiano y completar el cuadrado ([Módulo 5](/curso/matematicas-base/5)).
**Al terminar podrás:**
- Determinar dominio, rango e imagen de una función a partir de su fórmula y gráfica.
- Deducir la pendiente y la ecuación punto-pendiente de una recta.
- Hallar el vértice de una parábola desde completar el cuadrado.
- Aplicar desplazamientos, estiramientos, reflexiones, composición e inversa de funciones.

### Tema 1: Qué es una función: dominio, rango y tabla de valores · Básico · 25 min

#### Idea intuitiva
Una **función** \(f\) es una regla que asigna a cada entrada válida \(x\) (del **dominio**) **una única** salida \(y = f(x)\) (en el **rango**). Gráficamente, ninguna recta vertical puede cortar a la gráfica en más de un punto. Las dos restricciones algebraicas más comunes para el dominio real son: no dividir entre cero, y no tomar raíz par de un número negativo.

### Tema 2: La recta: pendiente como razón de cambio y ecuación punto-pendiente · Básico · 30 min

#### De dónde sale la ecuación de la recta
Una recta es la gráfica con **tasa de cambio constante**: entre cualquier par de puntos \((x_1, y_1)\) y \((x, y)\) de la recta, el cociente entre el cambio vertical y el horizontal es siempre el mismo número, la **pendiente** \(m\):

\[
\begin{aligned}
m &= \frac{y - y_1}{x - x_1} \\
\end{aligned}
\]

Multiplicando ambos lados por \((x - x_1)\) obtenemos la forma **punto-pendiente**, y si \((x_1, y_1) = (0, b)\) obtenemos la forma **pendiente-ordenada al origen**:

\[
\boxed{\,y - y_1 = m(x - x_1), \qquad y = mx + b\,}
\]

![Recta y parábola: pendiente y vértice](/content/figures/matematicas-base/m06-recta-parabola.svg)

#### Ejemplo resuelto 2.1: Recta por dos puntos
Halla la ecuación de la recta que pasa por \((1, 1)\) y \((3, 4)\) (recta izquierda de la figura).

**Solución paso a paso:**

\[
\begin{aligned}
m &= \frac{4 - 1}{3 - 1} = \frac{3}{2} = 1.5 \\
y - 1 &= 1.5(x - 1) \implies \mathbf{y = 1.5x - 0.5}
\end{aligned}
\]

**Comprobación:** Para \(x = 3\), \(y = 1.5(3) - 0.5 = 4\).

### Tema 3: La parábola: vértice, eje y raíces · Básico · 30 min

#### De dónde sale el vértice \(x_v = -\dfrac{b}{2a}\)
Al completar el cuadrado ([Módulo 5](/curso/matematicas-base/5)) en la función cuadrática \(f(x) = ax^2 + bx + c\):

\[
\begin{aligned}
f(x) &= a\left(x^2 + \frac{b}{a} x\right) + c = a\left(x + \frac{b}{2a}\right)^2 + \left(c - \frac{b^2}{4a}\right)
\end{aligned}
\]

Como un cuadrado real \(\left(x + \frac{b}{2a}\right)^2 \ge 0\) alcanza su valor mínimo (cero) exactamente cuando \(x + \frac{b}{2a} = 0\), el **vértice** de toda parábola está en:

\[
\boxed{\,x_v = -\frac{b}{2a}, \qquad y_v = f(x_v)\,}
\]

Si \(a > 0\) abre hacia arriba (mínimo en el vértice); si \(a < 0\) abre hacia abajo (máximo).

### Tema 4: Transformaciones: desplazar, estirar y reflejar gráficas · Intermedio · 25 min

#### Idea intuitiva
- \(f(x) + k\): sube \(k\) unidades (baja si \(k<0\)).
- \(f(x - h)\): corre **a la derecha** \(h\) unidades (porque \(x - h = 0\) ocurre en \(x = h\)).
- \(-f(x)\): refleja respecto al eje \(x\).
- \(c\,f(x)\): estira verticalmente si \(c>1\) y comprime si \(0<c<1\).

![Transformaciones de f(x) = x²](/content/figures/matematicas-base/m06-transformaciones.svg)

### Tema 5: Composición e inversa de funciones · Intermedio · 30 min

#### Idea intuitiva
Componer \((f \circ g)(x) = f(g(x))\) significa aplicar primero \(g\) y a ese resultado aplicarle \(f\). La función **inversa** \(f^{-1}\) deshace lo que hace \(f\), es decir, \(f^{-1}(f(x)) = x\); para hallarla, se escribe \(y = f(x)\) y se despeja \(x\) en función de \(y\).

#### Ejemplo resuelto 5.1: Función inversa
Halla la inversa de \(f(x) = \dfrac{2x + 1}{x - 3}\) (\(x \neq 3\)).

**Solución paso a paso:**

\[
\begin{aligned}
y &= \frac{2x + 1}{x - 3} \implies y(x - 3) = 2x + 1 \\
xy - 3y &= 2x + 1 \implies xy - 2x = 3y + 1 \\
x(y - 2) &= 3y + 1 \implies \mathbf{f^{-1}(x) = \frac{3x + 1}{x - 2}} \quad (x \neq 2)
\end{aligned}
\]

**Comprobación:** \(f(4) = \frac{9}{1} = 9\), y \(f^{-1}(9) = \frac{27+1}{9-2} = \frac{28}{7} = 4\).

### Tema 6: Ejercicios propuestos · Aplicación · 60 min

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
| \(y - y_1 = m(x - x_1)\) | Ecuación punto-pendiente | Tema 2 |
| \(x_v = -b/(2a)\) | Abscisa del vértice de \(ax^2+bx+c\) | Tema 3 |

## Bibliografía
- Stewart, J. *Precálculo*, Cengage, Caps. 2–3.
