# Módulo 7: Técnicas de integración I: sustitución y por partes

**Vienes de:** [Cálculo, módulo 6](/curso/calculo/6) — ya dominas integrales definidas y el TFC.
**Necesitas:** Regla de la cadena y regla del producto ([Módulo 3](/curso/calculo/3)).
**Al terminar podrás:**
- Deducir y aplicar la sustitución (\(u = g(x)\)) como inversa de la regla de la cadena.
- Deducir y aplicar la integración por partes como inversa de la regla del producto.
- Resolver integrales cíclicas de la forma \(\int e^{at}\cos(bt)\,dt\) (clave para Laplace).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Técnicas de integración I: sustitución y por partes**.

**Ficha conceptual (las 5 preguntas clave para Técnicas de integración I: sustitución y por partes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Sustitución deducida de la regla de la cadena · Básico · 30 min

**Fundamento teórico:** La integración por sustitución (\(u = g(x)\), \(du = g'(x)\,dx\)) es exactamente la regla de la cadena leída al revés. Solo funciona limpiamente cuando el integrando contiene tanto la función compuesta \(f(g(x))\) como la derivada interna \(g'(x)\) (salvo factores constantes). Si sobra una \(x\) sin cancelar, se requiere otra técnica como integración por partes.

#### Problema de apertura
Necesitas calcular \(\int t\,e^{-st}\,dt\) para la Transformada de Laplace, pero ninguna sustitución simple elimina la \(t\). ¿Cómo la resuelves?

Si \(F'(u) = f(u)\) y \(u = g(x)\), por la regla de la cadena \(\frac{d}{dx}[F(g(x))] = f(g(x))\,g'(x)\). Integrando ambos lados, si escribimos \(du = g'(x)\,dx\):

\[
\boxed{\,\int f(g(x))\,g'(x)\,dx = \int f(u)\,du = F(u) + C\,}
\]

#### Ejemplo resuelto 1.1: Sustitución definida
Calcula \(\int_0^1 x\,e^{x^2}\,dx\).

**Solución paso a paso:** Sea \(u = x^2 \implies du = 2x\,dx \implies x\,dx = \frac{du}{2}\). Nuevos límites: \(x=0 \to u=0\); \(x=1 \to u=1\):

\[
\int_0^1 e^u \frac{du}{2} = \frac{1}{2}\bigl[e^u\bigr]_0^1 = \mathbf{\frac{e - 1}{2} \approx 0.859}
\]

### Tema 2: Integración por partes deducida de la regla del producto · Intermedio · 35 min

Partimos de la regla del producto \(\frac{d}{dx}(uv) = u\frac{dv}{dx} + v\frac{du}{dx}\) e integramos ambos lados:

\[
\begin{aligned}
uv &= \int u\,dv + \int v\,du \implies \boxed{\,\int u\,dv = uv - \int v\,du\,}
\end{aligned}
\]

#### Ejemplo resuelto 2.1: Base de la Transformada de Laplace de \(t\)
Calcula \(\int t\,e^{-st}\,dt\) (\(s > 0\)).

**Solución paso a paso:** Elegimos \(u = t\) (\(du = dt\)) y \(dv = e^{-st}\,dt\) (\(v = -\frac{1}{s}e^{-st}\)):

\[
\begin{aligned}
\int t\,e^{-st}\,dt &= -\frac{t}{s}e^{-st} - \int \left(-\frac{1}{s}e^{-st}\right) dt \\
&= -\frac{t}{s}e^{-st} - \frac{1}{s^2}e^{-st} + C = \mathbf{-e^{-st}\left(\frac{t}{s} + \frac{1}{s^2}\right) + C}
\end{aligned}
\]

#### Guía práctica: cómo elegir \(u\) y \(dv\) (regla ILATE)
Cuando aplicas \(\int u\,dv = uv - \int v\,du\), el objetivo es que la nueva integral \(\int v\,du\) sea **más sencilla** que la original. El orden de prioridad para elegir \(u\) (lo que vas a derivar) es: **I**nversas trigonométricas, **L**ogaritmos (\(\ln x\)), **A**lgebraicas (\(x, t^2\)), **T**rigonométricas (\(\operatorname{sen}, \cos\)), **E**xponenciales (\(e^{at}\)).
- En \(\int t e^{-st}dt\): Algebraica (\(t\)) gana a Exponencial, así que \(u = t\) (desaparece al derivar).
- En \(\int \ln x\,dx\): Logaritmo gana a \(1\cdot dx\), así que \(u = \ln x\) y \(dv = dx\).

### Tema 3: Integrales cíclicas e^{at} cos(bt) · Intermedio · 35 min

**Fundamento teórico:** Integrales como \(I = \int e^{at}\cos(bt)\,dt\) aparecen constantemente en circuitos RLC subamortiguados y en transformadas de Laplace. Al aplicar integración por partes **dos veces** conservando la misma elección de \(u\) (exponencial o trigonométrica en ambas rondas), reaparece la integral original \(I\) con signo opuesto, permitiéndote despejar \(I\) algebraicamente.

Al integrar \(I = \int e^{at}\cos(bt)\,dt\) por partes dos veces seguidas, reaparece \(I\) en el lado derecho; despejándolo algebraicamente obtenemos:

\[
\boxed{\,\int e^{at}\cos(bt)\,dt = \frac{e^{at}\bigl(a\cos bt + b\operatorname{sen} bt\bigr)}{a^2 + b^2} + C\,}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int \cos(3x + 2)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int \cos(3x + 2)\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(u = 3x + 2,\; du = 3\,dx\): \(\mathbf{\frac{1}{3}\operatorname{sen}(3x + 2) + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int \dfrac{2x}{x^2 + 5}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int \dfrac{2x}{x^2 + 5}\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(u = x^2 + 5,\; du = 2x\,dx\): \(\mathbf{\ln(x^2 + 5) + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(\int \ln x\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int \ln x\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(u = \ln x\; (du = dx/x)\), \(dv = dx\; (v = x)\):
\[\int \ln x\,dx = x\ln x - \int x\cdot\frac{1}{x}\,dx = \mathbf{x\ln x - x + C}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\int t\operatorname{sen}(2t)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int t\operatorname{sen}(2t)\,dt\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(u = t, dv = \operatorname{sen}(2t)dt \implies v = -\frac{1}{2}\cos 2t\):
\[\mathbf{-\frac{t}{2}\cos(2t) + \frac{1}{4}\operatorname{sen}(2t) + C}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Calcula \(\int x^2 e^x\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int x^2 e^x\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Aplicando partes dos veces: \(\mathbf{e^x(x^2 - 2x + 2) + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\int_0^{\pi/2} \operatorname{sen}^3 x \cos x\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^{\pi/2} \operatorname{sen}^3 x \cos x\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(u = \operatorname{sen} x, du = \cos x\,dx\): \(\int_0^1 u^3\,du = \mathbf{\frac{1}{4}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Calcula paso a paso \(I = \int e^{-2t}\operatorname{sen}(3t)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Calcula paso a paso \(I = \int e^{-2t}\operatorname{sen}(3t)\,dt\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Partes 1 (\(u=e^{-2t}, dv=\operatorname{sen} 3t\,dt\)): \(I = -\frac{1}{3}e^{-2t}\cos 3t - \frac{2}{3}\int e^{-2t}\cos 3t\,dt\).\nPartes 2: \(I = -\frac{1}{3}e^{-2t}\cos 3t - \frac{2}{3}\left[\frac{1}{3}e^{-2t}\operatorname{sen} 3t + \frac{2}{3}I\right]\).\nDespejando \((1 + 4/9)I = \frac{13}{9}I\): **Respuesta:** \(\mathbf{-\frac{e^{-2t}(2\operatorname{sen} 3t + 3\cos 3t)}{13} + C}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Calcula \(\int x\sqrt{x + 1}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Calcula \(\int x\sqrt{x + 1}\,dx\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Sea \(u = x + 1 \implies x = u - 1, dx = du\):
\[\int (u-1)u^{1/2}\,du = \int (u^{3/2} - u^{1/2})\,du = \mathbf{\frac{2}{5}(x+1)^{5/2} - \frac{2}{3}(x+1)^{3/2} + C}\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué conviene elegir como \(u\) en \(\int t e^{-st}dt\) para que desaparezca al derivar.

<details>
<summary>Comprobar predicción</summary>

\(u = t\) (porque \(du = dt\) elimina la \(t\)).

</details>

#### Detecta el error
Un compañero aplicó integración por partes y volvió a elegir \(u = e^{-st}\) en la segunda pasada, regresando a \(0 = 0\). Explica qué regla rompió.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 6](/curso/calculo/6).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 8](/curso/calculo/8).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\int u\,dv = uv - \int v\,du\) | Integración por partes | Tema 2 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Caps. 5.5 y 7.1.