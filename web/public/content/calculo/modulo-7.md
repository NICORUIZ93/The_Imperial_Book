# Módulo 7: Técnicas de integración II: fracciones parciales, impropias y valor RMS

Integrarás funciones racionales, evaluarás integrales impropias hasta infinito (fundamento de Laplace) y deducirás el valor RMS.

### Tema 1: Teoría puntual y representación visual

Al descomponer un cociente racional en fracciones simples, cada término integra a un logaritmo o arcotangente. Una **integral impropia** \(\int_0^\infty f(t)\,dt\) se evalúa como límite cuando el extremo superior tiende a \(\infty\).

\[
\int_0^{\infty} e^{-at}\,dt = \frac{1}{a} \;(a > 0), \qquad V_{\text{rms}} = \sqrt{\frac{1}{T}\int_0^T [v(t)]^2\,dt}
\]

![Área finita bajo exponencial decreciente hasta infinito](/content/figures/matematicas/exponencial-logaritmo.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Integral impropia base de la Transformada de Laplace

Evalúa \(\int_0^{\infty} 5e^{-2t}\,dt\).

\[
\begin{aligned}
\lim_{b\to\infty}\left[-\frac{5}{2}e^{-2t}\right]_0^b &= \lim_{b\to\infty}\left(-\frac{5}{2}e^{-2b} + \frac{5}{2}\right) = \frac{5}{2} = 2.5
\end{aligned}
\]

#### Ejemplo 2: Fracciones parciales

Calcula \(\int \frac{2}{x^2 - 1}\,dx\).

\[
\begin{aligned}
\frac{2}{(x-1)(x+1)} &= \frac{1}{x-1} - \frac{1}{x+1} \implies \ln|x-1| - \ln|x+1| + C = \ln\left|\frac{x-1}{x+1}\right| + C
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Evalúa \(\int_0^\infty e^{-4t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{4}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(\int_1^\infty \frac{1}{x^2}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\left[-\frac{1}{x}\right]_1^\infty = 0 - (-1) = 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula \(\int \frac{1}{x(x+1)}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\ln|x| - \ln|x+1| + C
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla el valor medio de \(f(x) = x^2\) en \([0, 3]\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{3}\int_0^3 x^2\,dx = \frac{1}{3}(9) = 3
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Deduce \(V_{\text{rms}} = \frac{V_p}{\sqrt{2}}\) para \(v(t) = V_p\sin(\omega t)\) en un periodo \(T = 2\pi/\omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{rms}}^2 &= \frac{V_p^2}{T}\int_0^T \frac{1 - \cos(2\omega t)}{2}\,dt = \frac{V_p^2}{2} \implies V_{\text{rms}} = \frac{V_p}{\sqrt{2}}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 7.4 y 7.8.
