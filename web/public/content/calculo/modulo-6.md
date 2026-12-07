# Módulo 6: La integral definida y el Teorema Fundamental del Cálculo

**Vienes de:** [Cálculo, módulo 5](/curso/calculo/5) — ya calculas antiderivadas.
**Necesitas:** Antiderivadas ([Módulo 5](/curso/calculo/5)) e identidad \(\operatorname{sen}^2\theta = \frac{1-\cos 2\theta}{2}\) ([Matemáticas Base, módulo 9](/curso/matematicas-base/9)).
**Al terminar podrás:**
- Interpretar la integral definida \(\int_a^b f(x)\,dx\) como límite de sumas de Riemann.
- Justificar y aplicar el Teorema Fundamental del Cálculo.
- Deducir el valor medio y el valor eficaz (RMS) de una onda senoidal.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **La integral definida y el Teorema Fundamental del Cálculo**.

**Ficha conceptual (las 5 preguntas clave para La integral definida y el Teorema Fundamental del Cálculo):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Área bajo la curva y sumas de Riemann · Básico · 25 min

**Fundamento teórico:** Cuando la tasa de cambio no es constante, no puedes multiplicar «base por altura» una sola vez. Divides el intervalo \([a,b]\) en \(n\) subintervalos de ancho \(\Delta x\), aproximas el área de cada franja por un rectángulo \(f(x_i^*)\Delta x\) y sumas. La integral definida \(\int_a^b f(x)\,dx\) es el límite exacto de estas sumas de Riemann cuando \(n\to\infty\) y \(\Delta x\to 0\).

#### Problema de apertura
Una onda senoidal \(V_m\operatorname{sen}(\omega t)\) tiene promedio cero en un ciclo, pero aun así calienta una resistencia. ¿Cómo calculas su valor DC equivalente (RMS)?

Dividimos \([a, b]\) en \(n\) subintervalos de ancho \(\Delta x = \frac{b-a}{n}\) y sumamos rectángulos de área \(f(x_k)\Delta x\). Al hacer \(n \to \infty\), el error desaparece y obtenemos la **integral definida**:

![Sumas de Riemann](/content/figures/calculo/m06-riemann.svg)

\[
\boxed{\,\int_a^b f(x)\,dx = \lim_{n \to \infty} \sum_{k=1}^n f(x_k)\,\Delta x\,}
\]

### Tema 2: Teorema Fundamental del Cálculo (justificado) · Intermedio · 35 min

**Fundamento teórico:** El Teorema Fundamental del Cálculo (TFC) unifica las dos ramas del cálculo: (1) la tasa a la que crece el área acumulada \(A(x) = \int_a^x f(t)\,dt\) es exactamente la altura actual \(f(x)\); (2) la acumulación neta \(\int_a^b f(x)\,dx\) equivale al cambio neto de cualquier antiderivada \(F(b)-F(a)\), evitando calcular límites de sumas infinitas.

#### De dónde sale \(\int_a^b f(x)\,dx = F(b) - F(a)\)
Define la función área acumulada \(A(x) = \int_a^x f(t)\,dt\). Cuando \(x\) aumenta un paso pequeño \(h\), el área extra \(A(x+h) - A(x)\) es un rectángulo delgado de ancho \(h\) y altura aproximada \(f(x)\), es decir, \(\frac{A(x+h)-A(x)}{h} \approx f(x)\). Tomando \(h \to 0\), **la derivada del área acumulada es la propia función**: \(A'(x) = f(x)\). Como \(A\) y cualquier antiderivada \(F\) difieren en una constante (\(A(x) = F(x) + C\)) y \(A(a) = 0\), entonces \(C = -F(a)\), y evaluando en \(x = b\):

\[
\boxed{\,\int_a^b f(x)\,dx = F(b) - F(a)\,}
\]

### Tema 3: Área entre curvas, valor medio y valor eficaz (RMS) deducidos · Intermedio · 35 min

**Fundamento teórico:** El valor promedio de una función en \([a,b]\) es la altura constante que produciría la misma área: \(\bar{f} = \frac{1}{b-a}\int_a^b f(x)\,dx\). En señales alternas (como corriente sinusoidal), el promedio en un ciclo es cero aunque disipen calor en una resistencia; por eso se define el **valor eficaz (RMS)** como la raíz del promedio del cuadrado: \(X_{\text{RMS}} = \sqrt{\frac{1}{T}\int_0^T x^2(t)\,dt}\).

#### De dónde sale \(V_{\text{rms}} = \dfrac{V_m}{\sqrt{2}}\)
El **valor eficaz (RMS)** de una señal periódica \(v(t)\) de periodo \(T\) es la corriente continua equivalente que disiparía la **misma potencia media** en una resistencia \(R\): \(\frac{V_{\text{rms}}^2}{R} = \frac{1}{T}\int_0^T \frac{v^2(t)}{R}\,dt\). Para \(v(t) = V_m \operatorname{sen}(\omega t)\) con \(\omega T = 2\pi\), usando \(\operatorname{sen}^2(\omega t) = \frac{1 - \cos(2\omega t)}{2}\):

\[
\begin{aligned}
V_{\text{rms}}^2 &= \frac{1}{T} \int_0^T V_m^2 \left(\frac{1 - \cos(2\omega t)}{2}\right) dt \\
&= \frac{V_m^2}{2T} \left[ t - \frac{\operatorname{sen}(2\omega t)}{2\omega} \right]_0^T = \frac{V_m^2}{2T}(T - 0) = \frac{V_m^2}{2}
\end{aligned}
\]

Sacando raíz cuadrada a ambos lados:

\[
\boxed{\,V_{\text{rms}} = \frac{V_m}{\sqrt{2}} \approx 0.707\,V_m\,}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int_1^3 (3x^2 - 2x + 1)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_1^3 (3x^2 - 2x + 1)\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\bigl[x^3 - x^2 + x\bigr]_1^3 = (27 - 9 + 3) - (1 - 1 + 1) = 21 - 1 = \mathbf{20}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int_0^2 4e^{-0.5 t}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int_0^2 4e^{-0.5 t}\,dt\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\bigl[-8e^{-0.5t}\bigr]_0^2 = -8e^{-1} - (-8) = \mathbf{8(1 - e^{-1}) \approx 5.057}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Halla el valor medio de \(f(x) = x^2\) en \([0, 3]\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla el valor medio de \(f(x) = x^2\) en \([0, 3]\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(f_{\text{med}} = \frac{1}{3-0}\int_0^3 x^2\,dx = \frac{1}{3}\bigl[\frac{x^3}{3}\bigr]_0^3 = \mathbf{3}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula el área encerrada entre \(y = x\) e \(y = x^2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula el área encerrada entre \(y = x\) e \(y = x^2\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Cortes en \(x=0\) y \(x=1\). \(A = \int_0^1 (x - x^2)\,dx = \bigl[\frac{x^2}{2} - \frac{x^3}{3}\bigr]_0^1 = \mathbf{\frac{1}{6}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Si la potencia instantánea es \(p(t) = 10\operatorname{sen}(\pi t)\,\text{W}\) para \(t \in [0, 1]\,\text{s}\), calcula la energía total \(E = \int_0^1 p(t)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si la potencia instantánea es \(p(t) = 10\operatorname{sen}(\pi t)\,\text{W}\) para \(t \in [0, 1]\,\text{s}\), **TE PIDEN:** calcula la energía total \(E = \int_0^1 p(t)\,dt\).
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(E = \bigl[-\frac{10}{\pi}\cos(\pi t)\bigr]_0^1 = -\frac{10}{\pi}(-1 - 1) = \mathbf{\frac{20}{\pi} \approx 6.366\,\text{J}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\dfrac{d}{dx}\int_2^x \sqrt{t^3 + 1}\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\dfrac{d}{dx}\int_2^x \sqrt{t^3 + 1}\,dt\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Por el Teorema Fundamental del Cálculo parte 1: \(\mathbf{\sqrt{x^3 + 1}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Calcula el valor RMS de una señal que vale \(10\,\text{V}\) durante \(0 \le t < 2\,\text{ms}\) y \(0\,\text{V}\) durante \(2 \le t < 8\,\text{ms}\) (periodo \(T = 8\,\text{ms}\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula el valor RMS de una señal que vale \(10\,\text{V}\) durante \(0 \le t < 2\,\text{ms}\) y \(0\,\text{V}\) durante \(2 \le t < 8\,\text{ms}\) (periodo \(T = 8\,\text{ms}\)).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[V_{\text{rms}} = \sqrt{\frac{1}{8}\int_0^2 10^2\,dt} = \sqrt{\frac{200}{8}} = \sqrt{25} = \mathbf{5\,\text{V}}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Calcula el área total (no el valor neto) limitada por \(y = \operatorname{sen} x\) y el eje \(x\) en \([0, 2\pi]\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** El controlador modifica los polos y ceros de lazo abierto para cumplir especificaciones de estado transitorio (\(M_p, t_s\)) y error en estado estacionario (determinado por el tipo de sistema y la constante de error \(K_p, K_v, K_a\) vía Teorema del Valor Final).
- **Mapa de la pregunta — TE DAN:** Calcula el área total (no el valor neto) limitada por \(y = \operatorname{sen} x\) y el eje \(x\) en \([0, 2\pi]\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Como en \([\pi, 2\pi]\) es negativa, \(A = \int_0^\pi \operatorname{sen} x\,dx + \left\lvert\int_\pi^{2\pi} \operatorname{sen} x\,dx\right\rvert = 2 + 2 = \mathbf{4}\).
- **Comprobación:** Verifica que la ganancia o polos añadidos mantengan la estabilidad en lazo cerrado y reduzcan el error al valor pedido.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si \(V_{\text{rms}}\) de una senoide de pico \(10\,\text{V}\) es \(5\,\text{V}\) o mayor que \(5\,\text{V}\).

<details>
<summary>Comprobar predicción</summary>

Es mayor: \(10/\sqrt{2} \approx \mathbf{7.07\,\text{V}}\).

</details>

#### Detecta el error
Un compañero calculó \(\int_0^{2\pi} \operatorname{sen} x\,dx = 0\) y concluyó que el área geométrica entre \(\operatorname{sen} x\) y el eje \(x\) es cero. Explica la diferencia entre integral neta y área.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 5](/curso/calculo/5).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 7](/curso/calculo/7).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\int_a^b f(x)\,dx = F(b) - F(a)\) | Teorema Fundamental del Cálculo | Tema 2 |
| \(V_{\text{rms}} = V_m / \sqrt{2}\) | Valor eficaz senoidal | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 5.