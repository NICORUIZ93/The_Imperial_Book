# Módulo 10: Sucesiones, series y series de Taylor

**Vienes de:** [Cálculo, módulo 9](/curso/calculo/9) — ya manejas límites e integrales impropias.
**Necesitas:** Derivadas de orden superior ([Módulo 3](/curso/calculo/3)) y complejos ([Matemáticas Base, módulo 10](/curso/matematicas-base/10)).
**Al terminar podrás:**
- Calcular la suma de una serie geométrica convergente.
- Deducir los coeficientes de la serie de Taylor y Maclaurin.
- Demostrar rigurosamente la fórmula de Euler \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Sucesiones, series y series de Taylor**.

**Ficha conceptual (las 5 preguntas clave para Sucesiones, series y series de Taylor):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Sucesiones, series y la serie geométrica · Básico · 25 min

**Fundamento teórico:** Una *sucesión* es una lista ordenada \(a_n\), mientras que una *serie* es la suma acumulada de sus términos \(S = \sum a_n\). Que \(a_n \to 0\) es necesario pero **no suficiente** para que la serie converja (ejemplo clásico: la serie armónica \(\sum 1/n\) diverge). En la serie geométrica \(\sum ar^n\), converge a \(\frac{a}{1-r}\) si y solo si \(|r| < 1\).

#### Problema de apertura
¿Cómo calcula una computadora \(\operatorname{sen}(0.1)\) o demuestra que \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\) usando solo sumas y potencias?

Una **serie geométrica** suma potencias sucesivas de una razón \(r\): \(S_n = a + ar + ar^2 + \dots + ar^{n-1}\). Multiplicando por \(r\) y restando: \(S_n - r S_n = a(1 - r^n) \implies S_n = \frac{a(1 - r^n)}{1 - r}\). Si \(\lvert r\rvert < 1\), \(r^n \to 0\) cuando \(n \to \infty\):

\[
\boxed{\,\sum_{k=0}^\infty a\,r^k = \frac{a}{1 - r} \qquad (\lvert r\rvert < 1)\,}
\]

### Tema 2: Criterio de la razón · Básico · 20 min

**Fundamento teórico:** El criterio de la razón compara términos consecutivos mediante \(L = \lim_{n\to\infty}|a_{n+1}/a_n|\) para ver si la serie se comporta asintóticamente como una geométrica de razón \(L\). Si \(L<1\) converge absolutamente; si \(L>1\) diverge; si \(L=1\) el criterio no decide y debes usar otro método (integral o comparación).

Si en una serie \(\sum a_k\) el cociente \(\lim_{k\to\infty}\left\lvert\frac{a_{k+1}}{a_k}\right\rvert = L < 1\), la serie converge absolutamente. Con este criterio todas las series de Taylor de \(e^x, \operatorname{sen} x, \cos x\) convergen para todo \(x \in \mathbb{R}\).

### Tema 3: Polinomios y series de Taylor y Maclaurin deducidos · Intermedio · 35 min

**Fundamento teórico:** Para dominar **Polinomios y series de Taylor y Maclaurin deducidos**, identifica primero qué hipótesis matemáticas exige el teorema o método, qué magnitud física o geométrica representa cada símbolo y en qué casos límite pierde validez. Comprobar unidades, signos y casos extremos mentalmente antes de operar reduce la mayoría de errores en problemas avanzados.

#### De dónde sale \(a_k = \dfrac{f^{(k)}(0)}{k!}\)
Queremos representar una función suave como un polinomio infinito alrededor de \(x = 0\):

\[
f(x) = c_0 + c_1 x + c_2 x^2 + c_3 x^3 + \dots + c_k x^k + \dots
\]

Al evaluar en \(x = 0\), solo sobrevive \(c_0 = f(0)\). Derivamos término a término y volvemos a evaluar en \(x = 0\):
- \(f'(0) = 1\cdot c_1 \implies c_1 = f'(0)\).
- \(f''(0) = 2\cdot 1\,c_2 \implies c_2 = \frac{f''(0)}{2!}\).
- En general, al derivar \(k\) veces el término \(c_k x^k\) baja \(k(k-1)\cdots 1 = k!\), de modo que \(f^{(k)}(0) = k!\,c_k\):

\[
\boxed{\,f(x) = \sum_{k=0}^\infty \frac{f^{(k)}(x_0)}{k!}(x - x_0)^k\,}
\]

![Aproximación de sen(x) mediante polinomios de Taylor](/content/figures/calculo/m10-taylor-seno.svg)

### Tema 4: Series de e^x, sen x, cos x y demostración de la fórmula de Euler · Intermedio · 35 min

Calculando las derivadas sucesivas en \(x_0 = 0\) (para \(e^x\) todas valen \(1\); para \(\operatorname{sen} x\) alternan \(0, 1, 0, -1\); para \(\cos x\) alternan \(1, 0, -1, 0\)):

\[
\begin{aligned}
e^x &= 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \frac{x^4}{4!} + \frac{x^5}{5!} + \dots \\
\cos x &= 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \dots \\
\operatorname{sen} x &= x - \frac{x^3}{3!} + \frac{x^5}{5!} - \dots
\end{aligned}
\]

#### Demostración de la fórmula de Euler
Sustituimos \(x = j\theta\) en la serie de \(e^x\), recordando que \(j^2 = -1\), \(j^3 = -j\), \(j^4 = 1\), \(j^5 = j\):

\[
\begin{aligned}
e^{j\theta} &= 1 + j\theta + \frac{(j\theta)^2}{2!} + \frac{(j\theta)^3}{3!} + \frac{(j\theta)^4}{4!} + \frac{(j\theta)^5}{5!} + \dots \\
&= \left(1 - \frac{\theta^2}{2!} + \frac{\theta^4}{4!} - \dots\right) + j\left(\theta - \frac{\theta^3}{3!} + \frac{\theta^5}{5!} - \dots\right) \\
&= \boxed{\,\cos\theta + j\operatorname{sen}\theta\,}
\end{aligned}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula la suma exacta de \(\sum_{k=0}^\infty 3\left(\frac{1}{4}\right)^k\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula la suma exacta de \(\sum_{k=0}^\infty 3\left(\frac{1}{4}\right)^k\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(a = 3\) y \(r = 1/4\): \(S = \frac{3}{1 - 1/4} = \mathbf{4}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Escribe los cuatro primeros términos de la serie de Maclaurin de \(e^{-2x}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Escribe los cuatro primeros términos de la serie de Maclaurin de \(e^{-2x}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Sustituyendo \(-2x\) en \(e^u\): \(\mathbf{1 - 2x + 2x^2 - \frac{4}{3}x^3 + \dots}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Usa \(\cos x \approx 1 - x^2/2\) para aproximar \(\cos(0.1)\) y compara con el error.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Usa \(\cos x \approx 1 - x^2/2\) para aproximar \(\cos(0.1)\) y compara con el error. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(1 - 0.01/2 = \mathbf{0.995}\) (valor real \(0.995004\); error menor que \(5\times 10^{-6}\)).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

A partir de la serie geométrica \(\frac{1}{1 - u} = \sum_{k=0}^\infty u^k\), halla la serie de \(\frac{1}{1 + x^2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** A partir de la serie geométrica \(\frac{1}{1 - u} = \sum_{k=0}^\infty u^k\), **TE PIDEN:** halla la serie de \(\frac{1}{1 + x^2}\).
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(u = -x^2\): \(\mathbf{1 - x^2 + x^4 - x^6 + \dots}\) para \(\lvert x\rvert < 1\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Halla los 3 primeros términos de Taylor de \(f(x) = \ln x\) alrededor de \(x_0 = 1\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla los 3 primeros términos de Taylor de \(f(x) = \ln x\) alrededor de \(x_0 = 1\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(f(1)=0,\; f'(1)=1,\; f''(1)=-1 \implies \mathbf{(x-1) - \frac{1}{2}(x-1)^2 + \dots}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Usa series de Maclaurin para calcular \(\lim_{x \to 0} \dfrac{\operatorname{sen} x - x}{x^3}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Usa series de Maclaurin para calcular \(\lim_{x \to 0} \dfrac{\operatorname{sen} x - x}{x^3}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\lim_{x\to 0}\frac{(x - x^3/6 + \dots) - x}{x^3} = \mathbf{-\frac{1}{6}}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Expande \(e^{-Ts}\) hasta orden 2 y compárala con la fracción \(\frac{1 - Ts/2}{1 + Ts/2}\) hasta orden 2.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Expande \(e^{-Ts}\) hasta orden 2 y compárala con la fracción \(\frac{1 - Ts/2}{1 + Ts/2}\) hasta orden 2.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(e^{-Ts} = 1 - Ts + \frac{1}{2}T^2 s^2 - \dots\). Por otro lado, \(\frac{1 - Ts/2}{1 + Ts/2} = (1 - \frac{Ts}{2})(1 - \frac{Ts}{2} + \frac{T^2s^2}{4} - \dots) = 1 - Ts + \frac{1}{2}T^2s^2 - \dots\): ¡coinciden hasta segundo orden!
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Demuestra que \(\cos(j\theta) = \cosh\theta = \dfrac{e^\theta + e^{-\theta}}{2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Demuestra que \(\cos(j\theta) = \cosh\theta = \dfrac{e^\theta + e^{-\theta}}{2}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
De Euler: \(e^{j(j\theta)} = e^{-\theta}\) y \(e^{-j(j\theta)} = e^\theta\); sumando \(\cos(j\theta) = \frac{e^{j(j\theta)} + e^{-j(j\theta)}}{2} = \mathbf{\frac{e^\theta + e^{-\theta}}{2}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice el valor de la serie geométrica \(1 + \frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \dots\).

<details>
<summary>Comprobar predicción</summary>

\(\frac{1}{1 - 1/2} = \mathbf{2}\).

</details>

#### Detecta el error
Un compañero aplicó \(\sum r^k = \frac{1}{1-r}\) con \(r = 2\) obteniendo \(-1\). Explica por qué \(\lvert r\rvert < 1\) es obligatorio.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 9](/curso/calculo/9).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 11](/curso/calculo/11).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\sum_{k=0}^\infty a r^k = \frac{a}{1-r}\) | Suma geométrica (\(\lvert r\rvert < 1\)) | Tema 1 |
| \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\) | Fórmula de Euler demostrada | Tema 4 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 11.