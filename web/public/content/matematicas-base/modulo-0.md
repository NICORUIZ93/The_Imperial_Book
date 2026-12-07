# Módulo 0: Números reales: signos, fracciones, potencias, raíces y notación científica

**Vienes de:** Inicio de la ruta **Ingeniería: De cero a Ogata** — no necesitas ningún conocimiento previo.
**Necesitas:** Saber sumar, restar, multiplicar y dividir números naturales.
**Al terminar podrás:**
- Operar enteros positivos y negativos aplicando la ley de los signos sin dudar.
- Simplificar, sumar, multiplicar y dividir fracciones mediante denominador común.
- Deducir y aplicar las leyes de los exponentes (incluidos exponentes negativos y fraccionarios).
- Convertir cantidades de ingeniería usando notación científica y prefijos SI (\(\text{k}, \text{M}, \text{m}, \mu, \text{n}, \text{p}\)).

### Tema 1: Enteros y ley de signos · Básico · 35 min

#### Idea intuitiva
En la recta real, el signo **\(+\)** indica desplazamiento hacia la derecha (ganancia, potencial positivo) y el signo **\(-\)** indica desplazamiento hacia la izquierda o inversión de sentido (pérdida, corriente en sentido opuesto). Restar un número equivale a sumar su opuesto: \(a - b = a + (-b)\).

![Ubicación de enteros y fracciones en la recta real](/content/figures/matematicas-base/m00-recta-numerica.svg)

#### De dónde sale la ley de signos en el producto
¿Por qué multiplicar dos números negativos da positivo, \((-a)(-b) = +ab\)? No es una regla arbitraria: es la única forma de que la **propiedad distributiva** \(x(y + z) = xy + xz\) siga cumpliéndose para números negativos. Observa la deducción partiendo de \(b + (-b) = 0\):

\[
\begin{aligned}
(-a)\bigl[b + (-b)\bigr] &= (-a)\cdot 0 = 0 && \text{(todo número por 0 da 0)} \\
(-a)b + (-a)(-b) &= 0 && \text{(propiedad distributiva)} \\
-(ab) + (-a)(-b) &= 0 && \text{(sumar un negativo \(b\) veces da \(-ab\))} \\
(-a)(-b) &= +ab && \text{(sumamos \(ab\) a ambos lados)}
\end{aligned}
\]

\[
\boxed{\,(+)(+) = +, \quad (+)(-) = -, \quad (-)(+) = -, \quad (-)(-) = +\,}
\]

#### Ejemplo resuelto 1.1: Jerarquía de operaciones con signos
Evalúa \(E = -3^2 + (-3)^2 - 2\bigl[5 - 4(2 - 6)\bigr]\).

**Planteamiento:** La potencia tiene prioridad sobre el signo unario: \(-3^2 = -(3^2) = -9\), mientras que \((-3)^2 = (-3)(-3) = +9\). En los paréntesis se resuelve siempre de adentro hacia afuera.

**Solución paso a paso:**

\[
\begin{aligned}
E &= -9 + 9 - 2\bigl[5 - 4(-4)\bigr] && \text{(evaluamos potencias y paréntesis interno \(2-6=-4\))} \\
  &= 0 - 2\bigl[5 + 16\bigr] && \text{(producto \((-4)(-4)=+16\))} \\
  &= -2(21) = \mathbf{-42} && \text{(multiplicación final)}
\end{aligned}
\]

**Comprobación:** En el corchete, \(5 - 4(-4) = 5 - (-16) = 21\); multiplicado por \(-2\) da \(-42\).

#### Errores frecuentes
- Confundir \(-3^2 = -9\) con \((-3)^2 = 9\).
- Sumar o restar antes de multiplicar (violar la jerarquía de operaciones).

### Tema 2: Fracciones: simplificar, sumar, multiplicar y dividir · Básico · 40 min

#### Idea intuitiva
Una fracción \(\dfrac{a}{b}\) (con \(b \neq 0\)) representa dividir una unidad en \(b\) partes iguales y tomar \(a\) de ellas. Si multiplicas numerador y denominador por el mismo número distinto de cero, obtienes una fracción equivalente que representa exactamente la misma cantidad: \(\dfrac{a}{b} = \dfrac{a\cdot k}{b\cdot k}\).

#### De dónde salen las reglas de suma y división
No podemos sumar directamente tercios con cuartos porque las porciones tienen distinto tamaño; al buscar un **denominador común** \(bd\), ambas fracciones quedan expresadas en porciones del mismo tamaño:

\[
\begin{aligned}
\frac{a}{b} + \frac{c}{d} &= \frac{a\cdot d}{b\cdot d} + \frac{c\cdot b}{d\cdot b} = \frac{ad + bc}{bd} && \text{(llevamos ambas al mismo denominador)}
\end{aligned}
\]

Para dividir \(\dfrac{a}{b} \div \dfrac{c}{d}\), preguntamos qué número multiplicado por \(\dfrac{c}{d}\) da \(\dfrac{a}{b}\): multiplicar por el recíproco \(\dfrac{d}{c}\) cancela al divisor porque \(\dfrac{c}{d}\cdot\dfrac{d}{c} = 1\):

\[
\boxed{\,\frac{a}{b} \pm \frac{c}{d} = \frac{ad \pm bc}{bd}, \qquad \frac{a}{b} \cdot \frac{c}{d} = \frac{ac}{bd}, \qquad \frac{a}{b} \div \frac{c}{d} = \frac{ad}{bc}\,}
\]

#### Ejemplo resuelto 2.1: Fracción compuesta (como en resistencias en paralelo)
Calcula \(R = \dfrac{1}{\dfrac{1}{6} + \dfrac{1}{12} - \dfrac{1}{24}}\).

**Planteamiento:** Simplificamos primero el denominador usando el mínimo común múltiplo de \(6, 12, 24\), que es \(24\), y luego invertimos el resultado.

**Solución paso a paso:**

\[
\begin{aligned}
\frac{1}{6} + \frac{1}{12} - \frac{1}{24} &= \frac{4}{24} + \frac{2}{24} - \frac{1}{24} = \frac{5}{24} && \text{(denominador común 24)} \\
R &= \frac{1}{5/24} = 1 \cdot \frac{24}{5} = \mathbf{\frac{24}{5} = 4.8} && \text{(dividir 1 entre \(a/b\) invierte la fracción)}
\end{aligned}
\]

**Comprobación:** \(\frac{5}{24} \cdot \frac{24}{5} = 1\).

#### Errores frecuentes
- Sumar numeradores y denominadores por separado: \(\frac{1}{2} + \frac{1}{3} \neq \frac{2}{5}\).
- Cancelar sumandos en lugar de factores: \(\frac{x+2}{2} \neq x+1\).

### Tema 3: Potencias y raíces: leyes de los exponentes deducidas · Básico · 40 min

#### Idea intuitiva
Una potencia \(a^n\) (para \(n\) entero positivo) abrevia multiplicar la base \(a\) por sí misma \(n\) veces: \(a^n = \underbrace{a \cdot a \cdots a}_{n\text{ veces}}\).

#### De dónde salen todas las leyes de exponentes
De contar factores directamente se deduce el producto y el cociente (para \(a \neq 0\)):

\[
\begin{aligned}
a^m \cdot a^n &= \underbrace{(a\cdots a)}_{m} \cdot \underbrace{(a\cdots a)}_{n} = a^{m+n} && \text{(se suman los factores)} \\
\frac{a^m}{a^n} &= a^{m-n} && \text{(se cancelan \(n\) factores comunes)} \\
(a^m)^n &= \underbrace{a^m \cdot a^m \cdots a^m}_{n\text{ veces}} = a^{mn} && \text{(\(n\) bloques de \(m\) factores)}
\end{aligned}
\]

Ahora, **¿por qué \(a^0 = 1\) y \(a^{-n} = \frac{1}{a^n}\)?** Aplicando la regla del cociente \(a^m / a^n = a^{m-n}\) cuando \(m = n\) y cuando \(m = 0\):

\[
\begin{aligned}
1 = \frac{a^m}{a^m} = a^{m-m} = a^0 \quad &\Longrightarrow \quad \boxed{\,a^0 = 1 \quad (a \neq 0)\,} \\
a^{-n} = a^{0-n} = \frac{a^0}{a^n} = \frac{1}{a^n} \quad &\Longrightarrow \quad \boxed{\,a^{-n} = \frac{1}{a^n}\,}
\end{aligned}
\]

Y **¿por qué una raíz es un exponente fraccionario \(a^{1/n} = \sqrt[n]{a}\)?** Porque al elevar \(a^{1/n}\) a la potencia \(n\) debe recuperarse \(a\): \((a^{1/n})^n = a^{n/n} = a^1 = a\), que es exactamente la definición de raíz \(n\)-ésima. En general: \(a^{m/n} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m\).

#### Ejemplo resuelto 3.1: Simplificación con exponentes negativos y fraccionarios
Simplifica \(M = \dfrac{(2 x^{-3} y^{1/2})^2}{4 x^{-4} y^{-1}}\) dejando solo exponentes positivos.

**Planteamiento:** Aplicamos potencia de un producto en el numerador y luego restamos exponentes de bases iguales.

**Solución paso a paso:**

\[
\begin{aligned}
M &= \frac{2^2 \cdot x^{-6} \cdot y^{1}}{4 x^{-4} y^{-1}} && \text{(distribuimos el exponente 2)} \\
  &= \frac{4}{4} \cdot x^{-6 - (-4)} \cdot y^{1 - (-1)} && \text{(cociente de potencias de igual base)} \\
  &= 1 \cdot x^{-2} \cdot y^{2} = \mathbf{\frac{y^2}{x^2}} && \text{(\(x^{-2} = 1/x^2\))}
\end{aligned}
\]

**Comprobación:** Para \(x = 2, y = 3\): numerador \((2 \cdot 2^{-3} \cdot \sqrt{3})^2 = (\frac{\sqrt{3}}{4})^2 = \frac{3}{16}\); denominador \(4 \cdot 2^{-4} \cdot 3^{-1} = \frac{4}{48} = \frac{1}{12}\); cociente \(\frac{3/16}{1/12} = \frac{36}{16} = \frac{9}{4} = \frac{3^2}{2^2}\).

#### Errores frecuentes
- Pensar que \(2^{-3} = -8\); en realidad \(2^{-3} = \frac{1}{8}\).
- Distribuir potencias sobre sumas: \((a + b)^2 \neq a^2 + b^2\).

### Tema 4: Notación científica y prefijos SI (k, M, m, µ, n, p) · Básico · 30 min

#### Idea intuitiva
En circuitos e ingeniería manejamos corrientes de milésimas de amperio y resistencias de millones de ohmios. Escribir \(0.0000047\,\text{F}\) invita a cometer errores al contar ceros; la **notación científica** expresa todo número como \(m \times 10^k\) con \(1 \le \lvert m \rvert < 10\), y los **prefijos SI** dan nombre a cada múltiplo de \(10^3\).

| Prefijo | Símbolo | Potencia | Ejemplo eléctrico |
|---|---|---|---|
| Mega | \(\text{M}\) | \(10^6\) | \(2.2\,\text{M}\Omega = 2.2 \times 10^6\,\Omega\) |
| Kilo | \(\text{k}\) | \(10^3\) | \(4.7\,\text{k}\Omega = 4.7 \times 10^3\,\Omega\) |
| Mili | \(\text{m}\) | \(10^{-3}\) | \(15\,\text{mA} = 15 \times 10^{-3}\,\text{A}\) |
| Micro | \(\mu\) | \(10^{-6}\) | \(10\,\mu\text{F} = 10 \times 10^{-6}\,\text{F}\) |
| Nano | \(\text{n}\) | \(10^{-9}\) | \(100\,\text{nF} = 100 \times 10^{-9}\,\text{F}\) |
| Pico | \(\text{p}\) | \(10^{-12}\) | \(22\,\text{pF} = 22 \times 10^{-12}\,\text{F}\) |

#### Ejemplo resuelto 4.1: Conversión rápida de prefijos en una operación
Calcula \(V = I \cdot R\) si \(I = 2.5\,\text{mA}\) y \(R = 4.7\,\text{k}\Omega\), y calcula \(\tau = R \cdot C\) con \(R = 10\,\text{k}\Omega\) y \(C = 220\,\mu\text{F}\).

**Planteamiento:** Convertimos cada prefijo a su potencia de 10 usando la ley \(10^m \cdot 10^n = 10^{m+n}\).

**Solución paso a paso:**

\[
\begin{aligned}
V &= (2.5 \times 10^{-3}\,\text{A})(4.7 \times 10^3\,\Omega) = (2.5 \cdot 4.7) \times 10^{-3+3}\,\text{V} = \mathbf{11.75\,\text{V}} \\
\tau &= (10 \times 10^3\,\Omega)(220 \times 10^{-6}\,\text{F}) = 2200 \times 10^{-3}\,\text{s} = \mathbf{2.2\,\text{s}}
\end{aligned}
\]

**Comprobación:** \(\text{mA} \times \text{k}\Omega = 10^{-3} \cdot 10^3 = 10^0 = 1\), por lo que miliamperios por kiloohmios da directamente **voltios**.

#### Errores frecuentes
- Confundir \(\text{m}\) (mili, \(10^{-3}\)) con \(\text{M}\) (mega, \(10^6\)).
- Olvidar sumar el exponente cuando el número \(2200 \times 10^{-3}\) se ajusta a \(2.2\).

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
| \((-a)(-b) = +ab\) | Producto de dos negativos | Tema 1 |
| \(a^m \cdot a^n = a^{m+n},\; a^{-n} = 1/a^n\) | Leyes de los exponentes | Tema 3 |
| \(a^{m/n} = \sqrt[n]{a^m}\) | Raíz como exponente racional | Tema 3 |

## Bibliografía
- Sullivan, M. *Álgebra y Trigonometría*, Pearson, Cap. R (Repaso de números reales y exponentes).
- Baldor, A. *Álgebra*, Patria, Caps. I–IV.
