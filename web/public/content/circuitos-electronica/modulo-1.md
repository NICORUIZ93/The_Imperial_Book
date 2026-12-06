# Módulo 1: Circuitos en serie y divisor de voltaje

Aprenderás a calcular resistencias equivalentes, caídas parciales de tensión y divisores de voltaje con y sin carga.

### Tema 1: Teoría puntual y esquema eléctrico

Dos o más elementos están en **serie** cuando comparten exactamente un nodo sin ramificaciones intermedias: por todos circula la **misma corriente** \(I\). La resistencia equivalente es la suma directa \(R_{\text{eq}} = R_1 + R_2 + \cdots + R_n\), y la tensión de la fuente se reparte proporcionalmente a cada resistencia mediante la regla del **divisor de voltaje**.

\[
R_{\text{eq}} = \sum_{k=1}^{n} R_k, \qquad V_k = V_{\text{in}} \cdot \frac{R_k}{R_{\text{eq}}}
\]

![Esquema de circuito en serie y divisor de voltaje](/content/figures/circuitos/m01-divisor-voltaje.svg)

> **Nota clave:** Si conectas una carga \(R_L\) en paralelo con \(R_2\), el voltaje de salida cae (efecto de carga) salvo que \(R_L \ge 10 R_2\).

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Divisor de voltaje básico

Con \(V_{\text{in}} = 12\,\text{V}\), \(R_1 = 1\,\text{k}\Omega\) y \(R_2 = 3\,\text{k}\Omega\), calcula \(I\), \(V_{R1}\) y \(V_{R2}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
R_{\text{eq}} &= R_1 + R_2 = 1\,\text{k}\Omega + 3\,\text{k}\Omega = 4\,\text{k}\Omega \\
I &= \frac{V_{\text{in}}}{R_{\text{eq}}} = \frac{12\,\text{V}}{4\,\text{k}\Omega} = 3\,\text{mA} \\
V_{R1} &= 12\,\text{V} \cdot \frac{1}{4} = 3\,\text{V}, \qquad V_{R2} = 12\,\text{V} \cdot \frac{3}{4} = 9\,\text{V} \quad (3 + 9 = 12\,\text{V})
\end{aligned}
\]

#### Ejemplo 2: Efecto de carga sobre un divisor

A un divisor con \(V_{\text{in}} = 10\,\text{V}\) y \(R_1 = R_2 = 1\,\text{k}\Omega\) (salida sin carga \(5\,\text{V}\)) se le conecta una carga \(R_L = 1\,\text{k}\Omega\) sobre \(R_2\). Calcula el nuevo voltaje de salida.

**Desarrollo paso a paso:**

\[
\begin{aligned}
R_{2\parallel L} &= \frac{R_2 R_L}{R_2 + R_L} = \frac{1\,\text{k}\cdot 1\,\text{k}}{2\,\text{k}} = 0.5\,\text{k}\Omega \\
V_{\text{out}} &= 10\,\text{V} \cdot \frac{0.5\,\text{k}\Omega}{1\,\text{k}\Omega + 0.5\,\text{k}\Omega} = \frac{10}{3} \approx 3.33\,\text{V}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Tres resistencias de \(220\,\Omega\), \(330\,\Omega\) y \(450\,\Omega\) están en serie con una fuente de \(20\,\text{V}\). Halla \(R_{\text{eq}}\), \(I\) y la caída en \(330\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
R_{\text{eq}} &= 220 + 330 + 450 = 1000\,\Omega = 1\,\text{k}\Omega \\ I &= \frac{20}{1\,\text{k}} = 20\,\text{mA}, \qquad V_{330} = (20\,\text{mA})(330\,\Omega) = 6.6\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

En un divisor con \(V_{\text{in}} = 16\,\text{V}\), \(R_1 = 2\,\text{k}\Omega\) y \(R_2 = 6\,\text{k}\Omega\), calcula \(V_{R2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{R2} &= 16\cdot \frac{6}{2+6} = 16\cdot \frac{3}{4} = 12\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Diseña un divisor con \(R_2 = 10\,\text{k}\Omega\) que entregue exactamente \(3.3\,\text{V}\) desde una batería de \(12\,\text{V}\). Halla \(R_1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
3.3 &= 12\cdot \frac{10\,\text{k}}{R_1 + 10\,\text{k}} \implies R_1 + 10\,\text{k} = \frac{120\,\text{k}}{3.3} = 36.36\,\text{k}\Omega \\ R_1 &= 26.36\,\text{k}\Omega \;(\text{comercial: } 27\,\text{k}\Omega)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un LED requiere \(V_F = 2.0\,\text{V}\) y \(I = 15\,\text{mA}\) desde una fuente de \(5\,\text{V}\). Calcula la resistencia serie limitadora \(R\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
R &= \frac{V_{\text{in}} - V_F}{I} = \frac{5 - 2}{15\times 10^{-3}} = 200\,\Omega \;(\text{comercial: } 220\,\Omega)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un divisor de \(V_{\text{in}} = 24\,\text{V}\) tiene \(R_1 = 2\,\text{k}\Omega\) y \(R_2 = 2\,\text{k}\Omega\). ¿Qué resistencia mínima de carga \(R_L\) garantiza que \(V_{\text{out}}\) no caiga por debajo de \(11\,\text{V}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
11 &= 24\cdot \frac{R_p}{2\,\text{k} + R_p} \implies 22\,\text{k} + 11 R_p = 24 R_p \implies R_p = \frac{22}{13}\,\text{k}\Omega = 1.692\,\text{k}\Omega \\ \frac{1}{R_L} &= \frac{1}{R_p} - \frac{1}{2\,\text{k}} = \frac{13 - 11}{22\,\text{k}} = \frac{1}{11\,\text{k}} \implies R_L \ge 11\,\text{k}\Omega
\end{aligned}
\]

</details>

**Referencia de estudio:** Boylestad, Cap. 5 (Circuitos en serie); Robbins & Miller, Cap. 5.
