# Módulo 6: Técnicas de integración I: sustitución, por partes y trigonométricas

Dominarás cambio de variable, integración por partes (regla ILATE) e integrales trigonométricas usadas en Laplace y potencia AC.

### Tema 1: Teoría puntual y representación visual

La **sustitución** \(u = g(x)\) revierte la regla de la cadena. La **integración por partes** revierte la regla del producto: elige \(u\) siguiendo **ILATE** (Inversas, Logarítmicas, Algebraicas, Trigonométricas, Exponenciales). Para \(\sin^2\theta\) y \(\cos^2\theta\) aplica ángulo doble.

\[
\int u\,dv = uv - \int v\,du, \qquad \int \cos^2(\theta)\,d\theta = \frac{\theta}{2} + \frac{\sin(2\theta)}{4} + C
\]

![Integración de funciones compuestas y oscilatorias](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Integración por partes (clave en Laplace)

Calcula \(\int_0^1 x e^x\,dx\).

\[
\begin{aligned}
u = x,\; dv = e^x dx &\implies du = dx,\; v = e^x \\ \int_0^1 x e^x\,dx &= \left[x e^x\right]_0^1 - \int_0^1 e^x\,dx = \left[e^x(x - 1)\right]_0^1 = 0 - (-1) = 1
\end{aligned}
\]

#### Ejemplo 2: Sustitución trigonométrica directa

Calcula \(\int 2x\cos(x^2)\,dx\).

\[
\begin{aligned}
u = x^2 \implies du = 2x\,dx \implies \int \cos(u)\,du = \sin(x^2) + C
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int e^{3x}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{3}e^{3x} + C
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int x\sqrt{x^2 + 1}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
u = x^2+1,\; du=2x\,dx \implies \frac{1}{2}\cdot\frac{2}{3}u^{3/2} = \frac{1}{3}(x^2+1)^{3/2} + C
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula \(\int x e^{-x}\,dx\) por partes.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
-e^{-x}(x + 1) + C
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula \(\int \ln(x)\,dx\) eligiendo \(u = \ln x, dv = dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x\ln x - x + C
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Evalúa \(\int_0^{\pi} \sin^2(x)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int_0^\pi \frac{1 - \cos(2x)}{2}\,dx = \left[\frac{x}{2} - \frac{\sin 2x}{4}\right]_0^\pi = \frac{\pi}{2}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 5.5 y 7.1–7.2.
