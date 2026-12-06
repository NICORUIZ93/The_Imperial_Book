# Módulo 5: Geometría analítica: rectas, pendientes, parábolas y circunferencias

Leerás e interpretarás rectas (como las rectas de carga DC), vértices de parábolas y circunferencias en el plano cartesiano.

### Tema 1: Teoría puntual y representación visual

La recta \(y = mx + b\) tiene pendiente \(m = \frac{y_2 - y_1}{x_2 - x_1}\). Dos rectas son perpendiculares si \(m_1 m_2 = -1\). La parábola \(y = ax^2 + bx + c\) tiene su vértice en \(x_v = -\frac{b}{2a}\). Una circunferencia de centro \((h, k)\) y radio \(r\) cumple \((x - h)^2 + (y - k)^2 = r^2\).

\[
m = \frac{y_2 - y_1}{x_2 - x_1}, \qquad x_v = -\frac{b}{2a}, \qquad (x - h)^2 + (y - k)^2 = r^2
\]

![Gráfica de recta con pendiente m y parábola con vértice](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Ecuación de una recta de carga DC

Halla la recta que pasa por \((0,\; 5\,\text{mA})\) y \((10\,\text{V},\; 0)\).

\[
\begin{aligned}
m &= \frac{0 - 5}{10 - 0} = -0.5\,\text{mA/V} \\ I_C &= -0.5\,V_{CE} + 5 \;(\text{mA})
\end{aligned}
\]

#### Ejemplo 2: Máximo de potencia como vértice de parábola

Halla la corriente que maximiza \(P(I) = 12I - 2I^2\).

\[
\begin{aligned}
I_v &= -\frac{12}{2(-2)} = 3\,\text{A} \implies P_{\max} = 12(3) - 2(9) = 18\,\text{W}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Halla la pendiente y ecuación de la recta que pasa por \((1, 2)\) y \((4, 11)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
m = \frac{11-2}{4-1} = 3 \implies y - 2 = 3(x - 1) \implies y = 3x - 1
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla el vértice de \(y = x^2 - 6x + 5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x_v = 3, \quad y_v = 9 - 18 + 5 = -4 \implies (3, -4)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Escribe la recta perpendicular a \(y = 2x + 1\) que pasa por \((0, 3)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
m_2 = -\frac{1}{2} \implies y = -\frac{1}{2}x + 3
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Identifica centro y radio de \((x + 2)^2 + (y - 3)^2 = 16\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Centro } (-2, 3), \qquad r = \sqrt{16} = 4
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Halla los puntos de intersección entre la parábola \(y = x^2\) y la recta \(y = 2x + 3\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x^2 - 2x - 3 = (x - 3)(x + 1) = 0 \implies (3, 9) \text{ y } (-1, 1)
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 1.10 y 3.1.
