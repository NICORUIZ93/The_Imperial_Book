# Módulo 14: Acciones básicas de control: P, I, D

Vas a deducir qué hace cada acción sobre el error, cuándo aparece el error estacionario y cómo sintonizar un PID con Ziegler-Nichols.

**Objetivo:** Diagnosticar el efecto individual de las acciones Proporcional (P), Integral (I) y Derivativa (D) sobre el error estacionario, la estabilidad y la respuesta transitoria.

#### Problema de apertura
Un controlador puramente proporcional deja un error permanente del \(8\%\) y si subes \(K_p\) el sistema empieza a oscilar violentamente. ¿Qué hace cada término del PID para eliminar el error sin perder amortiguamiento?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Acciones básicas de control: P, I, D**.

**Ficha conceptual (las 5 preguntas clave para Acciones básicas de control: P, I, D):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: La idea: presente, pasado y tendencia

**Fundamento teórico:** En **La idea: presente, pasado y tendencia**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

El controlador PID combina tres miradas sobre el error \(e(t)=r(t)-y(t)\):

\[
\begin{aligned}
u(t) &= K_p e(t)+K_i\int_0^t e(\tau)d\tau+K_d\frac{de(t)}{dt}
\end{aligned}
\]

En forma de función de transferencia:

\[
\begin{aligned}
C(s) &= K_p+\frac{K_i}{s}+K_d s = K_p\left(1+\frac{1}{T_i s}+T_d s\right)
\end{aligned}
\]

con \(T_i=K_p/K_i\) (tiempo integral) y \(T_d=K_d/K_p\) (tiempo derivativo).

- **P** mira el presente: corrige proporcional al error.
- **I** mira el pasado: acumula el error y lo elimina en régimen.
- **D** mira la tendencia: frena si el error cambia rápido.

### Tema 2: Error en estado estacionario

**Solo P.** Para una planta de continua \(G(0)=K_0\):

\[
\begin{aligned}
e_{ss} &= \frac{1}{1+K_pK_0}
\end{aligned}
\]

Nunca llega a cero con ganancia finita. Subir \(K_p\) reduce el error, pero acerca la inestabilidad.

**PI.** El integrador agrega un polo en \(s=0\) a lazo abierto: el sistema pasa a tipo 1. Ante escalón, \(K_p\to\infty\) y \(e_{ss}=0\).

\[
\begin{aligned}
e_{ss} &= \lim_{s\to0}\frac{s(1/s)}{1+C(s)G(s)} = 0 \quad (\text{si el lazo es estable})
\end{aligned}
\]

**Por qué la I elimina el error.** Si quedara un error constante, el integrador seguiría acumulando y la salida seguiría cambiando: no habría equilibrio. El único equilibrio posible es \(e=0\).

**D no cambia el error estacionario.** La derivada de un error constante es cero: en régimen, la acción D desaparece.

**Ejemplo resuelto.** \(G(s)=\dfrac{2}{s+1}\), \(C=K_p=4\).

\[
\begin{aligned}
e_{ss} &= \frac{1}{1+4(2)} = \frac{1}{9}=0.111
\end{aligned}
\]

Con \(K_p=9\), \(e_{ss}=1/19=0.0526\); con \(K_p=49\), \(0.0101\). Se reduce, no se anula.

![Efecto de subir \(K_p\): menos error y más sobrepico](/content/figures/control-1/efecto-kp.svg)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué acción elimina el error ante escalón? ¿Por qué?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué acción elimina el error ante escalón? ¿Por qué? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** La integral. Agrega un polo en el origen (tipo 1) y acumula el error mientras sea distinto de cero. En régimen, el sistema solo se equilibra con \(e=0\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 3: Cada acción, con números

| Acción | Efecto en la respuesta | Ventaja | Riesgo |
|---|---|---|---|
| P | Más rápida al subir \(K_p\) | Simple, predecible | Deja error; más sobrepico |
| I | Elimina error; más lenta | Precisión en régimen | Oscilación e integrador windup |
| D | Adelanta, frena el sobrepico | Estabiliza y acelera | Amplifica ruido; sensible al muestreo |

**Ejemplo resuelto.** \(G(s)=\dfrac{1}{s(s+1)}\).

Con P, \(K_p=4\): lazo \(s^2+s+4\), \(\zeta=0.25\), \(M_p=44.4\%\). Ante escalón el error es 0 (tipo 1); ante rampa vale \(1/K_v=1\), el 100% de la pendiente. El P no cambia el tipo, así que no reduce ese error de rampa.

Con PI, \(C=K_p(1+1/(T_i s))\): el lazo pasa a tipo 2 y anula el error de rampa, pero agrega fase negativa y reduce el margen.

Con PD, \(C=K_p(1+T_d s)\): el cero en \(-1/T_d\) atrae el lugar hacia la izquierda y permite más \(K_p\) antes de oscilar.

### Tema 4: Sintonía de Ziegler-Nichols

**Método de ganancia crítica (lazo cerrado).** Se sube \(K_p\) con I y D en cero hasta que el sistema oscile sin decaer. Esa ganancia es \(K_u\) y el periodo, \(T_u\).

\[
\begin{aligned}
\text{PID: } K_p &= 0.6K_u, \qquad T_i=\frac{T_u}{2}, \qquad T_d=\frac{T_u}{8}
\end{aligned}
\]

En forma paralela:

\[
\begin{aligned}
K_i &= \frac{K_p}{T_i} = \frac{1.2K_u}{T_u}, \qquad K_d=K_pT_d=\frac{0.075K_uT_u}{1}
\end{aligned}
\]

**Método de la curva de reacción (lazo abierto).** Se aproxima la planta a \(G\approx\dfrac{K e^{-Ls}}{\tau s+1}\) y se leen \(K\), \(\tau\), \(L\):

\[
\begin{aligned}
\text{PID: } K_p &= \frac{1.2\tau}{KL}, \qquad T_i=2L, \qquad T_d=0.5L
\end{aligned}
\]

**Ejemplo resuelto.** Ensayo de ganancia crítica: \(K_u=8\), \(T_u=2\,\text{s}\).

\[
\begin{aligned}
K_p &= 0.6(8)=4.8, \qquad T_i=1\,\text{s}, \qquad T_d=0.25\,\text{s} \\
K_i &= \frac{4.8}{1}=4.8, \qquad K_d=4.8(0.25)=1.2
\end{aligned}
\]

**Advertencia.** Ziegler-Nichols da una sintonía agresiva, con sobrepico típico del 25–50%. Es un punto de partida, no un diseño final.

#### Ejercicio 2 (Nivel 1 · Básico)

Con \(K_u=10\), \(T_u=4\,\text{s}\), calcula los parámetros PID de Ziegler-Nichols.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con \(K_u=10\), \(T_u=4\,\text{s}\), **TE PIDEN:** calcula los parámetros PID de Ziegler-Nichols.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
K_p &= 6, \qquad T_i=2\,\text{s}, \qquad T_d=0.5\,\text{s} \\
K_i &= 3, \qquad K_d=3
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Una planta tiene \(K=2\), \(\tau=6\,\text{s}\), \(L=1.5\,\text{s}\). Calcula el PID por curva de reacción.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una planta tiene \(K=2\), \(\tau=6\,\text{s}\), \(L=1.5\,\text{s}\). **TE PIDEN:** Calcula el PID por curva de reacción.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** K_p &= \frac{1.2(6)}{2(1.5)} = \frac{7.2}{3}=2.4 \\
- **Paso 4 · Resultado final:** T_i &= 3\,\text{s}, \qquad T_d=0.75\,\text{s} \\ K_i &= \frac{2.4}{3}=0.8, \qquad K_d=2.4(0.75)=1.8 \end{aligned} \]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

### Tema 5: Ventajas y desventajas (punto de examen)

**P.** Ventaja: respuesta inmediata y fácil de entender. Desventaja: deja error y, si se sube demasiado, reduce el margen de fase.

**I.** Ventaja: error cero ante escalón y rechazo de perturbaciones constantes. Desventaja: agrega retraso de fase (\(-90^\circ\)), puede oscilar y sufre windup cuando el actuador satura.

**D.** Ventaja: anticipa y amortigua, mejora el margen de fase. Desventaja: amplifica ruido de alta frecuencia, no debe usarse con señales ruidosas sin filtro, y en sistemas con retardo grande puede empeorar.

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Por qué un PID con D puede empeorar una señal de sensor ruidosa?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Por qué un PID con D puede empeorar una señal de sensor ruidosa? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Paso 1 · Planteamiento:** Porque la derivada de un ruido de alta frecuencia es grande: \(d/dt\) multiplica la amplitud por \(\omega\).
- **Paso 2 · Despeje y cálculo:** El término D responde a ese ruido y satura el actuador.
- **Paso 3 · Despeje y cálculo:** Se soluciona filtrando la derivada o usando \(T_d\) pequeño.
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Diseña un PI para \(G(s)=\dfrac{1}{s+1}\) que elimine el error ante escalón y mantenga \(\zeta\ge0.7\). Usa \(T_i=0.5\,\text{s}\) y calcula el \(K_p\) máximo aproximado.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Diseña un PI para \(G(s)=\dfrac{1}{s+1}\) que elimine el error ante escalón y mantenga \(\zeta\ge0.7\). Usa \(T_i=0.5\,\text{s}\) y calcula el \(K_p\) máximo aproximado.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
C(s) &= K_p\left(1+\frac{1}{0.5s}\right)=K_p\frac{s+2}{s} \\
L(s) &= \frac{K_p(s+2)}{s(s+1)}
\end{aligned}
\]

El lazo cerrado es \(s^2+(1+K_p)s+2K_p=0\). Igualando a \(s^2+2\zeta\omega_n s+\omega_n^2\):

\[
\begin{aligned}
\omega_n &= \sqrt{2K_p}, \qquad \zeta=\frac{1+K_p}{2\sqrt{2K_p}} \\
\zeta\ge0.7 &\implies (1+K_p)^2 \ge 3.92K_p \\
K_p^2-1.92K_p+1 &\ge0
\end{aligned}
\]

El discriminante es negativo: la desigualdad se cumple para todo \(K_p>0\). Cualquier ganancia positiva mantiene \(\zeta>0.7\). \(\checkmark\)
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 8; Nise, *Sistemas de control moderno*, Cap. 9.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 17](/curso/control-1/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 19](/curso/control-1/19).

