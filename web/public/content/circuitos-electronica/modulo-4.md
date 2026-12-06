# Módulo 4: Teoremas de red: superposición, Thévenin, Norton y máxima transferencia

Simplificarás cualquier red lineal compleja a un único equivalente de dos elementos y hallarás la carga exacta de máxima potencia.

### Tema 1: Teoría puntual y esquema eléctrico

Por el **Teorema de Thévenin**, toda red lineal vista desde dos bornes \(a\text{–}b\) equivale a una fuente \(V_{\text{th}}\) (voltaje en circuito abierto) en serie con \(R_{\text{th}}\) (resistencia vista con fuentes independientes apagadas: **fuente de voltaje → cortocircuito**, **fuente de corriente → circuito abierto**). Su dual es **Norton** (\(I_N = V_{\text{th}}/R_{\text{th}}\) en paralelo con \(R_{\text{th}}\)). La máxima potencia en una carga \(R_L\) ocurre exactamente cuando \(R_L = R_{\text{th}}\).

\[
I_N = \frac{V_{\text{th}}}{R_{\text{th}}}, \qquad P_{\max} = \frac{V_{\text{th}}^2}{4 R_{\text{th}}} \quad (R_L = R_{\text{th}})
\]

![Equivalentes de Thévenin y Norton](/content/figures/circuitos/m04-thevenin-norton.svg)

> **Nota clave:** La superposición solo se aplica a voltajes y corrientes (lineales); **nunca** sumes potencias individuales porque \(P = I^2 R\) es cuadrática.

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Equivalente de Thévenin, Norton y potencia máxima

Un divisor de \(12\,\text{V}\) con \(R_1 = 6\,\Omega\) y \(R_2 = 3\,\Omega\) entrega salida en bornes \(a\text{–}b\) sobre \(R_2\). Halla \(V_{\text{th}}\), \(R_{\text{th}}\), \(I_N\) y \(P_{\max}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
V_{\text{th}} &= 12\,\text{V} \cdot \frac{3}{6 + 3} = 4\,\text{V} \\
R_{\text{th}} &= 6\,\Omega \parallel 3\,\Omega = \frac{18}{9} = 2\,\Omega \quad (\text{fuente de } 12\,\text{V en cortocircuito}) \\
I_N &= \frac{V_{\text{th}}}{R_{\text{th}}} = \frac{4}{2} = 2\,\text{A}, \qquad P_{\max} = \frac{4^2}{4(2)} = 2\,\text{W} \;(\text{en } R_L = 2\,\Omega)
\end{aligned}
\]

#### Ejemplo 2: Superposición con fuente de voltaje y fuente de corriente

Una resistencia \(R_2 = 4\,\Omega\) está conectada en paralelo con una fuente de corriente de \(2\,\text{A}\) y alimentada a través de \(R_1 = 4\,\Omega\) por una fuente de \(12\,\text{V}\). Halla \(V_{R2}\) por superposición.

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{1) Solo } 12\,\text{V (fuente de } 2\,\text{A abierta): } V' &= 12 \cdot \frac{4}{4 + 4} = 6\,\text{V} \\
\text{2) Solo } 2\,\text{A (fuente de } 12\,\text{V en corto): } R_p &= 4 \parallel 4 = 2\,\Omega \implies V'' = (2\,\text{A})(2\,\Omega) = 4\,\text{V} \\
V_{R2} &= V' + V'' = 6 + 4 = 10\,\text{V}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Convierte un equivalente Thévenin de \(V_{\text{th}} = 10\,\text{V}, R_{\text{th}} = 5\,\Omega\) a su equivalente Norton.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I_N &= \frac{10}{5} = 2\,\text{A}, \qquad R_N = 5\,\Omega \;(\text{en paralelo})
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Para el equivalente anterior, calcula la potencia máxima transferible a una carga \(R_L\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P_{\max} &= \frac{10^2}{4(5)} = 5\,\text{W} \;(\text{con } R_L = 5\,\Omega)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Una red entrega \(V_{ab} = 15\,\text{V}\) en circuito abierto e \(I_{sc} = 3\,\text{A}\) en cortocircuito. Halla su Thévenin.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{\text{th}} &= 15\,\text{V}, \qquad R_{\text{th}} = \frac{V_{ab}}{I_{sc}} = \frac{15}{3} = 5\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Del circuito del Ejemplo 1 (\(V_{\text{th}} = 4\,\text{V}, R_{\text{th}} = 2\,\Omega\)), calcula la potencia en \(R_L = 6\,\Omega\) y compárala con \(P_{\max}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I &= \frac{4}{2 + 6} = 0.5\,\text{A} \implies P_L = (0.5)^2(6) = 1.5\,\text{W} < 2\,\text{W}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Demuestra por qué la eficiencia \(\eta = \frac{P_L}{P_{\text{total}}}\) en condición de máxima transferencia de potencia es exactamente del \(50\%\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\eta &= \frac{I^2 R_L}{I^2(R_{\text{th}} + R_L)} = \frac{R_L}{R_{\text{th}} + R_L} \xrightarrow{R_L = R_{\text{th}}} \frac{R_{\text{th}}}{2 R_{\text{th}}} = 0.50 = 50\%
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Cap. 4 (Teoremas de circuitos); Dorf, Cap. 5.
