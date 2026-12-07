# Módulo 2: Sistemas de control y diagramas de bloques

Vas a deducir la fórmula del lazo cerrado, identificar los elementos de un lazo real y reducir diagramas sin equivocarte con los signos.

**Objetivo:** Reducir lazos de retroalimentación simples y calcular el efecto de perturbaciones y ruido de sensor mediante álgebra de bloques.

#### Problema de apertura
Un horno industrial tiene una planta \(G_p(s)\), un controlador \(G_c(s)\), un sensor \(H(s)\) y la apertura de la puerta como perturbación \(D(s)\). ¿Cómo calculas la temperatura final cuando actúan la referencia y la perturbación al mismo tiempo?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas de control y diagramas de bloques**.

**Ficha conceptual (las 5 preguntas clave para Sistemas de control y diagramas de bloques):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Lazo abierto y lazo cerrado

**Fundamento teórico:** En **Lazo abierto y lazo cerrado**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Lazo abierto.** El controlador actúa sin medir la salida. Un temporizador que riega 5 minutos siempre riega igual en verano y en invierno: no corrige.

**Lazo cerrado.** Se mide la salida, se compara con la referencia y se actúa sobre el error:

\[
\begin{aligned}
e(t) &= r(t)-y(t)
\end{aligned}
\]

**Por qué la realimentación reduce el error.** Si la planta tiene ganancia \(G\) y el sensor mide perfecto (\(H=1\)), la salida es

\[
\begin{aligned}
y &= G(r-y) \implies y(1+G)=Gr \implies \frac{y}{r} = \frac{G}{1+G}
\end{aligned}
\]

El error relativo queda \(e/r = 1/(1+G)\). Con \(G=100\), el error baja al \(1\%\); en lazo abierto sería del \(100\%\). El precio: más ganancia puede desestabilizar (módulos 15–17).

![Lazo cerrado con referencia, error, controlador, planta y sensor](/content/figures/control-1/lazo-cerrado.svg)

### Tema 2: Los elementos de un lazo de control

| Elemento | Función | Ejemplo en un tanque |
|---|---|---|
| Referencia \(r\) | Valor deseado | Nivel de \(1.5\,\text{m}\) |
| Comparador | Calcula \(e=r-y\) | Resta flotador vs consigna |
| Controlador \(C\) | Decide la acción | Abre más o menos la válvula |
| Actuador | Convierte la señal en acción física | Motor de la válvula |
| Planta \(G_p\) | Proceso a controlar | Tanque y tuberías |
| Sensor \(H\) | Mide la salida | Flotador o transductor de presión |
| Perturbación \(d\) | Entrada no deseada | Fuga o cambio de demanda |

**Controlador no es actuador.** El controlador calcula (electrónica o software); el actuador ejecuta (válvula, motor, resistencia). Confundirlos es el error más común al describir un lazo.

**Sensor no es planta.** El sensor mide; si tiene retardo o ruido, aparece en \(H(s)\), no en \(G_p(s)\).

### Tema 3: Álgebra de bloques

**Serie.** Dos bloques encadenados multiplican:

\[
\begin{aligned}
Y &= G_2(G_1U) \implies \frac{Y}{U}=G_1G_2
\end{aligned}
\]

**Paralelo.** Dos bloques que reciben la misma entrada y se suman:

\[
\begin{aligned}
Y &= (G_1\pm G_2)U
\end{aligned}
\]

**Realimentación negativa.** Con entrada \(R\), salida \(Y\), planta \(G\) y sensor \(H\):

\[
\begin{aligned}
E &= R-HY \\
Y &= GE \\
Y &= G(R-HY) \implies Y(1+GH)=GR \\
T(s) &= \frac{Y}{R} = \frac{G}{1+GH}
\end{aligned}
\]

**Regla de signos.** Si la realimentación es positiva, el denominador es \(1-GH\). Un signo mal puesto convierte un sistema estable en inestable en el papel.

**Perturbación a la entrada de la planta.** Si \(D\) entra después del controlador:

\[
\begin{aligned}
Y &= G(D+C(R-HY)) \\
\frac{Y}{D}\bigg|_{R=0} &= \frac{G}{1+GCH}
\end{aligned}
\]

La realimentación también atenúa la perturbación por el mismo factor \(1+GCH\).

**Ejemplo resuelto.** Reduce el lazo \(G(s)=\dfrac{4}{s(s+1)}\), \(H=1\).

\[
\begin{aligned}
T(s) &= \frac{\frac{4}{s(s+1)}}{1+\frac{4}{s(s+1)}} = \frac{4}{s^2+s+4}
\end{aligned}
\]

Polos: \(s=-0.5\pm j1.936\). \(\omega_n=2\), \(\zeta=0.25\): subamortiguado y estable.

#### Ejercicio 1 (Nivel 1 · Básico)

Identifica los elementos del lazo en un horno controlado por termostato.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un horno industrial tiene una planta \(G_p(s)\), un controlador \(G_c(s)\), un sensor \(H(s)\) y la apertura de la puerta como perturbación \(D(s)\). **TE PIDEN:** ¿Cómo calculas la temperatura final cuando actúan la referencia y la perturbación al mismo tiempo? Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas de control y diagramas de bloques**. **Ficha conceptual (las 5 preguntas clave para Sistemas de control y diagramas de bloques):** | Pregunta | Respuesta directa | |---|---| | **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. | | **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. | | **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. | | **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. | | **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. | **Fundamento teórico:** En **Lazo abierto y lazo cerrado**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador. **Lazo abierto.** El controlador actúa sin medir la salida. Un temporizador que riega 5 minutos siempre riega igual en verano y en invierno: no corrige. **Lazo cerrado.** Se mide la salida, se compara con la referencia y se actúa sobre el error: \[ \begin{aligned} e(t) &= r(t)-y(t) \end{aligned} \] **Por qué la realimentación reduce el error.** Si la planta tiene ganancia \(G\) y el sensor mide perfecto (\(H=1\)), la salida es \[ \begin{aligned} y &= G(r-y) \implies y(1+G)=Gr \implies \frac{y}{r} = \frac{G}{1+G} \end{aligned} \] El error relativo queda \(e/r = 1/(1+G)\). Con \(G=100\), el error baja al \(1\%\); en lazo abierto sería del \(100\%\). El precio: más ganancia puede desestabilizar (módulos 15–17). | Elemento | Función | Ejemplo en un tanque | |---|---|---| | Referencia \(r\) | Valor deseado | Nivel de \(1.5\,\text{m}\) | | Comparador | Calcula \(e=r-y\) | Resta flotador vs consigna | | Controlador \(C\) | Decide la acción | Abre más o menos la válvula | | Actuador | Convierte la señal en acción física | Motor de la válvula | | Planta \(G_p\) | Proceso a controlar | Tanque y tuberías | | Sensor \(H\) | Mide la salida | Flotador o transductor de presión | | Perturbación \(d\) | Entrada no deseada | Fuga o cambio de demanda | **Controlador no es actuador.** El controlador calcula (electrónica o software); el actuador ejecuta (válvula, motor, resistencia). Confundirlos es el error más común al describir un lazo. **Sensor no es planta.** El sensor mide; si tiene retardo o ruido, aparece en \(H(s)\), no en \(G_p(s)\). **Serie.** Dos bloques encadenados multiplican: \[ \begin{aligned} Y &= G_2(G_1U) \implies \frac{Y}{U}=G_1G_2 \end{aligned} \] **Paralelo.** Dos bloques que reciben la misma entrada y se suman: \[ \begin{aligned} Y &= (G_1\pm G_2)U \end{aligned} \] **Realimentación negativa.** Con entrada \(R\), salida \(Y\), planta \(G\) y sensor \(H\): \[ \begin{aligned} E &= R-HY \\ Y &= GE \\ Y &= G(R-HY) \implies Y(1+GH)=GR \\ T(s) &= \frac{Y}{R} = \frac{G}{1+GH} \end{aligned} \] **Regla de signos.** Si la realimentación es positiva, el denominador es \(1-GH\). Un signo mal puesto convierte un sistema estable en inestable en el papel. **Perturbación a la entrada de la planta.** Si \(D\) entra después del controlador: \[ \begin{aligned} Y &= G(D+C(R-HY)) \\ \frac{Y}{D}\bigg|_{R=0} &= \frac{G}{1+GCH} \end{aligned} \] La realimentación también atenúa la perturbación por el mismo factor \(1+GCH\). **Ejemplo resuelto.** Reduce el lazo \(G(s)=\dfrac{4}{s(s+1)}\), \(H=1\). \[ \begin{aligned} T(s) &= \frac{\frac{4}{s(s+1)}}{1+\frac{4}{s(s+1)}} = \frac{4}{s^2+s+4} \end{aligned} \] Polos: \(s=-0.5\pm j1.936\). \(\omega_n=2\), \(\zeta=0.25\): subamortiguado y estable. Identifica los elementos del lazo en un horno controlado por termostato.
- **Regla aplicada y por qué (teoría):** En rectificación, cada diodo en serie descuenta \(\approx 0.7\,\text{V}\) al pico senoidal \(V_{s,\text{pico}} = V_{\text{rms}}\sqrt{2}\). Con filtro capacitivo, entre picos el capacitor sostiene la carga descargándose casi linealmente: \(V_r \approx \frac{I_L}{f_{\text{riz}} C}\).
- **Paso 1 · Planteamiento:** Referencia: temperatura deseada.
- **Paso 2 · Despeje y cálculo:** Sensor: termopar.
- **Paso 3 · Despeje y cálculo:** Comparador: electrónica del termostato.
- **Paso 4 · Resultado final:** Controlador: relé o PID. Actuador: resistencia o válvula de gas. Planta: horno. Perturbación: puerta abierta o temperatura ambiente.
- **Comprobación:** Verifica que la tensión pico en la carga sea menor que el pico del secundario y que las unidades de \(I_L/(f_{\text{riz}} C)\) den voltios.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Reduce \(G_1=\frac{1}{s+1}\) en serie con \(G_2=\frac{2}{s+2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
G_1G_2 &= \frac{2}{(s+1)(s+2)} = \frac{2}{s^2+3s+2}
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(G=\frac{10}{s+1}\), \(C=2\), \(H=1\), calcula \(T(s)\) y la ganancia de continua.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
T(s) &= \frac{CG}{1+CGH} = \frac{\frac{20}{s+1}}{1+\frac{20}{s+1}} = \frac{20}{s+21} \\
T(0) &= \frac{20}{21} = 0.952
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Con los datos anteriores, calcula el efecto de una perturbación \(D\) que entra en la planta: \(Y/D\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con los datos anteriores, **TE PIDEN:** calcula el efecto de una perturbación \(D\) que entra en la planta: \(Y/D\).
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \frac{Y}{D} &= \frac{G}{1+CGH} = \frac{\frac{10}{s+1}}{1+\frac{20}{s+1}} = \frac{10}{s+21}
- **Paso 4 · Resultado final:** \end{aligned} \] En continua vale \(10/21=0.476\). Sin realimentación sería \(G(0)=10\): la perturbación se reduce más de 20 veces.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un lazo tiene \(G=\frac{K}{s(s+2)}\), \(H=1\). Halla \(K\) para que \(\zeta=0.5\) y explica qué pasa si \(K\) crece demasiado.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un lazo tiene \(G=\frac{K}{s(s+2)}\), \(H=1\). Halla \(K\) para que \(\zeta=0.5\) y explica qué pasa si \(K\) crece demasiado.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
T(s) &= \frac{K}{s^2+2s+K} \\
2\zeta\omega_n &= 2, \qquad \omega_n^2=K \\
\zeta=0.5 &\implies \omega_n=2 \implies K=4
\end{aligned}
\]

Con \(K=4\), polos en \(-1\pm j1.732\). Al crecer \(K\), \(\zeta=1/\sqrt K\) baja y el sobrepico aumenta; la parte real sigue en \(-1\), así que el sistema no se vuelve inestable para ningún \(K\) finito. El límite \(K\to\infty\) es una oscilación ideal de frecuencia infinita, no un caso físico.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 2; Nise, *Sistemas de control moderno*, Cap. 2.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/control-1/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/control-1/6).
