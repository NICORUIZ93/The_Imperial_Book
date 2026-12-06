# Módulo 2: Circuitos en paralelo, divisor de corriente y redes mixtas

Dominarás ramas en paralelo, la regla del divisor de corriente y la reducción ordenada de redes serie–paralelo.

### Tema 1: Teoría puntual y esquema eléctrico

Dos o más ramas están en **paralelo** cuando comparten el mismo par de nodos, por lo que todas tienen el **mismo voltaje**. La resistencia equivalente \(R_{\text{eq}}\) es **siempre menor que la menor de las ramas**. En el **divisor de corriente** de dos ramas, la fracción que pasa por \(R_1\) lleva la resistencia **opuesta** \(R_2\) en el numerador.

\[
\frac{1}{R_{\text{eq}}} = \sum_{k=1}^n \frac{1}{R_k}, \qquad R_1 \parallel R_2 = \frac{R_1 R_2}{R_1 + R_2}, \qquad I_1 = I_T \cdot \frac{R_2}{R_1 + R_2}
\]

![Esquema de red mixta serie-paralelo](/content/figures/circuitos/m02-paralelo-mixta.svg)

> **Nota clave:** Para reducir una red mixta, comienza siempre por el extremo más alejado de la fuente y redibuja cada simplificación.

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Reducción completa de red mixta y corrientes de rama

En el circuito de la figura (\(V = 12\,\text{V}\), \(R_1 = 100\,\Omega\) en serie con \(R_2 = 300\,\Omega \parallel R_3 = 600\,\Omega\)), calcula \(R_{\text{eq}}\), \(I_T\), \(I_2\) e \(I_3\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
R_{23} &= \frac{300 \cdot 600}{300 + 600} = \frac{180\,000}{900} = 200\,\Omega \\
R_{\text{eq}} &= R_1 + R_{23} = 100 + 200 = 300\,\Omega \\
I_T &= \frac{12\,\text{V}}{300\,\Omega} = 40\,\text{mA} \\
I_2 &= 40\,\text{mA} \cdot \frac{600}{300 + 600} = 26.67\,\text{mA}, \qquad I_3 = 40\,\text{mA} \cdot \frac{300}{900} = 13.33\,\text{mA}
\end{aligned}
\]

#### Ejemplo 2: Tres ramas iguales en paralelo

Determina la resistencia equivalente de tres resistencias de \(60\,\Omega\) en paralelo con una de \(20\,\Omega\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
R_{\text{tres}} &= \frac{60}{3} = 20\,\Omega \\
R_{\text{eq}} &= 20\,\Omega \parallel 20\,\Omega = \frac{20}{2} = 10\,\Omega
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(60\,\Omega \parallel 30\,\Omega\) y \(100\,\Omega \parallel 100\,\Omega \parallel 50\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
60 \parallel 30 &= \frac{1800}{90} = 20\,\Omega \\ 100 \parallel 100 \parallel 50 &= 50 \parallel 50 = 25\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Una corriente total de \(I_T = 15\,\text{mA}\) se reparte entre \(R_1 = 2\,\text{k}\Omega\) y \(R_2 = 4\,\text{k}\Omega\) en paralelo. Halla \(I_1\) e \(I_2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_1 &= 15\cdot \frac{4}{2+4} = 10\,\text{mA}, \qquad I_2 = 15\cdot \frac{2}{6} = 5\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla \(R_{\text{eq}}\) de \(R_1 = 4\,\Omega\) en serie con \([12\,\Omega \parallel (2\,\Omega + 4\,\Omega)]\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2 + 4 &= 6\,\Omega \implies 12 \parallel 6 = \frac{72}{18} = 4\,\Omega \\ R_{\text{eq}} &= 4 + 4 = 8\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Qué resistencia \(R_x\) debes poner en paralelo con \(R_1 = 30\,\Omega\) para obtener \(R_{\text{eq}} = 10\,\Omega\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{R_x} &= \frac{1}{10} - \frac{1}{30} = \frac{3 - 1}{30} = \frac{1}{15} \implies R_x = 15\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En la red de la figura con \(V = 12\,\text{V}\), verifica el balance exacto de potencia: demuestra que \(P_{\text{fuente}} = P_{R1} + P_{R2} + P_{R3}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P_{\text{fuente}} &= (12)(0.04) = 480\,\text{mW} \\ P_{R1} &= (0.04)^2(100) = 160\,\text{mW}, \quad V_A = 12 - 4 = 8\,\text{V} \\ P_{R2} &= \frac{8^2}{300} = 213.33\,\text{mW}, \quad P_{R3} = \frac{8^2}{600} = 106.67\,\text{mW} \\ P_{\text{total}} &= 160 + 213.33 + 106.67 = 480\,\text{mW} \;\checkmark
\end{aligned}
\]

</details>

**Referencia de estudio:** Boylestad, Caps. 6–7; Alexander & Sadiku, Cap. 2.5–2.6.
