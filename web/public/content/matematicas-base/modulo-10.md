# Módulo 10: Números complejos: forma rectangular, polar y fórmula de Euler

**Vienes de:** [Matemáticas Base, módulo 9](/curso/matematicas-base/9) — ya dominas senoides y suma de ángulos.
**Necesitas:** Unidad imaginaria \(j\) ([Módulo 5](/curso/matematicas-base/5)) y trigonometría ([Módulo 9](/curso/matematicas-base/9)).
**Al terminar podrás:**
- Representar números complejos en el plano de Argand (rectangular y polar).
- Convertir sin errores de cuadrante entre forma rectangular \(a + jb\) y polar \(r\angle\theta\).
- Comprender por qué \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\) (Euler) y operar multiplicaciones, divisiones y potencias al instante.

### Tema 1: El número j y el plano complejo · Básico · 25 min

#### Idea intuitiva
Un número complejo \(z = a + jb\) tiene parte real \(a = \operatorname{Re}(z)\) y parte imaginaria \(b = \operatorname{Im}(z)\). En lugar de vivir en una recta, vive como un punto (o vector) en el **plano complejo**. Su **conjugado** es \(z^* = a - jb\) (reflejado respecto al eje real).

![Plano complejo: z = 3 + j4](/content/figures/matematicas-base/m10-plano-complejo.svg)

### Tema 2: Operaciones en forma rectangular y conjugado · Básico · 30 min

#### Idea intuitiva
En forma rectangular se suma y se resta componente a componente, y se multiplica usando la distributiva con \(j^2 = -1\). Para **dividir**, multiplicamos numerador y denominador por el **conjugado** del denominador porque \((c + jd)(c - jd) = c^2 - j^2 d^2 = c^2 + d^2\) es siempre un número **real** positivo.

### Tema 3: Forma polar: módulo y ángulo (cuidado con el cuadrante) · Intermedio · 35 min

#### Idea intuitiva y conversión
Por Pitágoras y trigonometría sobre el plano complejo:

\[
\boxed{\,a = r\cos\theta, \quad b = r\operatorname{sen}\theta, \qquad r = \lvert z\rvert = \sqrt{a^2 + b^2}, \quad \tan\theta = \frac{b}{a}\,}
\]

**¡Cuidado con el cuadrante!** Una calculadora con \(\arctan(b/a)\) solo devuelve ángulos entre \(-90^\circ\) y \(+90^\circ\) (cuadrantes I y IV). Si \(a < 0\) (cuadrantes II o III), debes **sumar \(180^\circ\)** (o restar \(180^\circ\)). Por ejemplo, para \(z = -3 + j3\) (cuadrante II), \(\arctan(3/(-3)) = -45^\circ\), pero el ángulo real es \(-45^\circ + 180^\circ = \mathbf{135^\circ}\).

### Tema 4: Fórmula de Euler e^(jθ) y forma exponencial · Intermedio · 35 min

#### De dónde sale \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\)
Observa qué ocurre al multiplicar cualquier vector \(z = a + jb\) por \(j\):

\[
j(a + jb) = ja + j^2 b = -b + ja
\]

El producto punto es \((a, b) \cdot (-b, a) = 0\): **multiplicar por \(j\) gira exactamente \(+90^\circ\)** en sentido antihorario sin cambiar el módulo.

![Multiplicar por j gira el vector +90 grados](/content/figures/matematicas-base/m10-rotacion-j.svg)

Si ahora multiplicamos dos números unitarios \((\cos\alpha + j\operatorname{sen}\alpha)(\cos\beta + j\operatorname{sen}\beta)\) y aplicamos las identidades de suma de ángulos del [Módulo 9](/curso/matematicas-base/9):

\[
\begin{aligned}
(\cos\alpha + j\operatorname{sen}\alpha)(\cos\beta + j\operatorname{sen}\beta) &= (\cos\alpha\cos\beta - \operatorname{sen}\alpha\operatorname{sen}\beta) + j(\operatorname{sen}\alpha\cos\beta + \cos\alpha\operatorname{sen}\beta) \\
&= \cos(\alpha + \beta) + j\operatorname{sen}(\alpha + \beta)
\end{aligned}
\]

¡Los ángulos se **suman** al multiplicar, igual que los exponentes en \(e^{j\alpha} \cdot e^{j\beta} = e^{j(\alpha + \beta)}\)! (La demostración formal con series de potencias la verás en [Cálculo, módulo 10](/curso/calculo/10).) Así nace la **fórmula de Euler**:

\[
\boxed{\,e^{j\theta} = \cos\theta + j\operatorname{sen}\theta, \qquad z = r\,e^{j\theta} = r\angle\theta\,}
\]

### Tema 5: Multiplicación, división, potencias y raíces en forma polar · Intermedio · 30 min

De la forma exponencial \(z_1 = r_1 e^{j\theta_1}\) y \(z_2 = r_2 e^{j\theta_2}\) salen de inmediato las reglas de oro de los fasores:

\[
\boxed{\,z_1 \cdot z_2 = (r_1 r_2)\angle(\theta_1 + \theta_2), \qquad \frac{z_1}{z_2} = \left(\frac{r_1}{r_2}\right)\angle(\theta_1 - \theta_2), \qquad z^n = r^n \angle(n\theta)\,}
\]

#### Ejemplo resuelto 5.1: Impedancia combinada en polar y rectangular
Calcula \(Z = \dfrac{(3 + j4)(2 - j1)}{1 + j1}\).

**Solución paso a paso:**
1. Pasamos a polar: \(3+j4 = 5\angle 53.13^\circ\); \(2-j1 = \sqrt{5}\angle -26.57^\circ\); \(1+j1 = \sqrt{2}\angle 45^\circ\).
2. Operamos módulos y ángulos:

\[
\lvert Z\rvert = \frac{5\sqrt{5}}{\sqrt{2}} \approx 7.906, \qquad \theta_Z = 53.13^\circ + (-26.57^\circ) - 45^\circ = -18.43^\circ
\]

**Comprobación rectangular:** Numerador \((3+j4)(2-j) = 6 - j3 + j8 + 4 = 10 + j5\). Dividiendo entre \(1+j\): \(\frac{(10+j5)(1-j)}{2} = \frac{15 - j5}{2} = 7.5 - j2.5\). Su módulo es \(\sqrt{7.5^2 + 2.5^2} = \sqrt{62.5} \approx 7.906\) y ángulo \(\arctan(-2.5/7.5) = -18.43^\circ\).

### Tema 6: Ejercicios propuestos · Aplicación · 60 min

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
| \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\) | Fórmula de Euler | Tema 4 |
| \(z_1 z_2 = r_1 r_2\angle(\theta_1 + \theta_2)\) | Producto en polar | Tema 5 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, Apéndice B (Números complejos).
