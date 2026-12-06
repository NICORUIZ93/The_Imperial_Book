# Módulo 12: Taller de agilidad de Cálculo para Ingeniería y Control

Integrarás límites, derivadas, técnicas de integración y EDOs mezclados como aparecen en parciales de Circuitos, Señales y Ogata.

### Tema 1: Teoría puntual y representación visual

Cada fórmula clásica de Control nace de una operación directa de Cálculo: el **tiempo pico \(t_p\)** sale de anular la derivada (\(\dot{y}(t_p) = 0\)), el **Teorema del Valor Final** es un límite en \(s \to 0\) y la **Transformada de Laplace** es una integral impropia en \([0, \infty)\).

\[
\dot{y}(t_p) = 0 \implies t_p = \frac{\pi}{\omega_d}, \qquad M_p = e^{-\pi\zeta / \sqrt{1 - \zeta^2}}
\]

![Síntesis de derivación e integración aplicada a Control](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Cálculo exacto del pico \(M_p\) por derivada nula

Dada \(y(t) = 1 - e^{-2t}\left(\cos 4t + \frac{1}{2}\sin 4t\right)\), halla \(t_p\) y \(y(t_p)\).

\[
\begin{aligned}
\dot{y}(t) &= 5e^{-2t}\sin(4t) = 0 \implies 4t_p = \pi \implies t_p = \frac{\pi}{4} \approx 0.785\,\text{s} \\ y(t_p) &= 1 - e^{-\pi/2}(-1) = 1 + 0.2079 = 1.2079 \implies M_p = 20.79\%
\end{aligned}
\]

#### Ejemplo 2: Integral impropia con integración por partes (\(\mathcal{L}\{t\}\))

Demuestra que \(\int_0^{\infty} t e^{-st}\,dt = \frac{1}{s^2}\) para \(s > 0\).

\[
\begin{aligned}
\left[-\frac{t}{s}e^{-st}\right]_0^{\infty} + \frac{1}{s}\int_0^{\infty} e^{-st}\,dt &= 0 + \frac{1}{s}\left(\frac{1}{s}\right) = \frac{1}{s^2}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Evalúa \(\lim_{x\to 1}\frac{\sin(x-1)}{2x^2 - 7x + 5}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
-\frac{1}{3}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

Deriva \(f(t) = 3e^{-4t}\cos(2t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f'(t) = -3e^{-4t}(4\cos 2t + 2\sin 2t)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Evalúa \(\int_0^{\infty} 6e^{-3t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{6}{3} = 2
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Resuelve \(y' + 2y = 10\) con \(y(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(t) = 5(1 - e^{-2t})
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Halla la solución general de \(y'' + 6y' + 25y = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
r = -3 \pm 4j \implies y(t) = e^{-3t}(C_1\cos 4t + C_2\sin 4t)
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable*; Zill, *Ecuaciones Diferenciales*.
