# Módulo 8: Trigonometría: ángulos, radianes y triángulos

**Vienes de:** [Matemáticas Base, módulo 7](/curso/matematicas-base/7) — ya dominas exponenciales, logaritmos y dB.
**Necesitas:** Ecuaciones lineales y cuadráticas.
**Al terminar podrás:**
- Convertir entre grados y radianes sabiendo de dónde sale \(\pi\,\text{rad} = 180^\circ\).
- Demostrar el Teorema de Pitágoras geométricamente y usar las razones trigonométricas.
- Deducir y aplicar la ley de senos y la ley de cosenos en triángulos oblicuángulos.

### Tema 1: Ángulos en grados y radianes: de dónde sale π rad = 180° · Básico · 25 min

#### De dónde sale el radián
Un ángulo en **radianes** mide cuántas veces cabe el radio \(r\) sobre el arco \(s\) que subtiende el ángulo: \(\theta = \frac{s}{r}\). Como la longitud total de una circunferencia es \(2\pi r\), una vuelta completa (\(360^\circ\)) mide \(\frac{2\pi r}{r} = 2\pi\,\text{rad}\). Dividiendo entre 2:

\[
\boxed{\,\pi\,\text{rad} = 180^\circ \implies \theta_{\text{rad}} = \theta^\circ \cdot \frac{\pi}{180^\circ}, \qquad 1\,\text{rad} \approx 57.296^\circ\,}
\]

### Tema 2: Razones trigonométricas en el triángulo rectángulo · Básico · 30 min

#### Idea intuitiva
Dos triángulos rectángulos que comparten el mismo ángulo agudo \(\theta\) son semejantes; por eso las razones entre sus lados solo dependen de \(\theta\) y no del tamaño del triángulo:

\[
\boxed{\,\operatorname{sen}\theta = \frac{\text{cateto opuesto}}{\text{hipotenusa}}, \qquad \cos\theta = \frac{\text{cateto adyacente}}{\text{hipotenusa}}, \qquad \tan\theta = \frac{\text{opuesto}}{\text{adyacente}} = \frac{\operatorname{sen}\theta}{\cos\theta}\,}
\]

### Tema 3: Teorema de Pitágoras demostrado · Básico · 30 min

#### Demostración geométrica de \(a^2 + b^2 = c^2\)
En el cuadrado grande de lado \(a + b\) (figura derecha), colocamos cuatro copias del triángulo rectángulo de catetos \(a, b\) e hipotenusa \(c\). El área total del cuadrado grande se puede calcular de dos formas: como \((a+b)^2\), o como la suma del cuadrado inclinado interior \(c^2\) más los cuatro triángulos de área \(\frac{1}{2}ab\):

![Triángulo rectángulo 3-4-5 y demostración visual de Pitágoras](/content/figures/matematicas-base/m08-triangulos.svg)

\[
\begin{aligned}
(a + b)^2 &= c^2 + 4\left(\frac{1}{2} ab\right) \\
a^2 + 2ab + b^2 &= c^2 + 2ab && \text{(restamos \(2ab\) a ambos lados)} \\
\end{aligned}
\]

\[
\boxed{\,a^2 + b^2 = c^2\,}
\]

### Tema 4: Ley de senos y ley de cosenos · Intermedio · 35 min

#### De dónde sale la ley de cosenos
Coloca el triángulo con vértice \(C\) en el origen y el lado \(a\) sobre el eje \(x\), de modo que el vértice \(B\) está en \((a, 0)\) y el vértice \(A\) está en \((b\cos C, b\operatorname{sen} C)\). La distancia al cuadrado entre \(A\) y \(B\) (el lado \(c^2\)) por Pitágoras vale:

\[
\begin{aligned}
c^2 &= (b\cos C - a)^2 + (b\operatorname{sen} C - 0)^2 \\
    &= b^2(\cos^2 C + \operatorname{sen}^2 C) - 2ab\cos C + a^2 \\
\end{aligned}
\]

Como \(\cos^2 C + \operatorname{sen}^2 C = 1\) (por Pitágoras sobre el triángulo de hipotenusa 1), resulta:

\[
\boxed{\,c^2 = a^2 + b^2 - 2ab\cos C, \qquad \frac{a}{\operatorname{sen} A} = \frac{b}{\operatorname{sen} B} = \frac{c}{\operatorname{sen} C}\,}
\]

#### Ejemplo resuelto 4.1: Suma de dos fuerzas / fasores por ley de cosenos
Dos lados de un triángulo miden \(a = 8\) y \(b = 5\) con un ángulo comprendido \(C = 60^\circ\). Halla el tercer lado \(c\).

**Solución paso a paso:**

\[
c = \sqrt{8^2 + 5^2 - 2(8)(5)\cos 60^\circ} = \sqrt{64 + 25 - 80(0.5)} = \sqrt{49} = \mathbf{7}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


#### Ejercicio {num} ({level})
{img_md}
{body}

<details>
<summary>Ver solución paso a paso</summary>

{sol}

</details>


## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\pi\,\text{rad} = 180^\circ\) | Equivalencia radián-grado | Tema 1 |
| \(a^2 + b^2 = c^2\) | Teorema de Pitágoras | Tema 3 |
| \(c^2 = a^2 + b^2 - 2ab\cos C\) | Ley de cosenos | Tema 4 |

## Bibliografía
- Stewart, J. *Precálculo*, Cengage, Caps. 5–6.
