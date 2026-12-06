# Módulo 1: Sistemas LTI, causalidad, estabilidad BIBO y convolución

Comprobarás linealidad e invarianza temporal y calcularás la salida de cualquier sistema LTI mediante convolución.

### Tema 1: Teoría puntual y representación visual

Un sistema **LTI** (Lineal e Invariante en el Tiempo) queda caracterizado por completo por su **respuesta al impulso \(h(t)\)**. Es **causal** si \(h(t)=0\) para \(t<0\) y **BIBO estable** si \(\int_{-\infty}^{\infty}|h(t)|\,dt < \infty\).

\[
y(t) = (x * h)(t) = \int_{-\infty}^{\infty} x(\tau)h(t - \tau)\,d\tau, \qquad y[n] = \sum_{k} x[k]h[n - k]
\]

![Respuesta al impulso y convolución en sistemas LTI](/content/figures/senales/senales-elementales.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Convolución discreta exacta

Calcula \(y[n] = [1, 2] * [3, 4]\).

\[
\begin{aligned}
y[0] &= 1\cdot 3 = 3 \\ y[1] &= 1\cdot 4 + 2\cdot 3 = 10 \\ y[2] &= 2\cdot 4 = 8 \implies y = [3,\; 10,\; 8]
\end{aligned}
\]

#### Ejemplo 2: Convolución continua de dos escalones

Calcula \(u(t) * e^{-2t}u(t)\) para \(t \ge 0\).

\[
\begin{aligned}
y(t) &= \int_0^t 1\cdot e^{-2\tau}\,d\tau = \left[-\frac{1}{2}e^{-2\tau}\right]_0^t = \frac{1}{2}\left(1 - e^{-2t}\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Es lineal el sistema \(y(t) = 3x(t) + 1\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{No, porque } x=0 \implies y=1 \neq 0
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \([1, 2, 1] * [1, -1]\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
[1,\; 1,\; -1,\; -1]
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Es BIBO estable \(h(t) = e^{-3t}u(t)\)? ¿Y \(h(t) = e^{+2t}u(t)\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
e^{-3t}: \int_0^\infty e^{-3t}dt = \frac{1}{3} < \infty \;(\text{estable}); \qquad e^{+2t}: \text{diverge (inestable)}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Evalúa \(x(t) * \delta(t - 3)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x(t - 3)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Calcula \(e^{-t}u(t) * e^{-2t}u(t)\) para \(t \ge 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int_0^t e^{-\tau}e^{-2(t-\tau)}\,d\tau = e^{-2t}\int_0^t e^{\tau}\,d\tau = e^{-t} - e^{-2t}
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, *Señales y Sistemas (Schaum)*, Cap. 2.
