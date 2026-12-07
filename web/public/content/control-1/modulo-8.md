# Módulo 8: Sistemas de segundo orden

Vas a deducir de dónde salen \(M_p\), \(t_p\), \(t_s\) y \(t_r\), y a diseñar un segundo orden a partir de las especificaciones del examen.

**Objetivo:** Relacionar los parámetros \(\zeta\) y \(\omega_n\) de un sistema de segundo orden con el sobreimpulso \(M_p\), tiempo pico \(t_p\) y tiempo de establecimiento \(t_s\).

#### Problema de apertura
El pliego técnico de un dron exige sobreimpulso menor al \(10\%\) y tiempo de establecimiento al \(2\%\) menor a \(1.5\,\text{s}\). ¿En qué región exacta del plano \(s\) debes ubicar sus polos dominantes?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas de segundo orden**.

**Ficha conceptual (las 5 preguntas clave para Sistemas de segundo orden):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Forma estándar: \(K\), \(\omega_n\) y \(\zeta\)

**Fundamento teórico:** En **Forma estándar: \(K\), \(\omega_n\) y \(\zeta\)**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un segundo orden se normaliza así:

\[
\begin{aligned}
G(s) &= \frac{K\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}
\end{aligned}
\]

- \(K=G(0)\): ganancia de continua.
- \(\omega_n\): frecuencia natural (rad/s), la distancia del polo al origen.
- \(\zeta\): amortiguamiento, adimensional.

Los polos salen de la fórmula cuadrática:

\[
\begin{aligned}
s_{1,2} &= -\zeta\omega_n \pm j\omega_n\sqrt{1-\zeta^2}
\end{aligned}
\]

**Cómo normalizar.** Para \(G(s)=\dfrac{100}{s^2+10s+100}\), se divide el denominador por 100 para que el término independiente sea 1:

\[
\begin{aligned}
G(s) &= \frac{100}{100\left(\frac{s^2}{100}+\frac{10}{100}s+1\right)} = \frac{1}{\frac{s^2}{100}+0.1s+1}
\end{aligned}
\]

Comparando: \(\omega_n^2=100 \implies \omega_n=10\); \(2\zeta\omega_n=10 \implies \zeta=0.5\).

### Tema 2: Los cuatro casos según \(\zeta\)

**Fundamento teórico:** En **Los cuatro casos según \(\zeta\)**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

| \(\zeta\) | Polos | Respuesta |
|---|---|---|
| \(\zeta=0\) | \(\pm j\omega_n\) | Oscila sin decaer (marginal) |
| \(0<\zeta<1\) | complejos conjugados | Subamortiguada: sobrepico y oscilación |
| \(\zeta=1\) | reales iguales \(-\omega_n\) | Crítica: la más rápida sin sobrepico |
| \(\zeta>1\) | reales distintos | Sobreamortiguada: lenta, sin oscilar |

**Por qué el caso crítico es el límite.** Para \(\zeta<1\) hay oscilación; para \(\zeta>1\), dos exponenciales de distinta velocidad. En \(\zeta=1\) se funden en una sola \(e^{-\omega_n t}(1+\omega_n t)\).

![Respuesta al escalón para distintos valores de \(\zeta\)](/content/figures/control-1/segundo-orden-zetas.svg)

[Simulador: mueve \(\zeta\) y \(\omega_n\) y observa el escalón (Pestaña 2)](/visuals/temas/ingenieria/control-lab.html)

### Tema 3: Fórmulas del caso subamortiguado

La respuesta al escalón unitario, con \(K=1\), es

\[
\begin{aligned}
y(t) &= 1-\frac{e^{-\zeta\omega_n t}}{\sqrt{1-\zeta^2}}\sin\left(\omega_d t+\varphi\right), \qquad
\omega_d=\omega_n\sqrt{1-\zeta^2}, \quad \varphi=\arccos\zeta
\end{aligned}
\]

**Sobrepico \(M_p\).** El máximo ocurre cuando la derivada se anula por primera vez:

\[
\begin{aligned}
\frac{dy}{dt}=0 &\implies \omega_d t=\pi \implies t_p=\frac{\pi}{\omega_d}
\end{aligned}
\]

Sustituyendo \(t_p\) en \(y(t)\) y simplificando:

\[
\begin{aligned}
M_p &= e^{-\pi\zeta/\sqrt{1-\zeta^2}}
\end{aligned}
\]

\(M_p\) solo depende de \(\zeta\), no de \(\omega_n\). Es un porcentaje sobre el valor final.

**Tiempo de establecimiento \(t_s\) (criterio del 2%).** La envolvente es \(e^{-\zeta\omega_n t}\). Se pide que baje a 0.02:

\[
\begin{aligned}
e^{-\zeta\omega_n t_s} &= 0.02 \implies \zeta\omega_n t_s=\ln 50 \approx 3.912 \implies t_s\approx\frac{4}{\zeta\omega_n}
\end{aligned}
\]

**Tiempo de subida \(t_r\) (0 al 100%).** Ocurre en el primer cruce de \(y=1\):

\[
\begin{aligned}
t_r &= \frac{\pi-\varphi}{\omega_d}
\end{aligned}
\]

**Ejemplo resuelto.** \(G(s)=\dfrac{100}{s^2+10s+100}\). Ya se obtuvo \(\omega_n=10\), \(\zeta=0.5\).

\[
\begin{aligned}
\omega_d &= 10\sqrt{1-0.25}=8.660 \\
M_p &= e^{-\pi(0.5)/\sqrt{0.75}} = e^{-1.814} = 0.163 = 16.3\% \\
t_p &= \frac{\pi}{8.660}=0.363\,\text{s}, \qquad t_s\approx\frac{4}{5}=0.8\,\text{s} \\
t_r &= \frac{\pi-\arccos(0.5)}{8.660} = \frac{3.1416-1.0472}{8.660}=0.242\,\text{s}
\end{aligned}
\]

#### Ejercicio 1 (Nivel 1 · Básico)

Para \(G(s)=\dfrac{25}{s^2+4s+25}\), halla \(\omega_n\), \(\zeta\) y clasifica el caso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(G(s)=\dfrac{25}{s^2+4s+25}\), **TE PIDEN:** halla \(\omega_n\), \(\zeta\) y clasifica el caso.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
\omega_n &= 5, \qquad 2\zeta\omega_n=4 \implies \zeta=0.4
\end{aligned}
\]

Subamortiguado (\(0<\zeta<1\)).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(M_p\) y \(t_p\) del ejercicio anterior.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(M_p\) y \(t_p\) del ejercicio anterior. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** M_p &= e^{-\pi(0.4)/\sqrt{0.84}} = e^{-1.371}=0.254=25.4\% \\
- **Paso 4 · Resultado final:** \omega_d &= 5\sqrt{0.84}=4.583, \qquad t_p=\frac{\pi}{4.583}=0.686\,\text{s} \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Tema 4: De las especificaciones a la función de transferencia

El procedimiento inverso:

1. De \(M_p\), despejar \(\zeta\).
2. De \(t_s\), despejar \(\zeta\omega_n\) y luego \(\omega_n\).
3. Armar el denominador \(s^2+2\zeta\omega_n s+\omega_n^2\).
4. El numerador es \(K\omega_n^2\); si se pide ganancia unitaria, \(K=1\).

**De \(M_p\) a \(\zeta\).**

\[
\begin{aligned}
M_p &= e^{-\pi\zeta/\sqrt{1-\zeta^2}} \implies \ln M_p = -\frac{\pi\zeta}{\sqrt{1-\zeta^2}} \\
\zeta &= \frac{|\ln M_p|}{\sqrt{\pi^2+\ln^2 M_p}}
\end{aligned}
\]

**Ejemplo resuelto.** Diseña \(G(s)\) con \(M_p=10\%\) y \(t_s=2\,\text{s}\) (criterio 2%).

\[
\begin{aligned}
\zeta &= \frac{2.3026}{\sqrt{9.8696+5.302}} = \frac{2.3026}{3.897}=0.591 \\
\zeta\omega_n &= \frac{4}{2}=2 \implies \omega_n=\frac{2}{0.591}=3.384 \\
\omega_n^2 &= 11.45, \qquad 2\zeta\omega_n=4 \\
G(s) &= \frac{11.45}{s^2+4s+11.45}
\end{aligned}
\]

#### Ejercicio 3 (Nivel 2 · Aplicación)

Diseña \(G(s)\) con \(M_p=5\%\) y \(t_s=1\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Diseña \(G(s)\) con \(M_p=5\%\) y \(t_s=1\,\text{s}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \zeta &= \frac{2.9957}{\sqrt{9.8696+8.974}} = \frac{2.9957}{4.342}=0.690 \\
- **Paso 4 · Resultado final:** \zeta\omega_n &= 4 \implies \omega_n=5.797, \quad \omega_n^2=33.61 \\ G(s) &= \frac{33.61}{s^2+8s+33.61} \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Qué \(\zeta\) da \(M_p=0\%\)? ¿Y \(M_p=100\%\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué \(\zeta\) da \(M_p=0\%\)? ¿Y \(M_p=100\%\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \(M_p=0\) exige \(\zeta\ge1\) (sin sobrepico). \(M_p=100\%\) exige \(e^{-\pi\zeta/\sqrt{1-\zeta^2}}=1\), es decir, \(\zeta=0\): oscilación sostenida.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(G(s)=\dfrac{K}{s(s+2)}\) en lazo cerrado unitario, halla \(K\) para \(\zeta=0.5\) y calcula \(M_p\), \(t_p\) y \(t_s\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Para \(G(s)=\dfrac{K}{s(s+2)}\) en lazo cerrado unitario, halla \(K\) para \(\zeta=0.5\) y calcula \(M_p\), \(t_p\) y \(t_s\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
T(s) &= \frac{K}{s^2+2s+K} \implies \omega_n=\sqrt K, \quad \zeta=\frac{1}{\sqrt K} \\
\zeta=0.5 &\implies \sqrt K=2 \implies K=4 \\
\omega_n &= 2, \quad \omega_d=2\sqrt{0.75}=1.732 \\
M_p &= 16.3\%, \qquad t_p=\frac{\pi}{1.732}=1.814\,\text{s}, \qquad t_s=\frac{4}{1}=4\,\text{s}
\end{aligned}
\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 5; Nise, *Sistemas de control moderno*, Cap. 4.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/control-1/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/control-1/13).
