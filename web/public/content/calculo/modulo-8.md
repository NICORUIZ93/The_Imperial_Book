# Módulo 8: Cálculo multivariable: derivadas parciales, gradiente y optimización

Extenderás el cálculo a funciones de varias variables \(f(x, y)\) usando derivadas parciales y el vector gradiente.

### Tema 1: Teoría puntual y representación visual

La **derivada parcial** \(\frac{\partial f}{\partial x}\) deriva respecto a \(x\) tratando las demás variables como constantes. El **gradiente** \(\nabla f = \left(\frac{\partial f}{\partial x},\; \frac{\partial f}{\partial y}\right)\) apunta en la dirección de máximo crecimiento; \(-\nabla f\) apunta en la dirección de descenso más rápido.

\[
\nabla f(x, y) = \left(\frac{\partial f}{\partial x},\; \frac{\partial f}{\partial y}\right), \qquad \mathbf{x}_{k+1} = \mathbf{x}_k - \eta \nabla f(\mathbf{x}_k)
\]

![Dirección de máximo crecimiento y puntos críticos](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Gradiente y punto crítico de una superficie

Para \(f(x, y) = x^2 + 2y^2 - 4x + 8y + 10\), calcula \(\nabla f\) y el mínimo global.

\[
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x - 4 = 0 \implies x = 2 \\ \frac{\partial f}{\partial y} &= 4y + 8 = 0 \implies y = -2 \\ f(2, -2) &= 4 + 8 - 8 - 16 + 10 = -2
\end{aligned}
\]

#### Ejemplo 2: Derivadas parciales mixtas

Para \(g(x, y) = x^3 y^2 + \sin(xy)\), calcula \(\frac{\partial g}{\partial x}\) y \(\frac{\partial g}{\partial y}\).

\[
\begin{aligned}
\frac{\partial g}{\partial x} &= 3x^2 y^2 + y\cos(xy), \qquad \frac{\partial g}{\partial y} = 2x^3 y + x\cos(xy)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\nabla f\) de \(f(x,y) = 3x^2 y + y^3\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(6xy,\; 3x^2 + 3y^2)
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(\nabla f(1, 2)\) del ejercicio anterior.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(12,\; 15)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla el mínimo de \(f(x, y) = (x - 3)^2 + (y + 1)^2 + 5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\nabla f = (2(x-3),\; 2(y+1)) = (0,0) \implies (3, -1),\; f_{\min} = 5
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula la derivada direccional de \(f(x,y) = x^2 + y^2\) en \((1, 2)\) en la dirección unitaria \(\mathbf{u} = (0.6, 0.8)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\nabla f(1,2) = (2, 4) \implies D_{\mathbf{u}} f = 2(0.6) + 4(0.8) = 4.4
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Calcula la integral doble \(\int_0^2 \int_0^1 (x + 2y)\,dy\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\int_0^2 \left[xy + y^2\right]_0^1 dx = \int_0^2 (x + 1)\,dx = \left[\frac{x^2}{2} + x\right]_0^2 = 4
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de Varias Variables* (7ª ed.), Cap. 14.3–14.7.
