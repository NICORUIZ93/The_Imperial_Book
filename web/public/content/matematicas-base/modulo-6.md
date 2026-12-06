# Módulo 6: Funciones, dominio, composición e inversas

Calcularás dominios sin errores, encadenarás funciones compuestas (como bloques en serie) y hallarás funciones inversas.

### Tema 1: Teoría puntual y representación visual

En los números reales, el **dominio** de \(f(x)\) excluye tres casos: denominadores iguales a cero, radicandos negativos en raíces pares y argumentos \(\le 0\) en logaritmos. La **composición** \((f \circ g)(x) = f(g(x))\) evalúa primero \(g\) y pasa su salida a \(f\). La **inversa** \(f^{-1}\) deshace \(f\): \(f(f^{-1}(x)) = x\).

\[
(f \circ g)(x) = f(g(x)), \qquad f\!\left(f^{-1}(x)\right) = x
\]

![Relación gráfica entre dominio y rango de una función](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Dominio combinado (raíz y denominador)

Determina el dominio real de \(h(x) = \frac{\sqrt{x - 2}}{x - 5}\).

\[
\begin{aligned}
x - 2 \ge 0 \implies x \ge 2; \qquad x - 5 \neq 0 \implies x \neq 5 \\ \text{Dom}(h) &= [2, 5) \cup (5, \infty)
\end{aligned}
\]

#### Ejemplo 2: Función inversa exacta

Halla \(f^{-1}(x)\) para \(f(x) = \frac{2x + 1}{x - 3}\).

\[
\begin{aligned}
y(x - 3) &= 2x + 1 \implies x(y - 2) = 3y + 1 \implies f^{-1}(x) = \frac{3x + 1}{x - 2}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Halla el dominio de \(f(x) = \frac{1}{x^2 - 9}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x^2 \neq 9 \implies \mathbb{R} \setminus \{-3, 3\}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla la inversa de \(f(x) = 3x + 2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f^{-1}(x) = \frac{x - 2}{3}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Con \(f(u) = u^2 + 1\) y \(g(x) = 2x - 1\), calcula \(f(g(3))\) y \(g(f(3))\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f(g(3)) = f(5) = 26; \qquad g(f(3)) = g(10) = 19
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla el dominio de \(g(x) = \sqrt{4 - x}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
4 - x \ge 0 \implies x \le 4 \;((-\infty, 4])
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(f(x) = x^2 + 3x\), simplifica el cociente incremental \(\frac{f(a+h) - f(a)}{h}\) (base de la derivada).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{(a^2 + 2ah + h^2 + 3a + 3h) - (a^2 + 3a)}{h} = \frac{h(2a + h + 3)}{h} = 2a + 3 + h
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 2.1, 2.7 y 2.8.
