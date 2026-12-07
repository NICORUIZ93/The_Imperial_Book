# Módulo 16: Respuesta en frecuencia y diagramas de Bode

Vas a leer ganancia y fase de un sistema senoidal, dibujar Bode por factores y calcular los márgenes de estabilidad.

**Objetivo:** Construir diagramas asintóticos de Bode de magnitud y fase e identificar la función de transferencia a partir de una gráfica experimental.

#### Problema de apertura
En laboratorio no tienes las ecuaciones del motor, pero puedes inyectar senoides a distintas frecuencias y medir amplitud y desfase. ¿Cómo graficas y lees en escala logarítmica la dinámica completa del sistema?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Respuesta en frecuencia y diagramas de Bode**.

**Ficha conceptual (las 5 preguntas clave para Respuesta en frecuencia y diagramas de Bode):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Qué es la respuesta en frecuencia

**Fundamento teórico:** En **Qué es la respuesta en frecuencia**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Si a un sistema LTI estable se le aplica \(u(t)=A\sin\omega t\), en régimen la salida es otra senoidal de la misma frecuencia:

\[
\begin{aligned}
y(t) &= A|G(j\omega)|\sin\left(\omega t+\angle G(j\omega)\right)
\end{aligned}
\]

**Por qué la frecuencia no cambia.** Una exponencial \(e^{j\omega t}\) es función propia de un sistema LTI: \(G(j\omega)e^{j\omega t}\). La salida solo se escala y se desfasa. La linealidad impide crear frecuencias nuevas.

\(|G(j\omega)|\) es la ganancia a esa frecuencia y \(\angle G(j\omega)\) el desfase.

### Tema 2: Decibeles y escala logarítmica

**Fundamento teórico:** En **Decibeles y escala logarítmica**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

La ganancia se expresa en decibeles:

\[
\begin{aligned}
|G|_{\text{dB}} &= 20\log_{10}|G|
\end{aligned}
\]

| Ganancia | dB |
|---|---|
| 1 | 0 |
| 0.707 | \(-3.01\) |
| 0.1 | \(-20\) |
| 10 | \(+20\) |
| 100 | \(+40\) |

**Por qué se usa.** Un producto de ganancias se vuelve una suma de dB, y un rango enorme se comprime en una gráfica manejable. Una década (×10) son 20 dB.

En fase, una década no cambia la escala: se grafica lineal en grados.

### Tema 3: Los bloques básicos del Bode

| Factor | Magnitud | Fase |
|---|---|---|
| \(K\) | \(20\log K\) | \(0^\circ\) |
| \(j\omega\) | \(+20\) dB/dec | \(+90^\circ\) |
| \(\dfrac{1}{j\omega}\) | \(-20\) dB/dec | \(-90^\circ\) |
| \(1+j\omega/\omega_c\) | \(0\) dB hasta \(\omega_c\), luego \(+20\) dB/dec | \(0^\circ\to+90^\circ\) |
| \(\dfrac{1}{1+j\omega/\omega_c}\) | \(0\) dB hasta \(\omega_c\), luego \(-20\) dB/dec | \(0^\circ\to-90^\circ\) |
| Segundo orden | \(-40\) dB/dec tras \(\omega_n\) | \(0^\circ\to-180^\circ\) |

**Ejemplo resuelto.** Traza el Bode asintótico de

\[
\begin{aligned}
L(s) &= \frac{10}{s(0.1s+1)}
\end{aligned}
\]

- En \(\omega=1\): la ganancia \(K=10\) aporta \(20\log10=20\) dB; el integrador \(1/s\) aporta \(0\) dB porque \(|1/j|=1\). El polo está en \(\omega_c=10\) y todavía no actúa: magnitud \(\approx20\) dB.
- Entre \(\omega=1\) y \(10\): pendiente \(-20\) dB/dec.
- Después de \(10\): pendiente \(-40\) dB/dec.
- Fase: \(-90^\circ\) a baja frecuencia; en \(\omega=10\), \(-90^\circ-45^\circ=-135^\circ\); en alta, \(-180^\circ\).

![Diagrama de Bode de magnitud con asíntotas](/content/figures/control-1/bode-magnitud.svg)

#### Ejercicio 1 (Nivel 1 · Básico)

Convierte a dB: \(|G|=2\), \(0.5\), \(1000\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Convierte a dB: \(|G|=2\), \(0.5\), \(1000\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
20\log2 &= 6.02\,\text{dB} \\
20\log0.5 &= -6.02\,\text{dB} \\
20\log1000 &= 60\,\text{dB}
\end{aligned}
\]
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué pendiente tiene \(1/s^2\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué pendiente tiene \(1/s^2\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \(-40\) dB/dec (\(-20\) por cada integrador) y fase \(-180^\circ\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 4: Márgenes de estabilidad

**Frecuencia de cruce de ganancia \(\omega_{gc}\).** Donde \(|L(j\omega)|=1\) (0 dB).

**Margen de fase (MF).**

\[
\begin{aligned}
\text{MF} &= 180^\circ+\angle L(j\omega_{gc})
\end{aligned}
\]

Es cuánto falta para que la fase llegue a \(-180^\circ\) cuando la ganancia es 1. MF positivo: estable.

**Frecuencia de cruce de fase \(\omega_{pc}\).** Donde \(\angle L=-180^\circ\).

**Margen de ganancia (MG).**

\[
\begin{aligned}
\text{MG} &= -20\log_{10}|L(j\omega_{pc})| \quad \text{(en dB)}
\end{aligned}
\]

Es cuántos dB se puede subir la ganancia antes de desestabilizar.

**Relación con \(\zeta\).** Para un segundo orden subamortiguado, \(\text{MF}\approx100\zeta\) con MF en grados. Con \(\zeta=0.5\), MF \(\approx50^\circ\).

**Ejemplo resuelto.** \(L(s)=\dfrac{10}{s(0.1s+1)}\).

\[
\begin{aligned}
|L(j\omega)| &= \frac{10}{\omega\sqrt{1+0.01\omega^2}}=1 \\
100 &= \omega^2(1+0.01\omega^2) \implies \omega_{gc}=7.862\,\text{rad/s} \\
\angle L(j\omega_{gc}) &= -90^\circ-\arctan(0.7862)=-128.17^\circ \\
\text{MF} &= 180-128.17=51.83^\circ
\end{aligned}
\]

La fase nunca llega a \(-180^\circ\) (solo en \(\omega\to\infty\)), así que \(\text{MG}=\infty\).

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(L(s)=\dfrac{4}{s(s+2)}\), halla \(\omega_{gc}\) y el margen de fase.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(L(s)=\dfrac{4}{s(s+2)}\), **TE PIDEN:** halla \(\omega_{gc}\) y el margen de fase.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** |L| &= \frac{4}{\omega\sqrt{\omega^2+4}}=1 \implies \omega^4+4\omega^2-16=0 \\
- **Paso 4 · Resultado final:** \omega^2 &= \frac{-4+\sqrt{16+64}}{2}=2.472 \implies \omega_{gc}=1.572 \\ \angle L &= -90^\circ-\arctan(1.572/2)=-90^\circ-38.17^\circ=-128.17^\circ \\ \text{MF} &= 51.83^\circ \end{aligned} \] Este lazo tiene \(\zeta=0.5\) (\(\omega_n=2\)). Se cumple la regla \(\text{MF}\approx100\zeta\): \(100(0.5)=50^\circ\), muy cerca de \(51.8^\circ\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

¿Qué significa un margen de fase de \(0^\circ\)? ¿Y uno negativo?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué significa un margen de fase de \(0^\circ\)? ¿Y uno negativo? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** MF \(=0^\circ\): la fase ya está en \(-180^\circ\) cuando la ganancia es 1; el lazo está en el límite de estabilidad (oscila).
- **Paso 2 · Despeje y cálculo:** MF negativo: la fase pasó de \(-180^\circ\) con ganancia mayor que 1; el lazo es inestable.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un lazo tiene MF \(=30^\circ\). Estima \(\zeta\) y el sobrepico.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Un lazo tiene MF \(=30^\circ\). Estima \(\zeta\) y el sobrepico.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
\zeta &\approx \frac{30}{100}=0.3 \\
M_p &= e^{-\pi(0.3)/\sqrt{1-0.09}}=e^{-0.988}=0.372=37.2\%
\end{aligned}
\]

Es una estimación para segundo orden; con retardos o polos adicionales, el sobrepico real puede ser mayor.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 7; Nise, *Sistemas de control moderno*, Cap. 10.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 19](/curso/control-1/19) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 21](/curso/control-1/19).
