# Módulo 6: Transformada Z, estabilidad en el círculo unitario y filtros digitales

Analizarás sistemas discretos con \(z^{-1}\), verificarás estabilidad en \(|z| < 1\) y diseñarás filtros digitales para PLC/MCU.

### Tema 1: Teoría puntual y representación visual

En tiempo discreto, \(z^{-1}\) representa un **retardo de 1 muestra**. El mapeo \(z = e^{sT}\) transforma el semiplano izquierdo estable de Laplace en el **interior del círculo unitario** \(|z| < 1\): un sistema discreto causal es estable si y solo si todos sus polos cumplen \(|p_i| < 1\).

\[
z = e^{sT}, \qquad |p_i| < 1 \;(\text{estabilidad}), \qquad y[n] = \alpha x[n] + (1 - \alpha)y[n - 1] \iff H(z) = \frac{\alpha z}{z - (1 - \alpha)}
\]

![Mapeo del semiplano izquierdo s al círculo unitario z](/content/figures/senales/plano-s-a-plano-z.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Estabilidad del filtro exponencial en un PLC

Para \(y[n] = 0.25\,x[n] + 0.75\,y[n-1]\), halla \(H(z)\), su polo y su ganancia DC (\(z = 1\)).

\[
\begin{aligned}
H(z) &= \frac{0.25}{1 - 0.75 z^{-1}} = \frac{0.25 z}{z - 0.75} \\ \text{Polo: } z &= 0.75 \;(|0.75| < 1 \implies \text{estable}); \qquad H(1) = \frac{0.25}{0.25} = 1
\end{aligned}
\]

#### Ejemplo 2: Filtro FIR promedio móvil de 2 muestras

Halla \(H(z)\) y polos de \(y[n] = 0.5x[n] + 0.5x[n-1]\).

\[
\begin{aligned}
H(z) &= 0.5 + 0.5z^{-1} = \frac{0.5(z + 1)}{z} \implies \text{polo único en } z = 0 \;(\text{siempre estable})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Es estable \(H(z) = \frac{z}{z - 0.6}\)? ¿Y \(\frac{z}{z + 1.2}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|0.6| < 1 \;(\text{estable}); \qquad |-1.2| > 1 \;(\text{inestable})
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿A qué punto del plano \(z\) mapea el origen \(s = 0\) bajo \(z = e^{sT}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
z = e^0 = 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Mapea el polo continuo \(s = -2\) muestreado a \(T = 0.1\,\text{s}\) al plano \(z\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
z = e^{-2(0.1)} = e^{-0.2} \approx 0.8187 \;(|z| < 1)
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Escribe la ecuación en diferencias de \(H(z) = \frac{0.2}{1 - 0.8 z^{-1}}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
y[n] = 0.8\,y[n-1] + 0.2\,x[n]
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Determina el rango de \(a\) real para que \(y[n] = a\,y[n-1] + x[n]\) sea estable.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
|a| < 1 \iff -1 < a < 1
\end{aligned}
\]

</details>

**Referencia de estudio:** Hsu, Cap. 4; Ogata, *Control en Tiempo Discreto*, Cap. 2.
