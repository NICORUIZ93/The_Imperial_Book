# Módulo 3: Despejes de fórmulas, ecuaciones racionales y exponentes fraccionarios

Despejarás cualquier variable en ecuaciones físicas o de control y resolverás ecuaciones con raíces, incluyendo el problema real \((x+1)^{2/3} = x^2\).

### Tema 1: Teoría puntual y representación visual

Para despejar una incógnita: elimina denominadores multiplicando por el MCD, agrupa los términos con la incógnita en un solo lado, saca **factor común** y divide. Si elevas ambos lados a una potencia par para quitar raíces, comprueba siempre las soluciones obtenidas en la ecuación original para descartar soluciones extrañas.

\[
T = \frac{G}{1 + GH} \iff G = \frac{T}{1 - TH}, \qquad (x+1)^{2/3} = x^2 \iff (x+1)^2 = x^6
\]

![Intersección de curvas como raíces de una ecuación](/content/figures/matematicas/recta-y-parabola.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real — Ecuación con exponente fraccionario \((x+1)^{2/3} = x^2\)

Encuentra las soluciones reales de la ecuación mostrada en la captura.

![Problema real — Ecuación con exponente fraccionario \((x+1)^{2/3} = x^2\)](/content/figures/parciales/ecuacion-exponente-fraccionario.png)

\[
\begin{aligned}
(x + 1)^{2/3} &= x^2 \quad (\text{elevando ambos lados al cubo}) \\
(x + 1)^2 &= x^6 \implies x^6 - (x + 1)^2 = 0 \\
\text{Diferencia de cuadrados: } (x^3 - x - 1)(x^3 + x + 1) &= 0 \\
x^3 - x - 1 = 0 \implies x_1 \approx \mathbf{1.3247}, \qquad x^3 + x + 1 = 0 \implies x_2 \approx \mathbf{-0.6823}
\end{aligned}
\]

#### Ejemplo 2: Despeje de una resistencia en paralelo

Despeja \(R_2\) de \(\frac{1}{R_{\text{eq}}} = \frac{1}{R_1} + \frac{1}{R_2}\).

\[
\begin{aligned}
\frac{1}{R_2} &= \frac{1}{R_{\text{eq}}} - \frac{1}{R_1} = \frac{R_1 - R_{\text{eq}}}{R_1 R_{\text{eq}}} \implies R_2 = \frac{R_1 R_{\text{eq}}}{R_1 - R_{\text{eq}}}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Despeja \(C\) de la frecuencia de corte \(f_c = \frac{1}{2\pi R C}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
C = \frac{1}{2\pi R f_c}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Resuelve \(\frac{3}{x - 2} = 5\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
3 = 5(x - 2) = 5x - 10 \implies 5x = 13 \implies x = 2.6
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Resuelve \(\sqrt{2x + 3} = 5\) y comprueba la raíz.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2x + 3 = 25 \implies x = 11 \quad (\sqrt{25} = 5 \;\checkmark)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Despeja \(G\) de \(T = \frac{G}{1 + G H}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
T + TGH = G \implies T = G(1 - TH) \implies G = \frac{T}{1 - TH}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Resuelve \(\sqrt{x + 6} = x\) y descarta la solución extraña.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
x + 6 = x^2 \implies x^2 - x - 6 = (x - 3)(x + 2) = 0 \\ x = 3 \;(\sqrt{9}=3\;\checkmark), \quad x = -2 \;(\sqrt{4}=2 \neq -2,\;\text{extraña})
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Precálculo* (7ª ed.), Cap. 1.5.
