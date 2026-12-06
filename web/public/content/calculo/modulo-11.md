# Módulo 11: Series infinitas, series de potencias y fundamentos de Fourier

Evaluarás la convergencia de series geométricas y de potencias, y conectarás las series de Taylor con la descomposición en senos y cosenos.

### Tema 1: Teoría puntual y representación visual

La **serie geométrica** \(\sum_{n=0}^\infty a r^n\) converge si y solo si \(|r| < 1\), y su suma exacta es \(\frac{a}{1-r}\). Las series de Maclaurin de \(e^x, \sin x, \cos x\) demuestran algebraicamente la fórmula de Euler \(e^{j\theta} = \cos\theta + j\sin\theta\).

\[
\sum_{n=0}^{\infty} a r^n = \frac{a}{1 - r} \;(|r| < 1), \qquad e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!}
\]

![Convergencia de series parciales hacia su suma exacta](/content/figures/matematicas/exponencial-logaritmo.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Suma exacta de una serie geométrica

Evalúa \(\sum_{n=0}^{\infty} 3\left(\frac{1}{2}\right)^n\).

\[
\begin{aligned}
a = 3,\; r = \frac{1}{2} < 1 \implies S = \frac{3}{1 - 1/2} = 6
\end{aligned}
\]

#### Ejemplo 2: Deducción de Euler vía series de Maclaurin

Sustituye \(x = j\theta\) en la serie de \(e^x\).

\[
\begin{aligned}
e^{j\theta} &= \left(1 - \frac{\theta^2}{2!} + \frac{\theta^4}{4!} - \cdots\right) + j\left(\theta - \frac{\theta^3}{3!} + \frac{\theta^5}{5!} - \cdots\right) = \cos\theta + j\sin\theta
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\sum_{n=0}^{\infty} \left(\frac{1}{3}\right)^n\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{1}{1 - 1/3} = \frac{3}{2}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Converge \(\sum_{n=0}^{\infty} (1.2)^n\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{No, porque } |r| = 1.2 \ge 1
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Expresa \(\frac{1}{1 + x^2}\) como serie geométrica para \(|x| < 1\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\sum_{n=0}^{\infty} (-1)^n x^{2n} = 1 - x^2 + x^4 - x^6 + \cdots
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Aproxima \(\sin(0.2)\) con dos términos de Maclaurin (\(x - x^3/6\)).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
0.2 - \frac{0.008}{6} \approx 0.19867
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Usa el criterio del cociente para hallar el radio de convergencia de \(\sum \frac{x^n}{n!}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lim_{n\to\infty}\left|\frac{x^{n+1}/(n+1)!}{x^n/n!}\right| = \lim_{n\to\infty}\frac{|x|}{n+1} = 0 < 1 \implies R = \infty
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 11.2 y 11.10.
