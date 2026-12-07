# Módulo 4: Aplicaciones de la derivada

**Vienes de:** [Cálculo, módulo 3](/curso/calculo/3) — ya derivas cualquier función elemental.
**Necesitas:** Reglas de derivación ([Módulo 3](/curso/calculo/3)).
**Al terminar podrás:**
- Resolver problemas de tasas relacionadas y optimización (incluyendo máxima transferencia de potencia).
- Aplicar la Regla de L'Hôpital en límites \(0/0\) e \(\infty/\infty\).
- Aproximar funciones no lineales mediante linealización local (base de linealización en Ogata).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Aplicaciones de la derivada**.

**Ficha conceptual (las 5 preguntas clave para Aplicaciones de la derivada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Tasas relacionadas · Básico · 25 min

**Fundamento teórico:** En tasas relacionadas varias magnitudes cambian simultáneamente respecto al tiempo \(t\) porque están atadas por una ley geométrica o física (Pitágoras, volumen de un cono, ley de Ohm). El error fatal es sustituir datos instantáneos *antes* de derivar: primero escribes la ecuación general válida para todo \(t\), luego derivas respecto a \(t\) con regla de la cadena y solo al final evalúas el instante concreto.

#### Problema de apertura
Tienes una fuente de \(24\,\text{V}\) con resistencia interna \(R_{\text{th}} = 6\,\Omega\). ¿Qué resistencia de carga \(R_L\) extrae la máxima potencia posible?

#### Idea intuitiva
Si dos variables \(x(t)\) e \(y(t)\) están conectadas por una ecuación geométrica o física, derivar ambos lados respecto al tiempo \(t\) mediante la regla de la cadena relaciona sus velocidades de cambio \(\frac{dx}{dt}\) y \(\frac{dy}{dt}\).

### Tema 2: Máximos, mínimos y problemas de optimización · Intermedio · 40 min

#### Idea intuitiva
En un máximo o mínimo suave interior, la recta tangente es horizontal: \(f'(x) = 0\) (**punto crítico**). Si \(f''(x) < 0\) la curva es cóncava hacia abajo (máximo local); si \(f''(x) > 0\) es cóncava hacia arriba (mínimo local).

![Máxima transferencia de potencia y linealización](/content/figures/calculo/m04-optimizacion-lineal.svg)

#### Ejemplo resuelto 2.1: Máxima transferencia de potencia en una carga \(R_L\)
Una fuente de voltaje \(V_{\text{th}}\) con resistencia interna \(R_{\text{th}}\) alimenta una carga \(R_L\). La potencia entregada a la carga es \(P(R_L) = \dfrac{V_{\text{th}}^2 R_L}{(R_{\text{th}} + R_L)^2}\). Halla qué valor de \(R_L > 0\) maximiza la potencia.

**Solución paso a paso:** Derivamos \(P(R_L)\) respecto a \(R_L\) con la regla del cociente e igualamos a \(0\):

\[
\begin{aligned}
\frac{dP}{dR_L} &= V_{\text{th}}^2 \frac{1\cdot(R_{\text{th}} + R_L)^2 - R_L \cdot 2(R_{\text{th}} + R_L)}{(R_{\text{th}} + R_L)^4} \\
&= V_{\text{th}}^2 \frac{(R_{\text{th}} + R_L)\bigl[(R_{\text{th}} + R_L) - 2R_L\bigr]}{(R_{\text{th}} + R_L)^4} = V_{\text{th}}^2 \frac{R_{\text{th}} - R_L}{(R_{\text{th}} + R_L)^3} = 0
\end{aligned}
\]

Como \(V_{\text{th}} \neq 0\), el numerador se anula únicamente cuando \(\boxed{\,R_L = R_{\text{th}}\,}\). Para \(R_L < R_{\text{th}}\), \(dP/dR_L > 0\) (crece); para \(R_L > R_{\text{th}}\), \(dP/dR_L < 0\) (decrece), confirmando un **máximo absoluto**.

### Tema 3: Regla de L'Hôpital · Intermedio · 25 min

**Fundamento teórico:** Cuando \(\lim_{x\to a} f(x)/g(x)\) produce \(0/0\) o \(\infty/\infty\), ambas funciones se anulan o divergen juntas; la razón límite depende de qué función cambia más rápido cerca de \(a\), es decir, del cociente de sus pendientes \(f'(x)/g'(x)\). La regla de L'Hôpital es inválida si el cociente inicial no es indeterminado (por ejemplo, aplicarla a \(2/0\) o \(1/1\) da resultados falsos).

Cuando un límite \(\lim_{x\to a} \frac{f(x)}{g(x)}\) produce una forma indeterminada \(\frac{0}{0}\) o \(\frac{\infty}{\infty}\), la razón entre los cambios instantáneos coincide con la razón de derivadas (si el límite derecho existe):

\[
\boxed{\,\lim_{x \to a} \frac{f(x)}{g(x)} = \lim_{x \to a} \frac{f'(x)}{g'(x)}\,}
\]

### Tema 4: Aproximación lineal (linealización) y diferenciales · Intermedio · 25 min

**Fundamento teórico:** Toda función derivable en \(x=a\) es localmente plana cuando haces zoom suficiente: su mejor aproximación lineal es la recta tangente \(L(x) = f(a) + f'(a)(x-a)\). Esta misma idea fundamenta los diferenciales \(dy = f'(a)\,dx\) para estimar propagación de errores experimentales y la linealización de sistemas físicos no lineales en Control.

Cerca de un punto de operación \(x_0\), la curva \(f(x)\) se confunde con su recta tangente (**linealización**):

\[
\boxed{\,f(x) \approx L(x) = f(x_0) + f'(x_0)(x - x_0)\,}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Halla los máximos y mínimos locales de \(f(x) = x^3 - 3x^2 - 9x + 2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Tienes una fuente de \(24\,\text{V}\) con resistencia interna \(R_{\text{th}} = 6\,\Omega\). ¿Qué resistencia de carga \(R_L\) extrae la máxima potencia posible?
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** \(f'(x) = 3x^2 - 6x - 9 = 3(x-3)(x+1) = 0 \implies x = -1,\; x = 3\). Con \(f''(x) = 6x - 6\): \(f''(-1) = -12 < 0\) (**máximo en \((-1, 7)\)**); \(f''(3) = 12 > 0\) (**mínimo en \((3, -25)\)**).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\lim_{x \to 0} \dfrac{e^{2x} - 1 - 2x}{x^2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 0} \dfrac{e^{2x} - 1 - 2x}{x^2}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Forma \(0/0\). L'Hôpital dos veces:
\[\lim_{x\to 0}\frac{2e^{2x}-2}{2x} = \lim_{x\to 0}\frac{4e^{2x}}{2} = \mathbf{2}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Linealiza \(f(x) = \sqrt{x}\) alrededor de \(x_0 = 9\) y úsala para estimar \(\sqrt{9.1}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Linealiza \(f(x) = \sqrt{x}\) alrededor de \(x_0 = 9\) y úsala para estimar \(\sqrt{9.1}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(f(9)=3\), \(f'(9) = \frac{1}{2(3)} = \frac{1}{6}\). \(L(x) = 3 + \frac{1}{6}(x-9)\). Luego \(\sqrt{9.1} \approx 3 + \frac{0.1}{6} \approx \mathbf{3.0167}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Un tanque cilíndrico de radio \(R = 2\,\text{m}\) se llena a razón de \(0.5\,\text{m}^3/\text{min}\). ¿Qué tan rápido sube el nivel \(h\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un tanque cilíndrico de radio \(R = 2\,\text{m}\) se llena a razón de \(0.5\,\text{m}^3/\text{min}\). **TE PIDEN:** ¿Qué tan rápido sube el nivel \(h\)?
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(V = \pi R^2 h = 4\pi h \implies \frac{dV}{dt} = 4\pi \frac{dh}{dt} \implies \frac{dh}{dt} = \frac{0.5}{4\pi} \approx \mathbf{0.0398\,\text{m/min}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Con una lámina cuadrada de \(12\,\text{cm}\) de lado se recortan cuadrados de lado \(x\) en las esquinas para doblar una caja sin tapa. Halla \(x\) para volumen máximo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Con una lámina cuadrada de \(12\,\text{cm}\) de lado se recortan cuadrados de lado \(x\) en las esquinas para doblar una caja sin tapa. Halla \(x\) para volumen máximo.
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** \(V(x) = x(12 - 2x)^2 = 4x(6-x)^2\). Derivando: \(V'(x) = 4[(6-x)^2 - 2x(6-x)] = 4(6-x)(6-3x) = 0 \implies \mathbf{x = 2\,\text{cm}}\) (\(x=6\) da volumen 0), \(V_{\max} = \mathbf{128\,\text{cm}^3}\).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\lim_{x \to 0^+} x\ln x\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 0^+} x\ln x\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Reescribimos como \(\frac{\ln x}{1/x}\) (\(-\infty/\infty\)) y aplicamos L'Hôpital:
\[\lim_{x\to 0^+} \frac{1/x}{-1/x^2} = \lim_{x\to 0^+} (-x) = \mathbf{0}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Linealiza \(\tau(\theta) = m g L \operatorname{sen}\theta\) alrededor de \(\theta_0 = 0\) y alrededor de \(\theta_0 = \pi/3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Mapa de la pregunta — TE DAN:** Linealiza \(\tau(\theta) = m g L \operatorname{sen}\theta\) alrededor de \(\theta_0 = 0\) y alrededor de \(\theta_0 = \pi/3\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- En \(\theta_0 = 0\): \(\tau(0) = 0, \tau'(0) = mgL\cos 0 = mgL \implies \mathbf{\tau \approx mgL\theta}\).
- En \(\theta_0 = \pi/3\): \(\tau(\pi/3) = \frac{\sqrt{3}}{2}mgL\), \(\tau'(\pi/3) = \frac{1}{2}mgL \implies \mathbf{\tau \approx mgL\left(\frac{\sqrt{3}}{2} + \frac{1}{2}(\theta - \frac{\pi}{3})\right)}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Si \(V_{\text{th}} = 24\,\text{V}\) y \(R_{\text{th}} = 6\,\Omega\), halla \(R_L\) óptimo y la potencia máxima disipada en la carga.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Si \(V_{\text{th}} = 24\,\text{V}\) y \(R_{\text{th}} = 6\,\Omega\), halla \(R_L\) óptimo y la potencia máxima disipada en la carga.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(R_L = R_{\text{th}} = \mathbf{6\,\Omega}\). \(P_{\max} = \frac{V_{\text{th}}^2}{4R_{\text{th}}} = \frac{576}{24} = \mathbf{24\,\text{W}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si conviene hacer \(R_L \to 0\) (corriente máxima, voltaje cero) o \(R_L \to \infty\) (voltaje máximo, corriente cero).

<details>
<summary>Comprobar predicción</summary>

Ningún extremo: el máximo ocurre exactamente en el punto medio \(\mathbf{R_L = R_{\text{th}}}\).

</details>

#### Detecta el error
Un compañero aplicó L'Hôpital a \(\lim_{x\to 1}\frac{x+2}{x+1}\) derivando arriba y abajo (\(1/1 = 1\)) cuando en realidad da \(3/2\). ¿Por qué no aplicaba L'Hôpital?

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 3](/curso/calculo/3).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 5](/curso/calculo/5).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(R_L = R_{\text{th}}\) | Máxima transferencia de potencia | Tema 2 |
| \(L(x) = f(x_0) + f'(x_0)(x - x_0)\) | Linealización local | Tema 4 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 4.