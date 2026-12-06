# Módulo 1: Álgebra elemental: polinomios, productos notables y división polinómica

Operarás polinomios, productos notables y división larga con precisión mecánica para funciones de transferencia y fracciones parciales.

### Tema 1: Teoría puntual y representación visual

Dos identidades eliminan el 90 % de los errores de expansión: el cuadrado de un binomio siempre incluye el doble producto \(2ab\), y suma por diferencia elimina el término cruzado. Cuando en una fracción racional el grado del numerador es mayor o igual que el del denominador, primero se realiza la **división polinómica**.

\[
(a \pm b)^2 = a^2 \pm 2ab + b^2, \qquad (a+b)(a-b) = a^2 - b^2, \qquad \frac{P(s)}{D(s)} = Q(s) + \frac{R(s)}{D(s)}
\]

![Comportamiento polinómico de grado 1 y grado 2](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Expansión y reducción algebraica

Simplifica \((2s - 3)^2 - (s + 1)(s - 1)\).

\[
\begin{aligned}
(2s - 3)^2 - (s^2 - 1) &= (4s^2 - 12s + 9) - s^2 + 1 \\ &= 3s^2 - 12s + 10
\end{aligned}
\]

#### Ejemplo 2: División polinómica previa a Laplace

Divide \((s^2 + 5s + 8) \div (s + 2)\).

\[
\begin{aligned}
s^2 + 5s + 8 &= (s + 2)(s + 3) + 2 \\ \frac{s^2 + 5s + 8}{s + 2} &= s + 3 + \frac{2}{s + 2}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Expande \((3s - 2)^2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
9s^2 - 12s + 4
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Expande \((s + 4)(s - 4)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2 - 16
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Multiplica \((s + 2 - 3j)(s + 2 + 3j)\) usando diferencia de cuadrados.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s+2)^2 - (3j)^2 &= (s^2 + 4s + 4) - (-9) = s^2 + 4s + 13
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Divide \((s^2 + 4s + 7) \div (s + 1)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s^2 + 4s + 7 &= (s+1)(s+3) + 4 \implies s + 3 + \frac{4}{s+1}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Expresa \(\frac{s^2 + 1}{s(s+1)}\) como polinomio más fracción propia.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{s^2 + 1}{s^2 + s} &= \frac{(s^2 + s) + (1 - s)}{s^2 + s} = 1 + \frac{1 - s}{s(s+1)}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 1.3 y 3.3.
