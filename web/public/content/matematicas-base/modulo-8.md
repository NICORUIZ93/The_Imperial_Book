# Módulo 8: Trigonometría del triángulo rectángulo y leyes de senos y cosenos

Dominarás radianes, SOH-CAH-TOA y descomposición de vectores e impedancias sin errores de cuadrante.

### Tema 1: Teoría puntual y representación visual

En un triángulo rectángulo: \(\sin\theta = \frac{\text{op}}{\text{hip}}\), \(\cos\theta = \frac{\text{ady}}{\text{hip}}\), \(\tan\theta = \frac{\text{op}}{\text{ady}}\). Para convertir grados a radianes multiplica por \(\frac{\pi}{180}\). En cualquier triángulo oblicuángulo valen las leyes de senos y cosenos.

\[
\theta_{\text{rad}} = \theta_{\text{deg}}\cdot \frac{\pi}{180}, \qquad c^2 = a^2 + b^2 - 2ab\cos C, \qquad \frac{a}{\sin A} = \frac{b}{\sin B}
\]

![Triángulo rectángulo en el círculo unitario](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Triángulo de impedancia y ángulo de fase

Dado \(R = 6\,\Omega\) y \(X = 8\,\Omega\), calcula \(|Z|\), \(\theta\) y \(\cos\theta\).

\[
\begin{aligned}
|Z| &= \sqrt{6^2 + 8^2} = 10\,\Omega \\ \theta &= \arctan\!\left(\frac{8}{6}\right) = 53.13^\circ, \qquad \cos\theta = \frac{6}{10} = 0.60
\end{aligned}
\]

#### Ejemplo 2: Ángulo de un polo en el segundo cuadrante

Calcula el ángulo real del polo \(s = -3 + 4j\) medido desde el semieje real positivo.

\[
\begin{aligned}
\theta_{\text{ref}} &= \arctan\!\left(\frac{4}{3}\right) = 53.13^\circ \implies \theta = 180^\circ - 53.13^\circ = 126.87^\circ
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Convierte \(45^\circ, 90^\circ, 120^\circ\) a radianes exactos.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{\pi}{4}, \quad \frac{\pi}{2}, \quad \frac{2\pi}{3}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Da los valores exactos de \(\sin 30^\circ, \cos 60^\circ, \tan 45^\circ\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{2}, \quad \frac{1}{2}, \quad 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Si \(\cos\theta = 0.8\) en el primer cuadrante, halla \(\sin\theta\) y \(\tan\theta\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\sin\theta = \sqrt{1 - 0.64} = 0.6, \qquad \tan\theta = \frac{0.6}{0.8} = 0.75
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un triángulo tiene lados \(a = 5, b = 7\) y ángulo comprendido \(C = 60^\circ\). Halla \(c\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
c = \sqrt{25 + 49 - 2(5)(7)(0.5)} = \sqrt{39} \approx 6.245
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Calcula el ángulo de un polo en \((-1, +1)\) y en \((-1, -1)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(-1, +1) \to 135^\circ; \qquad (-1, -1) \to -135^\circ \;(225^\circ)
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 6.1–6.6.
