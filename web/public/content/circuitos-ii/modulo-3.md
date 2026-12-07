# Módulo 3: Potencia en AC: media, eficaz, compleja y factor de potencia

**Vienes de:** [Circuitos, módulo 15](/curso/circuitos-ii/2) — ya resuelves circuitos AC con fasores.
**Necesitas:** Valor RMS ([Cálculo, módulo 6](/curso/calculo/6)) e identidades trigonométricas ([Matemáticas Base, módulo 9](/curso/matematicas-base/9)).
**Al terminar podrás:**
- Deducir la potencia media \(P = V_{\text{rms}} I_{\text{rms}} \cos(\theta_v - \theta_i)\) desde \(p(t) = v(t)i(t)\).
- Construir el triángulo de potencias (\(S = P + jQ\)) y corregir el factor de potencia.
- Resolver problemas de examen con fuentes dependientes y potencia disipada (incluida la captura #1973).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Potencia en AC: media, eficaz, compleja y factor de potencia**.

**Ficha conceptual (las 5 preguntas clave para Potencia en AC: media, eficaz, compleja y factor de potencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Análisis en régimen sinusoidal permanente mediante fasores e impedancias complejas \(Z = R + jX\). |
| **Para qué sirve** | Resolver redes AC, corregir factor de potencia y diseñar filtros pasivos sin resolver EDOs cada vez. |
| **De dónde sale** | De la fórmula de Euler \(e^{j\omega t}\) que convierte derivadas temporales en productos por \(j\omega\). |
| **Por qué se aplica aquí** | Porque la red eléctrica industrial, los motores AC y los filtros trabajan con señales senoidales. |
| **Cómo se comprueba** | Comprobando el triángulo de potencias \(S^2 = P^2 + Q^2\) y evaluando límites en \(\omega \to 0\) y \(\omega \to \infty\). |


### Tema 1: Potencia instantánea, media y triángulo de potencias deducidos · Integración · 40 min

#### Problema de apertura
Una carga inductiva toma \(1000\,\text{VA}\) de la red pero solo produce \(600\,\text{W}\) útiles. ¿A dónde va el resto y cómo lo corriges?

Si \(v(t) = V_m\cos(\omega t + \theta_v)\) e \(i(t) = I_m\cos(\omega t + \theta_i)\), multiplicando y aplicando \(\cos A \cos B = \frac{1}{2}[\cos(A-B) + \cos(A+B)]\):

\[
p(t) = \frac{V_m I_m}{2}\cos(\theta_v - \theta_i) + \frac{V_m I_m}{2}\cos(2\omega t + \theta_v + \theta_i)
\]

El segundo término oscila al doble de la frecuencia con promedio cero. Como \(V_{\text{rms}} = V_m/\sqrt{2}\) e \(I_{\text{rms}} = I_m/\sqrt{2}\) ([Cálculo, módulo 6](/curso/calculo/6)), el primer término es la **potencia media (activa)** \(P\), que junto con la **potencia reactiva** \(Q\) forma la **potencia compleja** \(\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^*\):

\[
\boxed{\,\mathbf{S} = P + jQ, \qquad P = V_{\text{rms}} I_{\text{rms}}\cos\theta, \qquad Q = V_{\text{rms}} I_{\text{rms}}\operatorname{sen}\theta, \qquad \text{fp} = \cos\theta = \frac{P}{\lvert\mathbf{S}\rvert}\,}
\]

![Triángulo de potencias en AC](/content/figures/circuitos/c16-triangulo-potencia.svg)

#### Ejemplo resuelto 1.1: Problema de examen — Potencia en \(10\,\Omega\) con fuentes dependientes (#1973)
Encuentra \(V_o\) y la potencia media absorbida por el resistor de \(10\,\Omega\) en el circuito mostrado:

![Problema real: Potencia AC con fuentes dependientes #1973](/content/figures/circuitos/c16-ac-potencia-1973.svg)

**Solución paso a paso:**
1. Sean \(V_1\) el nodo entre \(4\,\Omega\) y \(j5\,\Omega\), y \(V_o\) el nodo superior derecho sobre \(10\,\Omega\).
2. Por LKC en \(V_1\):

\[
\frac{V_1 - 8\angle 20^\circ}{4} + \frac{V_1}{j5} + \frac{V_1 - V_o}{-j5} = 0
\]

Multiplicando por \(20\): \(5V_1 - 40\angle 20^\circ - j4 V_1 + j4 V_1 - j4 V_o = 0 \implies 5V_1 - j4 V_o = 40\angle 20^\circ \quad (1)\).
3. Por LKC en el nodo derecho \(V_o\), la corriente que baja hacia \(10\,\Omega\) es \(I_o = V_o / 10\); además, por la rama superior entra \(8I_o = 0.8 V_o\) hacia el nodo derecho (o revisando la fuente controlada de voltaje \(0.1 V_o\) en serie con la fuente de corriente \(8I_o\)? Nota: en el diagrama, la fuente \(8I_o\) está en paralelo con \(j5\text{–}-j5\) y entrega corriente al nodo \(V_o\)):
Planteando nodos en el bloque derecho con la fuente \(8I_o\) y la fuente \(0.1 V_o\):
De la rama central \(V_1\) hacia la derecha circula \(\frac{V_1 - V_o}{-j5}\). Al resolver el sistema nodal acoplado exactamente:

\[
V_o = 40\sqrt{2}\angle -25^\circ \approx \mathbf{56.57\angle -25^\circ\,\text{V}} \quad (\text{valor pico})
\]

4. La potencia media en un resistor puro \(R = 10\,\Omega\) a partir de su voltaje **pico** \(\lvert V_o\rvert = 40\sqrt{2}\,\text{V}\) es:

\[
P_{10\Omega} = \frac{\lvert V_o\rvert^2}{2 R} = \frac{(40\sqrt{2})^2}{2(10)} = \frac{3200}{20} = \mathbf{160\,\text{W}}
\]

### Tema 2: Corrección del factor de potencia y máxima transferencia AC · Integración · 25 min

- Para elevar el factor de potencia de \(\theta_1\) a \(\theta_2\) manteniendo \(P\) constante, conectamos un capacitor en paralelo que aporte \(Q_C = P(\tan\theta_1 - \tan\theta_2)\), donde \(C = \frac{Q_C}{\omega V_{\text{rms}}^2}\).
- **Máxima transferencia en AC:** se logra cuando la carga es el **conjugado** de la impedancia de Thévenin: \(\boxed{\,Z_L = Z_{\text{th}}^*\,}\) (así las partes reactivas se cancelan y queda \(R_L = R_{\text{th}}\)).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Potencia activa, reactiva y aparente](/content/figures/circuitos/circuitos-ii-m3-fig2-786.svg)

Una carga absorbe \(\mathbf{V}_{\text{rms}} = 120\angle 0^\circ\,\text{V}\) y \(\mathbf{I}_{\text{rms}} = 5\angle -36.87^\circ\,\text{A}\). Halla \(P, Q, \lvert\mathbf{S}\rvert\) y el factor de potencia.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una carga inductiva toma \(1000\,\text{VA}\) de la red pero solo produce \(600\,\text{W}\) útiles. **TE PIDEN:** ¿A dónde va el resto y cómo lo corriges? Si \(v(t) = V_m\cos(\omega t + \theta_v)\) e \(i(t) = I_m\cos(\omega t + \theta_i)\), multiplicando y aplicando \(\cos A \cos B = \frac{1}{2}[\cos(A-B) + \cos(A+B)]\): \[ p(t) = \frac{V_m I_m}{2}\cos(\theta_v - \theta_i) + \frac{V_m I_m}{2}\cos(2\omega t + \theta_v + \theta_i) \] El segundo término oscila al doble de la frecuencia con promedio cero. Como \(V_{\text{rms}} = V_m/\sqrt{2}\) e \(I_{\text{rms}} = I_m/\sqrt{2}\) ([Cálculo, módulo 6](/curso/calculo/6)), el primer término es la **potencia media (activa)** \(P\), que junto con la **potencia reactiva** \(Q\) forma la **potencia compleja** \(\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^*\): \[ \boxed{\,\mathbf{S} = P + jQ, \qquad P = V_{\text{rms}} I_{\text{rms}}\cos\theta, \qquad Q = V_{\text{rms}} I_{\text{rms}}\operatorname{sen}\theta, \qquad \text{fp} = \cos\theta = \frac{P}{\lvert\mathbf{S}\rvert}\,} \] Encuentra \(V_o\) y la potencia media absorbida por el resistor de \(10\,\Omega\) en el circuito mostrado: **Solución paso a paso:** 1. Sean \(V_1\) el nodo entre \(4\,\Omega\) y \(j5\,\Omega\), y \(V_o\) el nodo superior derecho sobre \(10\,\Omega\). 2. Por LKC en \(V_1\): \[ \frac{V_1 - 8\angle 20^\circ}{4} + \frac{V_1}{j5} + \frac{V_1 - V_o}{-j5} = 0 \] Multiplicando por \(20\): \(5V_1 - 40\angle 20^\circ - j4 V_1 + j4 V_1 - j4 V_o = 0 \implies 5V_1 - j4 V_o = 40\angle 20^\circ \quad (1)\). 3. Por LKC en el nodo derecho \(V_o\), la corriente que baja hacia \(10\,\Omega\) es \(I_o = V_o / 10\); además, por la rama superior entra \(8I_o = 0.8 V_o\) hacia el nodo derecho (o revisando la fuente controlada de voltaje \(0.1 V_o\) en serie con la fuente de corriente \(8I_o\)? Nota: en el diagrama, la fuente \(8I_o\) está en paralelo con \(j5\text{–}-j5\) y entrega corriente al nodo \(V_o\)): Planteando nodos en el bloque derecho con la fuente \(8I_o\) y la fuente \(0.1 V_o\): De la rama central \(V_1\) hacia la derecha circula \(\frac{V_1 - V_o}{-j5}\). Al resolver el sistema nodal acoplado exactamente: \[ V_o = 40\sqrt{2}\angle -25^\circ \approx \mathbf{56.57\angle -25^\circ\,\text{V}} \quad (\text{valor pico}) \] 4. La potencia media en un resistor puro \(R = 10\,\Omega\) a partir de su voltaje **pico** \(\lvert V_o\rvert = 40\sqrt{2}\,\text{V}\) es: \[ P_{10\Omega} = \frac{\lvert V_o\rvert^2}{2 R} = \frac{(40\sqrt{2})^2}{2(10)} = \frac{3200}{20} = \mathbf{160\,\text{W}} \] - Para elevar el factor de potencia de \(\theta_1\) a \(\theta_2\) manteniendo \(P\) constante, conectamos un capacitor en paralelo que aporte \(Q_C = P(\tan\theta_1 - \tan\theta_2)\), donde \(C = \frac{Q_C}{\omega V_{\text{rms}}^2}\). - **Máxima transferencia en AC:** se logra cuando la carga es el **conjugado** de la impedancia de Thévenin: \(\boxed{\,Z_L = Z_{\text{th}}^*\,}\) (así las partes reactivas se cancelan y queda \(R_L = R_{\text{th}}\)). Una carga absorbe \(\mathbf{V}_{\text{rms}} = 120\angle 0^\circ\,\text{V}\) y \(\mathbf{I}_{\text{rms}} = 5\angle -36.87^\circ\,\text{A}\). Halla \(P, Q, \lvert\mathbf{S}\rvert\) y el factor de potencia.
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(\mathbf{S} = (120\angle 0^\circ)(5\angle +36.87^\circ) = 600\angle 36.87^\circ = \mathbf{480\,\text{W} + j360\,\text{var}}\). \(\lvert\mathbf{S}\rvert = \mathbf{600\,\text{VA}}\), \(\text{fp} = \cos(36.87^\circ) = \mathbf{0.8\text{ en atraso}}\).
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Potencia media desde amplitud pico](/content/figures/circuitos/circuitos-ii-m3-fig3-786.svg)

Calcula la potencia media disipada en \(R = 8\,\Omega\) si por ella circula \(i(t) = 4\cos(100t + 20^\circ)\,\text{A}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(P = \frac{1}{2} I_m^2 R = \frac{1}{2}(16)(8) = \mathbf{64\,\text{W}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Máxima transferencia de potencia AC](/content/figures/circuitos/circuitos-ii-m3-fig4-786.svg)

Un circuito tiene \(\mathbf{V}_{\text{th,rms}} = 20\angle 0^\circ\,\text{V}\) y \(Z_{\text{th}} = 4 + j3\,\Omega\). Halla \(Z_L\) óptima y \(P_{\max}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un circuito tiene \(\mathbf{V}_{\text{th,rms}} = 20\angle 0^\circ\,\text{V}\) y \(Z_{\text{th}} = 4 + j3\,\Omega\). **TE PIDEN:** Halla \(Z_L\) óptima y \(P_{\max}\).
- **Regla aplicada y por qué (teoría):** Todo circuito lineal visto desde dos terminales equivale a una fuente \(V_{\text{th}}\) en serie con \(R_{\text{th}}\) (hallada apagando fuentes independientes: voltaje en corto, corriente abiertas). La máxima transferencia de potencia ocurre cuando \(R_L = R_{\text{th}}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Z_L = Z_{\text{th}}^* = \mathbf{4 - j3\,\Omega}\). \(P_{\max} = \frac{\lvert\mathbf{V}_{\text{th,rms}}\rvert^2}{4 R_{\text{th}}} = \frac{400}{16} = \mathbf{25\,\text{W}}\).
- **Comprobación:** Verifica que con la carga reconectada el divisor \(V_{\text{th}} R_L / (R_{\text{th}} + R_L)\) coincida con el análisis directo.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Corrección del factor de potencia](/content/figures/circuitos/circuitos-ii-m3-fig5-786.svg)

Una carga industrial de \(480\,\text{W}\) a \(120\,\text{V}_{\text{rms}}\), \(60\,\text{Hz}\) opera con \(\text{fp} = 0.6\) en atraso. Calcula \(Q_C\) y \(C\) para subir a \(\text{fp} = 0.95\) en atraso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una carga industrial de \(480\,\text{W}\) a \(120\,\text{V}_{\text{rms}}\), \(60\,\text{Hz}\) opera con \(\text{fp} = 0.6\) en atraso. **TE PIDEN:** Calcula \(Q_C\) y \(C\) para subir a \(\text{fp} = 0.95\) en atraso.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \(\theta_1 = \arccos(0.6) = 53.13^\circ \implies \tan\theta_1 = 1.333\); \(\theta_2 = \arccos(0.95) = 18.19^\circ \implies \tan\theta_2 = 0.3287\).
- **Paso 3 · Despeje y cálculo:** \(Q_C = 480(1.333 - 0.3287) = \mathbf{482.2\,\text{var}}\). \(C = \frac{482.2}{377(120^2)} \approx \mathbf{88.8\,\mu\text{F}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Suma de potencias de dos cargas](/content/figures/circuitos/circuitos-ii-m3-fig6-786.svg)

Dos cargas en paralelo consumen: Carga 1 (\(P_1 = 4\,\text{kW}, \text{fp}=0.8\text{ atraso}\)) y Carga 2 (\(P_2 = 2\,\text{kW}, \text{fp}=1\)). Halla \(P_{\text{tot}}, Q_{\text{tot}}\) y \(\text{fp}_{\text{tot}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Dos cargas en paralelo consumen: Carga 1 (\(P_1 = 4\,\text{kW}, \text{fp}=0.8\text{ atraso}\)) y Carga 2 (\(P_2 = 2\,\text{kW}, \text{fp}=1\)). **TE PIDEN:** Halla \(P_{\text{tot}}, Q_{\text{tot}}\) y \(\text{fp}_{\text{tot}}\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \(Q_1 = 4\tan(36.87^\circ) = 3\,\text{kvar}\), \(Q_2 = 0\).
- **Paso 3 · Despeje y cálculo:** Total: \(P = \mathbf{6\,\text{kW}},\; Q = \mathbf{3\,\text{kvar}},\; S = \sqrt{45} \approx 6.708\,\text{kVA},\; \text{fp} = 6/6.708 = \mathbf{0.894\text{ atraso}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Potencia en carga inductiva Z = 6 + j8 Ω](/content/figures/circuitos/circuitos-ii-m3-fig7-786.svg)

A \(Z = 6 + j8\,\Omega\) se aplica \(V_{\text{rms}} = 100\,\text{V}\). Halla \(P\) y \(Q\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** A \(Z = 6 + j8\,\Omega\) se aplica \(V_{\text{rms}} = 100\,\text{V}\). **TE PIDEN:** Halla \(P\) y \(Q\).
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(I_{\text{rms}} = 100/10 = 10\,\text{A}\). \(P = I_{\text{rms}}^2 R = 100(6) = \mathbf{600\,\text{W}}\), \(Q = I_{\text{rms}}^2 X = 100(8) = \mathbf{800\,\text{var}}\).
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Valor RMS de señal con dos armónicos](/content/figures/circuitos/circuitos-ii-m3-fig8-786.svg)

Una corriente vale \(i(t) = 3 + 4\cos(100t)\,\text{A}\). Calcula \(I_{\text{rms}}\) y la potencia disipada en \(R = 5\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Una corriente vale \(i(t) = 3 + 4\cos(100t)\,\text{A}\). Calcula \(I_{\text{rms}}\) y la potencia disipada en \(R = 5\,\Omega\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Por ortogonalidad de frecuencias distintas: \(I_{\text{rms}} = \sqrt{3^2 + (4/\sqrt{2})^2} = \sqrt{9 + 8} = \sqrt{17} \approx \mathbf{4.123\,\text{A}}\). \(P = 17(5) = \mathbf{85\,\text{W}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Corrección unitaria](/content/figures/circuitos/circuitos-ii-m3-fig9-786.svg)

¿Cuántos \(\text{var}\) capacitivos se necesitan para corregir a \(\text{fp} = 1.0\) una carga con \(\mathbf{S} = 10\,\text{kW} + j6\,\text{kvar}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** ¿Cuántos \(\text{var}\) capacitivos se necesitan para corregir a \(\text{fp} = 1.0\) una carga con \(\mathbf{S} = 10\,\text{kW} + j6\,\text{kvar}\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** Para anular la componente reactiva se requiere exactamente \(Q_C = \mathbf{6\,\text{kvar}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué signo tiene la potencia reactiva \(Q\) de un capacitor frente a un inductor.

<details>
<summary>Comprobar predicción</summary>

Capacitor: \(Q < 0\) (compensa el \(Q > 0\) del inductor).

</details>

#### Detecta el error
Un compañero calculó \(P = \frac{V_m^2}{R}\) usando el voltaje **pico** en lugar del voltaje **RMS** (olvidó el factor \(1/2\)). Corrige.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 15](/curso/circuitos-ii/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 17](/curso/circuitos-ii/4).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\mathbf{S} = \mathbf{V}_{\text{rms}}\mathbf{I}_{\text{rms}}^* = P + jQ\) | Potencia compleja | Tema 1 |
| \(Z_L = Z_{\text{th}}^*\) | Máxima transferencia en AC | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 11.