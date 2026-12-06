# Módulo 9: Análisis de redes AC, potencia compleja (P, Q, S) y sistemas trifásicos

Resolverás redes AC con fuentes dependientes (Enginerdmath #1973), dominarás el triángulo de potencia \(P\text{–}Q\text{–}S\) y corregirás el factor de potencia.

### Tema 1: Teoría puntual y esquema eléctrico

La **potencia compleja** es \(\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^* = P + jQ\), donde \(P\) es potencia activa (\(\text{W}\)), \(Q\) reactiva (\(\text{var}\)) y \(|\mathbf{S}|\) aparente (\(\text{VA}\)). El **factor de potencia** es \(\text{FP} = \cos\theta = P/|\mathbf{S}|\). Con fasores en amplitud **pico**, la potencia promedio en una resistencia pura es \(P = \frac{|\mathbf{V}_p|^2}{2R} = \frac{1}{2}|\mathbf{I}_p|^2 R\).

\[
\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^* = P + jQ, \qquad P_R = \frac{|\mathbf{V}_p|^2}{2R}, \qquad C = \frac{P(\tan\theta_1 - \tan\theta_2)}{\omega V_{\text{rms}}^2}
\]

![Triángulo de potencia compleja P, Q, S y corrección del factor de potencia](/content/figures/circuitos/m09-potencia-ac-trifasica.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real (Enginerdmath #1973) — Potencia promedio en \(10\,\Omega\) con fuentes dependientes

Dado el circuito AC de la imagen (con fuentes dependientes \(0.1\mathbf{V}_o\) y \(8\mathbf{I}_o\)), calcula la potencia promedio absorbida por la resistencia de \(10\,\Omega\).

![Problema real (Enginerdmath #1973) — Potencia promedio en \(10\,\Omega\) con fuentes dependientes](/content/figures/parciales/ac-potencia-1973.png)

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{1) Lazo izquierdo: } \mathbf{I}_o &= \frac{8\angle 20^\circ - 0.1\mathbf{V}_o}{4} \\
\text{2) Divisor en la rama derecha: } \mathbf{V}_o &= \mathbf{V}_n \cdot \frac{10}{10 - j5} \implies \mathbf{V}_n = \mathbf{V}_o \left(1 - j0.5\right) \\
\text{3) LKC en el nodo superior derecho } (\mathbf{V}_n): \\
8\mathbf{I}_o + \frac{\mathbf{V}_n}{j5} + \frac{\mathbf{V}_n}{10 - j5} &= 0 \\
2(8\angle 20^\circ - 0.1\mathbf{V}_o) + \mathbf{V}_o\left(\frac{1 - j0.5}{j5} + \frac{1}{10}\right) &= 0 \\
16\angle 20^\circ + \mathbf{V}_o\left(-0.2 - 0.1 - j0.2 + 0.1\right) &= 0 \\
16\angle 20^\circ + \mathbf{V}_o(-0.2 - j0.2) &= 0 \implies \mathbf{V}_o = \frac{16\angle 20^\circ}{0.2\sqrt{2}\angle 45^\circ} = 40\sqrt{2}\angle -25^\circ\,\text{V} \\
\text{4) Potencia promedio en } 10\,\Omega: \quad P_{10\Omega} &= \frac{|\mathbf{V}_o|^2}{2(10)} = \frac{(40\sqrt{2})^2}{20} = \frac{3200}{20} = \mathbf{160\,\text{W}}
\end{aligned}
\]

Resultado exacto y limpio: \(|\mathbf{V}_o| \approx 56.57\,\text{V}\) y \(P_{10\Omega} = 160\,\text{W}\) (usando fasores en amplitud pico, convención estándar de Sadiku).

#### Ejemplo 2: Corrección del factor de potencia industrial

Una planta consume \(P = 10\,\text{kW}\) a \(220\,\text{V}_{\text{rms}}\), \(60\,\text{Hz}\) con \(\text{FP}_1 = 0.75\) inductivo. Calcula el capacitor paralelo para elevar el FP a \(0.95\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
\theta_1 &= \arccos(0.75) = 41.41^\circ, \qquad \theta_2 = \arccos(0.95) = 18.19^\circ \\
Q_C &= 10\,000(\tan 41.41^\circ - \tan 18.19^\circ) = 10\,000(0.8819 - 0.3287) = 5532\,\text{var} \\
C &= \frac{5532}{(377)(220^2)} \approx 303.2\,\mu\text{F}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Una carga tiene \(P = 800\,\text{W}\) y \(Q = 600\,\text{var}\). Calcula \(|\mathbf{S}|\) y el factor de potencia.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|\mathbf{S}| &= \sqrt{800^2 + 600^2} = 1000\,\text{VA}, \qquad \text{FP} = \frac{800}{1000} = 0.80 \;(\text{en atraso})
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Por \(R = 10\,\Omega\) circula una corriente pico \(I_p = 4\,\text{A}\). Halla la potencia promedio.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P &= \frac{1}{2} I_p^2 R = \frac{1}{2}(16)(10) = 80\,\text{W}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Un sistema trifásico balanceado en estrella (Y) tiene voltaje de fase \(V_\phi = 127\,\text{V}\). Calcula el voltaje de línea \(V_L\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_L &= \sqrt{3}\,V_\phi = 1.732(127) \approx 220\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un motor trifásico toma \(I_L = 10\,\text{A}\) a \(V_L = 220\,\text{V}\) con \(\text{FP} = 0.85\). Calcula su potencia activa total.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P_{3\phi} &= \sqrt{3}(220)(10)(0.85) \approx 3239\,\text{W} = 3.24\,\text{kW}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Si \(\mathbf{V}_{\text{rms}} = 120\angle 30^\circ\,\text{V}\) e \(\mathbf{I}_{\text{rms}} = 5\angle -10^\circ\,\text{A}\), calcula \(\mathbf{S}\), \(P\), \(Q\) y el FP.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mathbf{S} &= (120\angle 30^\circ)(5\angle +10^\circ) = 600\angle 40^\circ\,\text{VA} \\ P &= 600\cos 40^\circ = 459.6\,\text{W}, \quad Q = 600\sin 40^\circ = 385.7\,\text{var}, \quad \text{FP} = 0.766
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Caps. 11–12 (Potencia AC y circuitos trifásicos).
