# Módulo 1: Familias de funciones: polinómicas, exponenciales, logarítmicas y trigonométricas

Compararás las tasas de crecimiento de las cuatro familias fundamentales presentes en toda la ingeniería.

### Tema 1: Teoría puntual y representación visual

En comportamiento asintótico (\(x \to \infty\)), los logaritmos crecen más lento que cualquier potencia, y la exponencial \(e^x\) domina a cualquier polinomio: \(\ln x \ll x^n \ll e^x\). Las trigonométricas oscilan acotadas entre \(-1\) y \(1\).

\[
\lim_{x\to\infty} \frac{\ln x}{x^p} = 0, \qquad \lim_{x\to\infty} \frac{x^n}{e^x} = 0 \quad (p > 0)
\]

![Comparación de funciones exponencial y logarítmica](/content/figures/matematicas/exponencial-logaritmo.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Crecimiento exponencial vs cuadrático

Compara \(f(x) = x^2\) con \(g(x) = e^x\) en \(x = 1\) y \(x = 10\).

\[
\begin{aligned}
x=1: &\; f(1)=1,\; g(1)\approx 2.72 \\ x=10: &\; f(10)=100,\; g(10)\approx 22\,026
\end{aligned}
\]

#### Ejemplo 2: Despeje logarítmico

Halla \(x\) tal que \(3 e^{2x} = 15\).

\[
\begin{aligned}
e^{2x} = 5 \implies 2x = \ln 5 \implies x = \frac{\ln 5}{2} \approx 0.805
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Si duplicas \(n\) en \(f(n) = n^2\), ¿por cuánto se multiplica \(f\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(2n)^2 = 4n^2 \implies \text{por } 4
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(\ln(e^{-3})\) y \(\cos(\pi)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
-3 \text{ y } -1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Resuelve \(\ln(x - 1) = 2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x - 1 = e^2 \implies x = 1 + e^2 \approx 8.389
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla el periodo de \(f(t) = 5\sin(4\pi t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
T = \frac{2\pi}{4\pi} = 0.5
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Ordena de menor a mayor crecimiento cuando \(n \to \infty\): \(n^3,\; e^n,\; \ln n,\; n\ln n\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\ln n \ll n\ln n \ll n^3 \ll e^n
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 1.2–1.6.
