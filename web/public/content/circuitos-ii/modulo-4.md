# Módulo 4: Circuitos trifásicos balanceados

**Vienes de:** [Circuitos, módulo 16](/curso/circuitos-ii/3) — ya dominas potencia compleja en AC.
**Necesitas:** Fasores ([Módulo 14](/curso/circuitos-ii/1)) y suma de complejos ([Matemáticas Base, módulo 10](/curso/matematicas-base/10)).
**Al terminar podrás:**
- Deducir la relación entre voltajes de línea y de fase en conexión estrella (\(V_L = \sqrt{3} V_f \angle +30^\circ\)).
- Analizar sistemas trifásicos balanceados reduciéndolos a un circuito equivalente monofásico por fase.
- Calcular potencia activa, reactiva y aparente trifásica total.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Circuitos trifásicos balanceados**.

**Ficha conceptual (las 5 preguntas clave para Circuitos trifásicos balanceados):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Análisis en régimen sinusoidal permanente mediante fasores e impedancias complejas \(Z = R + jX\). |
| **Para qué sirve** | Resolver redes AC, corregir factor de potencia y diseñar filtros pasivos sin resolver EDOs cada vez. |
| **De dónde sale** | De la fórmula de Euler \(e^{j\omega t}\) que convierte derivadas temporales en productos por \(j\omega\). |
| **Por qué se aplica aquí** | Porque la red eléctrica industrial, los motores AC y los filtros trabajan con señales senoidales. |
| **Cómo se comprueba** | Comprobando el triángulo de potencias \(S^2 = P^2 + Q^2\) y evaluando límites en \(\omega \to 0\) y \(\omega \to \infty\). |


### Tema 1: Conexión estrella (Y) y deducción de √3∠30° · Integración · 35 min

#### Problema de apertura
¿Por qué la transmisión eléctrica industrial usa tres fases separadas \(120^\circ\) y de dónde sale \(V_L = \sqrt{3}\,V_f \angle 30^\circ\)?

En un generador trifásico balanceado de secuencia positiva (\(abc\)), tres voltajes de fase de igual magnitud \(V_f\) están desfasados \(120^\circ\): \(\mathbf{V}_{an} = V_f\angle 0^\circ\), \(\mathbf{V}_{bn} = V_f\angle -120^\circ\), \(\mathbf{V}_{cn} = V_f\angle +120^\circ\). El **voltaje de línea** entre las fases \(a\) y \(b\) es:

\[
\begin{aligned}
\mathbf{V}_{ab} &= \mathbf{V}_{an} - \mathbf{V}_{bn} = V_f(1\angle 0^\circ - 1\angle -120^\circ) \\
&= V_f\left[1 - \left(-\frac{1}{2} - j\frac{\sqrt{3}}{2}\right)\right] = V_f\left(\frac{3}{2} + j\frac{\sqrt{3}}{2}\right) = \boxed{\,\sqrt{3}\,V_f\angle 30^\circ\,}
\end{aligned}
\]

En conexión **triángulo (\(\Delta\))**, ocurre el dual: \(V_L = V_f\) e \(I_L = \sqrt{3}\,I_f\angle -30^\circ\). Toda red Y–Y balanceada tiene corriente de neutro nula (\(I_n = 0\)) y se resuelve con **un solo circuito monofásico**:

![Equivalente monofásico de un sistema trifásico Y-Y](/content/figures/circuitos/c17-trifasico-monofasico.svg)

La potencia trifásica total es 3 veces la de una fase (\(P_{3\phi} = 3 V_f I_f\cos\theta\)); sustituyendo \(V_f = V_L/\sqrt{3}\) (en Y) o \(I_f = I_L/\sqrt{3}\) (en \(\Delta\)):

\[
\boxed{\,P_{3\phi} = \sqrt{3}\,V_L I_L\cos\theta, \qquad Q_{3\phi} = \sqrt{3}\,V_L I_L\operatorname{sen}\theta, \qquad S_{3\phi} = \sqrt{3}\,V_L I_L\,}
\]

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Voltaje de línea desde fase](/content/figures/circuitos/circuitos-ii-m4-fig2-894.svg)

Un sistema en estrella tiene voltaje de fase \(V_f = 120\,\text{V}_{\text{rms}}\). Halla la magnitud de los voltajes de línea y \(\mathbf{V}_{ab}\) si \(\mathbf{V}_{an} = 120\angle 0^\circ\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un sistema en estrella tiene voltaje de fase \(V_f = 120\,\text{V}_{\text{rms}}\). **TE PIDEN:** Halla la magnitud de los voltajes de línea y \(\mathbf{V}_{ab}\) si \(\mathbf{V}_{an} = 120\angle 0^\circ\,\text{V}\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(V_L = \sqrt{3}(120) \approx \mathbf{207.85\,\text{V}}\), \(\mathbf{V}_{ab} = \mathbf{207.85\angle 30^\circ\,\text{V}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Corriente de fase en Y-Y](/content/figures/circuitos/circuitos-ii-m4-fig3-894.svg)

En el circuito monofásico equivalente de la figura (\(\mathbf{V}_{an} = 120\angle 0^\circ\,\text{V}\), \(Z_L = 10 + j5\,\Omega\)), halla \(\mathbf{I}_a, \mathbf{I}_b, \mathbf{I}_c\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el circuito monofásico equivalente de la figura (\(\mathbf{V}_{an} = 120\angle 0^\circ\,\text{V}\), \(Z_L = 10 + j5\,\Omega\)), **TE PIDEN:** halla \(\mathbf{I}_a, \mathbf{I}_b, \mathbf{I}_c\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Z_L = 11.18\angle 26.57^\circ\,\Omega\). \(\mathbf{I}_a = \mathbf{10.73\angle -26.57^\circ\,\text{A}}\), \(\mathbf{I}_b = \mathbf{10.73\angle -146.57^\circ\,\text{A}}\), \(\mathbf{I}_c = \mathbf{10.73\angle +93.43^\circ\,\text{A}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Potencia trifásica total](/content/figures/circuitos/circuitos-ii-m4-fig4-894.svg)

Una carga trifásica conectada a \(V_L = 480\,\text{V}\) absorbe \(I_L = 20\,\text{A}\) con \(\text{fp} = 0.85\) en atraso. Halla \(P_{3\phi}\) y \(S_{3\phi}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una carga trifásica conectada a \(V_L = 480\,\text{V}\) absorbe \(I_L = 20\,\text{A}\) con \(\text{fp} = 0.85\) en atraso. **TE PIDEN:** Halla \(P_{3\phi}\) y \(S_{3\phi}\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(S_{3\phi} = \sqrt{3}(480)(20) \approx \mathbf{16.63\,\text{kVA}}\), \(P_{3\phi} = 16.63(0.85) \approx \mathbf{14.13\,\text{kW}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Conversión Δ → Y de carga](/content/figures/circuitos/circuitos-ii-m4-fig5-894.svg)

Una carga en triángulo tiene \(Z_\Delta = 18 - j9\,\Omega\) por fase y se alimenta con \(V_L = 208\,\text{V}\). Halla la impedancia equivalente por fase en estrella \(Z_Y\) y la corriente de línea \(I_L\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una carga en triángulo tiene \(Z_\Delta = 18 - j9\,\Omega\) por fase y se alimenta con \(V_L = 208\,\text{V}\). **TE PIDEN:** Halla la impedancia equivalente por fase en estrella \(Z_Y\) y la corriente de línea \(I_L\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Z_Y = Z_\Delta / 3 = \mathbf{6 - j3\,\Omega} = 6.708\angle -26.57^\circ\,\Omega\). \(V_f = 208/\sqrt{3} = 120.1\,\text{V}\). \(I_L = 120.1/6.708 \approx \mathbf{17.90\,\text{A}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Potencia desde circuito monofásico](/content/figures/circuitos/circuitos-ii-m4-fig6-894.svg)

En el ejercicio 2 (\(V_f = 120\,\text{V}, I_a = 10.73\,\text{A}, Z_L = 10+j5\,\Omega\)), calcula la potencia activa total trifásica.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el ejercicio 2 (\(V_f = 120\,\text{V}, I_a = 10.73\,\text{A}, Z_L = 10+j5\,\Omega\)), **TE PIDEN:** calcula la potencia activa total trifásica.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(P_{3\phi} = 3 I_a^2 R = 3(10.733^2)(10) \approx \mathbf{3456\,\text{W}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Impedancia de línea en Y-Y](/content/figures/circuitos/circuitos-ii-m4-fig7-894.svg)

Si la fuente da \(V_f = 120\angle 0^\circ\,\text{V}\), la línea tiene \(Z_{\text{lín}} = 1 + j1\,\Omega\) y la carga es \(Z_Y = 11 + j4\,\Omega\), halla \(\mathbf{I}_a\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si la fuente da \(V_f = 120\angle 0^\circ\,\text{V}\), la línea tiene \(Z_{\text{lín}} = 1 + j1\,\Omega\) y la carga es \(Z_Y = 11 + j4\,\Omega\), **TE PIDEN:** halla \(\mathbf{I}_a\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Z_{\text{tot}} = 12 + j5 = 13\angle 22.62^\circ\,\Omega \implies \mathbf{I}_a = \frac{120\angle 0^\circ}{13\angle 22.62^\circ} = \mathbf{9.231\angle -22.62^\circ\,\text{A}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Motor trifásico y eficiencia](/content/figures/circuitos/circuitos-ii-m4-fig8-894.svg)

Un motor trifásico a \(440\,\text{V}\) entrega \(15\,\text{kW}\) mecánicos con eficiencia \(\eta = 90\%\) y \(\text{fp} = 0.8\). Halla la corriente de línea \(I_L\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un motor trifásico a \(440\,\text{V}\) entrega \(15\,\text{kW}\) mecánicos con eficiencia \(\eta = 90\%\) y \(\text{fp} = 0.8\). Halla la corriente de línea \(I_L\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(P_{\text{elec}} = 15\,\text{kW} / 0.9 = 16.667\,\text{kW}\). \(I_L = \frac{16\,667}{\sqrt{3}(440)(0.8)} \approx \mathbf{27.34\,\text{A}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Corrección de fp en sistema trifásico](/content/figures/circuitos/circuitos-ii-m4-fig9-894.svg)

Para el motor anterior (\(P = 16.67\,\text{kW}, \text{fp}=0.8\)), ¿qué potencia reactiva capacitiva total \(Q_{C,3\phi}\) lo lleva a \(\text{fp} = 0.95\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Para el motor anterior (\(P = 16.67\,\text{kW}, \text{fp}=0.8\)), ¿qué potencia reactiva capacitiva total \(Q_{C,3\phi}\) lo lleva a \(\text{fp} = 0.95\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(Q_C = 16.67(\tan 36.87^\circ - \tan 18.19^\circ) = 16.67(0.75 - 0.3287) \approx \mathbf{7.02\,\text{kvar}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la corriente que regresa por el cable neutro en una carga Y–Y perfectamente balanceada.

<details>
<summary>Comprobar predicción</summary>

Exactamente \(0\,\text{A}\) (la suma de tres fasores iguales a \(120^\circ\) es cero).

</details>

#### Detecta el error
Un alumno olvidó el factor \(\sqrt{3}\) y escribió \(P_{3\phi} = V_L I_L\cos\theta\). Corrige.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 16](/curso/circuitos-ii/3).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 18](/curso/circuitos-ii/5).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\mathbf{V}_{ab} = \sqrt{3}V_f\angle 30^\circ\) | Voltaje de línea en estrella | Tema 1 |
| \(P_{3\phi} = \sqrt{3}V_L I_L \cos\theta\) | Potencia activa trifásica | Tema 1 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 12.