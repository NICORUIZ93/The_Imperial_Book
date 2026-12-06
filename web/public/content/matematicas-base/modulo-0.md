# Módulo 0: Aritmética sin huecos: signos, fracciones, potencias y raíces

Blindarás las operaciones base que causan la mayoría de fallos en Cálculo y Control: jerarquía de signos, fracciones exactas y exponentes negativos o fraccionarios.

### Tema 1: Teoría puntual y representación visual

Resuelve siempre en orden: paréntesis, potencias/raíces, productos/cocientes y sumas/restas. Un **exponente negativo** invierte la base (no cambia su signo), y una **raíz** es un exponente fraccionario.

\[
a^{-n} = \frac{1}{a^n}, \qquad \sqrt[n]{x^m} = x^{m/n}, \qquad \frac{a}{b} \pm \frac{c}{d} = \frac{ad \pm bc}{bd}
\]

![Representación geométrica base en el plano real](/content/figures/matematicas/recta-y-parabola.svg)

> **Nota clave:** \((-3)^2 = +9\), pero \(-3^2 = -(3^2) = -9\). Nunca canceles sumandos en una fracción: \(\frac{a+b}{a} \neq b\).

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Signos y suma exacta de fracciones

Calcula exactamente \((-2)^3 + (-3)^2 - 3^2\) y \(\frac{2}{3} - \frac{5}{6} + \frac{1}{4}\).

\[
\begin{aligned}
(-2)^3 + (-3)^2 - 3^2 &= -8 + 9 - 9 = -8 \\ \frac{2}{3} - \frac{5}{6} + \frac{1}{4} &= \frac{8 - 10 + 3}{12} = \frac{1}{12}
\end{aligned}
\]

#### Ejemplo 2: Exponentes fraccionarios y negativos

Evalúa \(27^{-2/3}\) y reescribe \(\frac{5}{\sqrt{x^3}}\) como potencia única.

\[
\begin{aligned}
27^{-2/3} &= \frac{1}{(\sqrt[3]{27})^2} = \frac{1}{3^2} = \frac{1}{9} \\ \frac{5}{\sqrt{x^3}} &= \frac{5}{x^{3/2}} = 5 x^{-3/2}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Evalúa \(-4^2 + (-4)^2 - (-2)^3\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
-16 + 16 - (-8) &= +8
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Opera exactamente \(\frac{3}{4} + \frac{5}{6}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{9 + 10}{12} &= \frac{19}{12}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Simplifica \(\frac{2^5 \cdot 2^{-2}}{2^4}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2^{5 - 2 - 4} &= 2^{-1} = \frac{1}{2}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Evalúa \(8^{-2/3} + 16^{3/4}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{2^2} + 2^3 &= \frac{1}{4} + 8 = \frac{33}{4}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Reescribe \(\frac{\sqrt{x} + 3}{x^2}\) como suma de potencias de \(x\) (clave para derivar e integrar).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{x^{1/2}}{x^2} + \frac{3}{x^2} &= x^{-3/2} + 3x^{-2}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 1.1–1.2; Spiegel, *Álgebra Superior (Schaum)*, Cap. 1–2.
