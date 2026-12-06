# Módulo 9: Círculo unitario, ondas senoidales e identidades trigonométricas

Conectarás el giro en el círculo unitario con ondas \(A\sin(\omega t + \phi)\) y las identidades esenciales para potencia AC y Fourier.

### Tema 1: Teoría puntual y representación visual

En una onda \(v(t) = A\cos(\omega t + \phi)\), \(\omega = 2\pi f = 2\pi/T\). El coseno siempre adelanta \(90^\circ\) al seno: \(\cos(\omega t) = \sin(\omega t + 90^\circ)\). Las identidades de reducción de potencia permiten integrar \(\sin^2\) y \(\cos^2\) al instante.

\[
\sin^2\theta + \cos^2\theta = 1, \qquad \cos^2\theta = \frac{1 + \cos(2\theta)}{2}, \qquad \sin^2\theta = \frac{1 - \cos(2\theta)}{2}
\]

![Proyecciones seno y coseno en el círculo unitario](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Lectura completa de una onda senoidal

Dada \(v(t) = 12\cos(100\pi t - 30^\circ)\), determina amplitud, \(f\), \(T\) y fase.

\[
\begin{aligned}
A &= 12\,\text{V}, \qquad f = \frac{100\pi}{2\pi} = 50\,\text{Hz}, \qquad T = \frac{1}{50} = 20\,\text{ms}, \qquad \phi = -30^\circ
\end{aligned}
\]

#### Ejemplo 2: Desfase entre seno y coseno

Halla el desfase entre \(v_1 = 10\sin(\omega t + 20^\circ)\) y \(v_2 = 8\cos(\omega t - 10^\circ)\).

\[
\begin{aligned}
v_1 &= 10\cos(\omega t + 20^\circ - 90^\circ) = 10\cos(\omega t - 70^\circ) \\ \Delta\phi &= (-10^\circ) - (-70^\circ) = 60^\circ \;(v_2 \text{ adelanta } 60^\circ \text{ a } v_1)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\omega\) para \(f = 60\,\text{Hz}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\omega = 2\pi(60) = 120\pi \approx 377.0\,\text{rad/s}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Reescribe \(\sin(\omega t)\) en función de coseno.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\cos(\omega t - 90^\circ)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Usa la identidad de suma para expandir \(\sin(\omega t + \pi/2)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\sin(\omega t)\cos(\pi/2) + \cos(\omega t)\sin(\pi/2) = \cos(\omega t)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Expresa \(4\cos^2(3t)\) sin exponentes.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
4\cdot \frac{1 + \cos(6t)}{2} = 2 + 2\cos(6t)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Demuestra que \(3\cos(\omega t) + 4\sin(\omega t) = 5\cos(\omega t - 53.13^\circ)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A = \sqrt{3^2+4^2} = 5, \quad \phi = \arctan(4/3) = 53.13^\circ \implies 5\cos(\omega t - 53.13^\circ)
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 5.1–5.3 y 7.1–7.3.
