# Módulo 9: Funciones trigonométricas, círculo unitario y senoides

**Vienes de:** [Matemáticas Base, módulo 8](/curso/matematicas-base/8) — ya dominas razones trigonométricas y radianes.
**Necesitas:** Radianes y Pitágoras ([Módulo 8](/curso/matematicas-base/8)).
**Al terminar podrás:**
- Definir \(\cos\theta\) y \(\operatorname{sen}\theta\) para cualquier ángulo mediante el círculo unitario.
- Leer amplitud, frecuencia angular, periodo y desfase de una senoide \(A\operatorname{sen}(\omega t + \phi)\).
- Demostrar identidades de suma de ángulos y combinar senoides de igual frecuencia (base de los fasores).

### Tema 1: Círculo unitario: seno y coseno de cualquier ángulo · Básico · 25 min

#### Idea intuitiva
Un punto sobre la circunferencia de radio \(r = 1\) centrada en el origen tiene coordenadas \((x, y) = (\cos\theta, \operatorname{sen}\theta)\). Así el seno y el coseno quedan definidos para ángulos negativos, mayores de \(90^\circ\) o mayores de \(360^\circ\). Por Pitágoras en el triángulo del radio \(1\), se cumple siempre la **identidad fundamental**:

\[
\boxed{\,\cos^2\theta + \operatorname{sen}^2\theta = 1\,}
\]

![Círculo unitario y desfase entre senoides](/content/figures/matematicas-base/m09-senoides-circulo.svg)

### Tema 2: Gráficas de seno y coseno y senoide general A sen(ωt + φ) · Básico · 35 min

#### Idea intuitiva
En corriente alterna y señales, el ángulo avanza con el tiempo: \(\theta = \omega t + \phi\). Para \(x(t) = A\operatorname{sen}(\omega t + \phi)\):
- **Amplitud** \(A\): valor pico de la onda.
- **Frecuencia angular** \(\omega\) (en \(\text{rad/s}\)): rapidez del giro. La onda completa una vuelta (\(2\pi\,\text{rad}\)) cuando \(\omega T = 2\pi\), de donde:

\[
\boxed{\,T = \frac{2\pi}{\omega}, \qquad f = \frac{1}{T} = \frac{\omega}{2\pi}, \qquad \omega = 2\pi f\,}
\]

- **Fase** \(\phi\): si \(\phi > 0\) la onda alcanza su pico antes (**adelanta**); si \(\phi < 0\) llega después (**atrasa**).

### Tema 3: Identidades fundamentales y suma de ángulos (demostradas) · Intermedio · 40 min

#### De dónde sale \(\cos(\alpha - \beta) = \cos\alpha\cos\beta + \operatorname{sen}\alpha\operatorname{sen}\beta\)
Toma dos puntos en el círculo unitario: \(P_1(\cos\alpha, \operatorname{sen}\alpha)\) y \(P_2(\cos\beta, \operatorname{sen}\beta)\). El ángulo entre los vectores \(OP_1\) y \(OP_2\) es \(\alpha - \beta\). Calculamos la distancia al cuadrado \(d^2\) entre \(P_1\) y \(P_2\) de dos formas: por coordenadas y por la **ley de cosenos** ([Módulo 8](/curso/matematicas-base/8)) con lados \(1\) y \(1\):

\[
\begin{aligned}
d^2 &= (\cos\alpha - \cos\beta)^2 + (\operatorname{sen}\alpha - \operatorname{sen}\beta)^2 = 2 - 2(\cos\alpha\cos\beta + \operatorname{sen}\alpha\operatorname{sen}\beta) \\
d^2 &= 1^2 + 1^2 - 2(1)(1)\cos(\alpha - \beta) = 2 - 2\cos(\alpha - \beta)
\end{aligned}
\]

Igualando ambas expresiones y simplificando el \(2\) y el \(-2\):

\[
\boxed{\,\cos(\alpha - \beta) = \cos\alpha\cos\beta + \operatorname{sen}\alpha\operatorname{sen}\beta\,}
\]

Cambiando \(\beta \to -\beta\) (y usando \(\cos(-\beta)=\cos\beta\), \(\operatorname{sen}(-\beta)=-\operatorname{sen}\beta\)) se obtiene al instante \(\cos(\alpha + \beta)\); y usando \(\operatorname{sen}\theta = \cos(90^\circ - \theta)\) se deducen \(\operatorname{sen}(\alpha \pm \beta)\) y las identidades de **ángulo doble**:

\[
\operatorname{sen}(2\theta) = 2\operatorname{sen}\theta\cos\theta, \qquad \cos(2\theta) = \cos^2\theta - \operatorname{sen}^2\theta = 1 - 2\operatorname{sen}^2\theta = 2\cos^2\theta - 1
\]

Despejando \(\operatorname{sen}^2\theta\) y \(\cos^2\theta\) nace la identidad indispensable para potencia media en AC:

\[
\boxed{\,\operatorname{sen}^2\theta = \frac{1 - \cos(2\theta)}{2}, \qquad \cos^2\theta = \frac{1 + \cos(2\theta)}{2}\,}
\]

### Tema 4: Suma de senoides de igual frecuencia · Intermedio · 30 min

#### De dónde sale \(A\cos(\omega t) + B\operatorname{sen}(\omega t) = R\cos(\omega t - \phi)\)
Define \(R = \sqrt{A^2 + B^2}\) y el ángulo \(\phi\) tal que \(\cos\phi = A/R\) y \(\operatorname{sen}\phi = B/R\). Sustituyendo \(A = R\cos\phi\) y \(B = R\operatorname{sen}\phi\):

\[
\begin{aligned}
A\cos(\omega t) + B\operatorname{sen}(\omega t) &= R\bigl(\cos\omega t\cos\phi + \operatorname{sen}\omega t\operatorname{sen}\phi\bigr) \\
&= \boxed{\,R\cos(\omega t - \phi)\,} && \text{(identidad de \(\cos(\alpha-\beta)\))}
\end{aligned}
\]

#### Ejemplo resuelto 4.1: Combinar coseno y seno
Expresa \(v(t) = 3\cos(100t) + 4\operatorname{sen}(100t)\) como un solo coseno.

**Solución paso a paso:** \(R = \sqrt{3^2 + 4^2} = 5\); \(\phi = \arctan(4/3) \approx 53.13^\circ\). Luego \(v(t) = \mathbf{5\cos(100t - 53.13^\circ)}\).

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
| \(\cos^2\theta + \operatorname{sen}^2\theta = 1\) | Identidad pitagórica | Tema 1 |
| \(T = 2\pi/\omega = 1/f\) | Periodo y frecuencia | Tema 2 |
| \(\cos(\alpha \mp \beta) = \cos\alpha\cos\beta \pm \operatorname{sen}\alpha\operatorname{sen}\beta\) | Coseno de suma/resta | Tema 3 |

## Bibliografía
- Stewart, J. *Precálculo*, Cengage, Caps. 5 y 7.
