# Módulo 14: Variable compleja, polos, ceros y método de residuos (Heaviside)

Descompondrás funciones racionales en fracciones parciales en segundos usando el método del tapado (residuos de Heaviside).

### Tema 1: Teoría puntual y representación visual

En una función racional propia \(F(s) = \frac{N(s)}{D(s)}\), los **ceros** anulan \(N(s)\) y los **polos** anulan \(D(s)\). Para un polo simple en \(s = -a\), el residuo \(A\) de \(\frac{A}{s+a}\) se halla **tapando** el factor \((s+a)\) en \(F(s)\) y evaluando lo que queda en \(s = -a\).

\[
F(s) = \frac{A}{s+a} + \frac{B}{s+b}, \qquad A = \left.(s+a)F(s)\right|_{s=-a}, \qquad B = \left.(s+b)F(s)\right|_{s=-b}
\]

![Mapa de polos y ceros en el plano s](/content/figures/matematicas/circulo-unitario-complejos.svg)

[Simulador interactivo: Plano s y estabilidad de polos (Pestaña 1)](/visuals/temas/ingenieria/control-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Método del tapado en dos polos simples

Descompón \(F(s) = \frac{10}{(s+1)(s+6)}\).

\[
\begin{aligned}
A &= \left.\frac{10}{s+6}\right|_{s=-1} = \frac{10}{5} = 2, \qquad B = \left.\frac{10}{s+1}\right|_{s=-6} = \frac{10}{-5} = -2 \\ F(s) &= \frac{2}{s+1} - \frac{2}{s+6}
\end{aligned}
\]

#### Ejemplo 2: Tres polos simples

Descompón \(F(s) = \frac{6s + 12}{s(s+2)(s+3)}\).

\[
\begin{aligned}
A &= \frac{12}{(2)(3)} = 2, \quad B = \frac{0}{(-2)(1)} = 0, \quad C = \frac{-6}{(-3)(-1)} = -2 \\ F(s) &= \frac{2}{s} - \frac{2}{s+3} \;(\text{el cero en } -2 \text{ cancela al polo en } -2)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Descompón \(\frac{12}{s(s+4)}\) por tapado.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{3}{s} - \frac{3}{s+4}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Descompón \(\frac{8}{(s+2)(s+6)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{2}{s+2} - \frac{2}{s+6}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Descompón \(\frac{5s + 14}{(s+2)(s+4)}\) y comprueba evaluando en \(s = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A = \frac{4}{2} = 2, \quad B = \frac{-6}{-2} = 3 \implies \frac{2}{s+2} + \frac{3}{s+4} \;\left(\text{en } s=1: \frac{19}{15}\;\checkmark\right)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Identifica ceros y polos de \(G(s) = \frac{3(s+5)}{s(s^2 + 6s + 25)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Cero: } s=-5; \qquad \text{Polos: } s=0,\; s=-3\pm 4j
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Descompón con polo repetido \(\frac{9}{s(s+3)^2} = \frac{A}{s} + \frac{B}{s+3} + \frac{C}{(s+3)^2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
A = \frac{9}{9} = 1, \quad C = \frac{9}{-3} = -3; \quad \text{en } s=1: \frac{9}{16} = 1 + \frac{B}{4} - \frac{3}{16} \implies B = -1 \\ \frac{1}{s} - \frac{1}{s+3} - \frac{3}{(s+3)^2}
\end{aligned}
\]

</details>

**Referencia de estudio:** Spiegel, *Variable Compleja (Schaum)*, Cap. 7; Ogata, Cap. 2.
