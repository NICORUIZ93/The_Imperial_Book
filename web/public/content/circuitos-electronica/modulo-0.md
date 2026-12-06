# Módulo 0: Electricidad desde cero: carga, voltaje, corriente, potencia y Ley de Ohm

Dominarás las cuatro magnitudes fundamentales de todo circuito eléctrico —voltaje \(V\), corriente \(I\), resistencia \(R\) y potencia \(P\)— junto con los prefijos métricos SI.

### Tema 1: Teoría puntual y esquema eléctrico

El **voltaje** \(V\) (en voltios, \(\text{V}\)) es la diferencia de potencial entre dos puntos que impulsa a las cargas. La **corriente** \(I\) (en amperios, \(\text{A}\)) es el flujo de carga por segundo que atraviesa un elemento. La **resistencia** \(R\) (en ohmios, \(\Omega\)) limita ese flujo según la **Ley de Ohm**. Toda resistencia disipa energía en forma de calor a razón de la potencia \(P\) (en vatios, \(\text{W}\)).

\[
V = I \cdot R, \qquad I = \frac{V}{R}, \qquad P = V \cdot I = I^2 R = \frac{V^2}{R}
\]

![Esquema eléctrico elemental de la Ley de Ohm](/content/figures/circuitos/m00-ley-de-ohm.svg)

> **Nota clave:** Atajo de unidades que evita el 80 % de errores: \(\frac{\text{V}}{\text{k}\Omega} = \text{mA}\) y \(\frac{\text{V}}{\text{M}\Omega} = \mu\text{A}\).

[Simulador interactivo: Ley de Ohm y Divisor de Voltaje en vivo](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Corriente y potencia en un circuito DC elemental

Una fuente de \(V = 12\,\text{V}\) alimenta una resistencia de \(R = 2\,\text{k}\Omega\). Determina la corriente \(I\) y la potencia disipada \(P\), y verifica si una resistencia comercial de \(\frac{1}{4}\,\text{W} = 250\,\text{mW}\) soporta el trabajo.

**Desarrollo paso a paso:**

\[
\begin{aligned}
I &= \frac{V}{R} = \frac{12\,\text{V}}{2\times 10^3\,\Omega} = 6\times 10^{-3}\,\text{A} = 6\,\text{mA} \\
P &= V \cdot I = (12\,\text{V})(6\times 10^{-3}\,\text{A}) = 0.072\,\text{W} = 72\,\text{mW}
\end{aligned}
\]

Como \(72\,\text{mW} < 250\,\text{mW}\), la resistencia de \(\frac{1}{4}\,\text{W}\) opera holgadamente y sin sobrecalentarse.

#### Ejemplo 2: Resistencia mínima segura para no quemar un componente

Un calefactor pequeño absorbe \(P = 36\,\text{W}\) conectado a \(V = 12\,\text{V}\). Calcula su corriente nominal y su resistencia interna.

**Desarrollo paso a paso:**

\[
\begin{aligned}
I &= \frac{P}{V} = \frac{36\,\text{W}}{12\,\text{V}} = 3\,\text{A} \\
R &= \frac{V}{I} = \frac{12\,\text{V}}{3\,\text{A}} = 4\,\Omega \quad \left(\text{comprobación: } \frac{V^2}{R} = \frac{144}{4} = 36\,\text{W}\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Por una resistencia de \(R = 330\,\Omega\) circula una corriente de \(I = 20\,\text{mA}\). Halla el voltaje \(V\) y la potencia \(P\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V &= I\cdot R = (20\times 10^{-3}\,\text{A})(330\,\Omega) = 6.6\,\text{V} \\ P &= V\cdot I = (6.6)(20\times 10^{-3}) = 0.132\,\text{W} = 132\,\text{mW}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Convierte \(0.00047\,\text{F}\) a \(\mu\text{F}\) y \(150\,\mu\text{A}\) a \(\text{mA}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
0.00047\,\text{F} &= 470\times 10^{-6}\,\text{F} = 470\,\mu\text{F} \\ 150\,\mu\text{A} &= 150\times 10^{-6}\,\text{A} = 0.15\,\text{mA}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Se conecta una resistencia de \(R = 470\,\Omega\) a una batería de \(9\,\text{V}\). Calcula \(I\) y \(P\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I &= \frac{9}{470} \approx 0.01915\,\text{A} = 19.15\,\text{mA} \\ P &= \frac{V^2}{R} = \frac{81}{470} \approx 0.1723\,\text{W} = 172.3\,\text{mW}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Una lámpara de \(5\,\text{V}\) disipa \(0.5\,\text{W}\). Determina su corriente y su resistencia equivalente.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
I &= \frac{P}{V} = \frac{0.5}{5} = 0.1\,\text{A} = 100\,\text{mA} \\ R &= \frac{V}{I} = \frac{5}{0.1} = 50\,\Omega
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

¿Cuál es el voltaje máximo seguro que puedes aplicar a una resistencia de \(R = 100\,\Omega\) clasificada para \(P_{\max} = 0.25\,\text{W}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P_{\max} &= \frac{V_{\max}^2}{R} \implies V_{\max} = \sqrt{P_{\max}\cdot R} \\ V_{\max} &= \sqrt{0.25 \times 100} = \sqrt{25} = 5\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Boylestad, *Introducción al análisis de circuitos* (12ª ed.), Caps. 2–4; Alexander & Sadiku, Cap. 1–2.
