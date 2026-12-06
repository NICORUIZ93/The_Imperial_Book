# Módulo 3: Leyes de Kirchhoff (LKC y LKV), análisis de nodos y análisis de mallas

Aprenderás los dos métodos sistemáticos universales para resolver cualquier circuito lineal con múltiples fuentes y ramas.

### Tema 1: Teoría puntual y esquema eléctrico

La **Ley de Corrientes de Kirchhoff (LKC)** establece que la suma algebraica de corrientes en cualquier nodo es cero (conservación de carga). La **Ley de Voltajes de Kirchhoff (LKV)** establece que la suma de tensiones alrededor de cualquier lazo cerrado es cero (conservación de energía). En **análisis nodal** se aplica LKC para hallar voltajes de nodo respecto a tierra; en **análisis de mallas** se aplica LKV para hallar corrientes de lazo.

\[
\sum I_{\text{nodo}} = 0 \;(\text{LKC}), \qquad \sum V_{\text{malla}} = 0 \;(\text{LKV})
\]

![Esquema de circuito con dos fuentes para análisis nodal y de mallas](/content/figures/circuitos/m03-kirchhoff-nodos-mallas.svg)

> **Nota clave:** Elige siempre el método con menos ecuaciones: si el circuito tiene 1 nodo no referenciado y 2 mallas, el análisis nodal lo resuelve en 1 sola ecuación.

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Análisis nodal en el circuito de dos fuentes

Del esquema superior (\(V_1 = 12\,\text{V}\), \(R_1 = 2\,\Omega\), \(R_2 = 4\,\Omega\), \(R_3 = 4\,\Omega\), \(V_2 = 6\,\text{V}\)), calcula el voltaje del nodo \(V_A\) y la corriente que baja por \(R_2\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\frac{V_A - 12}{2} + \frac{V_A}{4} + \frac{V_A - 6}{4} &= 0 \quad (\text{multiplicando por } 4) \\
2(V_A - 12) + V_A + (V_A - 6) &= 0 \\
4 V_A - 30 &= 0 \implies V_A = \frac{30}{4} = 7.5\,\text{V} \\
I_{R2} &= \frac{V_A}{4\,\Omega} = \frac{7.5}{4} = 1.875\,\text{A}
\end{aligned}
\]

#### Ejemplo 2: Resolución del mismo circuito por análisis de mallas

Plantea las dos ecuaciones de malla horarias \(I_1\) e \(I_2\) del mismo circuito y verifica que \(I_1 - I_2 = I_{R2} = 1.875\,\text{A}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{Malla 1: } -12 + 2 I_1 + 4(I_1 - I_2) &= 0 \implies 6 I_1 - 4 I_2 = 12 \\
\text{Malla 2: } 4(I_2 - I_1) + 4 I_2 + 6 &= 0 \implies -4 I_1 + 8 I_2 = -6 \\
\text{Sumando } 2\times\text{Malla 1} + \text{Malla 2: } 8 I_1 &= 18 \implies I_1 = 2.25\,\text{A} \\
I_2 &= \frac{4(2.25) - 6}{8} = 0.375\,\text{A} \implies I_{R2} = I_1 - I_2 = 1.875\,\text{A} \;\checkmark
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

A un nodo entran \(3\,\text{A}\) y \(5\,\text{A}\), y sale \(2\,\text{A}\) por una tercera rama. ¿Qué corriente circula por la cuarta rama?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
3 + 5 - 2 - I_4 &= 0 \implies I_4 = 6\,\text{A} \;(\text{saliendo})
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

En una malla con fuente de \(18\,\text{V}\) y tres resistencias, sobre las dos primeras caen \(5\,\text{V}\) y \(7\,\text{V}\). ¿Cuánto cae en la tercera?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_3 &= 18 - 5 - 7 = 6\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Resuelve por nodos: \(V_A\) unido a \(10\,\text{V}\) vía \(5\,\Omega\), a tierra vía \(10\,\Omega\) y recibe una fuente de corriente de \(2\,\text{A}\) entrando.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{V_A - 10}{5} + \frac{V_A}{10} - 2 &= 0 \implies 2(V_A - 10) + V_A - 20 = 0 \\ 3 V_A &= 40 \implies V_A = 13.33\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Resuelve el sistema de mallas \(5 I_1 - 2 I_2 = 10\) y \(-2 I_1 + 4 I_2 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_1 &= 2 I_2 \implies 5(2 I_2) - 2 I_2 = 10 \implies 8 I_2 = 10 \\ I_2 &= 1.25\,\text{A}, \qquad I_1 = 2.50\,\text{A}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Dos nodos \(V_1\) y \(V_2\) cumplen \(3 V_1 - V_2 = 12\) y \(-V_1 + 4 V_2 = 7\). Halla \(V_1\), \(V_2\) y la corriente de \(V_1\) hacia \(V_2\) si los une una resistencia de \(2\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_2 &= 3 V_1 - 12 \implies -V_1 + 4(3 V_1 - 12) = 7 \implies 11 V_1 = 55 \implies V_1 = 5\,\text{V} \\ V_2 &= 3(5) - 12 = 3\,\text{V}, \qquad I_{12} = \frac{5 - 3}{2} = 1\,\text{A}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Cap. 3 (Análisis nodal y de malla); Hayt, Kemmerly & Durbin, Cap. 4.
