# Módulo 18: Compensación en el dominio de la frecuencia

Vas a diseñar adelantos y atrasos con Bode a partir del margen de fase y de \(K_v\), y a medir la robustez con la sensibilidad.

**Objetivo:** Calcular márgenes de ganancia y fase en Bode y diseñar compensadores de adelanto o atraso en frecuencia para cumplir especificaciones de estabilidad relativa y \(K_v\).

#### Problema de apertura
Te piden simultáneamente \(K_v \ge 20\,\text{s}^{-1}\) y un margen de fase de al menos \(50^\circ\). Subir la ganancia para lograr \(K_v\) reduce el margen de fase a \(15^\circ\): ¿cómo recuperas fase en la frecuencia de cruce?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Compensación en el dominio de la frecuencia**.

**Ficha conceptual (las 5 preguntas clave para Compensación en el dominio de la frecuencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Adelanto por margen de fase

Forma del adelanto:

\[
\begin{aligned}
C(s) &= \frac{1+\alpha Ts}{1+Ts}, \qquad \alpha>1
\end{aligned}
\]

El cero está en \(-1/(\alpha T)\) y el polo en \(-1/T\). La fase máxima ocurre en la media geométrica:

\[
\begin{aligned}
\omega_m &= \frac{1}{T\sqrt\alpha}, \qquad \sin\phi_{\max}=\frac{\alpha-1}{\alpha+1}
\end{aligned}
\]

**Procedimiento.**

1. Calcula el margen de fase actual y el déficit \(\phi_d=\text{MF}_{d}-(\text{MF}_{actual})+5^\circ\) de seguridad.
2. Despeja \(\alpha=\dfrac{1+\sin\phi_d}{1-\sin\phi_d}\).
3. Encuentra el nuevo cruce \(\omega_m\) donde \(|G(j\omega_m)|=1/\sqrt\alpha\).
4. Calcula \(T=\dfrac{1}{\omega_m\sqrt\alpha}\).
5. Verifica el margen resultante.

**Ejemplo resuelto.** \(G(s)=\dfrac{10}{s(s+1)}\), objetivo \(\text{MF}\ge50^\circ\).

Cruce actual: \(|G|=1\) en \(\omega=3.084\), fase \(-162^\circ\), MF \(=18^\circ\). Déficit: \(50-18+5=37^\circ\).

\[
\begin{aligned}
\alpha &= \frac{1+\sin37^\circ}{1-\sin37^\circ} = \frac{1.602}{0.398}=4.03 \\
\omega_m &: \frac{10}{\omega\sqrt{\omega^2+1}}=\frac{1}{\sqrt{4.03}}=0.498 \implies \omega_m=4.43 \\
T &= \frac{1}{4.43\sqrt{4.03}}=0.112\,\text{s} \\
C(s) &= \frac{1+0.451s}{1+0.112s}
\end{aligned}
\]

Fase aportada en \(\omega_m\): \(37^\circ\). Fase de \(G\): \(-90^\circ-\arctan(4.43)=-167.3^\circ\). Total \(-130.3^\circ\): MF \(=49.7^\circ\). \(\checkmark\)

![Bode del lazo antes y después del adelanto](/content/figures/control-1/adelanto-bode.svg)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué hace un adelanto con la ganancia de continua?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué hace un adelanto con la ganancia de continua? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** No la cambia: \(C(0)=1\). El adelanto modifica la fase y la ganancia en la zona del cruce, no el error estacionario.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 2: Atraso por margen de fase y \(K_v\)

Forma del atraso:

\[
\begin{aligned}
C(s) &= \frac{s+z}{s+p}, \qquad z=\beta p, \quad \beta>1
\end{aligned}
\]

En continua, \(C(0)=\beta\): multiplica \(K_v\) por \(\beta\). En alta frecuencia, \(C(\infty)=1\): no mueve el cruce si se coloca muy abajo.

**Procedimiento.**

1. Calcula el \(\beta\) necesario para el \(K_v\) pedido.
2. Coloca el cero una década por debajo del cruce: \(z=\omega_{gc}/10\).
3. Coloca el polo en \(p=z/\beta\).
4. Verifica que la pérdida de fase en el cruce sea pequeña (5–10°).

**Ejemplo resuelto.** \(G(s)=\dfrac{1}{s(s+1)}\), se quiere \(K_v=10\) conservando MF \(\ge45^\circ\).

El cruce actual es \(\omega_{gc}=0.786\), MF \(=51.8^\circ\). Se necesita \(\beta=10\).

\[
\begin{aligned}
z &= \frac{0.786}{10}=0.0786, \qquad p=\frac{0.0786}{10}=0.00786 \\
C(s) &= \frac{s+0.0786}{s+0.00786}
\end{aligned}
\]

Pérdida de fase en el cruce:

\[
\begin{aligned}
\phi &= \arctan\frac{0.786}{0.0786}-\arctan\frac{0.786}{0.00786} \\
&= 84.3^\circ-89.4^\circ=-5.1^\circ
\end{aligned}
\]

Nuevo MF: \(51.8-5.1=46.7^\circ\). \(\checkmark\) Y \(K_v=10\).

#### Ejercicio 2 (Nivel 2 · Aplicación)

Diseña un atraso para \(G=\dfrac{2}{s(s+1)}\) con \(K_v=20\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Diseña un atraso para \(G=\dfrac{2}{s(s+1)}\) con \(K_v=20\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \(K_v\) actual \(=2\).
- **Paso 2 · Despeje y cálculo:** Se necesita \(\beta=10\).
- **Paso 3 · Despeje y cálculo:** El cruce actual: \(2/[\omega\sqrt{\omega^2+1}]=1\) implica \(\omega=1.250\). \(z=0.1250\), \(p=0.01250\):
- **Paso 4 · Resultado final:** \[ \begin{aligned} C(s) &= \frac{s+0.1272}{s+0.01272} \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Tema 3: Atraso-adelanto y sensibilidad

**Atraso-adelanto.** Combina las dos ideas: el atraso mejora el régimen y el adelanto el margen. Se diseña primero el atraso para \(K_v\) y después el adelanto para el MF, verificando que las fases no se cancelen.

**Sensibilidad.** La función de sensibilidad mide cuánto cambia la salida ante un cambio de la planta:

\[
\begin{aligned}
S(s) &= \frac{1}{1+L(s)}
\end{aligned}
\]

Su valor máximo \(M_s=\max|S(j\omega)|\) indica robustez. Valores típicos:

| \(M_s\) | Interpretación |
|---|---|
| 1.2–1.5 | Robusto, conservador |
| 1.5–2.0 | Aceptable, poco margen |
| \(>2\) | Frágil, oscilatorio |

**Relación con los márgenes.** Un MF pequeño implica \(M_s\) grande: el pico de sensibilidad crece cuando el diagrama pasa cerca de \(-1\).

**Ejemplo resuelto.** \(L=\dfrac{10}{s(s+1)}\). En el cruce \(\omega=3.084\),

\[
\begin{aligned}
L(j3.084) &= -0.951-j0.308 \\
1+L &= 0.049-j0.308 \\
|S| &= \frac{1}{|1+L|}=\frac{1}{0.312}=3.20
\end{aligned}
\]

El máximo es \(M_s\approx3.35\) cerca de \(\omega=3.24\). Un margen de fase de \(18^\circ\) ya anuncia esa fragilidad: el diagrama pasa muy cerca de \(-1\).

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Qué indica \(M_s=3\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué indica \(M_s=3\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La respuesta en frecuencia evalúa \(G(j\omega)\) en magnitud (\(20\log_{10}|G|\) en dB) y fase (en grados). La estabilidad relativa en lazo cerrado se mide por el margen de fase (en \(|G|=1\)) y el margen de ganancia (en \(\angle G = -180^\circ\)).
- **Paso 1 · Planteamiento:** Un pico de sensibilidad muy alto: el lazo amplifica perturbaciones y cambios de planta casi al triple en alguna frecuencia.
- **Paso 2 · Despeje y cálculo:** Es un diseño frágil, con poco margen de fase y sobrepico grande.
- **Comprobación:** Comprueba pendientes asintóticas (\(\pm 20\,\text{dB/déc}\) por polo/cero simple) y que los márgenes positivos aseguren estabilidad.

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Un adelanto tiene \(\alpha=9\). Calcula la fase máxima que aporta y la frecuencia donde ocurre si \(T=0.05\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un adelanto tiene \(\alpha=9\). Calcula la fase máxima que aporta y la frecuencia donde ocurre si \(T=0.05\,\text{s}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
\sin\phi_{\max} &= \frac{9-1}{9+1}=0.8 \implies \phi_{\max}=53.13^\circ \\
\omega_m &= \frac{1}{0.05\sqrt9}=\frac{1}{0.15}=6.667\,\text{rad/s}
\end{aligned}
\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

¿Por qué no conviene poner el polo del atraso justo en el cruce?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** ¿Por qué no conviene poner el polo del atraso justo en el cruce?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Porque el polo aporta \(-45^\circ\) exactamente en su frecuencia y más retraso por encima. En el cruce, esa fase negativa reduce el margen de fase y puede desestabilizar. Por eso el polo se coloca una década o más por debajo del cruce.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 7; Nise, *Sistemas de control moderno*, Cap. 9.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 23](/curso/control-1/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 25](/curso/control-2/6).
