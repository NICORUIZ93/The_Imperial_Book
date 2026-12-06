# Módulo 5: La Integral definida, Teorema Fundamental e integrales directas

Comprenderás la integral como área acumulada, aplicarás el Teorema Fundamental del Cálculo y resolverás el problema real de Granville #59.

### Tema 1: Teoría puntual y representación visual

La integral definida \(\int_a^b f(x)\,dx\) representa el área neta bajo la curva entre \(a\) y \(b\). El **Teorema Fundamental del Cálculo** conecta derivar e integrar: si \(F'(x) = f(x)\), entonces \(\int_a^b f(x)\,dx = F(b) - F(a)\).

\[
\int x^n\,dx = \frac{x^{n+1}}{n+1} + C \;(n\neq -1), \qquad \int_a^b f(x)\,dx = F(b) - F(a)
\]

![Integral definida como suma de áreas de Riemann](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real (Granville pág. 239, #59)

Resuelve paso a paso la integral de la captura: \(\displaystyle \int \left(\sqrt{5x} + \frac{5}{\sqrt{5x}}\right)\,dx\).

![Problema real (Granville pág. 239, #59)](/content/figures/parciales/integral-granville-59.png)

\[
\begin{aligned}
\int \left(\sqrt{5x} + \frac{5}{\sqrt{5x}}\right)\,dx &= \int \left(\sqrt{5}\,x^{1/2} + \sqrt{5}\,x^{-1/2}\right)\,dx \\
&= \sqrt{5}\,\frac{x^{3/2}}{3/2} + \sqrt{5}\,\frac{x^{1/2}}{1/2} + C \\
&= \mathbf{\frac{2\sqrt{5}}{3}x^{3/2} + 2\sqrt{5}\,x^{1/2} + C} = \frac{2}{3}x\sqrt{5x} + 2\sqrt{5x} + C
\end{aligned}
\]

#### Ejemplo 2: Área bajo una parábola

Calcula \(\int_0^3 (x^2 + 1)\,dx\).

\[
\begin{aligned}
\left[\frac{x^3}{3} + x\right]_0^3 &= \left(\frac{27}{3} + 3\right) - 0 = 12
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int (6x^2 - 4x + 3)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2x^3 - 2x^2 + 3x + C
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(\int_0^1 x^2\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\left[\frac{x^3}{3}\right]_0^1 = \frac{1}{3}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula \(\int \frac{x^2 + 3}{x}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int\left(x + \frac{3}{x}\right)dx = \frac{x^2}{2} + 3\ln|x| + C
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Evalúa \(\int_0^{\pi} \sin(x)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
[-\cos x]_0^{\pi} = -(-1) - (-1) = 2
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

La velocidad de un móvil es \(v(t) = 3t^2 + 2t\,\text{m/s}\). Halla la distancia recorrida entre \(t = 0\) y \(t = 4\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int_0^4 (3t^2 + 2t)\,dt = [t^3 + t^2]_0^4 = 64 + 16 = 80\,\text{m}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 5.1–5.4; Granville, Cap. XII.
