# Módulo 3: Magnetismo e inductores: Biot-Savart, Faraday y v = L di/dt

**Vienes de:** [Circuitos, módulo 10](/curso/electronica-i/2) — ya dominas capacitores y almacenamiento electrostático.
**Necesitas:** Derivada e integral ([Cálculo, módulos 2 y 6](/curso/calculo/6)).
**Al terminar podrás:**
- Calcular el campo magnético \(B\) generado por corrientes mediante la ley de Biot-Savart (incluida la captura real).
- Deducir \(v_L = L\frac{di_L}{dt}\) desde la ley de Faraday y calcular la inductancia \(L = N^2\mu A/\ell\) de un solenoide.
- Deducir la energía magnética \(w_L = \frac{1}{2}Li_L^2\) y justificar por qué la corriente es continua y el inductor es un corto en DC.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Magnetismo e inductores: Biot-Savart, Faraday y v = L di/dt**.

**Ficha conceptual (las 5 preguntas clave para Magnetismo e inductores: Biot-Savart, Faraday y v = L di/dt):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Comportamiento dinámico de \(C, L\) y dispositivos activos (Op-Amp, diodos, BJT, MOSFET). |
| **Para qué sirve** | Amplificar señales, filtrar ruido, conmutar cargas y modelar transitorios reales. |
| **De dónde sale** | De la física de campos (\(i=C\,dv/dt, v=L\,di/dt\)) y uniones semiconductoras. |
| **Por qué se aplica aquí** | Porque conecta el análisis de circuitos lineales con la electrónica real de sensores y actuadores. |
| **Cómo se comprueba** | Validando continuidad en \(t=0^+\), región de operación (activa/saturación/corte) y límites de rieles. |


### Tema 1: Campo magnético de una corriente: ley de Biot-Savart · Aplicación · 30 min

#### Problema de apertura
¿De dónde sale la fórmula \(v_L = L\frac{di_L}{dt}\) y por qué una bobina se comporta como un cable (cortocircuito) en DC estable?

Toda carga en movimiento (corriente \(i\)) crea a su alrededor un campo magnético \(\mathbf{B}\) (medido en teslas, \(\text{T}\)). La ley experimental de **Biot-Savart** establece que un segmento infinitesimal de corriente \(i\,d\mathbf{l}\) produce a una distancia \(r\) (en dirección unitaria \(\hat{\mathbf{r}}\)) una contribución:

\[
d\mathbf{B} = \frac{\mu_0}{4\pi} \frac{i\,(d\mathbf{l} \times \hat{\mathbf{r}})}{r^2}, \qquad \mu_0 = 4\pi \times 10^{-7}\,\text{T}\cdot\text{m/A}
\]

Para una **espira circular** de radio \(r\), todos los elementos \(d\mathbf{l}\) son perpendiculares a \(\hat{\mathbf{r}}\) (\(\lvert d\mathbf{l}\times\hat{\mathbf{r}}\rvert = dl\)) y están a distancia \(r\) del centro, por lo que al integrar \(dl\) alrededor de \(2\pi r\):

\[
B_{\text{espira}} = \frac{\mu_0 i}{4\pi r^2} (2\pi r) = \boxed{\,\frac{\mu_0 i}{2r}\,}
\]

#### Ejemplo resuelto 1.1: Problema de examen — Ley de Biot-Savart en alambre semicircular
Calcula la magnitud del campo magnético \(B\) en el punto rojo (centro del semicírculo) para \(i = 12\,\text{A}\) y \(r = 2\,\text{cm} = 0.02\,\text{m}\):

![Conductor con lazo semicircular](/content/figures/circuitos/c11-biot-savart-semi.svg)

**Solución paso a paso:**
1. En los dos tramos rectos horizontales, \(d\mathbf{l}\) apunta sobre la misma línea que pasa por el centro, así que \(d\mathbf{l} \times \hat{\mathbf{r}} = 0\): **los tramos rectos aportan \(0\,\text{T}\)**.
2. El semicírculo es exactamente la mitad (\(\frac{1}{2}\)) de una espira completa:

\[
B = \frac{1}{2}\left(\frac{\mu_0 i}{2 r}\right) = \frac{\mu_0 i}{4 r} = \frac{(4\pi\times 10^{-7})(12)}{4(0.02)} = 6\pi\times 10^{-5}\,\text{T} \approx \mathbf{188.5\,\mu\text{T}}
\]

### Tema 2: Ley de Faraday, Lenz y deducción de v = L di/dt · Aplicación · 35 min

#### De dónde sale \(v_L = L\,\dfrac{di_L}{dt}\)
Michael Faraday descubrió que **un flujo magnético \(\Phi\) que cambia en el tiempo induce un voltaje** proporcional al número de espiras \(N\) (ley de Faraday-Lenz: \(v = \frac{d\lambda}{dt}\), donde \(\lambda = N\Phi\) es el flujo total enlazado).

En una bobina lineal con núcleo no saturable, el flujo \(\Phi\) es proporcional a la corriente \(i\) que lo crea (\(\Phi = k\,i\)), por lo que \(\lambda = N k\,i\). Aplicando la ley de Faraday:

\[
\begin{aligned}
v_L &= \frac{d\lambda}{dt} && \text{(ley de Faraday)} \\
    &= \frac{d}{dt}\bigl(N k\,i_L\bigr) && (\lambda = N\Phi = N k\,i_L) \\
    &= \underbrace{N k}_{L}\,\frac{di_L}{dt} && \text{(}N \text{ y } k \text{ son constantes)}
\end{aligned}
\]

Definimos la **inductancia** \(L = \frac{\lambda}{i}\) (en henrios, \(1\,\text{H} = 1\,\text{V}\cdot\text{s/A}\)):

\[
\boxed{\,v_L(t) = L\,\frac{di_L(t)}{dt}, \qquad i_L(t) = \frac{1}{L}\int_{t_0}^t v_L(\tau)\,d\tau + i_L(t_0)\,}
\]

Para un **solenoide** largo de longitud \(\ell\), área \(A\), \(N\) espiras y permeabilidad \(\mu\), el campo interior es \(B = \mu \frac{N i}{\ell}\), el flujo es \(\Phi = B A = \frac{N\mu A}{\ell}i\), y por tanto su inductancia es \(\boxed{\,L = \frac{N^2 \mu A}{\ell}\,}\).

![Circuito RL con inductor](/content/figures/circuitos/c11-inductor.svg)

### Tema 3: Energía w = ½Li², continuidad y DC estable · Aplicación · 25 min

#### De dónde sale \(w_L = \frac{1}{2} L i^2\)
Integramos la potencia instantánea \(p(t) = v_L\,i_L = \left(L\frac{di_L}{dt}\right) i_L\):

\[
w_L(t) = \int_{-\infty}^t \left(L\frac{di_L}{d\tau}\right)i_L\,d\tau = L\int_0^{i_L(t)} i\,di = \boxed{\,\frac{1}{2}L\,i_L^2(t)\,}
\]

**Consecuencias que se leen directamente de \(v_L = L\,di_L/dt\):**
1. **En DC estable:** \(i_L\) es constante \(\implies di_L/dt = 0 \implies v_L = 0\): el inductor se comporta como un **cortocircuito**.
2. **Continuidad de la corriente:** un salto brusco en \(i_L\) haría \(di_L/dt \to \infty\), exigiendo un voltaje infinito; por eso \(\boxed{\,i_L(0^+) = i_L(0^-)\,}\).

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Voltaje inducido en bobina](/content/figures/circuitos/electronica-i-m3-fig2-959.svg)

Por el inductor de \(L = 20\,\text{mH}\) la corriente crece linealmente de \(0\) a \(3\,\text{A}\) en \(5\,\text{ms}\). Calcula \(v_L\) durante ese intervalo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿De dónde sale la fórmula \(v_L = L\frac{di_L}{dt}\) y por qué una bobina se comporta como un cable (cortocircuito) en DC estable? Toda carga en movimiento (corriente \(i\)) crea a su alrededor un campo magnético \(\mathbf{B}\) (medido en teslas, \(\text{T}\)). La ley experimental de **Biot-Savart** establece que un segmento infinitesimal de corriente \(i\,d\mathbf{l}\) produce a una distancia \(r\) (en dirección unitaria \(\hat{\mathbf{r}}\)) una contribución: \[ d\mathbf{B} = \frac{\mu_0}{4\pi} \frac{i\,(d\mathbf{l} \times \hat{\mathbf{r}})}{r^2}, \qquad \mu_0 = 4\pi \times 10^{-7}\,\text{T}\cdot\text{m/A} \] Para una **espira circular** de radio \(r\), todos los elementos \(d\mathbf{l}\) son perpendiculares a \(\hat{\mathbf{r}}\) (\(\lvert d\mathbf{l}\times\hat{\mathbf{r}}\rvert = dl\)) y están a distancia \(r\) del centro, por lo que al integrar \(dl\) alrededor de \(2\pi r\): \[ B_{\text{espira}} = \frac{\mu_0 i}{4\pi r^2} (2\pi r) = \boxed{\,\frac{\mu_0 i}{2r}\,} \] Calcula la magnitud del campo magnético \(B\) en el punto rojo (centro del semicírculo) para \(i = 12\,\text{A}\) y \(r = 2\,\text{cm} = 0.02\,\text{m}\): **Solución paso a paso:** 1. En los dos tramos rectos horizontales, \(d\mathbf{l}\) apunta sobre la misma línea que pasa por el centro, así que \(d\mathbf{l} \times \hat{\mathbf{r}} = 0\): **los tramos rectos aportan \(0\,\text{T}\)**. 2. El semicírculo es exactamente la mitad (\(\frac{1}{2}\)) de una espira completa: \[ B = \frac{1}{2}\left(\frac{\mu_0 i}{2 r}\right) = \frac{\mu_0 i}{4 r} = \frac{(4\pi\times 10^{-7})(12)}{4(0.02)} = 6\pi\times 10^{-5}\,\text{T} \approx \mathbf{188.5\,\mu\text{T}} \] Michael Faraday descubrió que **un flujo magnético \(\Phi\) que cambia en el tiempo induce un voltaje** proporcional al número de espiras \(N\) (ley de Faraday-Lenz: \(v = \frac{d\lambda}{dt}\), donde \(\lambda = N\Phi\) es el flujo total enlazado). En una bobina lineal con núcleo no saturable, el flujo \(\Phi\) es proporcional a la corriente \(i\) que lo crea (\(\Phi = k\,i\)), por lo que \(\lambda = N k\,i\). Aplicando la ley de Faraday: \[ \begin{aligned} v_L &= \frac{d\lambda}{dt} && \text{(ley de Faraday)} \\ &= \frac{d}{dt}\bigl(N k\,i_L\bigr) && (\lambda = N\Phi = N k\,i_L) \\ &= \underbrace{N k}_{L}\,\frac{di_L}{dt} && \text{(}N \text{ y } k \text{ son constantes)} \end{aligned} \] Definimos la **inductancia** \(L = \frac{\lambda}{i}\) (en henrios, \(1\,\text{H} = 1\,\text{V}\cdot\text{s/A}\)): \[ \boxed{\,v_L(t) = L\,\frac{di_L(t)}{dt}, \qquad i_L(t) = \frac{1}{L}\int_{t_0}^t v_L(\tau)\,d\tau + i_L(t_0)\,} \] Para un **solenoide** largo de longitud \(\ell\), área \(A\), \(N\) espiras y permeabilidad \(\mu\), el campo interior es \(B = \mu \frac{N i}{\ell}\), el flujo es \(\Phi = B A = \frac{N\mu A}{\ell}i\), y por tanto su inductancia es \(\boxed{\,L = \frac{N^2 \mu A}{\ell}\,}\). Integramos la potencia instantánea \(p(t) = v_L\,i_L = \left(L\frac{di_L}{dt}\right) i_L\): \[ w_L(t) = \int_{-\infty}^t \left(L\frac{di_L}{d\tau}\right)i_L\,d\tau = L\int_0^{i_L(t)} i\,di = \boxed{\,\frac{1}{2}L\,i_L^2(t)\,} \] **Consecuencias que se leen directamente de \(v_L = L\,di_L/dt\):** 1. **En DC estable:** \(i_L\) es constante \(\implies di_L/dt = 0 \implies v_L = 0\): el inductor se comporta como un **cortocircuito**. 2. **Continuidad de la corriente:** un salto brusco en \(i_L\) haría \(di_L/dt \to \infty\), exigiendo un voltaje infinito; por eso \(\boxed{\,i_L(0^+) = i_L(0^-)\,}\). Por el inductor de \(L = 20\,\text{mH}\) la corriente crece linealmente de \(0\) a \(3\,\text{A}\) en \(5\,\text{ms}\). **TE PIDEN:** Calcula \(v_L\) durante ese intervalo.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[v_L = L\frac{di}{dt} = (20\times 10^{-3})\frac{3 - 0}{5\times 10^{-3}} = \mathbf{12\,\text{V}}\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Energía magnética y comportamiento en DC](/content/figures/circuitos/electronica-i-m3-fig3-959.svg)

En el circuito de la figura en DC estable (\(12\,\text{V}, 4\,\Omega, 20\,\text{mH}\)), calcula \(i_L\), \(v_L\) y la energía \(w_L\) almacenada en el inductor.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En el circuito de la figura en DC estable (\(12\,\text{V}, 4\,\Omega, 20\,\text{mH}\)), **TE PIDEN:** calcula \(i_L\), \(v_L\) y la energía \(w_L\) almacenada en el inductor.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** En DC estable \(di_L/dt = 0 \implies v_L = \mathbf{0\,\text{V}}\) (cortocircuito).
- **Paso 3 · Despeje y cálculo:** Luego \(i_L = 12/4 = \mathbf{3\,\text{A}}\) y \(w_L = \frac{1}{2}(20\times 10^{-3})(3^2) = \mathbf{90\,\text{mJ}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Inductores en serie y paralelo](/content/figures/circuitos/ex11-3.svg)

Calcula \(L_{\text{eq}}\) de \(10\,\text{mH}\) en serie con \((20\,\text{mH} \parallel 20\,\text{mH})\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(L_{\text{eq}}\) de \(10\,\text{mH}\) en serie con \((20\,\text{mH} \parallel 20\,\text{mH})\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(20\parallel 20 = 10\,\text{mH}\); en serie con \(10\,\text{mH}\): \(L_{\text{eq}} = \mathbf{20\,\text{mH}}\) (los inductores se combinan igual que resistores).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Ley de Faraday y enlace de flujo](/content/figures/circuitos/electronica-i-m3-fig4-959.svg)

Una bobina de \(N = 200\) espiras experimenta un cambio de flujo magnético de \(2\,\text{mWb}\) a \(5\,\text{mWb}\) en \(10\,\text{ms}\). Halla la magnitud del voltaje inducido.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una bobina de \(N = 200\) espiras experimenta un cambio de flujo magnético de \(2\,\text{mWb}\) a \(5\,\text{mWb}\) en \(10\,\text{ms}\). **TE PIDEN:** Halla la magnitud del voltaje inducido.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[\lvert e\rvert = N\frac{\Delta\Phi}{\Delta t} = 200\frac{(5 - 2)\times 10^{-3}}{10\times 10^{-3}} = \mathbf{60\,\text{V}}\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Inductancia de un solenoide](/content/figures/circuitos/electronica-i-m3-fig5-959.svg)

Un solenoide de \(N = 500\) espiras, longitud \(\ell = 0.25\,\text{m}\) y área \(A = 4\times 10^{-4}\,\text{m}^2\) tiene núcleo de aire (\(\mu_0 = 4\pi\times 10^{-7}\,\text{H/m}\)). Calcula su inductancia \(L\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un solenoide de \(N = 500\) espiras, longitud \(\ell = 0.25\,\text{m}\) y área \(A = 4\times 10^{-4}\,\text{m}^2\) tiene núcleo de aire (\(\mu_0 = 4\pi\times 10^{-7}\,\text{H/m}\)). **TE PIDEN:** Calcula su inductancia \(L\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[L = \frac{N^2 \mu_0 A}{\ell} = \frac{(500)^2(4\pi\times 10^{-7})(4\times 10^{-4})}{0.25} \approx \mathbf{0.503\,\text{mH}}\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Corriente desde voltaje senoidal](/content/figures/circuitos/ex11-6.svg)

Si \(v_L(t) = 10\cos(50t)\,\text{V}\) se aplica a \(L = 0.4\,\text{H}\) con \(i_L(0) = 0\), halla \(i_L(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(v_L(t) = 10\cos(50t)\,\text{V}\) se aplica a \(L = 0.4\,\text{H}\) con \(i_L(0) = 0\), **TE PIDEN:** halla \(i_L(t)\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \[i_L(t) = \frac{1}{0.4}\int_0^t 10\cos(50\tau)\,d\tau = 25\left[\frac{\operatorname{sen}(50\tau)}{50}\right]_0^t = \mathbf{0.5\operatorname{sen}(50t)\,\text{A}}\]
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Arco circular de 90 grados](/content/figures/circuitos/c11-biot-savart-cuarto.svg)

Un conductor forma un arco de \(90^\circ\) (un cuarto de circunferencia) de radio \(r = 5\,\text{cm}\) con corriente \(i = 8\,\text{A}\). Halla \(B\) en el centro de curvatura.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un conductor forma un arco de \(90^\circ\) (un cuarto de circunferencia) de radio \(r = 5\,\text{cm}\) con corriente \(i = 8\,\text{A}\). Halla \(B\) en el centro de curvatura.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Una espira completa da \(\frac{\mu_0 i}{2r}\); un cuarto da la cuarta parte: \(B = \frac{\mu_0 i}{8r} = \frac{4\pi\times 10^{-7}(8)}{8(0.05)} = 8\pi\times 10^{-6} \approx \mathbf{25.13\,\mu\text{T}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Chispa al abrir un inductor](/content/figures/circuitos/c22-mosfet-flyback.svg)

Un relé de \(L = 0.5\,\text{H}\) conduce \(2\,\text{A}\) y se abre abruptamente en \(0.1\,\text{ms}\). Estima el pico de voltaje inducido \(v_L\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un relé de \(L = 0.5\,\text{H}\) conduce \(2\,\text{A}\) y se abre abruptamente en \(0.1\,\text{ms}\). Estima el pico de voltaje inducido \(v_L\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[\lvert v_L\rvert \approx L\frac{\Delta i}{\Delta t} = 0.5\frac{2}{0.1\times 10^{-3}} = \mathbf{10\,000\,\text{V}}\]
(Por eso todo transistor que conmuta bobinas lleva un diodo flyback en paralelo.)

</details>

#### Práctica guiada (predice antes de desplegar)
Predice el voltaje \(v_L\) si por \(L = 20\,\text{mH}\) circula una corriente constante de \(3\,\text{A}\).

<details>
<summary>Comprobar predicción</summary>

Como \(di/dt = 0\), entonces \(v_L = \mathbf{0\,\text{V}}\) (cortocircuito).

</details>

#### Detecta el error
Un alumno abrió de golpe el circuito de un relé energizado asumiendo \(i_L(0^+) = 0\) al instante. Explica qué ocurre con \(v_L = L\,di/dt\) y por qué \(i_L\) es continua.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 10](/curso/electronica-i/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 12](/curso/electronica-i/4).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(B = \mu_0 i/(2r)\) | Campo en el centro de espira | Tema 1 |
| \(v_L = L\,di_L/dt\) | Ley constitutiva del inductor (Faraday) | Tema 2 |
| \(w_L = \frac{1}{2}L i_L^2\) | Energía magnética | Tema 3 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 6.4–6.5.
- Halliday, D. & Resnick, R. *Física*, Vol. 2, Caps. 29–30.