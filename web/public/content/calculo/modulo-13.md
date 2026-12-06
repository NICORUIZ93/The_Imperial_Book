# Módulo 13: Examen Integrador de Cálculo Aplicado (Cierre del curso)

Evaluarás tu dominio completo de Cálculo diferencial, integral, multivariable y EDOs antes de avanzar a Circuitos y Electrónica.

### Tema 1: Teoría puntual y representación visual

Este examen integrador reúne un problema representativo de cada bloque (límites, optimización, integración, EDO de 1.º orden y EDO de 2.º orden). Resuélvelo completo a papel sin mirar las soluciones y comprueba cada paso.

\[
\frac{d}{dx}\int_a^x f(t)\,dt = f(x), \qquad \mathcal{L}\{f(t)\} = \int_0^{\infty} f(t)e^{-st}\,dt
\]

![Síntesis del Teorema Fundamental del Cálculo](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema integrador resuelto (EDO + valor máximo)

Un sistema cumple \(\dot{y} + 2y = 8\) con \(y(0) = 0\). Halla \(y(t)\), la velocidad inicial \(\dot{y}(0)\) y el tiempo para llegar al \(95\%\) de su valor final.

\[
\begin{aligned}
y(t) &= 4(1 - e^{-2t}), \qquad \dot{y}(0) = 8e^0 = 8 \\ 0.95 &= 1 - e^{-2t} \implies t = -\frac{\ln(0.05)}{2} \approx 1.50\,\text{s}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Examen · Punto 1)

Calcula \(\lim_{x\to 2} \frac{x^2 - 5x + 6}{x^2 - 4}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lim_{x\to 2}\frac{(x-2)(x-3)}{(x-2)(x+2)} = -\frac{1}{4}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Examen · Punto 2)

Halla los máximos y mínimos de \(f(x) = 2x^3 - 6x\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f'(x) = 6(x^2-1)=0 \implies x=-1\;(\text{máx } 4),\; x=1\;(\text{mín } -4)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Examen · Punto 3)

Evalúa \(\int_0^1 (2x e^{x^2})\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
u = x^2 \implies \int_0^1 e^u\,du = e - 1 \approx 1.718
\end{aligned}
\]

</details>

#### Ejercicio 4 (Examen · Punto 4)

Evalúa \(\int_0^{\infty} t e^{-2t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{2^2} = \frac{1}{4}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Examen · Punto 5)

Resuelve \(y'' + 4y' + 4y = 0\) con \(y(0) = 1,\; y'(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(t) = (C_1 + C_2 t)e^{-2t} \implies C_1=1,\; C_2 - 2C_1 = 0 \implies y(t) = (1 + 2t)e^{-2t}
\end{aligned}
\]

</details>

**Referencia de estudio:** Siguiente paso lineal de la ruta: [Circuitos Eléctricos y Electrónica](/curso/circuitos-electronica/0).
