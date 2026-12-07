# Módulo 15: Compensadores de adelanto y atraso

Vas a diseñar compensadores con la condición de ángulo del lugar de raíces y a implementarlos con redes RC y op-amps.

**Objetivo:** Diseñar compensadores de adelanto y atraso de fase en el plano \(s\) para corregir el régimen transitorio o el error en estado estacionario.

#### Problema de apertura
El lugar de las raíces actual ni siquiera pasa por tu zona de polos deseada. ¿Cómo añades un polo y un cero para doblar las ramas hacia el semiplano izquierdo (adelanto) o multiplicar \(K_v\) sin arruinar los polos dominantes (atraso)?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Compensadores de adelanto y atraso**.

**Ficha conceptual (las 5 preguntas clave para Compensadores de adelanto y atraso):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Compensador de adelanto

Un adelanto tiene la forma

\[
\begin{aligned}
C(s) &= K_c\frac{s+z}{s+p}, \qquad p>z
\end{aligned}
\]

El cero está más cerca del origen que el polo. Su aporte de fase es positivo:

\[
\begin{aligned}
\phi(\omega) &= \arctan\frac{\omega}{z}-\arctan\frac{\omega}{p} > 0
\end{aligned}
\]

**Para qué sirve.** Agrega fase en la zona del cruce, aumenta el margen de fase y permite más ganancia. Acelera la respuesta.

**Diseño por condición de ángulo.** Se elige el polo deseado \(s_d\) del lazo cerrado. La planta debe cumplir:

\[
\begin{aligned}
\angle G(s_d)+\angle C(s_d) &= -180^\circ
\end{aligned}
\]

Si \(\angle G(s_d)\) no llega a \(-180^\circ\), el compensador aporta el déficit \(\phi_c\).

**Ejemplo resuelto.** \(G(s)=\dfrac{1}{s(s+2)}\). Se desea \(\zeta=0.5\), \(\omega_n=6\), es decir, \(s_d=-3\pm j5.196\).

\[
\begin{aligned}
\angle G(s_d) &= -\angle s_d-\angle(s_d+2) \\
&= -120^\circ-100.9^\circ=-220.9^\circ \equiv 139.1^\circ
\end{aligned}
\]

Faltan \(40.9^\circ\) para \(-180^\circ\). Se elige el cero en \(z=3\) (sobre la parte real del polo deseado). Ese cero aporta \(\angle(s_d+3)=90^\circ\). El polo debe aportar:

\[
\begin{aligned}
90^\circ-\angle(s_d+p) &= 40.9^\circ \implies \angle(s_d+p)=49.1^\circ \\
\tan 49.1^\circ &= \frac{5.196}{p-3} \implies p=3+\frac{5.196}{1.154}=7.5
\end{aligned}
\]

\[
\begin{aligned}
C(s) &= K_c\frac{s+3}{s+7.5}
\end{aligned}
\]

La ganancia \(K_c\) se ajusta con la condición de magnitud: \(|C(s_d)G(s_d)|=1\).

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué signo tiene la fase de un adelanto? ¿Y la de un atraso?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué signo tiene la fase de un adelanto? ¿Y la de un atraso? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** Adelanto: fase positiva (el cero actúa antes que el polo). Atraso: fase negativa (el polo actúa antes que el cero).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

Para el ejemplo, calcula \(K_c\) con \(s_d=-3+j5.196\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para el ejemplo, **TE PIDEN:** calcula \(K_c\) con \(s_d=-3+j5.196\).
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** |G(s_d)| &= \frac{1}{|s_d||s_d+2|} = \frac{1}{(6)(5.292)}=0.0315 \\
- **Paso 4 · Resultado final:** |C(s_d)| &= K_c\frac{|s_d+3|}{|s_d+7.5|} = K_c\frac{5.196}{6.874}=0.756K_c \\ |C G| &= 1 \implies 0.756K_c(0.0315)=1 \implies K_c=42.0 \end{aligned} \]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

### Tema 2: Compensador de atraso

Un atraso tiene

\[
\begin{aligned}
C(s) &= K_c\frac{s+z}{s+p}, \qquad p<z
\end{aligned}
\]

El polo está más cerca del origen. Aporta fase negativa, pero **aumenta la ganancia de baja frecuencia**, que es lo que reduce el error estacionario.

**Para qué sirve.** Mejora la precisión sin mover mucho el cruce de ganancia. Se coloca el cero una década por debajo del cruce y el polo una década más abajo.

**Diseño típico.** Si se necesita multiplicar \(K_v\) por \(\beta\):

\[
\begin{aligned}
C(s) &= K_c\frac{s+z}{s+z/\beta}, \qquad \beta>1
\end{aligned}
\]

En baja frecuencia, \(C(0)=K_c\beta\). En alta, \(C(\infty)=K_c\).

**Ejemplo resuelto.** \(G(s)=\dfrac{1}{s(s+1)}\), se quiere \(K_v=20\) con poco cambio de fase en el cruce. El atraso con \(z=0.1\), \(p=0.01\) da \(\beta=10\). Para llegar a \(K_v=20\) hace falta \(K_c=2\):

\[
\begin{aligned}
C(s) &= 2\frac{s+0.1}{s+0.01}
\end{aligned}
\]

En continua vale \(2(0.1/0.01)=20\); en alta frecuencia, 2. El cero y el polo están muy por debajo del cruce (\(\approx4.5\,\text{rad/s}\)), así que su fase en el cruce es pequeña.

#### Ejercicio 3 (Nivel 2 · Aplicación)

Diseña un atraso con \(\beta=5\), cero en \(0.2\), y escribe \(C(s)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Diseña un atraso con \(\beta=5\), cero en \(0.2\), y escribe \(C(s)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
p &= \frac{z}{\beta}=\frac{0.2}{5}=0.04 \\
C(s) &= K_c\frac{s+0.2}{s+0.04}
\end{aligned}
\]

En continua, el factor es \(0.2/0.04=5\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 3: Implementación con RC y op-amps

**Red pasiva de adelanto.** \(R_1\) en serie, \(R_2\) en paralelo con \(C\):

\[
\begin{aligned}
\frac{V_o}{V_i} &= \frac{R_2}{R_1+R_2}\cdot\frac{1+sR_1C}{1+s(R_1\parallel R_2)C}
\end{aligned}
\]

El cero está en \(-1/(R_1C)\) y el polo en \(-1/((R_1\parallel R_2)C)\). Como \(R_1\parallel R_2<R_1\), el polo está más a la izquierda: adelanto.

**Red pasiva de atraso.** \(R_1\) en serie con la entrada y el paralelo \(R_2\parallel C\) a la salida:

\[
\begin{aligned}
\frac{V_o}{V_i} &= \frac{1+sR_2C}{1+s(R_1+R_2)C}
\end{aligned}
\]

El cero está en \(-1/(R_2C)\) y el polo en \(-1/((R_1+R_2)C)\). Como \(R_1+R_2>R_2\), el polo está más cerca del origen: atraso.

**Con op-amp inversor.** La forma general es

\[
\begin{aligned}
C(s) &= -\frac{Z_2(s)}{Z_1(s)}
\end{aligned}
\]

Para un atraso, \(Z_1=R_1\), \(Z_2=R_2\parallel\frac{1}{sC}\):

\[
\begin{aligned}
C(s) &= -\frac{R_2}{R_1}\cdot\frac{1}{1+sR_2C}
\end{aligned}
\]

Para un adelanto, \(Z_1=R_1\parallel\frac{1}{sC}\), \(Z_2=R_2\):

\[
\begin{aligned}
C(s) &= -\frac{R_2}{R_1}\left(1+sR_1C\right)
\end{aligned}
\]

Algebraicamente es un cero, pero en la práctica se agrega un polo lejano para limitar el ruido.

**Ejemplo resuelto.** Adelanto pasivo con \(R_1=10\,\text{k}\Omega\), \(R_2=10\,\text{k}\Omega\), \(C=1\,\mu\text{F}\).

\[
\begin{aligned}
z &= \frac{1}{R_1C}=\frac{1}{(10^4)(10^{-6})}=100\,\text{rad/s} \\
p &= \frac{1}{(R_1\parallel R_2)C}=\frac{1}{(5000)(10^{-6})}=200\,\text{rad/s} \\
\frac{V_o}{V_i} &= 0.5\cdot\frac{1+s/100}{1+s/200}
\end{aligned}
\]

#### Ejercicio 4 (Nivel 2 · Aplicación)

Halla cero y polo de un atraso con \(R_1=100\,\text{k}\Omega\), \(R_2=10\,\text{k}\Omega\), \(C=1\,\mu\text{F}\) en la red pasiva de atraso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla cero y polo de un atraso con \(R_1=100\,\text{k}\Omega\), \(R_2=10\,\text{k}\Omega\), \(C=1\,\mu\text{F}\) en la red pasiva de atraso. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** En la red de atraso, el polo está en \(-1/((R_1+R_2)C)\) y el cero en \(-1/(R_2C)\):
- **Paso 2 · Despeje y cálculo:** \[
- **Paso 3 · Despeje y cálculo:** \begin{aligned}
- **Paso 4 · Resultado final:** p &= -\frac{1}{(1.1\times10^5)(10^{-6})}=-9.09\,\text{rad/s} \\ z &= -\frac{1}{(10^4)(10^{-6})}=-100\,\text{rad/s} \end{aligned} \] El polo está más cerca del origen: atraso.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un adelanto debe aportar \(30^\circ\) en \(\omega=10\,\text{rad/s}\). Elige \(z=10\) y calcula el polo \(p\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un adelanto debe aportar \(30^\circ\) en \(\omega=10\,\text{rad/s}\). Elige \(z=10\) y calcula el polo \(p\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
30^\circ &= \arctan\frac{10}{10}-\arctan\frac{10}{p} \\
45^\circ-\arctan\frac{10}{p} &= 30^\circ \implies \arctan\frac{10}{p}=15^\circ \\
\frac{10}{p} &= \tan15^\circ=0.268 \implies p=37.3\,\text{rad/s}
\end{aligned}
\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 7; Nise, *Sistemas de control moderno*, Cap. 9.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 18](/curso/control-1/18) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 20](/curso/control-1/20).
