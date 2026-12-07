# Módulo 5: Ecuaciones cuadráticas: completar el cuadrado y fórmula general

**Vienes de:** [Matemáticas Base, módulo 4](/curso/matematicas-base/4) — ya resuelves ecuaciones y sistemas lineales.
**Necesitas:** Productos notables ([Módulo 1](/curso/matematicas-base/1)) y factorización ([Módulo 2](/curso/matematicas-base/2)).
**Al terminar podrás:**
- Resolver ecuaciones cuadráticas por factorización usando la propiedad del producto cero.
- Completar el cuadrado geométrica y algebraicamente.
- Deducir la fórmula general desde cero y clasificar raíces mediante el discriminante.
- Calcular raíces complejas conjugadas usando la unidad imaginaria \(j\) (base de los polos oscilatorios).

### Tema 1: Resolución por factorización · Básico · 25 min

#### Idea intuitiva
Un producto de dos números reales (o complejos) es cero **si y solo si** al menos uno de los factores es cero: \(A \cdot B = 0 \iff A = 0 \text{ o } B = 0\). Por eso igualamos la cuadrática a cero y factorizamos.

#### Ejemplo resuelto 1.1: Raíces por factorización
Resuelve \(2s^2 + 5s - 3 = 0\).

**Solución paso a paso:**

\[
\begin{aligned}
2s^2 + 6s - s - 3 &= 0 && \text{(buscamos producto \(-6\) y suma \(+5\))} \\
2s(s + 3) - 1(s + 3) &= 0 \\
(2s - 1)(s + 3) &= 0 \implies \mathbf{s_1 = \frac{1}{2}, \quad s_2 = -3}
\end{aligned}
\]

### Tema 2: Completar el cuadrado (con figura geométrica) · Básico · 35 min

#### Idea intuitiva y deducción
Considera \(x^2 + bx\). Geométricamente, es un cuadrado de área \(x^2\) al que se le pegan dos rectángulos de área \(\frac{b}{2} x\) por dos lados adyacentes. Para completar un cuadrado perfecto de lado \(x + \frac{b}{2}\), falta exactamente el cuadradito de la esquina de área \(\left(\frac{b}{2}\right)^2\):

![Completar el cuadrado: falta (b/2)² en la esquina](/content/figures/matematicas-base/m05-completar-cuadrado.svg)

\[
\boxed{\,x^2 + bx = \left(x + \frac{b}{2}\right)^2 - \left(\frac{b}{2}\right)^2\,}
\]

### Tema 3: Deducción de la fórmula general y el discriminante · Intermedio · 40 min

#### De dónde sale la fórmula general
Tomamos la ecuación general \(ax^2 + bx + c = 0\) (con \(a \neq 0\)) y completamos el cuadrado paso a paso:

\[
\begin{aligned}
x^2 + \frac{b}{a} x + \frac{c}{a} &= 0 && \text{(dividimos todo entre \(a\))} \\
\left(x + \frac{b}{2a}\right)^2 - \frac{b^2}{4a^2} + \frac{c}{a} &= 0 && \text{(completamos el cuadrado con \(\frac{b}{2a}\))} \\
\left(x + \frac{b}{2a}\right)^2 &= \frac{b^2 - 4ac}{4a^2} && \text{(despejamos el cuadrado con denominador \(4a^2\))} \\
x + \frac{b}{2a} &= \pm \frac{\sqrt{b^2 - 4ac}}{2a} && \text{(raíz cuadrada a ambos lados)} \\
\end{aligned}
\]

\[
\boxed{\,x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}\,}
\]

Al radicando \(\Delta = b^2 - 4ac\) lo llamamos **discriminante**:
- Si \(\Delta > 0\): dos raíces reales distintas.
- Si \(\Delta = 0\): una raíz real repetida \(x = -b/(2a)\).
- Si \(\Delta < 0\): dos raíces complejas conjugadas.

### Tema 4: Raíces complejas: cuando el discriminante es negativo · Intermedio · 35 min

#### Idea intuitiva
Ningún número real elevado al cuadrado da negativo. Para resolver ecuaciones como \(s^2 + 1 = 0\), definimos la **unidad imaginaria** \(j\) (en matemáticas suele escribirse \(i\); en ingeniería eléctrica y control usamos \(j\) para no confundirla con la corriente \(i\)) tal que:

\[
\boxed{\,j^2 = -1, \qquad \sqrt{-k} = j\sqrt{k} \quad (k > 0)\,}
\]

#### Ejemplo resuelto 4.1: Ecuación característica con raíces complejas
Resuelve \(s^2 + 2s + 5 = 0\) completando el cuadrado y con la fórmula general.

**Solución paso a paso:**

\[
\begin{aligned}
(s + 1)^2 - 1 + 5 &= 0 && \text{(completamos el cuadrado de \(s^2+2s\))} \\
(s + 1)^2 &= -4 \\
s + 1 &= \pm \sqrt{-4} = \pm j2 \implies \mathbf{s = -1 \pm j2}
\end{aligned}
\]

**Comprobación:** Con fórmula general: \(s = \frac{-2 \pm \sqrt{4 - 20}}{2} = \frac{-2 \pm \sqrt{-16}}{2} = -1 \pm j2\). Además, \((-1+j2)^2 + 2(-1+j2) + 5 = (1 - j4 - 4) - 2 + j4 + 5 = 0\).

#### Errores frecuentes
- Escribir \(\sqrt{-4} = -2\) en vez de \(j2\).
- Olvidar que \(j^2 = -1\) al comprobar la solución.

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
| \(x^2 + bx = (x+b/2)^2 - (b/2)^2\) | Completar el cuadrado | Tema 2 |
| \(x = \frac{-b \pm \sqrt{b^2 - 4ac}{2a}\) | Fórmula general cuadrática | Tema 3 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. 1.2–1.3.
