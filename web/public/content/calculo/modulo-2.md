# Módulo 2: Límites, indeterminaciones 0/0 y continuidad

Resolverás límites algebraicos, trigonométricos y al infinito, incluyendo el problema real \(\lim_{x\to 1}\frac{\sin(x-1)}{2x^2-7x+5}\).

### Tema 1: Teoría puntual y representación visual

El límite \(\lim_{x\to a} f(x) = L\) existe si y solo si los límites laterales por izquierda y derecha coinciden. Ante indeterminaciones \(\frac{0}{0}\), factoriza, racionaliza o aplica el límite fundamental trigonométrico \(\lim_{u\to 0}\frac{\sin u}{u} = 1\). Una función es **continua** en \(a\) si \(\lim_{x\to a} f(x) = f(a)\).

\[
\lim_{u \to 0} \frac{\sin u}{u} = 1, \qquad \lim_{x \to \infty} \frac{a_n x^n + \cdots}{b_n x^n + \cdots} = \frac{a_n}{b_n}
\]

![Límite como aproximación a un punto en la curva](/content/figures/matematicas/derivada-e-integral.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Problema real — Límite trigonométrico con factorización

Evalúa el límite mostrado en la imagen: \(\displaystyle \lim_{x \to 1} \frac{\sin(x - 1)}{2x^2 - 7x + 5}\).

![Problema real — Límite trigonométrico con factorización](/content/figures/parciales/limite-y-motor-trifasico.png)

\[
\begin{aligned}
\text{1) Evaluando en } x = 1: \quad \frac{\sin(0)}{2 - 7 + 5} &= \frac{0}{0} \;(\text{indeterminación}) \\
\text{2) Factorizamos el denominador: } 2x^2 - 7x + 5 &= (2x - 5)(x - 1) \\
\lim_{x \to 1} \frac{\sin(x - 1)}{(2x - 5)(x - 1)} &= \left(\lim_{x \to 1} \frac{\sin(x - 1)}{x - 1}\right)\cdot\left(\lim_{x \to 1} \frac{1}{2x - 5}\right) \\
&= 1 \cdot \frac{1}{2(1) - 5} = \mathbf{-\frac{1}{3}}
\end{aligned}
\]

#### Ejemplo 2: Racionalización de indeterminación \(0/0\)

Calcula \(\lim_{x\to 4} \frac{\sqrt{x} - 2}{x - 4}\).

\[
\begin{aligned}
\lim_{x\to 4}\frac{\sqrt{x}-2}{(\sqrt{x}-2)(\sqrt{x}+2)} &= \lim_{x\to 4}\frac{1}{\sqrt{x}+2} = \frac{1}{4}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)

Evalúa \(\lim_{x\to 2} \frac{x^2 - 4}{x - 2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lim_{x\to 2}(x + 2) = 4
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Evalúa \(\lim_{x\to 0} \frac{\sin(5x)}{x}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
5\lim_{x\to 0}\frac{\sin(5x)}{5x} = 5
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Calcula \(\lim_{x\to\infty} \frac{3x^2 + 5x}{6x^2 - 1}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\frac{3}{6} = \frac{1}{2}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Calcula \(\lim_{x\to 0} \frac{1 - \cos x}{x^2}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\lim_{x\to 0}\frac{\sin^2 x}{x^2(1+\cos x)} = \frac{1}{2}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Halla el valor de \(k\) que hace continua en \(x = 3\) a \(f(x) = \begin{cases} \frac{x^2 - 9}{x - 3} & x \neq 3 \\ k & x = 3 \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
k = \lim_{x\to 3}(x+3) = 6
\end{aligned}
\]

</details>

**Referencia de estudio:** Stewart, *Cálculo de una Variable* (7ª ed.), Cap. 2.2–2.6.
