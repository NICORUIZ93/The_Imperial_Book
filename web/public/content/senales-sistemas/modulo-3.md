# Módulo 3: Transformada inversa de Laplace, fracciones parciales y circuitos en s

Volverás del dominio \(s\) al tiempo en los tres casos de polos (reales, repetidos y complejos) y resolverás circuitos en \(s\).

### Tema 1: Teoría puntual y representación visual

Para invertir \(F(s)\): descompón por residuos en polos reales simples (\(\to e^{-at}\)), usa el término \(t e^{-at}\) en polos repetidos, y completa el cuadrado \((s+\sigma)^2 + \omega_d^2\) en polos complejos (\(\to e^{-\sigma t}\cos/\sin(\omega_d t)\)).

\[
\mathcal{L}^{-1}\left\{\frac{A}{s+a}\right\} = A e^{-at}, \qquad \mathcal{L}^{-1}\left\{\frac{\omega_d}{(s+\sigma)^2 + \omega_d^2}\right\} = e^{-\sigma t}\sin(\omega_d t)
\]

![Relación entre polos en el plano s y respuesta temporal](/content/figures/senales/plano-s-a-plano-z.svg)

[Simulador interactivo: Plano s y respuesta temporal en vivo (Pestaña 1)](/visuals/temas/ingenieria/control-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Polos reales simples (tapado)

Invierte \(Y(s) = \frac{6}{s(s + 3)}\).

\[
\begin{aligned}
Y(s) &= \frac{2}{s} - \frac{2}{s+3} \implies y(t) = 2\left(1 - e^{-3t}\right)
\end{aligned}
\]

#### Ejemplo 2: Polos complejos conjugados (completar cuadrado)

Invierte \(F(s) = \frac{20}{s^2 + 4s + 20}\).

\[
\begin{aligned}
F(s) &= \frac{20}{(s+2)^2 + 4^2} = 5\cdot\frac{4}{(s+2)^2 + 4^2} \implies f(t) = 5e^{-2t}\sin(4t)
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Invierte \(\frac{12}{s(s+4)}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
3 - 3e^{-4t}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Invierte \(\frac{s + 2}{(s+2)^2 + 9}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
e^{-2t}\cos(3t)
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Invierte \(\frac{9}{s(s+3)^2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{s} - \frac{1}{s+3} - \frac{3}{(s+3)^2} \implies 1 - e^{-3t} - 3te^{-3t}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Invierte \(\frac{2s + 10}{s^2 + 6s + 25}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{2(s+3) + 4}{(s+3)^2 + 4^2} \implies e^{-3t}\left(2\cos 4t + \sin 4t\right)
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve por Laplace \(\dot{y} + 4y = 8u(t)\) con \(y(0) = 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
(sY - 1) + 4Y = \frac{8}{s} \implies Y(s) = \frac{1}{s+4} + \frac{8}{s(s+4)} = \frac{2}{s} - \frac{1}{s+4} \implies y(t) = 2 - e^{-4t}
\end{aligned}
\]

</details>

**Referencia de estudio:** Ogata, Cap. 2; Hsu, Cap. 3.
