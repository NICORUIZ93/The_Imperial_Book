# Módulo 4: Series y Transformada de Fourier continua: del tiempo al espectro

Descompondrás señales periódicas y aperiódicas en sus componentes de frecuencia y conectarás \(H(j\omega)\) con filtrado y Bode.

### Tema 1: Teoría puntual y representación visual

Toda señal periódica se expresa como suma de armónicos \(k f_0\). Para señales aperiódicas estables, la Transformada de Fourier es simplemente la evaluación de Laplace sobre el eje imaginario \(s = j\omega\). En un sistema LTI, \(Y(j\omega) = H(j\omega)X(j\omega)\).

\[
X(j\omega) = \int_{-\infty}^{\infty} x(t)e^{-j\omega t}\,dt, \qquad x_{\text{cuad}}(t) = \frac{4}{\pi}\sum_{k=1,3,5,\dots} \frac{\sin(k\omega_0 t)}{k}
\]

![Señales en tiempo y descomposición espectral](/content/figures/senales/senales-elementales.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Transformada de Fourier de un pulso exponencial

Calcula \(X(j\omega)\) de \(x(t) = e^{-at}u(t)\) (\(a > 0\)).

\[
\begin{aligned}
X(j\omega) &= \int_0^{\infty} e^{-(a + j\omega)t}\,dt = \frac{1}{a + j\omega}, \qquad |X(j\omega)| = \frac{1}{\sqrt{a^2 + \omega^2}}
\end{aligned}
\]

#### Ejemplo 2: Armónicos de una onda cuadrada de \(100\,\text{Hz}\)

Lista las tres primeras frecuencias presentes y sus amplitudes relativas.

\[
\begin{aligned}
f_1 = 100\,\text{Hz}\;(1), \qquad f_3 = 300\,\text{Hz}\;\left(\tfrac{1}{3}\right), \qquad f_5 = 500\,\text{Hz}\;\left(\tfrac{1}{5}\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Cuál es la frecuencia fundamental de una señal de periodo \(T = 20\,\text{ms}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f_0 = \frac{1}{0.02} = 50\,\text{Hz}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Cuál es la Transformada de Fourier del impulso \(\delta(t)\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int_{-\infty}^{\infty} \delta(t)e^{-j\omega t}\,dt = 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula \(|H(j\omega)|\) en \(\omega = 4\) para \(H(s) = \frac{10}{s + 3}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|H(j4)| = \frac{10}{\sqrt{3^2 + 4^2}} = 2
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula la fase \(\angle H(j4)\) del sistema anterior.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
-\arctan(4/3) = -53.13^\circ
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Demuestra que para \(x(t) = e^{-a|t|}\) (bilateral, \(a>0\)), su espectro es puramente real \(X(j\omega) = \frac{2a}{a^2 + \omega^2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{a+j\omega} + \frac{1}{a-j\omega} = \frac{2a}{a^2 + \omega^2}
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, *Señales y Sistemas (Schaum)*, Cap. 5.
