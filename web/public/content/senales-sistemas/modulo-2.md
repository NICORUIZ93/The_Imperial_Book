# Módulo 2: Transformada de Laplace: definición integral, tabla y Valor Final

Deducirás la tabla maestra de Laplace desde la integral y aplicarás con seguridad el Teorema del Valor Final.

### Tema 1: Teoría puntual y representación visual

La Transformada de Laplace convierte derivadas en multiplicaciones por \(s\) y convoluciones en productos algebraicos \(Y(s) = G(s)X(s)\). El **Teorema del Valor Final** \(f(\infty) = \lim_{s\to 0} sF(s)\) solo es válido si **todos los polos de \(sF(s)\) tienen parte real estrictamente negativa**.

\[
F(s) = \int_0^{\infty} f(t)e^{-st}\,dt, \qquad \mathcal{L}\{e^{-at}\sin\omega t\} = \frac{\omega}{(s+a)^2 + \omega^2}, \qquad f(\infty) = \lim_{s\to 0} sF(s)
\]

![Semiplano izquierdo estable en el plano s de Laplace](/content/figures/senales/plano-s-a-plano-z.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Transformada combinada usando desplazamiento en \(s\)

Halla \(\mathcal{L}\{4 - 3e^{-5t} + 2e^{-2t}\sin(3t)\}\).

\[
\begin{aligned}
F(s) &= \frac{4}{s} - \frac{3}{s+5} + 2\cdot\frac{3}{(s+2)^2 + 3^2} = \frac{4}{s} - \frac{3}{s+5} + \frac{6}{(s+2)^2 + 9}
\end{aligned}
\]

#### Ejemplo 2: Valor final verificando primero los polos

Halla \(y(\infty)\) para \(Y(s) = \frac{12}{s(s^2 + 5s + 4)}\).

\[
\begin{aligned}
sY(s) &= \frac{12}{(s+1)(s+4)} \implies \text{polos en } -1,\; -4 < 0 \;(\text{válido}) \\ y(\infty) &= \lim_{s\to 0}\frac{12}{(s+1)(s+4)} = \frac{12}{4} = 3
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Transforma \(t^2 + 5\cos(4t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{2}{s^3} + \frac{5s}{s^2 + 16}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Transforma \(e^{-3t}\cos(4t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{s + 3}{(s+3)^2 + 16}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla \(y(\infty)\) para \(Y(s) = \frac{10}{s(s + 5)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Polo de } sY(s) \text{ en } -5 < 0 \implies y(\infty) = \frac{10}{5} = 2
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Puede aplicarse Valor Final a \(F(s) = \frac{1}{s - 2}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{No: polo en } s = +2 > 0 \;(f(t) = e^{2t} \to \infty)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Obtén \(G(s) = Y(s)/U(s)\) de \(2\ddot{y} + 6\dot{y} + 10y = 5\dot{u} + 10u\) con condiciones iniciales nulas.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(2s^2 + 6s + 10)Y(s) = (5s + 10)U(s) \implies G(s) = \frac{5(s + 2)}{2s^2 + 6s + 10}
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, Cap. 3; Ogata, *Ingeniería de Control Moderna* (5ª ed.), Cap. 2.
