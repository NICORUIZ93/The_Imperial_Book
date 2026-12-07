# Módulo 9: Integrales impropias

**Vienes de:** [Cálculo, módulo 8](/curso/calculo/8) — ya dominas técnicas de integración.
**Necesitas:** Límites al infinito ([Módulo 0](/curso/calculo/0)) e integración por partes ([Módulo 7](/curso/calculo/7)).
**Al terminar podrás:**
- Definir integrales impropias con límite superior infinito como \(\lim_{b \to \infty} \int_a^b f(t)\,dt\).
- Evaluar integrales de tipo Laplace \(\int_0^\infty e^{-st} f(t)\,dt\) determinando para qué valores de \(s\) convergen.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Integrales impropias**.

**Ficha conceptual (las 5 preguntas clave para Integrales impropias):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Límites de integración infinitos · Básico · 25 min

**Fundamento teórico:** Una integral impropia en \([a,\infty)\) no se evalúa sustituyendo el símbolo \(\infty\); se define como \(\lim_{b\to\infty}\int_a^b f(x)\,dx\). Para funciones potencia \(\int_1^\infty x^{-p}\,dx\), la integral converge únicamente si \(p > 1\) (la cola decae suficientemente rápido como para encerrar área finita).

#### Problema de apertura
La integral de Laplace va de \(0\) a \(\infty\): \(\int_0^\infty e^{-st}\,dt\). ¿Para qué valores de \(s\) da un número finito y para cuáles explota?

Una integral sobre \([a, \infty)\) se define reemplazando \(\infty\) por una variable \(b\) y tomando el límite:

\[
\boxed{\,\int_a^\infty f(t)\,dt = \lim_{b \to \infty} \int_a^b f(t)\,dt\,}
\]

Si el límite es finito, la integral **converge**; si es \(\pm\infty\) o no existe, **diverge**.

### Tema 2: Integrandos no acotados · Básico · 20 min

**Fundamento teórico:** Si \(f(x)\) tiene una asíntota vertical en un extremo o dentro de \([a,b]\), aplicar el TFC directamente produce resultados falsos (por ejemplo, calcular \(\int_{-1}^1 x^{-2}\,dx = -2\) para una función positiva). Debes partir la integral en la discontinuidad y evaluar límites laterales hacia el punto singular.

Si \(f(t)\) tiene una asíntota vertical en un extremo (p. ej. \(t = 0\) en \(\int_0^1 \frac{dt}{\sqrt{t}}\)), se reemplaza el extremo conflictivo por \(a \to 0^+\): \(\lim_{a\to 0^+}\bigl[2\sqrt{t}\bigr]_a^1 = 2 - 0 = 2\).

### Tema 3: Convergencia de ∫₀^∞ e^{-st} f(t) dt (antesala de Laplace) · Intermedio · 40 min

#### Ejemplo resuelto 3.1: La integral que define a \(\mathcal{L}\{1\}\) y \(\mathcal{L}\{t\}\)
Calcula \(\int_0^\infty e^{-st}\,dt\) y \(\int_0^\infty t\,e^{-st}\,dt\) indicando la condición de convergencia sobre \(s \in \mathbb{R}\).

**Solución paso a paso:**
1. Para \(\int_0^\infty e^{-st}\,dt\):

\[
\begin{aligned}
\int_0^\infty e^{-st}\,dt &= \lim_{b \to \infty} \left[-\frac{1}{s}e^{-st}\right]_0^b = \lim_{b \to \infty} \frac{1 - e^{-sb}}{s}
\end{aligned}
\]

Para que \(e^{-sb} \to 0\) cuando \(b \to \infty\), el exponente debe ser negativo, es decir, **\(s > 0\)**. En ese caso:

\[
\boxed{\,\int_0^\infty e^{-st}\,dt = \frac{1}{s} \qquad (s > 0)\,}
\]

2. Para \(\int_0^\infty t\,e^{-st}\,dt\) (usando la antiderivada por partes del [Módulo 7](/curso/calculo/7)):

\[
\int_0^\infty t\,e^{-st}\,dt = \lim_{b \to \infty} \left[-e^{-st}\left(\frac{t}{s} + \frac{1}{s^2}\right)\right]_0^b = \lim_{b \to \infty} \left(\frac{1}{s^2} - \frac{b}{s e^{sb}} - \frac{1}{s^2 e^{sb}}\right)
\]

Por L'Hôpital (con \(s > 0\)), \(\lim_{b\to\infty} \frac{b}{e^{sb}} = \lim_{b\to\infty} \frac{1}{s e^{sb}} = 0\). Luego:

\[
\boxed{\,\int_0^\infty t\,e^{-st}\,dt = \frac{1}{s^2} \qquad (s > 0)\,}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int_0^\infty 6 e^{-3t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^\infty 6 e^{-3t}\,dt\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\lim_{b\to\infty} \bigl[-2e^{-3t}\bigr]_0^b = 0 - (-2) = \mathbf{2}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Determina si \(\int_1^\infty \dfrac{1}{x^2}\,dx\) y \(\int_1^\infty \dfrac{1}{x}\,dx\) convergen o divergen.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Determina si \(\int_1^\infty \dfrac{1}{x^2}\,dx\) y \(\int_1^\infty \dfrac{1}{x}\,dx\) convergen o divergen.
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** - \(\int_1^\infty x^{-2}dx = \lim_{b\to\infty}(1 - 1/b) = \mathbf{1}\) (**converge**).
- \(\int_1^\infty x^{-1}dx = \lim_{b\to\infty}(\ln b - 0) = \infty\) (**diverge**).
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(\int_0^4 \dfrac{1}{\sqrt{x}}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^4 \dfrac{1}{\sqrt{x}}\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\lim_{a\to 0^+} \bigl[2\sqrt{x}\bigr]_a^4 = 2(2) - 0 = \mathbf{4}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\int_0^\infty e^{-at} e^{-st}\,dt\) indicando para qué valores de \(s\) converge.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^\infty e^{-at} e^{-st}\,dt\) indicando para qué valores de \(s\) converge. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Sumando exponentes: \(\int_0^\infty e^{-(s+a)t}\,dt\). Converge si \(s + a > 0 \iff s > -a\), y vale \(\mathbf{\frac{1}{s + a}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Calcula \(\int_{-\infty}^{\infty} \dfrac{1}{1 + x^2}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_{-\infty}^{\infty} \dfrac{1}{1 + x^2}\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Por simetría, \(2\lim_{b\to\infty}[\arctan x]_0^b = 2(\frac{\pi}{2}) = \mathbf{\pi}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\int_0^\infty x e^{-x^2}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^\infty x e^{-x^2}\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Con \(u = x^2\): \(\lim_{b\to\infty} \bigl[-\frac{1}{2}e^{-x^2}\bigr]_0^b = \mathbf{\frac{1}{2}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Usa la fórmula cíclica del Módulo 7 para calcular \(\int_0^\infty e^{-st}\cos(\omega t)\,dt\) (\(s > 0\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Usa la fórmula cíclica del Módulo 7 para calcular \(\int_0^\infty e^{-st}\cos(\omega t)\,dt\) (\(s > 0\)).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[\lim_{b\to\infty}\left[\frac{e^{-st}(-s\cos\omega t + \omega\operatorname{sen}\omega t)}{s^2 + \omega^2}\right]_0^b = 0 - \left(\frac{-s}{s^2 + \omega^2}\right) = \mathbf{\frac{s}{s^2 + \omega^2}}\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Integra por partes para demostrar que \(\int_0^\infty t^2 e^{-st}\,dt = \dfrac{2}{s^3}\) (\(s > 0\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Integra por partes para demostrar que \(\int_0^\infty t^2 e^{-st}\,dt = \dfrac{2}{s^3}\) (\(s > 0\)).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Con \(u = t^2, dv = e^{-st}dt\): \(\bigl[-\frac{t^2}{s}e^{-st}\bigr]_0^\infty + \frac{2}{s}\int_0^\infty t e^{-st}dt = 0 + \frac{2}{s}\cdot\frac{1}{s^2} = \mathbf{\frac{2}{s^3}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué pasa cuando \(s = -1\) en \(\int_0^b e^{-(-1)t}\,dt = \int_0^b e^t\,dt\) al crecer \(b\).

<details>
<summary>Comprobar predicción</summary>

Diverge a \(\infty\); requiere \(\mathbf{s > 0}\).

</details>

#### Detecta el error
Un compañero evaluó \(\int_{-1}^1 \frac{1}{x^2}\,dx = [-1/x]_{-1}^1 = -2\) ignorando la asíntota en \(x=0\). Explica por qué es falso.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 8](/curso/calculo/8).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 10](/curso/calculo/10).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\int_0^\infty e^{-st}\,dt = \frac{1}{s}\) (\(s>0\)) | Convergencia exponencial | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 7.8.