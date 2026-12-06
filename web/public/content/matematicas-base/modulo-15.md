# Módulo 15: Banco Integrador de Agilidad Matemática (Pre-Cálculo y Pre-Ogata)

Consolidarás velocidad y precisión mezclando en un solo banco cronometrado todas las herramientas algebraicas, complejas y matriciales que exige Cálculo y Control.

### Tema 1: Teoría puntual y representación visual

Al enfrentar cualquier problema de ingeniería, identifica el patrón en 5 segundos: **potencia fraccionaria** → exponentes; **trinomio irreductible** → completar cuadrado; **cociente racional** → tapado de Heaviside; **\(G(j\omega)\)** → forma polar; **\(\dot{\mathbf{x}} = A\mathbf{x}\)** → traza y determinante.

\[
s^2 + bs + c = \left(s + \frac{b}{2}\right)^2 + \omega_d^2, \qquad G(j\omega) = \frac{|N(j\omega)|}{|D(j\omega)|}\angle(\theta_N - \theta_D)
\]

![Síntesis visual de herramientas matemáticas pre-Ogata](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Diagnóstico completo de una planta en 3 líneas

Dada \(G(s) = \frac{20}{s(s^2 + 4s + 20)}\), halla sus polos, ganancia en \(s = j2\) y descomposición parcial.

\[
\begin{aligned}
\text{Polos: } s &= 0,\; s = -2 \pm 4j \\
G(s) &= \frac{1}{s} - \frac{s + 4}{(s+2)^2 + 4^2} = \frac{1}{s} - \frac{s+2}{(s+2)^2 + 4^2} - \frac{1}{2}\cdot\frac{4}{(s+2)^2 + 4^2}
\end{aligned}
\]

#### Ejemplo 2: Sistema matricial de 2.º orden

Para \(A = \begin{pmatrix} 0 & 1 \\ -25 & -6 \end{pmatrix}\), halla los autovalores.

\[
\begin{aligned}
\lambda^2 + 6\lambda + 25 = (\lambda + 3)^2 + 4^2 = 0 \implies \lambda = -3 \pm 4j
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Reescribe \(\frac{3}{\sqrt{x}} - \frac{2}{x^3}\) con exponentes.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
3x^{-1/2} - 2x^{-3}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

Factoriza \(s^3 + 7s^2 + 12s\) y señala sus polos.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
s(s+3)(s+4) \implies 0, -3, -4
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula la forma polar de \(G(j3) = \frac{15}{4 + j3}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{15\angle 0^\circ}{5\angle 36.87^\circ} = 3\angle -36.87^\circ
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Halla las raíces de \(s^2 + 10s + 34 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(s + 5)^2 + 3^2 = 0 \implies -5 \pm 3j
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Descompón \(\frac{15}{s(s+5)}\) y comprueba evaluando en \(s = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{3}{s} - \frac{3}{s+5} \quad \left(\text{en } s=1: 3 - \frac{3}{6} = 2.5 = \frac{15}{6}\;\checkmark\right)
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.) y Lay, *Álgebra Lineal*. Siguiente curso: [Cálculo — de cero a experto](/curso/calculo/0).
