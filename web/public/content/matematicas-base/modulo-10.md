# Módulo 10: Números complejos, forma polar y fórmula de Euler

Operarás números complejos en rectangular y polar para resolver impedancias AC y evaluar \(G(j\omega)\) con agilidad.

### Tema 1: Teoría puntual y representación visual

Con \(j = \sqrt{-1}\) (\(j^2 = -1\)), todo complejo \(z = a + jb\) tiene forma polar \(z = r\angle\theta = r e^{j\theta}\) gracias a la **fórmula de Euler**. Regla práctica: **suma/resta en rectangular**; **multiplica/divide en polar** (módulos se multiplican/dividen; ángulos se suman/restan).

\[
e^{j\theta} = \cos\theta + j\sin\theta, \qquad \frac{r_1\angle\theta_1}{r_2\angle\theta_2} = \frac{r_1}{r_2}\angle(\theta_1 - \theta_2)
\]

![Plano complejo y representación polar de Euler](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Producto y división compleja

Calcula \((3 - 2j)(4 + j)\) y \(\frac{10}{1 + j}\).

\[
\begin{aligned}
(3 - 2j)(4 + j) &= 12 + 3j - 8j - 2j^2 = 14 - 5j \\ \frac{10}{1 + j} &= \frac{10(1 - j)}{1^2 + 1^2} = 5 - 5j
\end{aligned}
\]

#### Ejemplo 2: Evaluación en frecuencia de \(G(j\omega)\)

Evalúa magnitud y fase de \(G(j\omega) = \frac{10}{j\omega + 3}\) en \(\omega = 4\).

\[
\begin{aligned}
G(j4) &= \frac{10\angle 0^\circ}{3 + j4} = \frac{10\angle 0^\circ}{5\angle 53.13^\circ} = 2\angle -53.13^\circ
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Simplifica \(j^2, j^3, j^4\) y \(1/j\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
j^2 = -1, \quad j^3 = -j, \quad j^4 = 1, \quad \frac{1}{j} = -j
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \((4\angle 30^\circ)(2\angle 45^\circ)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
8\angle 75^\circ
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Convierte \(z = -3 + 4j\) a forma polar.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
r = 5, \quad \theta = 180^\circ - 53.13^\circ = 126.87^\circ \implies 5\angle 126.87^\circ
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Evalúa \(G(j2) = \frac{20}{(j2)(j2 + 2)}\) en forma polar.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
G(j2) = \frac{20\angle 0^\circ}{(2\angle 90^\circ)(2\sqrt{2}\angle 45^\circ)} = \frac{5}{\sqrt{2}}\angle -135^\circ \approx 3.536\angle -135^\circ
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Usa Euler para demostrar \(\cos\theta = \frac{e^{j\theta} + e^{-j\theta}}{2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
e^{j\theta} + e^{-j\theta} &= (\cos\theta + j\sin\theta) + (\cos\theta - j\sin\theta) = 2\cos\theta \implies \cos\theta = \frac{e^{j\theta}+e^{-j\theta}}{2}
\end{aligned}
\]

</details>

**Referencia de estudio:** Spiegel, *Variable Compleja (Schaum)*, Cap. 1; Stewart, *Precálculo*, Cap. 8.3.
