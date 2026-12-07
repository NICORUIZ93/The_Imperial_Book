# Módulo 11: Muestreo, señales discretas y Transformada Z

**Vienes de:** [Señales y Sistemas, módulo 10](/curso/senales-sistemas/10).
**Necesitas:** Transformada de Laplace ([Módulo 5](/curso/senales-sistemas/5)) y serie geométrica ([Cálculo, módulo 10](/curso/calculo/10)).
**Al terminar podrás:**
- Aplicar el Teorema de muestreo de Nyquist-Shannon (\(f_s > 2 f_{\max}\)) para evitar aliasing.
- Calcular la Transformada Z de secuencias discretas y evaluar la estabilidad en el círculo unitario \(\lvert z\rvert < 1\) (vía \(z = e^{sT}\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Muestreo, señales discretas y Transformada Z**.

**Ficha conceptual (las 5 preguntas clave para Muestreo, señales discretas y Transformada Z):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Nyquist-Shannon, Transformada Z y plano s → plano z · Integración · 40 min

#### Problema de apertura
Un microcontrolador lee un sensor cada \(T\) segundos. ¿Qué frecuencia mínima de muestreo evita que una señal rápida se disfrace de lenta (aliasing)?

Para reconstruir exactamente una señal limitada en banda a \(f_{\max}\), la frecuencia de muestreo debe superar el doble del máximo (**Nyquist-Shannon**): \(\boxed{\,f_s > 2 f_{\max}\,}\).

La **Transformada Z** es la versión discreta de Laplace evaluando \(z = e^{sT}\):

\[
\boxed{\,X(z) = \sum_{n=0}^{\infty} x[n]\,z^{-n}, \qquad \mathcal{Z}\{a^n u[n]\} = \frac{1}{1 - a z^{-1}} = \frac{z}{z - a} \quad (\lvert z\rvert > \lvert a\rvert)\,}
\]

Como \(z = e^{(\sigma + j\omega)T} = e^{\sigma T} e^{j\omega T}\), el semiplano izquierdo estable \(\sigma < 0\) del plano \(s\) se mapea exactamente al **interior del círculo unitario \(\lvert z\rvert < 1\)**.

![Mapeo del plano s al plano z y círculo unitario](/content/figures/senales/plano-s-a-plano-z.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Nyquist-Shannon, Transformada Z y plano s → plano z)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Nyquist-Shannon, Transformada Z y plano s → plano z**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Nyquist-Shannon, Transformada Z y plano s → plano z**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Frecuencia mínima de muestreo](/content/figures/senales/senales-sistemas-m11-fig2-187.svg)

Una señal contiene frecuencias hasta \(f_{\max} = 4\,\text{kHz}\). ¿Cuál es su frecuencia mínima de Nyquist?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una señal contiene frecuencias hasta \(f_{\max} = 4\,\text{kHz}\). **TE PIDEN:** ¿Cuál es su frecuencia mínima de Nyquist?
- **Regla aplicada y por qué:** Teorema de muestreo de Nyquist-Shannon: para evitar aliasing y poder reconstruir una señal limitada en banda a \(f_{\max}\), la frecuencia de muestreo debe satisfacer \(f_s > 2 f_{\max}\).
- **Desarrollo paso a paso:** \(f_s > 2(4\,\text{kHz}) = \mathbf{8\,\text{kHz}}\).
- **Comprobación:** \(8\,\text{kHz} / 2 = 4\,\text{kHz} = f_{\max}\); con cualquier \(f_s \le 8\,\text{kHz}\) las réplicas espectrales se solapan o tocan en \(4\,\text{kHz}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Transformada Z de exponencial discreta](/content/figures/senales/senales-sistemas-m11-fig3-187.svg)

Calcula \(X(z)\) de \(x[n] = 3(0.5)^n u[n]\) y su polo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(X(z)\) de \(x[n] = 3(0.5)^n u[n]\) y su polo. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Par básico de Transformada Z causal: \(\mathcal{Z}\{a^n u[n]\} = \frac{1}{1 - a z^{-1}} = \frac{z}{z - a}\) con ROC \(|z| > |a|\).
- **Desarrollo paso a paso:** \(X(z) = \mathbf{\frac{3z}{z - 0.5}}\), polo en \(\mathbf{z = 0.5}\) (dentro del círculo unitario \(\implies\) estable).
- **Comprobación:** \(|z_p| = 0.5 < 1\), por lo que el círculo unitario \(|z|=1\) pertenece a la ROC \(|z| > 0.5\) y la secuencia \(x[n]\) es absolutamente sumable.

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Ecuación en diferencias a H(z)](/content/figures/senales/senales-sistemas-m11-fig4-187.svg)

Un filtro digital cumple \(y[n] = 0.8 y[n - 1] + 0.2 x[n]\). Halla \(H(z) = Y(z)/X(z)\) y determina si es estable.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un filtro digital cumple \(y[n] = 0.8 y[n - 1] + 0.2 x[n]\). **TE PIDEN:** Halla \(H(z) = Y(z)/X(z)\) y determina si es estable.
- **Regla aplicada y por qué:** Propiedad de desplazamiento en el tiempo de la Transformada Z (reposo inicial): \(\mathcal{Z}\{y[n - 1]\} = z^{-1} Y(z)\); un sistema causal discreto es BIBO estable si todos sus polos cumplen \(|z_k| < 1\).
- **Desarrollo paso a paso:** \(Y(z)(1 - 0.8z^{-1}) = 0.2 X(z) \implies \mathbf{H(z) = \frac{0.2 z}{z - 0.8}}\). Polo en \(0.8 < 1 \implies\) **estable**.
- **Comprobación:** El único polo está en \(z = 0.8\) (\(|z| < 1\)) y la ganancia DC en \(z = 1\) es \(H(1) = 0.2 / 0.2 = 1\) (filtro pasa-bajas exponencial de ganancia unitaria).

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Mapeo s → z](/content/figures/senales/senales-sistemas-m11-fig5-187.svg)

Un polo continuo está en \(s = -2\) y se muestrea cada \(T = 0.1\,\text{s}\). ¿Dónde cae el polo discreto \(z = e^{sT}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un polo continuo está en \(s = -2\) y se muestrea cada \(T = 0.1\,\text{s}\). ¿Dónde cae el polo discreto \(z = e^{sT}\)?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(z = e^{-2(0.1)} = e^{-0.2} \approx \mathbf{0.8187}\) (dentro del círculo unitario).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice dónde cae en el plano \(z\) un polo continuo estable \(s = -2\) tras muestrear con \(T = 0.1\,\text{s}\).

<details>
<summary>Comprobar predicción</summary>

\(z = e^{-0.2} \approx 0.8187\) (dentro del círculo unitario).

</details>

#### Detecta el error
Un alumno muestreó una senoide de \(6\,\text{kHz}\) a \(8\,\text{kHz}\) creyendo que bastaba. Calcula el aliasing en \(2\,\text{kHz}\) (necesita \(> 12\,\text{kHz}\)).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 10](/curso/senales-sistemas/10).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 12](/curso/senales-sistemas/12).

## Resumen de fórmulas
\(f_s > 2f_{\max}\); \(z = e^{sT}\); estabilidad discreta \(\iff \lvert z_k\rvert < 1\).

## Bibliografía
- Ogata, K. *Sistemas de control en tiempo discreto*, Pearson, Caps. 1–2.