# Módulo 10: Ecuaciones diferenciales de 2.º orden (coeficientes constantes)

Resolverás EDOs lineales de segundo orden (masa-resorte y RLC) usando su ecuación característica en los tres casos de raíces.

### Tema 1: Teoría puntual y representación visual

La EDO homogénea \(ay'' + by' + cy = 0\) se resuelve planteando la **ecuación característica** \(ar^2 + br + c = 0\): (1) raíces reales distintas \(r_1, r_2 \to C_1 e^{r_1 t} + C_2 e^{r_2 t}\); (2) raíz doble \(r \to (C_1 + C_2 t)e^{rt}\); (3) complejas \(\alpha \pm j\beta \to e^{\alpha t}(C_1\cos\beta t + C_2\sin\beta t)\).

\[
a r^2 + b r + c = 0 \implies y_h(t) = \begin{cases} C_1 e^{r_1 t} + C_2 e^{r_2 t} & \Delta > 0 \\ (C_1 + C_2 t)e^{rt} & \Delta = 0 \\ e^{\alpha t}(C_1\cos\beta t + C_2\sin\beta t) & \Delta < 0 \end{cases}
\]

![Raíces características y respuesta de segundo orden](/content/figures/matematicas/circulo-unitario-complejos.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Caso sobreamortiguado (raíces reales distintas)

Resuelve \(y'' + 5y' + 6y = 0\) con \(y(0) = 2,\; y'(0) = -5\).

\[
\begin{aligned}
r^2 + 5r + 6 &= (r+2)(r+3) = 0 \implies y(t) = C_1 e^{-2t} + C_2 e^{-3t} \\ C_1 + C_2 &= 2, \quad -2C_1 - 3C_2 = -5 \implies C_1 = 1,\; C_2 = 1 \implies y(t) = e^{-2t} + e^{-3t}
\end{aligned}
\]

#### Ejemplo 2: Caso subamortiguado (raíces complejas)

Halla la solución general de \(y'' + 4y' + 20y = 0\).

\[
\begin{aligned}
(r + 2)^2 + 4^2 = 0 \implies r = -2 \pm 4j \implies y(t) = e^{-2t}\left(C_1\cos 4t + C_2\sin 4t\right)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Solución general de \(y'' - 9y = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
r = \pm 3 \implies y(t) = C_1 e^{3t} + C_2 e^{-3t}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Solución general de \(y'' + 6y' + 9y = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(r+3)^2 = 0 \implies y(t) = (C_1 + C_2 t)e^{-3t}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Solución general de \(y'' + 16y = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
r = \pm 4j \implies y(t) = C_1\cos 4t + C_2\sin 4t
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla una solución particular constante \(y_p\) de \(y'' + 5y' + 6y = 18\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
6 y_p = 18 \implies y_p = 3
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve \(y'' + 2y' + 5y = 0\) con \(y(0) = 1,\; y'(0) = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
r = -1 \pm 2j \implies y(t) = e^{-t}(C_1\cos 2t + C_2\sin 2t) \\ C_1 = 1,\; -C_1 + 2C_2 = 1 \implies C_2 = 1 \implies y(t) = e^{-t}(\cos 2t + \sin 2t)
\end{aligned}
\]

</details>

**Referencia de estudio:** Zill, *Ecuaciones Diferenciales* (9ª ed.), Cap. 4.3–4.4.
