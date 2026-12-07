# Módulo 20: Anexo de evaluación — Simulacro de examen final

Seis puntos de frecuencia, Nyquist, compensación, estado y método algebraico. Cronométrate: 90 minutos.

**Objetivo:** Resolver un simulacro integral de examen final que articula frecuencia, Nyquist, compensación frecuencial y diseño en espacio de estados.

#### Problema de apertura
Estás frente al examen final completo: debes diagnosticar primero estabilidad en frecuencia, luego compensar márgenes y finalmente verificar controlabilidad y observador en espacio de estados.

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Simulacro de examen final**.

**Ficha conceptual (las 5 preguntas clave para Anexo de evaluación — Simulacro de examen final):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Bloque A — Frecuencia, Nyquist y compensación

**Fundamento teórico:** En **Bloque A — Frecuencia, Nyquist y compensación**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

#### Ejercicio 1 (Nivel 3 · Tipo Parcial)

Para \(L_1(s)=\dfrac{8}{s(s^2+6s+8)}\), halla \(\omega_{pc}\), el margen de ganancia, \(\omega_{gc}\) y el margen de fase.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Para \(L_1(s)=\dfrac{8}{s(s^2+6s+8)}\), halla \(\omega_{pc}\), el margen de ganancia, \(\omega_{gc}\) y el margen de fase.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Factorizando: \(L_1=\dfrac{8}{s(s+2)(s+4)}\).

**Cruce de fase.** \(\angle L=-90^\circ-\arctan(\omega/2)-\arctan(\omega/4)=-180^\circ\). La suma de arcos debe ser \(90^\circ\), lo que ocurre cuando su producto es 1:

\[
\begin{aligned}
\frac{\omega}{2}\cdot\frac{\omega}{4}=1 \implies \omega_{pc}=\sqrt8=2.828\,\text{rad/s}
\end{aligned}
\]

\[
\begin{aligned}
|L(j2.828)| &= \frac{8}{2.828\sqrt{(8+4)(8+16)}} = \frac{8}{2.828(16.97)}=0.1667 \\
\text{MG} &= -20\log(0.1667)=15.56\,\text{dB}
\end{aligned}
\]

**Cruce de ganancia.** \(|L|=1\):

\[
\begin{aligned}
64 &= \omega^2\left[(8-\omega^2)^2+36\omega^2\right]
\end{aligned}
\]

Con \(x=\omega^2\): \(x^3+20x^2+64x-64=0\). La raíz positiva es \(x=0.7947\), \(\omega_{gc}=0.891\,\text{rad/s}\).

\[
\begin{aligned}
\angle L(j0.891) &= -90^\circ-\arctan(0.446)-\arctan(0.223) \\
&= -90-24.03-12.57=-126.6^\circ \\
\text{MF} &= 53.4^\circ
\end{aligned}
\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 2 (Nivel 3 · Tipo Parcial)

Para \(L_2(s)=\dfrac{K(s+3)}{s(s-1)}\), evalúa \(Z=N+P\) para \(K=0.5\) y \(K=2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Para \(L_2(s)=\dfrac{K(s+3)}{s(s-1)}\), evalúa \(Z=N+P\) para \(K=0.5\) y \(K=2\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Polo inestable en \(s=+1\): \(P=1\). El lazo cerrado tiene

\[
\begin{aligned}
s(s-1)+K(s+3) &= s^2+(K-1)s+3K
\end{aligned}
\]

**K=0.5:** \(s^2-0.5s+1.5=0\), raíces \(0.25\pm j1.199\): dos polos en el semiplano derecho, \(Z=2\). Entonces \(N=Z-P=1\): una vuelta horaria alrededor de \(-1\).

**K=2:** \(s^2+s+6=0\), raíces \(-0.5\pm j2.398\): \(Z=0\). Entonces \(N=-1\): una vuelta antihoraria. El lazo es estable para \(K>1\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 3 · Tipo Parcial)

Para \(G_3(s)=\dfrac{1}{s(s+3)}\), diseña un adelanto con \(K_v\ge15\) y \(\text{MF}\ge50^\circ\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Para \(G_3(s)=\dfrac{1}{s(s+3)}\), diseña un adelanto con \(K_v\ge15\) y \(\text{MF}\ge50^\circ\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
**Ganancia para \(K_v=15\):**

\[
\begin{aligned}
K_v &= \lim_{s\to0}s\frac{K}{s(s+3)}=\frac{K}{3}=15 \implies K=45
\end{aligned}
\]

**MF actual.** Cruce: \(45/[\omega\sqrt{\omega^2+9}]=1 \implies \omega=6.381\). Fase \(-154.8^\circ\), MF \(=25.2^\circ\).

**Déficit:** \(50-25.2+5=29.8^\circ\).

\[
\begin{aligned}
\alpha &= \frac{1+\sin29.8^\circ}{1-\sin29.8^\circ}=2.976 \\
\omega_m &: \frac{45}{\omega\sqrt{\omega^2+9}}=0.580 \implies \omega_m=8.56 \\
T &= \frac{1}{8.56\sqrt{2.976}}=0.0677 \\
C(s) &= \frac{1+0.201s}{1+0.0677s}
\end{aligned}
\]

Verificación: fase del adelanto \(29.7^\circ\), fase de \(G\) \(-160.7^\circ\), total \(-131^\circ\): MF \(=49^\circ\), cercano a \(50^\circ\). \(K_v\) no cambia porque \(C(0)=1\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

### Tema 2: Bloque B — Estado y método algebraico

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Para \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(C=\begin{bmatrix}c&1\end{bmatrix}\), halla los valores de \(c\) que hacen el sistema no observable.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Mapa de la pregunta — TE DAN:** Para \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(C=\begin{bmatrix}c&1\end{bmatrix}\), halla los valores de \(c\) que hacen el sistema no observable.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
CA &= \begin{bmatrix}-6&c-5\end{bmatrix} \\
\mathcal O &= \begin{bmatrix}c&1\\-6&c-5\end{bmatrix} \\
\det\mathcal O &= c(c-5)+6 = c^2-5c+6=(c-2)(c-3)
\end{aligned}
\]

No observable para \(c=2\) y \(c=3\).
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Con \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\): coloca el controlador en \(-4\pm j4\), el observador en \(-16,-16\) y halla \(N\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Con \(A=\begin{bmatrix}0&1\\-6&-5\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\): coloca el controlador en \(-4\pm j4\), el observado
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
**Controlador.** \((s+4)^2+16=s^2+8s+32\).

\[
\begin{aligned}
A-BK &= \begin{bmatrix}0&1\\-6-k_1&-5-k_2\end{bmatrix} \\
5+k_2 &= 8 \implies k_2=3 \\
6+k_1 &= 32 \implies k_1=26 \\
K &= \begin{bmatrix}26&3\end{bmatrix}
\end{aligned}
\]

**Observador.** \((s+16)^2=s^2+32s+256\).

\[
\begin{aligned}
A-LC &= \begin{bmatrix}-l_1&1\\-6-l_2&-5\end{bmatrix} \\
5+l_1 &= 32 \implies l_1=27 \\
5(27)+6+l_2 &= 256 \implies l_2=115 \\
L &= \begin{bmatrix}27\\115\end{bmatrix}
\end{aligned}
\]

**Ganancia de referencia.**

\[
\begin{aligned}
A-BK &= \begin{bmatrix}0&1\\-32&-8\end{bmatrix}, \qquad
-A+BK=\begin{bmatrix}0&-1\\32&8\end{bmatrix} \\
(-A+BK)^{-1} &= \frac{1}{32}\begin{bmatrix}8&1\\-32&0\end{bmatrix} \\
C(-A+BK)^{-1}B &= \frac{1}{32} \implies N=32
\end{aligned}
\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 6 (Nivel 3 · Tipo Parcial)

Para \(G=\dfrac{1}{s+1}\), diseña \(T_d=\dfrac{16}{s^2+4s+16}\) con uno y con dos parámetros. Compara el numerador.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Para \(G=\dfrac{1}{s+1}\), diseña \(T_d=\dfrac{16}{s^2+4s+16}\) con uno y con dos parámetros. Compara el numerador.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
**Un parámetro.** Se resuelve \(AP+BQ=D\) con \(P=s\). Para \(A=s+1\), \(B=1\), \(D=s^2+4s+16\):

\[
\begin{aligned}
s(s+1)+Q &= s^2+4s+16 \implies Q=3s+16 \\
C(s) &= \frac{3s+16}{s}
\end{aligned}
\]

El lazo queda \(T=(3s+16)/(s^2+4s+16)\): el cero en \(-5.33\) aumenta el sobrepico.

**Dos parámetros.** \(Q=16\), \(P=s\), \(R_c=3s+16\):

\[
\begin{aligned}
U &= \frac{16}{s}R-\frac{3s+16}{s}Y \\
T &= \frac{16}{s^2+4s+16}
\end{aligned}
\]

Sin cero en el numerador: la respuesta es la del modelo deseado. El integrador en \(P\) mantiene error cero ante escalón y rechazo de perturbaciones.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), caps. 7–9; Nise, *Sistemas de control moderno*, caps. 10 y 12.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 27](/curso/control-2/10) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 29](/curso/control-1/20).

