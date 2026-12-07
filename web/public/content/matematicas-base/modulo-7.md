# Módulo 7: Funciones exponenciales y logaritmos

**Vienes de:** [Matemáticas Base, módulo 6](/curso/matematicas-base/6) — ya manejas funciones inversas y gráficas.
**Necesitas:** Leyes de exponentes ([Módulo 0](/curso/matematicas-base/0)) y función inversa ([Módulo 6](/curso/matematicas-base/6)).
**Al terminar podrás:**
- Comprender el origen numérico del número \(e\) en fenómenos de crecimiento continuo.
- Deducir las propiedades de los logaritmos directamente desde las leyes de los exponentes.
- Resolver ecuaciones exponenciales (tiempos de descarga RC/RL) y calcular ganancias en decibeles (\(\text{dB}\)).

### Tema 1: Crecimiento y decaimiento exponencial · Básico · 25 min

#### Idea intuitiva
En una función lineal sumas una cantidad fija en cada paso; en una **función exponencial** \(f(t) = A \cdot b^t\) **multiplicas** por un factor constante \(b\) en cada unidad de tiempo. Si \(b > 1\) hay crecimiento exponencial; si \(0 < b < 1\) hay decaimiento exponencial.

### Tema 2: El número e: de dónde sale (interés compuesto) · Básico · 30 min

#### De dónde sale \(e \approx 2.71828\)
Imagina invertir \(1\) unidad a una tasa del \(100\%\) anual. Si el interés se capitaliza \(n\) veces al año, cada fracción agrega \(1/n\), dando al final del año \(\left(1 + \frac{1}{n}\right)^n\):

| Capitalizaciones \(n\) | \(\left(1 + \frac{1}{n}\right)^n\) |
|---|---|
| \(1\) (anual) | \(2.00000\) |
| \(12\) (mensual) | \(2.61304\) |
| \(365\) (diario) | \(2.71457\) |
| \(10\,000\) | \(2.71815\) |
| \(n \to \infty\) (continuo) | \(\mathbf{e \approx 2.7182818}\) |

Así nace la base natural \(e\), que aparecerá en todas las respuestas transitorias \(e^{-t/\tau}\) de Circuitos y Control.

![Gráficas de e^x, ln(x) y decaimiento exponencial](/content/figures/matematicas-base/m07-exp-log-db.svg)

### Tema 3: Logaritmo como inversa de la exponencial y sus propiedades demostradas · Intermedio · 40 min

#### De dónde salen todas las leyes de logaritmos
El **logaritmo en base \(b\)** (con \(b > 0, b \neq 1\)) es simplemente la pregunta inversa: *¿a qué exponente debo elevar \(b\) para obtener \(x\)?*

\[
\boxed{\,y = \log_b(x) \iff b^y = x \qquad (x > 0)\,}
\]

Casos especiales en ingeniería: **logaritmo natural** \(\ln(x) = \log_e(x)\) y **logaritmo decimal** \(\log_{10}(x)\).

Sean \(u = \log_b(M)\) y \(v = \log_b(N)\), es decir, \(M = b^u\) y \(N = b^v\). Usando las leyes de los exponentes deducimos las tres propiedades:

\[
\begin{aligned}
M \cdot N &= b^u \cdot b^v = b^{u+v} &&\implies \log_b(MN) = u + v = \mathbf{\log_b(M) + \log_b(N)} \\
\frac{M}{N} &= \frac{b^u}{b^v} = b^{u-v} &&\implies \log_b\!\left(\frac{M}{N}\right) = u - v = \mathbf{\log_b(M) - \log_b(N)} \\
M^k &= (b^u)^k = b^{ku} &&\implies \log_b(M^k) = ku = \mathbf{k\log_b(M)}
\end{aligned}
\]

Y para cambiar de base, si \(y = \log_b(x)\) entonces \(b^y = x\); tomando \(\ln\) a ambos lados: \(y \ln b = \ln x \implies \boxed{\,\log_b(x) = \frac{\ln x}{\ln b}\,}\).

### Tema 4: Ecuaciones exponenciales y logarítmicas · Intermedio · 30 min

#### Ejemplo resuelto 4.1: Tiempo de descarga al 1 % en un circuito
En un circuito RC, el voltaje sigue \(v(t) = 12\,e^{-t/0.02}\). ¿En qué instante \(t\) cae al \(1\%\) de su valor inicial (\(0.12\,\text{V}\))?

**Solución paso a paso:**

\[
\begin{aligned}
12\,e^{-t/0.02} &= 0.12 \\
e^{-t/0.02} &= 0.01 && \text{(dividimos entre 12)} \\
-\frac{t}{0.02} &= \ln(0.01) \approx -4.6052 && \text{(aplicamos \(\ln\) en ambos lados)} \\
t &= 0.02 \times 4.6052 = \mathbf{0.0921\,\text{s} = 92.1\,\text{ms}}
\end{aligned}
\]

**Comprobación:** \(92.1\,\text{ms} / 20\,\text{ms} = 4.605\) constantes de tiempo; \(e^{-4.605} \approx 0.01 = 1\%\).

### Tema 5: Decibeles: 20 log₁₀ y 10 log₁₀ · Intermedio · 30 min

#### De dónde sale 20 log₁₀ para voltaje y 10 log₁₀ para potencia
En diagramas de Bode (Ogata) las ganancias abarcan órdenes de magnitud de \(10^{-4}\) a \(10^4\). Para volverlos sumables, el **decibel (dB)** se define originalmente como 10 veces el logaritmo de una **relación de potencias**:

\[
G_{\text{dB}} = 10\log_{10}\!\left(\frac{P_o}{P_i}\right)
\]

Como sobre una misma resistencia \(P = V^2/R\), al sustituir en la razón de potencias aparece un exponente 2 que baja multiplicando por la propiedad \(\log(M^2) = 2\log(M)\):

\[
\begin{aligned}
G_{\text{dB}} &= 10\log_{10}\!\left(\frac{V_o^2 / R}{V_i^2 / R}\right) = 10\log_{10}\!\left(\left(\frac{V_o}{V_i}\right)^2\right) = \boxed{\,20\log_{10}\!\left(\frac{V_o}{V_i}\right)\,}
\end{aligned}
\]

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
| \(\log_b(MN) = \log_b M + \log_b N\) | Producto a suma | Tema 3 |
| \(\log_b(M^k) = k\log_b M\) | Potencia a múltiplo | Tema 3 |
| \(G_{\text{dB} = 20\log_{10}(V_o/V_i)\) | Ganancia de tensión en dB | Tema 5 |

## Bibliografía
- Stewart, J. *Precálculo*, Cengage, Cap. 4.
