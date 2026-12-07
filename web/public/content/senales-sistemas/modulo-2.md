# Módulo 2: Sistemas y sus propiedades

**Vienes de:** [Señales y Sistemas, módulo 1](/curso/senales-sistemas/1).
**Necesitas:** Funciones ([Matemáticas Base, módulo 6](/curso/matematicas-base/6)).
**Al terminar podrás:**
- Demostrar o refutar linealidad, invarianza temporal, causalidad y estabilidad BIBO de cualquier sistema.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas y sus propiedades**.

**Ficha conceptual (las 5 preguntas clave para Sistemas y sus propiedades):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Linealidad, invarianza temporal, causalidad y estabilidad BIBO · Básico · 45 min

#### Problema de apertura
¿Cómo sabes si puedes aplicar superposición y funciones de transferencia a un sistema físico real?

Un sistema \(T\{\cdot\}\) transforma una entrada \(x(t)\) en una salida \(y(t) = T\{x(t)\}\):
- **Lineal:** cumple **aditividad** y **homogeneidad** juntas: \(T\{a x_1(t) + b x_2(t)\} = a\,T\{x_1(t)\} + b\,T\{x_2(t)\}\). (Observa que \(y(t) = 2x(t) + 3\) **no es lineal** por el desplazamiento \(+3\): si \(x=0\), \(y=3 \neq 0\).)
- **Invariante en el tiempo (TI):** si retrasar la entrada produce exactamente la salida retrasada: \(T\{x(t - t_0)\} = y(t - t_0)\).
- **Causal:** \(y(t_0)\) depende solo de \(x(t)\) para \(t \le t_0\) (no ve el futuro).
- **Estable BIBO:** toda entrada acotada (\(\lvert x(t)\rvert \le M_x < \infty\)) produce una salida acotada (\(\lvert y(t)\rvert \le M_y < \infty\)).

![Señales elementales de prueba](/content/figures/senales/senales-elementales.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Linealidad, invarianza temporal, causalidad y estabilidad BIBO)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Linealidad, invarianza temporal, causalidad y estabilidad BIBO**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Linealidad, invarianza temporal, causalidad y estabilidad BIBO**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Prueba de linealidad](/content/figures/senales/senales-sistemas-m2-fig2-44.svg)

Determina si \(y(t) = t\,x(t)\) es lineal e invariante en el tiempo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Determina si \(y(t) = t\,x(t)\) es lineal e invariante en el tiempo. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** **Lineal:** sí, \(t(ax_1 + bx_2) = a(tx_1) + b(tx_2)\). **No es invariante en el tiempo:** si entramos \(x(t-t_0)\) sale \(t\,x(t-t_0) \neq (t-t_0)x(t-t_0)\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Sistema cuadrático](/content/figures/senales/senales-sistemas-m2-fig3-44.svg)

¿Es lineal el sistema \(y(t) = x^2(t)\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Es lineal el sistema \(y(t) = x^2(t)\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** **No:** \((2x)^2 = 4x^2 \neq 2x^2\) (viola homogeneidad).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Causalidad](/content/figures/senales/senales-sistemas-m2-fig4-44.svg)

Determina si \(y(t) = x(t + 1)\) y \(y(t) = \int_{-\infty}^{t} x(\tau)\,d\tau\) son causales.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Determina si \(y(t) = x(t + 1)\) y \(y(t) = \int_{-\infty}^{t} x(\tau)\,d\tau\) son causales. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(x(t+1)\) requiere el valor futuro en \(t+1\) (**no causal**). El integrador solo integra hasta \(t\) (**causal**).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Estabilidad BIBO del integrador](/content/figures/senales/senales-sistemas-m2-fig5-44.svg)

¿Es BIBO estable el integrador ideal \(y(t) = \int_0^t x(\tau)\,d\tau\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Es BIBO estable el integrador ideal \(y(t) = \int_0^t x(\tau)\,d\tau\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** **No:** ante la entrada acotada \(x(t) = u(t)\) (\(\le 1\)), la salida \(y(t) = t\,u(t) \to \infty\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Prueba completa LTI](/content/figures/senales/senales-sistemas-m2-fig6-44.svg)

Analiza linealidad, invarianza, causalidad y estabilidad BIBO de \(y(t) = 3x(t - 2) + \int_0^t e^{-\tau} x(t - \tau)\,d\tau\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Analiza linealidad, invarianza, causalidad y estabilidad BIBO de \(y(t) = 3x(t - 2) + \int_0^t e^{-\tau} x(t - \tau)\,d\tau\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Es **lineal**, **invariante en el tiempo**, **causal** y **BIBO estable** (pues \(\int_0^\infty e^{-\tau}d\tau = 1 < \infty\)).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si \(y(t) = 2x(t) + 3\) es lineal.

<details>
<summary>Comprobar predicción</summary>

No es lineal (no pasa por el origen cuando \(x = 0\)).

</details>

#### Detecta el error
Un compañero dijo que \(y(t) = t\,x(t)\) es invariante en el tiempo porque es lineal. Demuestra por qué falla la invarianza.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 1](/curso/senales-sistemas/1).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 3](/curso/senales-sistemas/3).

## Resumen de fórmulas
Sistema **LTI** = Lineal + Invariante en el tiempo.

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 1.5–1.6.