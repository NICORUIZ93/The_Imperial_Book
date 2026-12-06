# Módulo 3: La Derivada: reglas de derivación y Regla de la Cadena

Dominarás el cálculo de derivadas con las reglas de potencia, producto, cociente y cadena.

### Tema 1: Teoría puntual y representación visual

La derivada \(f'(x) = \lim_{h\to 0}\frac{f(x+h)-f(x)}{h}\) mide la pendiente de la recta tangente y la velocidad instantánea de cambio. La **Regla de la Cadena** permite derivar cualquier función compuesta multiplicando la derivada exterior por la interior.

\[
(x^n)' = n x^{n-1}, \qquad (uv)' = u'v + uv', \qquad \left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}, \qquad [f(g(x))]' = f'(g(x))\cdot g'(x)
\]

![Derivada como pendiente de la recta tangente](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Producto + Regla de la Cadena (respuesta subamortiguada)

Deriva \(y(t) = e^{-2t}\sin(4t)\).

\[
\begin{aligned}
y'(t) &= (-2e^{-2t})\sin(4t) + e^{-2t}(4\cos 4t) \\ &= e^{-2t}\left(4\cos 4t - 2\sin 4t\right)
\end{aligned}
\]

#### Ejemplo 2: Regla del cociente

Deriva \(f(x) = \frac{x^2 + 1}{x - 1}\).

\[
\begin{aligned}
f'(x) &= \frac{2x(x-1) - (x^2+1)(1)}{(x-1)^2} = \frac{x^2 - 2x - 1}{(x-1)^2}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Deriva \(f(x) = 4x^3 - 5x + 7\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f'(x) = 12x^2 - 5
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Deriva \(g(x) = \sqrt{x} + \frac{1}{x}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
g'(x) = \frac{1}{2}x^{-1/2} - x^{-2} = \frac{1}{2\sqrt{x}} - \frac{1}{x^2}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Deriva \(h(x) = (3x^2 + 1)^5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
h'(x) = 5(3x^2+1)^4(6x) = 30x(3x^2+1)^4
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Deriva \(f(x) = \ln(x^2 + 4)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f'(x) = \frac{2x}{x^2 + 4}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Halla la recta tangente a \(y = x^3 - 2x\) en \(x = 2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(2) = 4, \quad y'(x) = 3x^2 - 2 \implies m = y'(2) = 10 \implies y - 4 = 10(x - 2) \implies y = 10x - 16
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 3.1–3.4.
