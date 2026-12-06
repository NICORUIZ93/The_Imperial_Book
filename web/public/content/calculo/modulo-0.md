# Módulo 0: Funciones desde cero: dominio, gráficas y tasa de cambio promedio

Interpretarás las funciones gráficamente y calcularás la tasa de cambio promedio como antesala directa de la derivada.

### Tema 1: Teoría puntual y representación visual

Una función \(f\) asigna a cada entrada \(x\) de su dominio una única salida \(f(x)\). La **tasa de cambio promedio** entre \(a\) y \(b\) es la pendiente de la recta secante que une ambos puntos.

\[
\text{Tasa promedio} = \frac{f(b) - f(a)}{b - a} = \frac{f(a+h) - f(a)}{h}
\]

![Gráfica de función y pendiente secante](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Velocidad promedio y tendencia cuando \(h \to 0\)

Para la posición \(s(t) = t^2\) (en metros), calcula la velocidad promedio en \([2,\; 2+h]\).

\[
\begin{aligned}
\frac{s(2+h) - s(2)}{h} &= \frac{(4 + 4h + h^2) - 4}{h} = 4 + h \xrightarrow{h \to 0} 4\,\text{m/s}
\end{aligned}
\]

#### Ejemplo 2: Restricción de dominio

Halla el dominio de \(f(x) = \frac{1}{\sqrt{x - 3}}\).

\[
\begin{aligned}
x - 3 > 0 \implies x > 3 \implies \text{Dom}(f) = (3, \infty)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula la tasa de cambio promedio de \(f(x) = x^2\) entre \(x = 1\) y \(x = 4\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{16 - 1}{4 - 1} = 5
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(f(x) = 2x^2 - 3x + 1\) en \(x = -2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2(4) - 3(-2) + 1 = 15
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla el dominio de \(f(x) = \frac{\sqrt{x+1}}{x^2 - 4}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x \ge -1 \text{ y } x \neq 2 \implies [-1, 2) \cup (2, \infty)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Simplifica \(\frac{f(x+h) - f(x)}{h}\) para \(f(x) = 3x^2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{3(x^2+2xh+h^2) - 3x^2}{h} = 6x + 3h
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Si \(f(t) = \frac{1}{t}\), simplifica \(\frac{f(2+h) - f(2)}{h}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{\frac{1}{2+h} - \frac{1}{2}}{h} = \frac{-h}{2h(2+h)} = -\frac{1}{2(2+h)}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 1.1 y 2.1.
