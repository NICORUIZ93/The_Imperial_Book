# Módulo 7: Sistemas de primer orden y retardo

Vas a deducir la respuesta al escalón, la rampa y el impulso de un primer orden, y a leer \(K\), \(\tau\) y el retardo directamente de una gráfica.

**Objetivo:** Calcular ganancia DC, constante de tiempo \(\tau\), tiempo de establecimiento y efecto de retardos de transporte en sistemas de primer orden.

#### Problema de apertura
Mides la respuesta al escalón de un tanque térmico: tarda \(12\,\text{s}\) en alcanzar el \(63.2\%\) de su cambio final. ¿Cuánto tiempo tardará en estabilizarse dentro del \(2\%\) y qué cambia si la tubería agrega un retardo puro?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas de primer orden y retardo**.

**Ficha conceptual (las 5 preguntas clave para Sistemas de primer orden y retardo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Forma estándar: \(K\) y \(\tau\)

**Fundamento teórico:** En **Forma estándar: \(K\) y \(\tau\)**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Todo primer orden se escribe

\[
\begin{aligned}
G(s) &= \frac{K}{\tau s+1}
\end{aligned}
\]

**De dónde sale.** La ecuación diferencial \(\tau\dot y+y=Ku\) se transforma:

\[
\begin{aligned}
(\tau s+1)Y(s) &= KU(s) \implies G(s)=\frac{Y}{U}=\frac{K}{\tau s+1}
\end{aligned}
\]

- \(K=G(0)\): ganancia de continua (valor final por unidad de entrada).
- \(\tau\): constante de tiempo, en segundos. Polo en \(s=-1/\tau\).

**Ejemplo.** \(G(s)=\dfrac{8}{4s+2}\). Se normaliza dividiendo por 2:

\[
\begin{aligned}
G(s) &= \frac{4}{2s+1} \implies K=4, \quad \tau=2\,\text{s}, \quad \text{polo en } -0.5
\end{aligned}
\]

### Tema 2: Respuestas al escalón, la rampa y el impulso

**Escalón de amplitud \(A\).** \(U(s)=A/s\):

\[
\begin{aligned}
Y(s) &= \frac{AK}{s(\tau s+1)} = AK\left(\frac{1}{s}-\frac{\tau}{\tau s+1}\right) \\
y(t) &= AK\left(1-e^{-t/\tau}\right), \qquad t\ge0
\end{aligned}
\]

**Por qué en \(t=\tau\) se llega al 63.2%.** Evaluando:

\[
\begin{aligned}
y(\tau) &= AK(1-e^{-1}) = AK(0.6321)
\end{aligned}
\]

Es una propiedad de la exponencial, no una regla empírica. A \(3\tau\) se alcanza el 95.0%; a \(4\tau\), el 98.2% (criterio de establecimiento al 2%).

**Rampa.** \(U(s)=A/s^2\):

\[
\begin{aligned}
Y(s) &= \frac{AK}{s^2(\tau s+1)} \implies y(t)=AK\left(t-\tau+\tau e^{-t/\tau}\right)
\end{aligned}
\]

En régimen, el sistema sigue la rampa con un retraso constante \(AK\tau\) y un error \(A\tau\).

**Impulso.** \(U(s)=A\):

\[
\begin{aligned}
Y(s) &= \frac{AK}{\tau s+1} \implies y(t)=\frac{AK}{\tau}e^{-t/\tau}
\end{aligned}
\]

![Respuesta al escalón de un primer orden: \(63.2\%\) en \(t=\tau\)](/content/figures/control-1/primer-orden-escalon.svg)

**Ejemplo resuelto.** Para \(G(s)=\dfrac{4}{2s+1}\), halla \(y(t)\) ante un escalón de 3 y el valor en \(t=2\,\text{s}\).

\[
\begin{aligned}
y(t) &= 3(4)\left(1-e^{-t/2}\right) = 12\left(1-e^{-t/2}\right) \\
y(2) &= 12(1-e^{-1}) = 12(0.6321) = 7.585
\end{aligned}
\]

El valor final es 12; en una constante de tiempo ya se recorrió el 63.2%.

#### Ejercicio 1 (Nivel 1 · Básico)

Escribe \(K\) y \(\tau\) de \(G(s)=\dfrac{10}{5s+1}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Escribe \(K\) y \(\tau\) de \(G(s)=\dfrac{10}{5s+1}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
K=10, \qquad \tau=5\,\text{s}, \qquad \text{polo en } s=-0.2
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué porcentaje del valor final se alcanza a \(2\tau\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué porcentaje del valor final se alcanza a \(2\tau\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
1-e^{-2} &= 1-0.1353 = 0.8647 = 86.5\%
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 3: Retardo o tiempo muerto

Un retardo de transporte \(T\) no cambia la forma de la respuesta: la desplaza.

\[
\begin{aligned}
G(s) &= \frac{K e^{-Ts}}{\tau s+1}
\end{aligned}
\]

Ante un escalón:

\[
\begin{aligned}
y(t) &= 0 \quad (t<T), \qquad y(t)=AK\left(1-e^{-(t-T)/\tau}\right) \quad (t\ge T)
\end{aligned}
\]

**Por qué no es un polo.** Un polo en \(-1/T\) produce una exponencial; el retardo produce un desplazamiento puro. En fase, el retardo aporta \(-ωT\) radianes, que crece sin límite; un polo se satura en \(-90^\circ\). A baja frecuencia se parecen; en estabilidad, no.

**Aproximación de Padé (primer orden).** Para analizar en frecuencia se usa

\[
\begin{aligned}
e^{-Ts} &\approx \frac{1-Ts/2}{1+Ts/2}
\end{aligned}
\]

Es una aproximación: introduce un cero en \(2/T\) que no existe físicamente.

**Ejemplo resuelto.** \(G(s)=\dfrac{3e^{-2s}}{s+3}\). Se normaliza: \(G=\dfrac{1\cdot e^{-2s}}{s/3+1}\), \(K=1\), \(\tau=1/3\,\text{s}\), \(T=2\,\text{s}\).

\[
\begin{aligned}
y(t) &= 1-e^{-3(t-2)}, \qquad t\ge2
\end{aligned}
\]

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para el ejemplo, calcula \(y(2.5)\) ante un escalón unitario.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para el ejemplo, **TE PIDEN:** calcula \(y(2.5)\) ante un escalón unitario.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
y(2.5) &= 1-e^{-3(0.5)} = 1-e^{-1.5} = 1-0.2231 = 0.7769
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 4: Identificación desde una gráfica

Para identificar un primer orden con retardo:

1. **Valor final** \(y_\infty\): da \(K=y_\infty/A\).
2. **Inicio del movimiento** \(T\): el retardo.
3. **63.2% de \(y_\infty\)**: ocurre en \(t=T+\tau\), así que \(\tau=t_{63.2}-T\).
4. **Verificación**: a \(T+3\tau\) debe estar en el 95%.

**Ejemplo resuelto.** Un escalón de amplitud 2 produce una salida que arranca en \(t=0.4\,\text{s}\), llega a 10 y pasa por 6.32 en \(t=1.5\,\text{s}\).

\[
\begin{aligned}
K &= \frac{10}{2}=5, \qquad T=0.4\,\text{s} \\
\tau &= 1.5-0.4 = 1.1\,\text{s} \\
G(s) &= \frac{5e^{-0.4s}}{1.1s+1}
\end{aligned}
\]

#### Ejercicio 4 (Nivel 2 · Aplicación)

Una planta responde a un escalón de 4 con valor final 20, retardo 0.2 s y \(\tau=0.8\,\text{s}\). Escribe \(G(s)\) y calcula \(y(2\,\text{s})\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una planta responde a un escalón de 4 con valor final 20, retardo 0.2 s y \(\tau=0.8\,\text{s}\). Escribe \(G(s)\) y calcula \(y(2\,\text{s})\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** K &= \frac{20}{4}=5, \qquad G(s)=\frac{5e^{-0.2s}}{0.8s+1} \\
- **Paso 4 · Resultado final:** y(2) &= 20\left(1-e^{-(2-0.2)/0.8}\right) = 20\left(1-e^{-2.25}\right) = 20(0.8946)=17.89 \end{aligned} \]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un horno se modela como \(G(s)=\dfrac{2e^{-5s}}{10s+1}\). Se aplica un escalón de \(50\,^\circ\text{C}\). ¿Cuándo llega al 95% del valor final?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un horno se modela como \(G(s)=\dfrac{2e^{-5s}}{10s+1}\). Se aplica un escalón de \(50\,^\circ\text{C}\). ¿Cuándo llega al 95% del valor final?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
y_\infty &= 2(50)=100\,^\circ\text{C} \\
95\% &: t = T+3\tau = 5+30 = 35\,\text{s}
\end{aligned}
\]

A los \(35\,\text{s}\) del escalón, no a los \(30\): el retardo se suma.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 4; Nise, *Sistemas de control moderno*, Cap. 4.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 10](/curso/control-1/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 12](/curso/control-1/12).
