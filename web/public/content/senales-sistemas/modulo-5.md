# Módulo 5: Transformada de Laplace: definición y pares básicos

**Vienes de:** [Señales y Sistemas, módulo 4](/curso/senales-sistemas/4).
**Necesitas:** Integrales impropias ([Cálculo, módulo 9](/curso/calculo/9)) e integral cíclica ([Cálculo, módulo 7](/curso/calculo/7)).
**Al terminar podrás:**
- Definir la transformada unilateral de Laplace \(\mathcal{L}\{f(t)\}\) y su región de convergencia (ROC).
- **Deducir desde la integral** todos los pares básicos: \(\delta(t)\), \(u(t)\), \(e^{-at}\), \(t\), \(\operatorname{sen}(\omega t)\) y \(\cos(\omega t)\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Transformada de Laplace: definición y pares básicos**.

**Ficha conceptual (las 5 preguntas clave para Transformada de Laplace: definición y pares básicos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Definición F(s) = ∫₀^∞ f(t)e^{-st} dt y pares deducidos · Aplicación · 45 min

#### Problema de apertura
¿Por qué la Transformada de Laplace convierte ecuaciones diferenciales en simple álgebra polinómica?

La **Transformada unilateral de Laplace** convierte funciones del tiempo \(f(t)\) (\(t \ge 0\)) en funciones de la variable compleja \(s = \sigma + j\omega\):

\[
\boxed{\,F(s) = \mathcal{L}\{f(t)\} = \int_{0^-}^{\infty} f(t)\,e^{-st}\,dt\,}
\]

Usando las integrales impropias que demostramos en [Cálculo, módulo 9](/curso/calculo/9) (con \(s = \sigma + j\omega\) y exponencial real decreciente):
1. **Impulso \(\delta(t)\):** por muestreo en \(t=0\), \(\int_{0^-}^\infty \delta(t)e^{-st}\,dt = e^0 = \mathbf{1}\).
2. **Escalón \(u(t)\):** \(\int_0^\infty 1\cdot e^{-st}\,dt = \mathbf{\dfrac{1}{s}}\) (\(\operatorname{Re}(s) > 0\)).
3. **Exponencial \(e^{-at}u(t)\):** \(\int_0^\infty e^{-(s+a)t}\,dt = \mathbf{\dfrac{1}{s+a}}\) (\(\operatorname{Re}(s) > -a\)).
4. **Rampa \(t\,u(t)\):** demostrada por partes en [Cálculo, módulo 9](/curso/calculo/9): \(\mathbf{\dfrac{1}{s^2}}\) (\(\operatorname{Re}(s) > 0\)).
5. **\(\cos(\omega t)\) y \(\operatorname{sen}(\omega t)\):** por Euler, \(\cos(\omega t) = \frac{e^{j\omega t}+e^{-j\omega t}}{2}\):

\[
\begin{aligned}
\mathcal{L}\{\cos(\omega t)\} &= \frac{1}{2}\left(\frac{1}{s - j\omega} + \frac{1}{s + j\omega}\right) = \boxed{\,\frac{s}{s^2 + \omega^2}\,} \\
\mathcal{L}\{\operatorname{sen}(\omega t)\} &= \frac{1}{2j}\left(\frac{1}{s - j\omega} - \frac{1}{s + j\omega}\right) = \boxed{\,\frac{\omega}{s^2 + \omega^2}\,}
\end{aligned}
\]

![Polos en el plano s](/content/figures/senales/s07-plano-s.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Definición F(s) = ∫₀^∞ f(t)e^{-st} dt y pares deducidos)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Definición F(s) = ∫₀^∞ f(t)e^{-st} dt y pares deducidos**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Definición F(s) = ∫₀^∞ f(t)e^{-st} dt y pares deducidos**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

> **Guía de lectura en Laplace bilateral/unilateral:** (1) Factoriza el denominador para ubicar todos los polos; (2) Si existen polos repetidos \((s-p)^k\), incluye **todas** las potencias desde \(1\) hasta \(k\); (3) Verifica la Región de Convergencia (ROC): un sistema causal y estable exige que todos los polos estén estrictamente en \(\operatorname{Re}\{s\} < 0\).

#### Ejercicio 1 (Nivel 1 · Básico)

![Linealidad de Laplace](/content/figures/senales/senales-sistemas-m5-fig2-704.svg)

Calcula \(\mathcal{L}\{3 + 5e^{-4t} - 2\cos(3t)\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\mathcal{L}\{3 + 5e^{-4t} - 2\cos(3t)\}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[\mathbf{\frac{3}{s} + \frac{5}{s + 4} - \frac{2s}{s^2 + 9}}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Transformada de seno y rampa](/content/figures/senales/senales-sistemas-m5-fig3-704.svg)

Calcula \(\mathcal{L}\{4t + 6\operatorname{sen}(5t)\}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\mathcal{L}\{4t + 6\operatorname{sen}(5t)\}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[\mathbf{\frac{4}{s^2} + \frac{30}{s^2 + 25}}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Deducción directa desde la integral](/content/figures/senales/senales-sistemas-m5-fig4-704.svg)

Calcula directamente con la integral impropia \(\mathcal{L}\{e^{2t}\}\) y especifica su ROC.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula directamente con la integral impropia \(\mathcal{L}\{e^{2t}\}\) y especifica su ROC. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(\int_0^\infty e^{-(s-2)t}dt = \mathbf{\frac{1}{s - 2}}\) válida para \(\mathbf{\operatorname{Re}(s) > 2}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Transformada de pulso rectangular](/content/figures/senales/senales-sistemas-m5-fig5-704.svg)

Calcula \(\mathcal{L}\{u(t) - u(t - 2)\}\) integrando de \(0\) a \(2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\mathcal{L}\{u(t) - u(t - 2)\}\) integrando de \(0\) a \(2\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[\int_0^2 e^{-st}\,dt = \left[-\frac{1}{s}e^{-st}\right]_0^2 = \mathbf{\frac{1 - e^{-2s}}{s}}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Seno hiperbólico por definición](/content/figures/senales/senales-sistemas-m5-fig6-704.svg)

Deduce \(\mathcal{L}\{\operatorname{senh}(at)\}\) usando \(\operatorname{senh}(at) = \frac{e^{at} - e^{-at}}{2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Deduce \(\mathcal{L}\{\operatorname{senh}(at)\}\) usando \(\operatorname{senh}(at) = \frac{e^{at} - e^{-at}}{2}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[\frac{1}{2}\left(\frac{1}{s - a} - \frac{1}{s + a}\right) = \mathbf{\frac{a}{s^2 - a^2}} \quad (\operatorname{Re}(s) > \lvert a\rvert)\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la región de convergencia de \(\mathcal{L}\{e^{2t}u(t)\}\).

<details>
<summary>Comprobar predicción</summary>

\(\operatorname{Re}(s) > 2\).

</details>

#### Detecta el error
Un alumno escribió \(\mathcal{L}\{\cos\omega t\} = \frac{\omega}{s^2+\omega^2}\) confundiendo seno y coseno. Corrige el numerador.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 4](/curso/senales-sistemas/4).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 6](/curso/senales-sistemas/6).

## Resumen de fórmulas
\(1 \leftrightarrow \frac{1}{s}\), \(e^{-at} \leftrightarrow \frac{1}{s+a}\), \(t \leftrightarrow \frac{1}{s^2}\), \(\cos\omega t \leftrightarrow \frac{s}{s^2+\omega^2}\), \(\operatorname{sen}\omega t \leftrightarrow \frac{\omega}{s^2+\omega^2}\).

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.2.