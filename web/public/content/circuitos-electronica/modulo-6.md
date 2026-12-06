# Módulo 6: Inductores, transitorios RL y circuitos RLC de segundo orden

Dominarás inductores, resolverás el problema real de conmutación RL (Enginerdmath #1995) y clasificarás los regímenes de un circuito RLC.

### Tema 1: Teoría puntual y esquema eléctrico

Un inductor almacena energía magnética (\(E = \frac{1}{2}LI^2\)) y cumple \(v_L = L\frac{di_L}{dt}\). Su corriente \(i_L(t)\) es continua (\(i_L(0^+) = i_L(0^-)\)), y en DC estable se comporta como **cortocircuito** (\(v_L = 0\)). La constante de tiempo de un RL es \(\tau = L / R_{\text{th}}\). En un **RLC serie**, la respuesta depende de comparar el coeficiente de amortiguamiento \(\alpha = \frac{R}{2L}\) con la frecuencia natural \(\omega_0 = \frac{1}{\sqrt{LC}}\).

\[
i_L(t) = i_L(\infty) + \left[i_L(0) - i_L(\infty)\right]e^{-t/(L/R_{\text{th}})}, \qquad \alpha = \frac{R}{2L}, \quad \omega_0 = \frac{1}{\sqrt{LC}}
\]

![Esquema de circuito transitorio RL y RLC serie](/content/figures/circuitos/m06-transitorio-rl-rlc.svg)

> **Nota clave:** En un RLC serie: \(\alpha > \omega_0\) sobreamortiguado; \(\alpha = \omega_0\) críticamente amortiguado; \(\alpha < \omega_0\) subamortiguado (oscila).

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real (Enginerdmath #1995) — Hallar \(v_o(t)\) para \(t \ge 0\)

El interruptor del circuito de la imagen se **cierra** en \(t = 0\). Determina \(v_o(t)\) sobre el inductor de \(45\,\text{mH}\) para \(t > 0\).

![Problema real (Enginerdmath #1995) — Hallar \(v_o(t)\) para \(t \ge 0\)](/content/figures/parciales/rl-transitorio-1995.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{1) Inductancia equivalente: } L_{\text{eq}} &= 45\,\text{mH} + 15\,\text{mH} = 60\,\text{mH} \\
\text{2) Para } t < 0 \text{ (abierto, DC estable): } i_L(0^-) &= \frac{80\,\text{V}}{2\,\text{k}\Omega} = 40\,\text{mA} \;(\text{hacia abajo}) \\
\text{3) Para } t > 0 \text{ (cerrado): } R_{\text{th}} &= 2\,\text{k}\Omega \parallel 3\,\text{k}\Omega = \frac{6}{5}\,\text{k}\Omega = 1.2\,\text{k}\Omega \\
\tau &= \frac{L_{\text{eq}}}{R_{\text{th}}} = \frac{60\times 10^{-3}}{1.2\times 10^3} = 50\,\mu\text{s} \implies \frac{1}{\tau} = 20\,000\,\text{s}^{-1} \\
\text{4) Corriente final } (t \to \infty,\; L \text{ en corto } \Rightarrow V_{\text{nodo}} = 0\,\text{V}): \\
i_L(\infty) &= \frac{80\,\text{V}}{2\,\text{k}\Omega} + 10\,\text{mA} = 40 + 10 = 50\,\text{mA} \\
\text{5) Corriente transitoria: } i_L(t) &= 50 + (40 - 50)e^{-20\,000 t} = 50 - 10e^{-20\,000 t}\,\text{mA} \\
\text{6) Voltaje en } 45\,\text{mH}: v_o(t) &= L_1 \frac{di_L}{dt} = (45\times 10^{-3})(10\times 10^{-3})(20\,000)e^{-20\,000 t} = \mathbf{9\,e^{-20\,000 t}\,\text{V}}
\end{aligned}
\]

Comprobación rápida en \(t = 0^+\): la fuente de \(10\,\text{mA}\) produce un salto total sobre ambos inductores de \((10\,\text{mA})(1.2\,\text{k}\Omega) = 12\,\text{V}\), y por divisor inductivo sobre \(45\,\text{mH}\) cae \(\frac{45}{60}(12\,\text{V}) = 9\,\text{V}\).

#### Ejemplo 2: Clasificación de un circuito RLC serie

Un RLC serie tiene \(L = 10\,\text{mH}\) y \(C = 10\,\mu\text{F}\). Clasifícalo para \(R = 20\,\Omega\) y halla el valor crítico \(R_{\text{crit}}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\omega_0 &= \frac{1}{\sqrt{(10\times 10^{-3})(10\times 10^{-6})}} = 3162.3\,\text{rad/s} \\
\alpha &= \frac{20}{2(10\times 10^{-3})} = 1000\,\text{Np/s} < \omega_0 \implies \text{Subamortiguado (oscila)} \\
R_{\text{crit}} &= 2\sqrt{\frac{L}{C}} = 2\sqrt{\frac{10^{-2}}{10^{-5}}} = 2\sqrt{1000} \approx 63.25\,\Omega
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\tau\) para un inductor de \(L = 200\,\text{mH}\) y \(R_{\text{th}} = 100\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\tau &= \frac{0.2}{100} = 2\times 10^{-3}\,\text{s} = 2\,\text{ms}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Un inductor de \(2\,\text{H}\) transporta \(3\,\text{A}\). ¿Cuánta energía magnética almacena?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
E &= \frac{1}{2} L I^2 = \frac{1}{2}(2)(3^2) = 9\,\text{J}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Un RL con \(i_L(0) = 2\,\text{A}\), \(L = 0.5\,\text{H}\) se descarga en \(t = 0\) sobre \(R = 10\,\Omega\). Halla \(i_L(t)\) y \(v_L(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\tau &= \frac{0.5}{10} = 0.05\,\text{s} \implies i_L(t) = 2e^{-20t}\,\text{A} \\ v_L(t) &= L\frac{di_L}{dt} = (0.5)(-40e^{-20t}) = -20e^{-20t}\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Clasifica el RLC serie con \(R = 10\,\Omega\), \(L = 1\,\text{H}\) y \(C = 0.04\,\text{F}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\alpha &= \frac{10}{2(1)} = 5, \qquad \omega_0 = \frac{1}{\sqrt{0.04}} = 5 \implies \alpha = \omega_0 \;(\text{críticamente amortiguado})
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

En el problema real Enginerdmath #1995 de arriba, calcula el voltaje sobre el segundo inductor de \(15\,\text{mH}\) para \(t > 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
v_{15}(t) &= (15\times 10^{-3})\frac{di_L}{dt} = \frac{15}{45} v_o(t) = 3e^{-20\,000 t}\,\text{V}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Caps. 7–8 (Circuitos de primer y segundo orden).
