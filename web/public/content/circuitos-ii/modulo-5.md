# Módulo 5: Respuesta en frecuencia, función de transferencia, resonancia y filtros pasivos

**Vienes de:** [Circuitos, módulo 17](/curso/circuitos-ii/4) — ya dominas circuitos AC a frecuencia fija.
**Necesitas:** Decibeles ([Matemáticas Base, módulo 7](/curso/matematicas-base/7)) y fasores ([Módulo 14](/curso/circuitos-ii/1)).
**Al terminar podrás:**
- Definir la función de transferencia \(H(j\omega) = \mathbf{V}_o / \mathbf{V}_i\) y trazar su diagrama de Bode asintótico.
- Deducir la frecuencia de resonancia \(\omega_0 = 1/\sqrt{LC}\), el factor de calidad \(Q\) y el ancho de banda \(B\).
- Clasificar filtros pasivos pasa-bajas, pasa-altas, pasa-banda y rechaza-banda.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Respuesta en frecuencia, función de transferencia, resonancia y filtros pasivos**.

**Ficha conceptual (las 5 preguntas clave para Respuesta en frecuencia, función de transferencia, resonancia y filtros pasivos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Análisis en régimen sinusoidal permanente mediante fasores e impedancias complejas \(Z = R + jX\). |
| **Para qué sirve** | Resolver redes AC, corregir factor de potencia y diseñar filtros pasivos sin resolver EDOs cada vez. |
| **De dónde sale** | De la fórmula de Euler \(e^{j\omega t}\) que convierte derivadas temporales en productos por \(j\omega\). |
| **Por qué se aplica aquí** | Porque la red eléctrica industrial, los motores AC y los filtros trabajan con señales senoidales. |
| **Cómo se comprueba** | Comprobando el triángulo de potencias \(S^2 = P^2 + Q^2\) y evaluando límites en \(\omega \to 0\) y \(\omega \to \infty\). |


### Tema 1: Función de transferencia H(jω) y diagramas de Bode · Integración · 35 min

#### Problema de apertura
Un circuito RC deja pasar señales lentas y atenúa señales rápidas. ¿Cómo cuantificas su respuesta en frecuencia y dónde cae a \(-3\,\text{dB}\)?

En lugar de fijar \(\omega\), dejamos la frecuencia libre y calculamos la razón fasorial \(H(j\omega) = \frac{\mathbf{V}_o(j\omega)}{\mathbf{V}_i(j\omega)}\). Para un filtro **pasa-bajas RC** (\(R\) en serie, salida en \(C\)):

\[
H(j\omega) = \frac{\frac{1}{j\omega C}}{R + \frac{1}{j\omega C}} = \boxed{\,\frac{1}{1 + j(\omega / \omega_c)}, \qquad \omega_c = \frac{1}{RC}\,}
\]

En escala de decibeles ([Matemáticas Base, módulo 7](/curso/matematicas-base/7)), \(\lvert H\rvert_{\text{dB}} = -20\log_{10}\sqrt{1 + (\omega/\omega_c)^2}\):
- Para \(\omega \ll \omega_c\): \(0\,\text{dB}\) (asíntota horizontal).
- En \(\omega = \omega_c\): \(-20\log_{10}(\sqrt{2}) = \mathbf{-3.01\,\text{dB}}\) y fase \(\mathbf{-45^\circ}\).
- Para \(\omega \gg \omega_c\): cae a razón de **\(-20\,\text{dB/década}\)** y la fase tiende a \(-90^\circ\).

![Diagrama de Bode de un filtro pasa-bajas RC](/content/figures/circuitos/c18-bode-rc.svg)

### Tema 2: Resonancia RLC, factor de calidad Q y ancho de banda · Integración · 30 min

En un RLC serie, la reactancia total \(X(\omega) = \omega L - \frac{1}{\omega C}\) se anula exactamente en la **frecuencia de resonancia** \(\omega_0 = \frac{1}{\sqrt{LC}}\), donde la impedancia es puramente resistiva mínima (\(Z = R\)) y la corriente es máxima. El **ancho de banda** \(B = \omega_2 - \omega_1\) (puntos de \(-3\,\text{dB}\) / mitad de potencia) mide la selectividad mediante el **factor de calidad** \(Q\):

\[
\boxed{\,Q = \frac{\omega_0 L}{R} = \frac{1}{\omega_0 R C}, \qquad B = \frac{R}{L} = \frac{\omega_0}{Q}\,}
\]

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Frecuencia de corte de filtro RC](/content/figures/circuitos/circuitos-ii-m5-fig2-206.svg)

Un filtro pasa-bajas RC usa \(R = 10\,\text{k}\Omega\) y \(C = 10\,\text{nF}\). Calcula \(\omega_c\) y \(f_c\) en Hz.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un filtro pasa-bajas RC usa \(R = 10\,\text{k}\Omega\) y \(C = 10\,\text{nF}\). **TE PIDEN:** Calcula \(\omega_c\) y \(f_c\) en Hz.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(\omega_c = \frac{1}{RC} = \frac{1}{10^4 \cdot 10^{-8}} = \mathbf{10\,000\,\text{rad/s}}\), \(f_c = \frac{10\,000}{2\pi} \approx \mathbf{1591.5\,\text{Hz}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Atenuación en Bode a 10 ω_c](/content/figures/circuitos/circuitos-ii-m5-fig3-206.svg)

Para el filtro pasa-bajas de la figura (\(\omega_c = 1000\,\text{rad/s}\)), estima por asíntota y calcula exactamente \(\lvert H\rvert_{\text{dB}}\) en \(\omega = 10\,000\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para el filtro pasa-bajas de la figura (\(\omega_c = 1000\,\text{rad/s}\)), **TE PIDEN:** estima por asíntota y calcula exactamente \(\lvert H\rvert_{\text{dB}}\) en \(\omega = 10\,000\,\text{rad/s}\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** Asíntota (1 década arriba): \(\mathbf{-20\,\text{dB}}\). Exacto: \(-20\log_{10}\sqrt{1 + 100} = \mathbf{-20.04\,\text{dB}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Filtro pasa-altas RC](/content/figures/circuitos/circuitos-ii-m5-fig4-206.svg)

Si intercambiamos \(R\) y \(C\) (salida ahora sobre \(R\)), escribe \(H(j\omega)\) y halla su límite cuando \(\omega \to 0\) y \(\omega \to \infty\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si intercambiamos \(R\) y \(C\) (salida ahora sobre \(R\)), escribe \(H(j\omega)\) y halla su límite cuando \(\omega \to 0\) y \(\omega \to \infty\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \(H(j\omega) = \frac{j\omega RC}{1 + j\omega RC}\).
- **Paso 3 · Despeje y cálculo:** En \(\omega \to 0\) vale \(\mathbf{0}\) (bloquea DC); en \(\omega \to \infty\) vale \(\mathbf{1}\) (\(0\,\text{dB}\)).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Resonancia, Q y ancho de banda](/content/figures/circuitos/circuitos-ii-m5-fig5-206.svg)

Un RLC serie tiene \(R = 5\,\Omega, L = 20\,\text{mH}, C = 0.5\,\mu\text{F}\). Halla \(\omega_0, Q\) y el ancho de banda \(B\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un RLC serie tiene \(R = 5\,\Omega, L = 20\,\text{mH}, C = 0.5\,\mu\text{F}\). **TE PIDEN:** Halla \(\omega_0, Q\) y el ancho de banda \(B\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(\omega_0 = \frac{1}{\sqrt{0.02 \cdot 0.5\times 10^{-6}}} = \mathbf{10\,000\,\text{rad/s}}\). \(Q = \frac{10000(0.02)}{5} = \mathbf{40}\). \(B = \frac{\omega_0}{Q} = \mathbf{250\,\text{rad/s}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Frecuencias de media potencia](/content/figures/circuitos/circuitos-ii-m5-fig6-206.svg)

Para el circuito del ejercicio 4 (\(\omega_0 = 10\,000, B = 250\,\text{rad/s}\)), estima \(\omega_1\) y \(\omega_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para el circuito del ejercicio 4 (\(\omega_0 = 10\,000, B = 250\,\text{rad/s}\)), **TE PIDEN:** estima \(\omega_1\) y \(\omega_2\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** Para \(Q \ge 10\): \(\omega_1 \approx \omega_0 - B/2 = \mathbf{9875\,\text{rad/s}}\), \(\omega_2 \approx \omega_0 + B/2 = \mathbf{10\,125\,\text{rad/s}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Bode con ganancia K](/content/figures/circuitos/circuitos-ii-m5-fig7-206.svg)

Si \(H(j\omega) = \dfrac{10}{1 + j(\omega/100)}\), halla la ganancia en baja frecuencia en dB y la pendiente después de \(\omega = 100\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(H(j\omega) = \dfrac{10}{1 + j(\omega/100)}\), **TE PIDEN:** halla la ganancia en baja frecuencia en dB y la pendiente después de \(\omega = 100\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** En baja frecuencia \(20\log_{10}(10) = \mathbf{20\,\text{dB}}\). Después de \(100\,\text{rad/s}\) cae a \(\mathbf{-20\,\text{dB/déc}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Filtro RL pasa-bajas](/content/figures/circuitos/circuitos-ii-m5-fig8-206.svg)

Plantea \(H(j\omega) = \mathbf{V}_o / \mathbf{V}_i\) para un inductor \(L\) en serie con una resistencia \(R\) (salida en \(R\)) y halla su \(\omega_c\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Plantea \(H(j\omega) = \mathbf{V}_o / \mathbf{V}_i\) para un inductor \(L\) en serie con una resistencia \(R\) (salida en \(R\)) y halla su \(\omega_c\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(H(j\omega) = \frac{R}{R + j\omega L} = \frac{1}{1 + j\omega(L/R)} \implies \mathbf{\omega_c = \frac{R}{L}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Circuito resonante RLC serie](/content/figures/circuitos/ex18-8.svg)

En el RLC serie del ejercicio 4 (\(Q = 40\)) alimentado con \(10\,\text{V}\) a \(\omega = \omega_0\), halla el voltaje sobre el capacitor \(\lvert\mathbf{V}_C\rvert\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** En el RLC serie del ejercicio 4 (\(Q = 40\)) alimentado con \(10\,\text{V}\) a \(\omega = \omega_0\), halla el voltaje sobre el capacitor \(\lvert\mathbf{V}_C\rvert\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** En resonancia el voltaje en \(C\) y en \(L\) se amplifica \(Q\) veces: \(\lvert\mathbf{V}_C\rvert = Q V_s = 40(10) = \mathbf{400\,\text{V}}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la pendiente asintótica de un filtro de primer orden pasado \(\omega_c\).

<details>
<summary>Comprobar predicción</summary>

\(-20\,\text{dB/década}\).

</details>

#### Detecta el error
Un compañero leyó \(-3\,\text{dB}\) pensando que la amplitud cae a la mitad (0.5). Corrige: cae a \(1/\sqrt{2} \approx 0.707\) (mitad de potencia).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 17](/curso/circuitos-ii/4).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 19](/curso/electronica-i/6).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(H(j\omega) = \frac{1}{1 + j\omega/\omega_c}\) | Filtro pasa-bajas de 1.er orden | Tema 1 |
| \(Q = \frac{\omega_0 L}{R},\; B = \frac{\omega_0}{Q}\) | Selectividad y ancho de banda | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 14.