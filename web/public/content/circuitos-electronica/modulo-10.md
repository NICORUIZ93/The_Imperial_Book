# Módulo 10: Respuesta en frecuencia, resonancia RLC, filtros pasivos y dominio s

Conectarás circuitos directamente con Señales y Control mediante funciones de transferencia \(H(s)\), filtros de corte \(-3\,\text{dB}\) y resonancia RLC.

### Tema 1: Teoría puntual y esquema eléctrico

Sustituyendo \(j\omega \to s\), las impedancias son \(R\), \(sL\) y \(\frac{1}{sC}\). Un filtro RC pasa-bajos tiene \(H(s) = \frac{1}{RCs + 1}\), cuya frecuencia de corte es \(f_c = \frac{1}{2\pi RC}\) (donde cae \(-3\,\text{dB}\) y desfasa \(-45^\circ\)). Un circuito RLC entra en **resonancia** en \(f_0 = \frac{1}{2\pi\sqrt{LC}}\), donde \(X_L = X_C\) se cancelan.

\[
H_{\text{RC}}(s) = \frac{1}{RCs + 1}, \qquad f_c = \frac{1}{2\pi RC}, \qquad f_0 = \frac{1}{2\pi\sqrt{LC}}, \qquad Q = \frac{1}{R}\sqrt{\frac{L}{C}}
\]

![Filtro RC pasa-bajos en el dominio s y curva de Bode](/content/figures/circuitos/m10-filtro-rc-bode.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Diseño de un filtro pasa-bajos RC de \(1\,\text{kHz}\)

Con \(C = 100\,\text{nF}\), determina \(R\) para que la frecuencia de corte sea \(f_c = 1\,\text{kHz}\), y calcula la ganancia en \(\text{dB}\) a \(10\,\text{kHz}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
R &= \frac{1}{2\pi f_c C} = \frac{1}{2\pi (10^3)(10^{-7})} \approx 1591.5\,\Omega \;(\text{comercial: } 1.6\,\text{k}\Omega) \\
|H(j\cdot 10 f_c)| &= \frac{1}{\sqrt{1 + 10^2}} = \frac{1}{\sqrt{101}} \approx 0.0995 \implies 20\log_{10}(0.0995) \approx -20.04\,\text{dB}
\end{aligned}
\]

#### Ejemplo 2: Resonancia, factor \(Q\) y ancho de banda

Un RLC serie tiene \(R = 20\,\Omega\), \(L = 10\,\text{mH}\) y \(C = 10\,\mu\text{F}\). Halla \(f_0\), \(Q\) y \(\text{BW}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
f_0 &= \frac{1}{2\pi\sqrt{(10^{-2})(10^{-5})}} \approx 503.3\,\text{Hz} \\
Q &= \frac{1}{20}\sqrt{\frac{10^{-2}}{10^{-5}}} = \frac{31.62}{20} = 1.581, \qquad \text{BW} = \frac{f_0}{Q} \approx 318.3\,\text{Hz}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Obtén \(H(s)\) de un filtro RC **pasa-altos** (capacitor arriba, resistencia abajo).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
H(s) &= \frac{R}{R + \frac{1}{sC}} = \frac{RCs}{RCs + 1}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué atenuación en \(\text{dB}\) y qué fase tiene un filtro pasa-bajos RC exactamente en \(f = f_c\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|H| &= \frac{1}{\sqrt{2}} \implies -3.01\,\text{dB}, \qquad \angle H = -\arctan(1) = -45^\circ
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla \(f_0\) de un sintonizador con \(L = 1\,\text{mH}\) y \(C = 1\,\mu\text{F}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f_0 &= \frac{1}{2\pi\sqrt{10^{-9}}} \approx 5033\,\text{Hz} = 5.03\,\text{kHz}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un circuito resonante tiene \(f_0 = 100\,\text{kHz}\) y \(Q = 25\). Halla su ancho de banda \(\text{BW}\) y sus frecuencias de corte \(f_1, f_2\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{BW} &= \frac{100\,\text{kHz}}{25} = 4\,\text{kHz} \implies f_1 \approx 98\,\text{kHz}, \quad f_2 \approx 102\,\text{kHz}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Obtén la función de transferencia \(H(s) = V_C(s)/V_i(s)\) de un RLC serie con salida sobre el capacitor.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
H(s) &= \frac{\frac{1}{sC}}{R + sL + \frac{1}{sC}} = \frac{1}{LC s^2 + RCs + 1} = \frac{\frac{1}{LC}}{s^2 + \frac{R}{L}s + \frac{1}{LC}}
\end{aligned}
\]

</details>

**Referencia de estudio:** Alexander & Sadiku, Cap. 14 (Respuesta en frecuencia); Ogata, Cap. 3.
