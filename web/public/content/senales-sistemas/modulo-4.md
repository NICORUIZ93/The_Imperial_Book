# Módulo 4: Sistemas descritos por ecuaciones diferenciales

**Vienes de:** [Señales y Sistemas, módulo 3](/curso/senales-sistemas/3).
**Necesitas:** EDO de 1.er y 2.º orden ([Cálculo, módulos 12 y 13](/curso/calculo/13)).
**Al terminar podrás:**
- Separar la respuesta total en respuesta de **entrada cero** + **estado cero** (y natural + forzada).
- Hallar la respuesta al impulso \(h(t)\) de un sistema LTI de primer orden.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas descritos por ecuaciones diferenciales**.

**Ficha conceptual (las 5 preguntas clave para Sistemas descritos por ecuaciones diferenciales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Entrada cero, estado cero y respuesta al impulso · Aplicación · 35 min

#### Problema de apertura
Un sistema parte con energía almacenada \(y(0^-) = 4\) y además recibe una entrada \(u(t)\). ¿Cómo separas el efecto de la memoria del efecto de la entrada?

En todo sistema LTI descrito por una EDO lineal, la respuesta total es la suma de dos términos independientes:
- **Respuesta de entrada cero (\(y_{zi}\)):** debida solo a las condiciones iniciales (con entrada \(u(t) = 0\)).
- **Respuesta de estado cero (\(y_{zs}\)):** debida solo a la entrada \(u(t)\) (con todas las condiciones iniciales en cero).

Para un sistema \(\tau \dot{y} + y = K\,u(t)\) en reposo inicial, si \(u(t) = \delta(t)\) (un impulso de área 1 en \(t=0\)), al integrar entre \(0^-\) y \(0^+\) resulta \(\tau y(0^+) = K \implies y(0^+) = K/\tau\), y luego decae libremente:

\[
\boxed{\,h(t) = \frac{K}{\tau} e^{-t/\tau}\,u(t)\,}
\]

![Respuesta de entrada cero vs forzada](/content/figures/senales/s03-convolucion.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Entrada cero, estado cero y respuesta al impulso)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Entrada cero, estado cero y respuesta al impulso**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Entrada cero, estado cero y respuesta al impulso**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Entrada cero vs estado cero](/content/figures/senales/senales-sistemas-m4-fig2-813.svg)

Para \(\dot{y} + 2y = 6u(t)\) con \(y(0^-) = 4\), halla \(y_{zi}(t)\) y \(y_{zs}(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(\dot{y} + 2y = 6u(t)\) con \(y(0^-) = 4\), **TE PIDEN:** halla \(y_{zi}(t)\) y \(y_{zs}(t)\).
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(y_{zi}(t) = \mathbf{4e^{-2t}}\) (para \(t\ge 0\)); \(y_{zs}(t) = \mathbf{3(1 - e^{-2t})}\) (respuesta al escalón desde cero). Total: \(y(t) = 3 + e^{-2t}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Respuesta al impulso de 1.er orden](/content/figures/senales/senales-sistemas-m4-fig3-813.svg)

Halla \(h(t)\) del sistema \(2\dot{y} + 4y = 8x(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(h(t)\) del sistema \(2\dot{y} + 4y = 8x(t)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Dividiendo entre 4: \(0.5\dot{y} + y = 2x(t)\) (\(\tau = 0.5, K = 2\)). Luego \(h(t) = \frac{2}{0.5}e^{-2t}u(t) = \mathbf{4e^{-2t}u(t)}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Respuesta transitoria vs permanente](/content/figures/senales/senales-sistemas-m4-fig4-813.svg)

En \(y(t) = 5 + 3e^{-2t} - e^{-5t}\) (\(t\ge 0\)), identifica la parte transitoria y la parte permanente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En \(y(t) = 5 + 3e^{-2t} - e^{-5t}\) (\(t\ge 0\)), identifica la parte transitoria y la parte permanente. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Transitoria: \(\mathbf{3e^{-2t} - e^{-5t}}\) (tiende a 0); Permanente: \(\mathbf{5}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Comprobación por convolución](/content/figures/senales/senales-sistemas-m4-fig5-813.svg)

Calcula la respuesta al escalón \(y(t) = \int_0^t h(\tau)\,d\tau\) para \(h(t) = 4e^{-2t}u(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula la respuesta al escalón \(y(t) = \int_0^t h(\tau)\,d\tau\) para \(h(t) = 4e^{-2t}u(t)\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[y(t) = \int_0^t 4e^{-2\tau}\,d\tau = \mathbf{2(1 - e^{-2t})u(t)}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué parte tiende a cero en todo sistema estable.

<details>
<summary>Comprobar predicción</summary>

La respuesta transitoria.

</details>

#### Detecta el error
Un compañero calculó la respuesta al escalón de un sistema no lineal sumando entrada cero y estado cero. Explica por qué exige linealidad.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 3](/curso/senales-sistemas/3).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 5](/curso/senales-sistemas/5).

## Resumen de fórmulas
\(y_{\text{total}} = y_{zi} + y_{zs}\); \(h(t) = \frac{K}{\tau}e^{-t/\tau}u(t)\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 2.4.