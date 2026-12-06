# Módulo 4: Aplicaciones de la derivada: máximos, mínimos, L’Hôpital y Taylor

Usarás la primera y segunda derivada para optimizar, evaluar límites con L’Hôpital y aproximar funciones con polinomios de Taylor.

### Tema 1: Teoría puntual y representación visual

En un extremo local suave se cumple \(f'(x_0) = 0\). Si \(f''(x_0) > 0\) es **mínimo** (cóncava hacia arriba); si \(f''(x_0) < 0\) es **máximo**. Ante \(\frac{0}{0}\) o \(\frac{\infty}{\infty}\), la **Regla de L’Hôpital** permite derivar numerador y denominador por separado.

\[
f(x) \approx f(a) + f'(a)(x-a) + \frac{f''(a)}{2!}(x-a)^2 + \cdots, \qquad \lim \frac{f(x)}{g(x)} = \lim \frac{f'(x)}{g'(x)}
\]

![Extremos locales y aproximación tangente](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Optimización de máximos y mínimos

Encuentra los extremos locales de \(f(x) = x^3 - 3x^2 - 9x + 5\).

\[
\begin{aligned}
f'(x) &= 3x^2 - 6x - 9 = 3(x - 3)(x + 1) = 0 \implies x = -1,\; x = 3 \\ f''(x) &= 6x - 6 \implies f''(-1) = -12 < 0 \;(\text{máx}), \quad f''(3) = +12 > 0 \;(\text{mín})
\end{aligned}
\]

#### Ejemplo 2: Verificación del límite real por L’Hôpital

Comprueba \(\lim_{x\to 1}\frac{\sin(x-1)}{2x^2-7x+5}\) aplicando L’Hôpital.

\[
\begin{aligned}
\lim_{x\to 1}\frac{\cos(x-1)}{4x - 7} &= \frac{\cos(0)}{4 - 7} = -\frac{1}{3}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Halla el mínimo de \(f(x) = x^2 - 8x + 20\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f'(x)=2x-8=0 \implies x=4,\; f(4)=4 \;(f''=2>0)
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\lim_{x\to 0}\frac{e^x - 1}{x}\) por L’Hôpital.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lim_{x\to 0}\frac{e^x}{1} = 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Escribe el polinomio de Taylor de grado 3 para \(e^x\) en \(a = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
1 + x + \frac{x^2}{2} + \frac{x^3}{6}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla el rectángulo de mayor área posible con perímetro fijo de \(40\,\text{m}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P=2x+2y=40 \implies y=20-x,\; A(x)=20x-x^2 \implies A'=20-2x=0 \implies x=y=10\,\text{m},\; A=100\,\text{m}^2
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Halla el primer instante \(t_p > 0\) donde \(y(t) = 1 - e^{-2t}(\cos 4t + \frac{1}{2}\sin 4t)\) alcanza su máximo.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y'(t) = 5e^{-2t}\sin(4t) = 0 \implies 4t_p = \pi \implies t_p = \frac{\pi}{4} \approx 0.785\,\text{s}
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 4.1–4.7.
