# Módulo 4: Sistemas de ecuaciones lineales 2×2 y 3×3

**Vienes de:** [Matemáticas Base, módulo 3](/curso/matematicas-base/3) — ya resuelves ecuaciones de una incógnita.
**Necesitas:** Operaciones con fracciones y despejes.
**Al terminar podrás:**
- Interpretar un sistema 2×2 como la intersección de dos rectas en el plano.
- Resolver sistemas 2×2 por sustitución, igualación y eliminación sin errores aritméticos.
- Resolver sistemas 3×3 por eliminación ordenada (exactamente como en análisis nodal y de mallas).

### Tema 1: Interpretación gráfica: rectas que se cortan, paralelas o coincidentes · Básico · 25 min

#### Idea intuitiva
Una ecuación lineal \(ax + by = c\) representa una recta en el plano. Resolver un sistema de dos ecuaciones significa encontrar el punto \((x, y)\) que pertenece a **ambas rectas** al mismo tiempo: si se cortan hay solución única; si son paralelas distintas no hay solución; si son la misma recta hay infinitas soluciones.

![Solución de un sistema 2x2 como intersección de dos rectas](/content/figures/matematicas-base/m04-sistema-2x2.svg)

### Tema 2: Sustitución e igualación · Básico · 30 min

#### Idea intuitiva
**Sustitución** consiste en despejar una variable en una ecuación y reemplazarla en la otra, reduciendo el problema a una ecuación de una incógnita (Tema 3 del módulo anterior). **Igualación** despeja la misma variable en ambas ecuaciones e iguala sus expresiones.

#### Ejemplo resuelto 2.1: Sistema 2×2 por sustitución
Resuelve \(\begin{cases} 2x + y = 7 \\ x - y = -1 \end{cases}\) (el sistema de la figura anterior).

**Solución paso a paso:**

1. De la segunda ecuación despejamos \(x = y - 1\).
2. Sustituimos en la primera:

\[
\begin{aligned}
2(y - 1) + y &= 7 \\
3y - 2 &= 7 \implies 3y = 9 \implies \mathbf{y = 3} \\
x &= 3 - 1 = \mathbf{2}
\end{aligned}
\]

**Comprobación:** \(2(2) + 3 = 7\) y \(2 - 3 = -1\).

### Tema 3: Eliminación (reducción) paso a paso · Básico · 35 min

#### Idea intuitiva
Si multiplicamos una ecuación por un número distinto de cero, sigue diciendo lo mismo. Si luego **sumamos** dos igualdades verdaderas miembro a miembro, obtenemos otra igualdad verdadera. Eligiendo multiplicadores adecuados, hacemos que una incógnita tenga coeficientes opuestos y desaparezca al sumar.

#### Ejemplo resuelto 3.1: Sistema tipo ecuaciones de mallas
Resuelve el sistema:

\[
\begin{cases}
5 I_1 - 2 I_2 = 12 \\
-2 I_1 + 6 I_2 = 4
\end{cases}
\]

**Planteamiento:** Para eliminar \(I_1\), multiplicamos la ecuación (1) por \(2\) y la ecuación (2) por \(5\), logrando \(+10 I_1\) y \(-10 I_1\).

**Solución paso a paso:**

\[
\begin{aligned}
10 I_1 - 4 I_2 &= 24 && \text{(ec. 1 × 2)} \\
-10 I_1 + 30 I_2 &= 20 && \text{(ec. 2 × 5)} \\
\hline
26 I_2 &= 44 && \text{(sumamos ambas ecuaciones)} \\
I_2 &= \frac{44}{26} = \mathbf{\frac{22}{13} \approx 1.692}
\end{aligned}
\]

Sustituimos \(I_2 = \frac{22}{13}\) en la segunda ecuación:

\[
-2 I_1 + 6\left(\frac{22}{13}\right) = 4 \implies -2 I_1 = \frac{52 - 132}{13} = -\frac{80}{13} \implies \mathbf{I_1 = \frac{40}{13} \approx 3.077}
\]

**Comprobación:** \(5\left(\frac{40}{13}\right) - 2\left(\frac{22}{13}\right) = \frac{200 - 44}{13} = \frac{156}{13} = 12\).

### Tema 4: Sistemas 3×3 por eliminación · Intermedio · 40 min

#### Idea intuitiva
El plan es idéntico al 2×2 pero en dos etapas: primero elige **una** incógnita y elimínala usando dos parejas distintas de ecuaciones para obtener un sistema 2×2; luego resuelve ese 2×2 y sustituye hacia atrás.

#### Ejemplo resuelto 4.1: Sistema 3×3 de análisis nodal
Resuelve:

\[
\begin{cases}
3V_1 - V_2 - V_3 = 10 \quad &(1) \\
-V_1 + 4V_2 - 2V_3 = 0 \quad &(2) \\
-V_1 - 2V_2 + 5V_3 = 0 \quad &(3)
\end{cases}
\]

**Solución paso a paso:**

1. Eliminamos \(V_1\) sumando \((1) + 3\cdot(2)\) y restando \((2) - (3)\):

\[
\begin{aligned}
(1) + 3(2): \quad 11 V_2 - 7 V_3 &= 10 \quad &(4) \\
(2) - (3): \quad 6 V_2 - 7 V_3 &= 0 \quad &(5)
\end{aligned}
\]

2. Restamos \((4) - (5)\) para eliminar \(V_3\) directamente:

\[
5 V_2 = 10 \implies \mathbf{V_2 = 2}
\]

3. De \((5)\): \(7 V_3 = 6(2) = 12 \implies \mathbf{V_3 = \frac{12}{7} \approx 1.714}\).
4. De \((2)\): \(V_1 = 4V_2 - 2V_3 = 8 - \frac{24}{7} = \mathbf{\frac{32}{7} \approx 4.571}\).

**Comprobación:** En \((1)\): \(3(\frac{32}{7}) - 2 - \frac{12}{7} = \frac{96 - 14 - 12}{7} = \frac{70}{7} = 10\).

#### Errores frecuentes
- Eliminar una incógnita distinta en cada pareja de ecuaciones (así nunca reduces de 3×3 a 2×2).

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

| Método | Cuándo conviene | Dónde se dedujo |
|---|---|---|
| Sustitución | Una variable tiene coeficiente \(1\) o \(-1\) | Tema 2 |
| Eliminación | Coeficientes generales o sistemas \(3\times 3\) | Tema 3–4 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. 12.1.
