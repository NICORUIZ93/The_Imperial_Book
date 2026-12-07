# Módulo 19: Anexo de evaluación — Parciales resueltos

Dos parciales completos, con el mismo formato del examen. Resuelve cada punto en papel antes de abrir la solución.

## Parcial 1

**Objetivo:** Resolver ejercicios integradores de nivel parcial combinando modelado, reducción de bloques, Routh-Hurwitz, error estacionario y lugar de raíces.

#### Problema de apertura
En un parcial no te preguntan un tema aislado: te dan un diagrama físico, te piden estabilidad por Routh, luego error a rampa y finalmente el ajuste de ganancia para un \(M_p\) dado.

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Parciales resueltos**.

**Ficha conceptual (las 5 preguntas clave para Anexo de evaluación — Parciales resueltos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Parcial 1 resuelto paso a paso

#### Ejercicio 1 (Nivel 3 · Tipo Parcial) — Elementos del lazo

**Enunciado.** Un tanque se llena por una válvula motorizada. Un sensor de presión mide el nivel y un PLC compara con la consigna de \(1.5\,\text{m}\). Describe los elementos del lazo y explica por qué es de lazo cerrado.

![Lazo cerrado: referencia, comparador, controlador, planta y sensor](/content/figures/control-1/lazo-cerrado.svg)

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Un tanque se llena por una válvula motorizada. Un sensor de presión mide el nivel y un PLC compara con la consigna de \(1.5\,\text{m}\). Describe los elementos del l
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Referencia \(r\):** nivel deseado, \(1.5\,\text{m}\).
- **Sensor \(H\):** transductor de presión que entrega una señal proporcional al nivel.
- **Comparador:** resta \(e=r-y\) en el PLC.
- **Controlador \(C\):** algoritmo PI/PID que decide la apertura.
- **Actuador:** motor de la válvula.
- **Planta \(G_p\):** tanque, tubería y válvula.
- **Perturbación:** fuga o cambio de demanda aguas abajo.

Es lazo cerrado porque la salida medida \(y\) se resta de la referencia y el resultado modifica la acción. Sin el sensor sería lazo abierto: la válvula se abriría siempre lo mismo.
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

#### Ejercicio 2 (Nivel 3 · Tipo Parcial) — Circuito con op-amp

**Enunciado.** Op-amp inversor con \(R_1=10\,\text{k}\Omega\) de entrada, \(R_2=100\,\text{k}\Omega\) y \(C=1\,\mu\text{F}\) en paralelo con \(R_2\) en la realimentación. Halla \(G(s)\), la ganancia de continua, el polo y el tipo de acción.

![Op-amp inversor con impedancia de entrada y realimentación](/content/figures/control-1/opamp-inversor.svg)

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Op-amp inversor con \(R_1=10\,\text{k}\Omega\) de entrada, \(R_2=100\,\text{k}\Omega\) y \(C=1\,\mu\text{F}\) en paralelo con \(R_2\) en la realimentación. Halla \(G(s)\), la ganancia de continua, el polo y el tipo de acción.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
Z_1 &= R_1 = 10\,\text{k}\Omega \\
Z_2 &= R_2\parallel\frac{1}{sC} = \frac{R_2}{1+sR_2C} \\
G(s) &= -\frac{Z_2}{Z_1} = -\frac{R_2}{R_1(1+sR_2C)} = -\frac{10}{1+0.1s}
\end{aligned}
\]

- Ganancia de continua: \(G(0)=-10\).
- Polo: \(s=-1/(R_2C)=-10\,\text{rad/s}\).
- Acción: proporcional con filtro de primer orden (no es integrador puro).

Verificación en continua: el condensador se abre, \(Z_2=R_2=100\,\text{k}\Omega\), \(G=-100/10=-10\). \(\checkmark\)
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 3 (Nivel 3 · Tipo Parcial) — Primer orden con retardo

**Enunciado.** Un horno responde a \(G(s)=\dfrac{2e^{-5s}}{10s+1}\). Se aplica un escalón de \(50\,^\circ\text{C}\). Halla el valor final, el tiempo al 95% y la temperatura en \(t=20\,\text{s}\).

![Respuesta al escalón de un primer orden](/content/figures/control-1/primer-orden-escalon.svg)

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Un horno responde a \(G(s)=\dfrac{2e^{-5s}}{10s+1}\). Se aplica un escalón de \(50\,^\circ\text{C}\). Halla el valor final, el tiempo al 95% y la temperatura en \(t=20\,\text{s}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
K &= 2, \quad \tau=10\,\text{s}, \quad T=5\,\text{s} \\
y_\infty &= 2(50)=100\,^\circ\text{C} \\
95\% &: t=T+3\tau=5+30=35\,\text{s} \\
y(20) &= 100\left(1-e^{-(20-5)/10}\right) = 100\left(1-e^{-1.5}\right) \\
&= 100(1-0.2231)=77.69\,^\circ\text{C}
\end{aligned}
\]

El retardo se suma al tiempo de subida; no se multiplica por \(\tau\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial) — Acciones de control

**Enunciado.** Para \(G(s)=\dfrac{2}{s+1}\), un control P con \(K_p=4\). Calcula el error ante escalón. Explica qué cambia con I y con D, con un número en cada caso.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Para \(G(s)=\dfrac{2}{s+1}\), un control P con \(K_p=4\). Calcula el error ante escalón. Explica qué cambia con I y con D, con un número en cada caso.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
e_{ss} &= \frac{1}{1+K_pG(0)} = \frac{1}{1+4(2)}=\frac{1}{9}=0.111
\end{aligned}
\]

Queda un \(11.1\%\) del escalón sin corregir.

- **I:** agrega un polo en \(s=0\); el lazo pasa a tipo 1 y \(e_{ss}=0\) ante escalón. El costo es fase negativa y posible oscilación.
- **D:** con \(T_d=0.1\,\text{s}\) agrega un cero en \(-10\). No cambia el error estacionario (la derivada de un error constante es cero), pero reduce el sobrepico y adelanta la respuesta.
- **Ruido:** D amplifica el ruido \(\omega\) veces; con sensor ruidoso hay que filtrarlo.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

## Parcial 2

### Tema 2: Parcial 2 resuelto paso a paso

#### Ejercicio 5 (Nivel 3 · Tipo Parcial) — Lugar de las raíces

**Enunciado.** Para \(G(s)=\dfrac{K}{s(s+2)}\) con realimentación unitaria, halla \(K\) para \(\zeta=0.5\), los polos y el quiebre del lugar.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Para \(G(s)=\dfrac{K}{s(s+2)}\) con realimentación unitaria, halla \(K\) para \(\zeta=0.5\), los polos y el quiebre del lugar.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
T(s) &= \frac{K}{s^2+2s+K} \\
\omega_n &= \sqrt K, \qquad 2\zeta\omega_n=2 \\
\zeta=0.5 &\implies \omega_n=2 \implies K=4 \\
s &= -1\pm j\sqrt3
\end{aligned}
\]

Quiebre: \(K=-s(s+2)=-s^2-2s\), \(dK/ds=-2s-2=0 \implies s=-1\), \(K=1\). Las ramas salen de \(0\) y \(-2\), se juntan en \(-1\) y suben verticales.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 6 (Nivel 3 · Tipo Parcial) — Bode y márgenes

**Enunciado.** Para \(L(s)=\dfrac{10}{s(0.1s+1)}\), halla \(\omega_{gc}\), el margen de fase y el margen de ganancia.

![Bode de magnitud con asíntotas](/content/figures/control-1/bode-magnitud.svg)

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Para \(L(s)=\dfrac{10}{s(0.1s+1)}\), halla \(\omega_{gc}\), el margen de fase y el margen de ganancia.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
|L(j\omega)| &= \frac{10}{\omega\sqrt{1+0.01\omega^2}}=1 \\
100 &= \omega^2(1+0.01\omega^2) \implies \omega_{gc}=7.862\,\text{rad/s} \\
\angle L &= -90^\circ-\arctan(0.7862)=-128.17^\circ \\
\text{MF} &= 180-128.17=51.83^\circ
\end{aligned}
\]

La fase tiende a \(-180^\circ\) pero no lo alcanza en frecuencia finita: \(\text{MG}=\infty\). El lazo es estable y con buen margen.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 7 (Nivel 3 · Tipo Parcial) — Sintonía PID

**Enunciado.** Un ensayo de ganancia crítica da \(K_u=8\) y \(T_u=2\,\text{s}\). Calcula los parámetros PID de Ziegler-Nichols en forma estándar y paralela.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Un ensayo de ganancia crítica da \(K_u=8\) y \(T_u=2\,\text{s}\). Calcula los parámetros PID de Ziegler-Nichols en forma estándar y paralela.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
K_p &= 0.6K_u=4.8 \\
T_i &= \frac{T_u}{2}=1\,\text{s}, \qquad T_d=\frac{T_u}{8}=0.25\,\text{s} \\
K_i &= \frac{K_p}{T_i}=4.8, \qquad K_d=K_pT_d=1.2
\end{aligned}
\]

Forma paralela: \(C(s)=4.8+\dfrac{4.8}{s}+1.2s\). Es una sintonía agresiva: verifica el sobrepico y el límite del actuador.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Tipo Parcial) — Espacio de estados

**Enunciado.** Para \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\), \(D=0\), halla \(G(s)\), sus polos y la ganancia de continua.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** **Enunciado.** Para \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=\begin{bmatrix}0\\1\end{bmatrix}\), \(C=\begin{bmatrix}1&0\end{bmatrix}\), \(D=0\), halla \(G(s)\), sus polos 
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
\det(sI-A) &= \begin{vmatrix}s&-1\\2&s+3\end{vmatrix}=s(s+3)+2=s^2+3s+2 \\
(sI-A)^{-1} &= \frac{1}{s^2+3s+2}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix} \\
G(s) &= C(sI-A)^{-1}B = \frac{1}{s^2+3s+2} \\
\text{polos} &= -1,\,-2, \qquad G(0)=\frac{1}{2}
\end{aligned}
\]

Verificación: \(C(-A)^{-1}B=1/2\). \(\checkmark\)
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), caps. 2–8; los módulos 1–20 de este curso.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 20](/curso/control-1/20) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 22](/curso/control-1/20).

