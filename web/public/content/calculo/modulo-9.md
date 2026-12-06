# Módulo 9: Ecuaciones diferenciales de 1.º orden: separables, lineales y circuitos RC/RL

Resolverás analíticamente EDOs de primer orden con separación de variables y factor integrante, deduciendo la respuesta exacta de circuitos RC y tanques.

### Tema 1: Teoría puntual y representación visual

En una EDO **separable** agrupa cada variable con su diferencial e integra. En una EDO **lineal** \(y' + P(t)y = Q(t)\), multiplica por el **factor integrante** \(\mu(t) = e^{\int P(t)\,dt}\) para convertir el lado izquierdo en \(\frac{d}{dt}[\mu y]\) e integra.

\[
y' + P(t)y = Q(t) \implies \mu(t) = e^{\int P(t)\,dt}, \qquad y(t) = \frac{1}{\mu(t)}\left(\int \mu(t)Q(t)\,dt + C\right)
\]

![Solución exponencial de una EDO lineal de primer orden](/content/figures/matematicas/exponencial-logaritmo.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: EDO lineal con condición inicial

Resuelve \(y' + 3y = 6\) con \(y(0) = 0\).

\[
\begin{aligned}
\mu(t) &= e^{\int 3\,dt} = e^{3t} \\ \frac{d}{dt}\left(e^{3t}y\right) &= 6e^{3t} \implies e^{3t}y = 2e^{3t} + C \implies y(t) = 2 + Ce^{-3t} \\ y(0) = 0 &\implies C = -2 \implies y(t) = 2\left(1 - e^{-3t}\right)
\end{aligned}
\]

#### Ejemplo 2: EDO separable

Resuelve \(y' = \frac{2t}{y}\) con \(y(0) = 3\).

\[
\begin{aligned}
y\,dy &= 2t\,dt \implies \frac{y^2}{2} = t^2 + C \implies y^2 = 2t^2 + 9 \implies y(t) = \sqrt{2t^2 + 9}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Resuelve \(y' = -2y\) con \(y(0) = 5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(t) = 5e^{-2t}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla el factor integrante de \(y' + 4y = 8\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\mu(t) = e^{4t}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Resuelve \(y' + 4y = 8\) con \(y(0) = 0\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(t) = 2(1 - e^{-4t})
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Resuelve \(y' + 5y = 15\) con \(y(0) = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y(t) = 3 + Ce^{-5t}; \quad 1 = 3 + C \implies C = -2 \implies y(t) = 3 - 2e^{-5t}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un tanque cumple \(5\dot{h} + h = 10\) con \(h(0) = 2\,\text{m}\). Halla \(h(t)\) y su valor final.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\dot{h} + 0.2h = 2 \implies h(t) = 10 - 8e^{-0.2t}\,\text{m}, \qquad h(\infty) = 10\,\text{m}
\end{aligned}
\]

</details>

**Referencia de estudio:** Zill, *Ecuaciones Diferenciales con Aplicaciones de Modelado* (9ª ed.), Cap. 2.2–2.3.
