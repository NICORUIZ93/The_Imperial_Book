# Módulo 5: Circuitos de segundo orden RLC

**Vienes de:** [Circuitos, módulo 12](/curso/electronica-i/4) — ya dominas transitorios RC y RL de primer orden.
**Necesitas:** EDO de segundo orden ([Cálculo, módulo 13](/curso/calculo/13)) y complejos ([Matemáticas Base, módulo 10](/curso/matematicas-base/10)).
**Al terminar podrás:**
- Plantear la EDO de un circuito RLC serie y paralelo usando Kirchhoff.
- **Deducir de dónde salen** \(\alpha = \frac{R}{2L}\) (serie), \(\alpha = \frac{1}{2RC}\) (paralelo) y \(\omega_0 = \frac{1}{\sqrt{LC}}\).
- Resolver respuestas naturales y al escalón en los tres regímenes de amortiguamiento.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Circuitos de segundo orden RLC**.

**Ficha conceptual (las 5 preguntas clave para Circuitos de segundo orden RLC):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Comportamiento dinámico de \(C, L\) y dispositivos activos (Op-Amp, diodos, BJT, MOSFET). |
| **Para qué sirve** | Amplificar señales, filtrar ruido, conmutar cargas y modelar transitorios reales. |
| **De dónde sale** | De la física de campos (\(i=C\,dv/dt, v=L\,di/dt\)) y uniones semiconductoras. |
| **Por qué se aplica aquí** | Porque conecta el análisis de circuitos lineales con la electrónica real de sensores y actuadores. |
| **Cómo se comprueba** | Validando continuidad en \(t=0^+\), región de operación (activa/saturación/corte) y límites de rieles. |


### Tema 1: RLC serie sin fuente: EDO y deducción de α y ω₀ · Integración · 40 min

#### Problema de apertura
Al juntar una resistencia, una bobina y un capacitor en un mismo lazo aparecen oscilaciones. ¿De dónde salen exactamente \(\alpha = \frac{R}{2L}\) y \(\omega_0 = \frac{1}{\sqrt{LC}}\)?

#### De dónde salen \(\alpha = \dfrac{R}{2L}\) y \(\omega_0 = \dfrac{1}{\sqrt{LC}}\)
Considera un resistor \(R\), un inductor \(L\) y un capacitor \(C\) en una sola malla cerrada sin fuentes externas. Aplicando **LKV** alrededor de la malla:

![Circuito RLC serie sin fuente](/content/figures/circuitos/c13-rlc-serie.svg)

\[
R i + L \frac{di}{dt} + v_C = 0
\]

Como todos están en serie, \(i = C\frac{dv_C}{dt}\) y \(\frac{di}{dt} = C\frac{d^2 v_C}{dt^2}\). Sustituyendo y dividiendo todo entre \(LC\) resulta la EDO lineal homogénea de segundo orden:

\[
\frac{d^2 v_C}{dt^2} + \frac{R}{L}\frac{dv_C}{dt} + \frac{1}{LC} v_C = 0
\]

Como demostramos en [Cálculo, módulo 13](/curso/calculo/13), proponemos \(v_C(t) = A e^{st}\) y obtenemos la **ecuación característica**:

\[
s^2 + \frac{R}{L} s + \frac{1}{LC} = 0
\]

Aplicamos la fórmula cuadrática ([Matemáticas Base, módulo 5](/curso/matematicas-base/5)):

\[
\begin{aligned}
s_{1,2} &= \frac{-\frac{R}{L} \pm \sqrt{\left(\frac{R}{L}\right)^2 - \frac{4}{LC}}}{2} = -\frac{R}{2L} \pm \sqrt{\left(\frac{R}{2L}\right)^2 - \frac{1}{LC}}
\end{aligned}
\]

¡De aquí nacen exactamente las dos definiciones fundamentales! Llamamos **frecuencia neperiana (coeficiente de amortiguamiento)** a \(\alpha\) y **frecuencia natural no amortiguada** a \(\omega_0\):

\[
\boxed{\,\alpha_{\text{serie}} = \frac{R}{2L}, \qquad \omega_0 = \frac{1}{\sqrt{LC}}, \qquad s_{1,2} = -\alpha \pm \sqrt{\alpha^2 - \omega_0^2}\,}
\]

#### Cómo hallar la segunda condición inicial \(\dfrac{dv_C}{dt}(0^+)\) o \(\dfrac{di_L}{dt}(0^+)\)
En un circuito de 2.º orden tienes dos constantes por hallar (\(A_1, A_2\) o \(A, B\)), así que necesitas dos ecuaciones en \(t = 0^+\):
1. El valor inicial \(v_C(0^+) = v_C(0^-)\) (o \(i_L(0^+) = i_L(0^-)\)).
2. Su derivada inicial, que **siempre sale de las leyes de los elementos** evaluadas en \(t = 0^+\):

\[
\boxed{\,\frac{dv_C}{dt}(0^+) = \frac{i_C(0^+)}{C}, \qquad \frac{di_L}{dt}(0^+) = \frac{v_L(0^+)}{L}\,}
\]

Para hallar \(i_C(0^+)\) o \(v_L(0^+)\), dibuja el circuito en \(t = 0^+\) reemplazando el capacitor por una fuente de voltaje fija \(v_C(0^+)\) y el inductor por una fuente de corriente fija \(i_L(0^+)\), y aplica LKC/LKV.

### Tema 2: Sobreamortiguado, crítico, subamortiguado y RLC paralelo · Integración · 35 min

1. **\(\alpha > \omega_0\) (Sobreamortiguado):** dos raíces reales negativas \(s_1, s_2\): \(v_C(t) = A_1 e^{s_1 t} + A_2 e^{s_2 t}\).
2. **\(\alpha = \omega_0\) (Críticamente amortiguado):** raíz repetida \(s = -\alpha\): \(v_C(t) = (A_1 + A_2 t)e^{-\alpha t}\).
3. **\(\alpha < \omega_0\) (Subamortiguado):** raíces complejas \(s = -\alpha \pm j\omega_d\) donde \(\omega_d = \sqrt{\omega_0^2 - \alpha^2}\). Por Euler ([Cálculo, módulo 13](/curso/calculo/13)):
\[v_C(t) = e^{-\alpha t}\bigl(A\cos\omega_d t + B\operatorname{sen}\omega_d t\bigr)\]

![Tres regímenes de respuesta natural en un RLC](/content/figures/circuitos/c13-rlc-casos.svg)

En un **RLC paralelo** (aplicando LKC en el nodo común y derivando respecto al tiempo) se obtiene \(s^2 + \frac{1}{RC}s + \frac{1}{LC} = 0\), de donde \(\boxed{\,\alpha_{\text{paralelo}} = \frac{1}{2RC}\,}\) y la misma \(\omega_0 = \frac{1}{\sqrt{LC}}\).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Cálculo de α y ω₀ en RLC serie](/content/figures/circuitos/electronica-i-m5-fig2-72.svg)

Un circuito RLC serie tiene \(R = 10\,\Omega\), \(L = 0.5\,\text{H}\) y \(C = 2\,\text{mF}\). Halla \(\alpha\), \(\omega_0\) y clasifica el amortiguamiento.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Al juntar una resistencia, una bobina y un capacitor en un mismo lazo aparecen oscilaciones. **TE PIDEN:** ¿De dónde salen exactamente \(\alpha = \frac{R}{2L}\) y \(\omega_0 = \frac{1}{\sqrt{LC}}\)? Considera un resistor \(R\), un inductor \(L\) y un capacitor \(C\) en una sola malla cerrada sin fuentes externas. Aplicando **LKV** alrededor de la malla: \[ R i + L \frac{di}{dt} + v_C = 0 \] Como todos están en serie, \(i = C\frac{dv_C}{dt}\) y \(\frac{di}{dt} = C\frac{d^2 v_C}{dt^2}\). Sustituyendo y dividiendo todo entre \(LC\) resulta la EDO lineal homogénea de segundo orden: \[ \frac{d^2 v_C}{dt^2} + \frac{R}{L}\frac{dv_C}{dt} + \frac{1}{LC} v_C = 0 \] Como demostramos en [Cálculo, módulo 13](/curso/calculo/13), proponemos \(v_C(t) = A e^{st}\) y obtenemos la **ecuación característica**: \[ s^2 + \frac{R}{L} s + \frac{1}{LC} = 0 \] Aplicamos la fórmula cuadrática ([Matemáticas Base, módulo 5](/curso/matematicas-base/5)): \[ \begin{aligned} s_{1,2} &= \frac{-\frac{R}{L} \pm \sqrt{\left(\frac{R}{L}\right)^2 - \frac{4}{LC}}}{2} = -\frac{R}{2L} \pm \sqrt{\left(\frac{R}{2L}\right)^2 - \frac{1}{LC}} \end{aligned} \] ¡De aquí nacen exactamente las dos definiciones fundamentales! Llamamos **frecuencia neperiana (coeficiente de amortiguamiento)** a \(\alpha\) y **frecuencia natural no amortiguada** a \(\omega_0\): \[ \boxed{\,\alpha_{\text{serie}} = \frac{R}{2L}, \qquad \omega_0 = \frac{1}{\sqrt{LC}}, \qquad s_{1,2} = -\alpha \pm \sqrt{\alpha^2 - \omega_0^2}\,} \] En un circuito de 2.º orden tienes dos constantes por hallar (\(A_1, A_2\) o \(A, B\)), así que necesitas dos ecuaciones en \(t = 0^+\): 1. El valor inicial \(v_C(0^+) = v_C(0^-)\) (o \(i_L(0^+) = i_L(0^-)\)). 2. Su derivada inicial, que **siempre sale de las leyes de los elementos** evaluadas en \(t = 0^+\): \[ \boxed{\,\frac{dv_C}{dt}(0^+) = \frac{i_C(0^+)}{C}, \qquad \frac{di_L}{dt}(0^+) = \frac{v_L(0^+)}{L}\,} \] Para hallar \(i_C(0^+)\) o \(v_L(0^+)\), dibuja el circuito en \(t = 0^+\) reemplazando el capacitor por una fuente de voltaje fija \(v_C(0^+)\) y el inductor por una fuente de corriente fija \(i_L(0^+)\), y aplica LKC/LKV. 1. **\(\alpha > \omega_0\) (Sobreamortiguado):** dos raíces reales negativas \(s_1, s_2\): \(v_C(t) = A_1 e^{s_1 t} + A_2 e^{s_2 t}\). 2. **\(\alpha = \omega_0\) (Críticamente amortiguado):** raíz repetida \(s = -\alpha\): \(v_C(t) = (A_1 + A_2 t)e^{-\alpha t}\). 3. **\(\alpha < \omega_0\) (Subamortiguado):** raíces complejas \(s = -\alpha \pm j\omega_d\) donde \(\omega_d = \sqrt{\omega_0^2 - \alpha^2}\). Por Euler ([Cálculo, módulo 13](/curso/calculo/13)): \[v_C(t) = e^{-\alpha t}\bigl(A\cos\omega_d t + B\operatorname{sen}\omega_d t\bigr)\] En un **RLC paralelo** (aplicando LKC en el nodo común y derivando respecto al tiempo) se obtiene \(s^2 + \frac{1}{RC}s + \frac{1}{LC} = 0\), de donde \(\boxed{\,\alpha_{\text{paralelo}} = \frac{1}{2RC}\,}\) y la misma \(\omega_0 = \frac{1}{\sqrt{LC}}\). Un circuito RLC serie tiene \(R = 10\,\Omega\), \(L = 0.5\,\text{H}\) y \(C = 2\,\text{mF}\). Halla \(\alpha\), \(\omega_0\) y clasifica el amortiguamiento.
- **Regla aplicada y por qué (teoría):** En un BJT en región activa, la unión base-emisor está en directa (\(V_{BE} \approx 0.7\,\text{V}\)) y la corriente de colector es controlada por la base: \(I_C = \beta I_B\), con \(I_E = I_C + I_B\). Si al resolver resulta \(V_{CE} < V_{CE,\text{sat}} \approx 0.2\,\text{V}\), el transistor entra en saturación.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[\alpha = \frac{R}{2L} = \frac{10}{2(0.5)} = \mathbf{10\,\text{Np/s}}, \qquad \omega_0 = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{0.5(2\times 10^{-3})}} \approx \mathbf{31.62\,\text{rad/s}}\]\nComo \(\alpha < \omega_0\), es **subamortiguado**.
- **Comprobación:** Comprueba que \(I_B > 0\) y que \(V_{CE} > 0.2\,\text{V}\) (activa) o \(I_C < \beta I_B\) (saturación).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![RLC serie críticamente amortiguado](/content/figures/circuitos/electronica-i-m5-fig3-72.svg)

Para \(L = 1\,\text{H}\) y \(C = 0.04\,\text{F}\), ¿qué resistencia \(R\) produce amortiguamiento crítico?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(L = 1\,\text{H}\) y \(C = 0.04\,\text{F}\), **TE PIDEN:** ¿qué resistencia \(R\) produce amortiguamiento crítico?
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Exigimos \(\alpha = \omega_0\): \(\frac{R}{2L} = \frac{1}{\sqrt{LC}} \implies R = 2\sqrt{\frac{L}{C}} = 2\sqrt{25} = \mathbf{10\,\Omega}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Raíces en RLC paralelo](/content/figures/circuitos/electronica-i-m5-fig4-72.svg)

Un RLC paralelo tiene \(R = 250\,\Omega\), \(L = 10\,\text{mH}\) y \(C = 10\,\mu\text{F}\). Halla \(\alpha\) y \(\omega_0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un RLC paralelo tiene \(R = 250\,\Omega\), \(L = 10\,\text{mH}\) y \(C = 10\,\mu\text{F}\). **TE PIDEN:** Halla \(\alpha\) y \(\omega_0\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[\alpha = \frac{1}{2RC} = \mathbf{200\,\text{Np/s}}, \qquad \omega_0 = \frac{1}{\sqrt{10^{-2}\cdot 10^{-5}}} = \mathbf{3162.3\,\text{rad/s}}\]\nComo \(\alpha < \omega_0\), es **subamortiguado**.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Respuesta natural RLC serie completo](/content/figures/circuitos/electronica-i-m5-fig5-72.svg)

En el RLC serie sin fuente (\(R = 6\,\Omega, L = 1\,\text{H}, C = 0.125\,\text{F}\)), \(v_C(0) = 10\,\text{V}\) e \(i(0) = 0\). Halla \(v_C(t)\) para \(t > 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el RLC serie sin fuente (\(R = 6\,\Omega, L = 1\,\text{H}, C = 0.125\,\text{F}\)), \(v_C(0) = 10\,\text{V}\) e \(i(0) = 0\). **TE PIDEN:** Halla \(v_C(t)\) para \(t > 0\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(\alpha = 3, \omega_0^2 = 8 \implies s = -3 \pm \sqrt{9-8} = -2, -4\).\nDe \(A_1 + A_2 = 10\) y \(-2A_1 - 4A_2 = 0\): \(A_1 = 20, A_2 = -10\). **Respuesta:** \(\mathbf{v_C(t) = 20e^{-2t} - 10e^{-4t}\,\text{V}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Respuesta subamortiguada con Euler](/content/figures/circuitos/electronica-i-m5-fig6-72.svg)

En un RLC serie (\(R = 2\,\Omega, L = 1\,\text{H}, C = 0.2\,\text{F}\)) con \(v_C(0) = 4\,\text{V}\) e \(i(0) = 0\), halla \(v_C(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En un RLC serie (\(R = 2\,\Omega, L = 1\,\text{H}, C = 0.2\,\text{F}\)) con \(v_C(0) = 4\,\text{V}\) e \(i(0) = 0\), **TE PIDEN:** halla \(v_C(t)\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(\alpha = 1, \omega_0^2 = 5, \omega_d = \sqrt{5-1} = 2\). \(A = 4, -A + 2B = 0 \implies B = 2\). **Respuesta:** \(\mathbf{v_C(t) = e^{-t}(4\cos 2t + 2\operatorname{sen} 2t)\,\text{V}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Respuesta al escalón RLC serie](/content/figures/circuitos/electronica-i-m5-fig7-72.svg)

Al circuito del ejercicio 4 inicialmente en reposo (\(v_C(0)=0, i(0)=0\)) se le aplica un escalón \(V_s = 12\,\text{V}\) en \(t=0\). Halla \(v_C(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Al circuito del ejercicio 4 inicialmente en reposo (\(v_C(0)=0, i(0)=0\)) se le aplica un escalón \(V_s = 12\,\text{V}\) en \(t=0\). **TE PIDEN:** Halla \(v_C(t)\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(v_C(\infty) = 12\). \(v_C(t) = 12 - 24e^{-2t} + 12e^{-4t}\,\text{V}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Hallar dv_C/dt(0+) desde LKC](/content/figures/circuitos/electronica-i-m5-fig8-72.svg)

En un RLC paralelo (\(R = 100\,\Omega, L = 0.25\,\text{H}, C = 100\,\mu\text{F}\)) con \(v(0^+) = 0\) e \(i_L(0^+) = 2\,\text{A}\), halla \(\frac{dv}{dt}(0^+)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En un RLC paralelo (\(R = 100\,\Omega, L = 0.25\,\text{H}, C = 100\,\mu\text{F}\)) con \(v(0^+) = 0\) e \(i_L(0^+) = 2\,\text{A}\), **TE PIDEN:** halla \(\frac{dv}{dt}(0^+)\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Por LKC en \(0^+\): \(i_C(0^+) = -2\,\text{A} \implies \frac{dv}{dt}(0^+) = \frac{-2}{10^{-4}} = \mathbf{-20\,000\,\text{V/s}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Oscilador sin pérdidas (R = 0)](/content/figures/circuitos/electronica-i-m5-fig9-72.svg)

Si en el ejercicio 1 hacemos \(R \to 0\), ¿cómo queda la respuesta natural?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si en el ejercicio 1 hacemos \(R \to 0\), **TE PIDEN:** ¿cómo queda la respuesta natural?
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(\alpha = 0 \implies s = \pm j\omega_0\): oscilación sostenida sin amortiguamiento \(v_C(t) = V_0\cos(\omega_0 t)\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si un RLC serie con \(R = 0\) se amortigua o oscila para siempre.

<details>
<summary>Comprobar predicción</summary>

Oscila sin amortiguarse (\(\alpha = 0\)).

</details>

#### Detecta el error
Un compañero usó \(\alpha = \frac{R}{2L}\) en un RLC **paralelo**. Corrige con \(\alpha_{\text{par}} = \frac{1}{2RC}\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 12](/curso/electronica-i/4).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 14](/curso/circuitos-ii/1).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\alpha_{\text{serie}} = \frac{R}{2L},\; \alpha_{\text{par}} = \frac{1}{2RC}\) | Coeficiente de amortiguamiento | Tema 1–2 |
| \(\omega_0 = \frac{1}{\sqrt{LC}}\) | Frecuencia natural | Tema 1 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 8.