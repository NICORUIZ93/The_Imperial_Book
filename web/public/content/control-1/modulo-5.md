# Módulo 5: Modelado de sistemas físicos

Vas a obtener funciones de transferencia de sistemas mecánicos, eléctricos, térmicos e hidráulicos a partir de sus leyes, y a reconocer cuándo dos sistemas son el mismo modelo.

**Objetivo:** Escribir ecuaciones diferenciales y funciones de transferencia de sistemas mecánicos traslacionales, rotacionales y electromecánicos acoplados.

#### Problema de apertura
Un servo motor mueve un brazo robótico a través de una caja reductora de relación \(N\). ¿Cómo se refleja la inercia de la carga en el eje del motor cuando diseñas el lazo eléctrico?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Modelado de sistemas físicos**.

**Ficha conceptual (las 5 preguntas clave para Modelado de sistemas físicos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Mecánico de traslación

**Fundamento teórico:** En **Mecánico de traslación**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Para una masa \(m\) sobre un resorte \(k\) y un amortiguador \(b\), la segunda ley de Newton da

\[
\begin{aligned}
m\ddot x &= F(t)-b\dot x-kx \\
m\ddot x+b\dot x+kx &= F(t)
\end{aligned}
\]

Con condiciones iniciales nulas y \(X(s)\), \(F(s)\):

\[
\begin{aligned}
(ms^2+bs+k)X(s) &= F(s) \implies \frac{X}{F} = \frac{1}{ms^2+bs+k}
\end{aligned}
\]

Forma estándar: \(\omega_n=\sqrt{k/m}\), \(2\zeta\omega_n=b/m\).

**Ejemplo resuelto.** Suspensión con \(m=250\,\text{kg}\), \(b=1000\,\text{N·s/m}\), \(k=25000\,\text{N/m}\).

\[
\begin{aligned}
\omega_n &= \sqrt{\frac{25000}{250}} = 10\,\text{rad/s} \\
\zeta &= \frac{b}{2m\omega_n} = \frac{1000}{2(250)(10)} = 0.2 \\
M_p &= e^{-\pi(0.2)/\sqrt{1-0.04}} = e^{-0.641} = 0.527 = 52.7\%
\end{aligned}
\]

Un bache produce un rebote del 52.7%: suspensión blanda y subamortiguada.

#### Ejercicio 1 (Nivel 1 · Básico)

Para \(m=2\,\text{kg}\), \(b=4\,\text{N·s/m}\), \(k=20\,\text{N/m}\), halla \(\omega_n\) y \(\zeta\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(m=2\,\text{kg}\), \(b=4\,\text{N·s/m}\), \(k=20\,\text{N/m}\), **TE PIDEN:** halla \(\omega_n\) y \(\zeta\).
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
\omega_n &= \sqrt{\frac{20}{2}} = 3.162\,\text{rad/s} \\
\zeta &= \frac{4}{2(2)(3.162)} = 0.316
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 2: Mecánico de rotación

**Fundamento teórico:** En **Mecánico de rotación**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Para un eje con inercia \(J\), fricción viscosa \(b\) y resorte torsional \(k\):

\[
\begin{aligned}
J\ddot\theta+b\dot\theta+k\theta &= \tau(t) \\
\frac{\Theta(s)}{T(s)} &= \frac{1}{Js^2+bs+k}
\end{aligned}
\]

La estructura es idéntica a la traslación: cambian los nombres, no la matemática.

### Tema 3: Motor DC

Dos ecuaciones acopladas: la eléctrica y la mecánica.

\[
\begin{aligned}
v &= Ri+L\frac{di}{dt}+e, \qquad e=K_b\omega \\
J\frac{d\omega}{dt} &= K_t i-b\omega
\end{aligned}
\]

**Derivación de \(\Omega/V\).** En Laplace, con condiciones iniciales nulas:

\[
\begin{aligned}
V &= (Ls+R)I+K_b\Omega \\
(K_t)I &= (Js+b)\Omega \implies I=\frac{Js+b}{K_t}\Omega
\end{aligned}
\]

Sustituyendo \(I\):

\[
\begin{aligned}
V &= \left[\frac{(Ls+R)(Js+b)}{K_t}+K_b\right]\Omega \\
\frac{\Omega}{V} &= \frac{K_t}{(Ls+R)(Js+b)+K_tK_b}
\end{aligned}
\]

El término \(K_tK_b\) es la **fuerza contraelectromotriz**: frena el motor cuando gira y aparece naturalmente del acople, no se agrega a mano.

**Versión simplificada** (inductancia despreciable, \(L\approx0\)):

\[
\begin{aligned}
\frac{\Omega}{V} &= \frac{K_t}{R(Js+b)+K_tK_b} = \frac{K}{Ts+1}
\end{aligned}
\]

**Ejemplo resuelto.** \(R=1\,\Omega\), \(L=0.01\,\text{H}\), \(J=0.01\), \(b=0.1\), \(K_t=K_b=0.1\).

\[
\begin{aligned}
(Ls+R)(Js+b) &= (0.01s+1)(0.01s+0.1) = 10^{-4}s^2+0.011s+0.1 \\
K_tK_b &= 0.01 \\
\frac{\Omega}{V} &= \frac{0.1}{10^{-4}s^2+0.011s+0.11} = \frac{1000}{s^2+110s+1100}
\end{aligned}
\]

\(\omega_n=\sqrt{1100}=33.17\,\text{rad/s}\), \(\zeta=110/(2\cdot33.17)=1.66\): el motor es **sobreamortiguado**. Ganancia de continua: \(1000/1100=0.909\,\text{rad/s per V}\).

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué pasa con \(\Omega/V\) en continua (\(s=0\))?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué pasa con \(\Omega/V\) en continua (\(s=0\))? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \frac{\Omega}{V}(0) &= \frac{K_t}{Rb+K_tK_b}
- **Paso 4 · Resultado final:** \end{aligned} \] En continua el motor gira a velocidad proporcional al voltaje, limitada por la fricción y la contraelectromotriz.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Con los datos del ejemplo, ¿qué ganancia de continua tendría el motor si \(b=0\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con los datos del ejemplo, **TE PIDEN:** ¿qué ganancia de continua tendría el motor si \(b=0\)?
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \frac{\Omega}{V}(0) &= \frac{0.1}{0+0.01} = 10\,\text{rad/s per V}
- **Paso 4 · Resultado final:** \end{aligned} \] Sin fricción, la única limitación es la contraelectromotriz; la velocidad de continua sería mucho mayor (y el modelo más idealizado).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Tema 4: Sistemas térmicos e hidráulicos

**Fundamento teórico:** En **Sistemas térmicos e hidráulicos**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Térmico.** Balance de energía: calor que entra menos calor que sale.

\[
\begin{aligned}
C_t\frac{dT}{dt} &= q_{in}-\frac{T-T_a}{R_t} \\
\frac{T(s)}{Q_{in}(s)} &= \frac{R_t}{R_tC_t s+1}
\end{aligned}
\]

\(\tau=R_tC_t\): masa térmica por resistencia térmica. Es un primer orden.

**Hidráulico (tanque).** Con área \(A\), entrada \(q_{in}\) y salida por válvula \(q_{out}=h/R\):

\[
\begin{aligned}
A\frac{dh}{dt} &= q_{in}-\frac{h}{R} \\
\frac{H(s)}{Q_{in}(s)} &= \frac{R}{RAs+1}
\end{aligned}
\]

\(\tau=RA\). Cuanto más grande el tanque o más estrecha la salida, más lento responde.

**Ejemplo resuelto.** Tanque con \(A=2\,\text{m}^2\), \(R=0.5\,\text{s/m}^2\).

\[
\begin{aligned}
\tau &= RA = (0.5)(2) = 1\,\text{s}, \qquad G(s)=\frac{0.5}{s+1}
\end{aligned}
\]

Ante un escalón de \(0.2\,\text{m}^3/\text{s}\), el nivel final es \(0.5(0.2)=0.1\,\text{m}\).

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un horno tiene \(R_t=0.02\,\text{K/W}\) y \(C_t=5000\,\text{J/K}\). Halla \(\tau\) y el valor final ante \(1000\,\text{W}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un horno tiene \(R_t=0.02\,\text{K/W}\) y \(C_t=5000\,\text{J/K}\). **TE PIDEN:** Halla \(\tau\) y el valor final ante \(1000\,\text{W}\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \tau &= R_tC_t = (0.02)(5000) = 100\,\text{s} \\
- **Paso 4 · Resultado final:** \Delta T_{\infty} &= R_t(1000) = 20\,\text{K} \end{aligned} \] Tarda unos \(300\,\text{s}\) (3τ) en llegar al 95% del aumento de \(20\,\text{K}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

### Tema 5: Analogías entre dominios

| Concepto | Eléctrico | Mecánico traslación | Térmico | Hidráulico |
|---|---|---|---|---|
| Variable de flujo | Corriente \(i\) | Fuerza \(F\) | Calor \(q\) | Caudal \(q\) |
| Variable de esfuerzo | Voltaje \(v\) | Velocidad \(\dot x\) | Temperatura \(T\) | Nivel \(h\) |
| Almacenamiento | \(C\), \(L\) | \(m\), \(k\) | \(C_t\) | \(A\) |
| Disipación | \(R\) | \(b\) | \(R_t\) | \(R\) |

La analogía permite reutilizar la intuición: un tanque grande es un condensador grande; una válvula estrecha es una resistencia grande.

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un motor DC tiene \(R=2\,\Omega\), \(L=0\), \(J=0.02\), \(b=0.02\), \(K_t=K_b=0.5\). Halla \(\Omega/V\), \(\tau\) y la ganancia de continua.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un motor DC tiene \(R=2\,\Omega\), \(L=0\), \(J=0.02\), \(b=0.02\), \(K_t=K_b=0.5\). Halla \(\Omega/V\), \(\tau\) y la ganancia de continua.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
\frac{\Omega}{V} &= \frac{0.5}{2(0.02s+0.02)+0.25} = \frac{0.5}{0.04s+0.29} \\
&= \frac{12.5}{s+7.25} \implies \tau = \frac{1}{7.25} = 0.138\,\text{s} \\
G(0) &= \frac{12.5}{7.25} = 1.724\,\text{rad/s per V}
\end{aligned}
\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 3; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/control-1/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/control-1/9).

