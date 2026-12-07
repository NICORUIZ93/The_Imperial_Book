# Módulo 0: Señales: clasificación, energía y potencia

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `calculo` (integrales y EDOs) y `circuitos-electronica` (circuitos RLC y respuesta en frecuencia).
> - **Resultado verificable:** Analizar sistemas LTI mediante convolución, **Transformada de Laplace**, Series/Transformada de Fourier y Transformada Z.
> - **Qué NO cubre (Fuente Única de Verdad):** **Es dueño único de Transformada de Laplace (M5–M8).** No cubre diseño de controladores en lazo cerrado (`control-1`).

**Vienes de:** [Circuitos y Electrónica, módulo 26](/curso/circuitos-ii/6) — ya analizas circuitos en tiempo y frecuencia.
**Necesitas:** Integrales impropias ([Cálculo, módulo 9](/curso/calculo/9)) y RMS ([Circuitos, módulo 16](/curso/circuitos-ii/3)).
**Al terminar podrás:**
- Distinguir señales continuas, discretas, periódicas, pares e impares.
- Calcular energía \(E\) y potencia media \(P\) de señales continuas y discretas.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Señales: clasificación, energía y potencia**.

**Ficha conceptual (las 5 preguntas clave para Señales: clasificación, energía y potencia):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Qué es una señal: continua, discreta, analógica y digital · Básico · 25 min

**Fundamento teórico:** Una **señal** es una función que transporta información física sobre un fenómeno (voltaje, presión sonora, posición). Si la variable independiente \(t\) pertenece a un continuo real hablamos de tiempo continuo \(x(t)\); si solo se define en instantes enteros \(n\), de tiempo discreto \(x[n]\). Por su parte, *analógico vs digital* se refiere a si la **amplitud** es continua o cuantizada en niveles finitos.

#### Problema de apertura
¿Cómo mides el tamaño de una señal que se extingue con el tiempo frente a una señal periódica que dura para siempre?

Una **señal** es una función que transporta información sobre un fenómeno físico: en tiempo continuo \(x(t)\) está definida para todo \(t \in \mathbb{R}\); en tiempo discreto \(x[n]\) solo existe en instantes enteros \(n \in \mathbb{Z}\).

![Señal continua y señal discreta](/content/figures/senales/s00-continua-discreta.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Qué es una señal: continua, discreta, analógica y digital)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Qué es una señal: continua, discreta, analógica y digital**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Qué es una señal: continua, discreta, analógica y digital**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Señales periódicas, pares e impares · Básico · 20 min

**Fundamento teórico:** Una señal es periódica si existe \(T>0\) tal que \(x(t+T)=x(t)\) para todo \(t\); el menor \(T>0\) es su periodo fundamental \(T_0\). Además, toda señal admite una descomposición única en parte par (simétrica: \(x_p(t)=\frac{1}{2}[x(t)+x(-t)]\)) y parte impar (antisimétrica: \(x_i(t)=\frac{1}{2}[x(t)-x(-t)]\)), propiedad clave para simplificar integrales y series de Fourier.

Una señal es **periódica** de periodo fundamental \(T > 0\) si \(x(t + T) = x(t)\) para todo \(t\). Toda señal se descompone en parte **par** (\(x_p(-t) = x_p(t)\)) e **impar** (\(x_i(-t) = -x_i(t)\)):

\[
\boxed{\,x_p(t) = \frac{x(t) + x(-t)}{2}, \qquad x_i(t) = \frac{x(t) - x(-t)}{2}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Señales periódicas, pares e impares)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Señales periódicas, pares e impares**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Señales periódicas, pares e impares**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 3: Energía y potencia de una señal · Básico · 30 min

**Fundamento teórico:** Por convención normalizada sobre una carga de \(1\,\Omega\), la potencia instantánea es \(|x(t)|^2\). Si la integral total \(E = \int_{-\infty}^{\infty} |x(t)|^2\,dt\) es finita (típico de pulsos y transitorios que se apagan), la señal es de **energía** (y su potencia promedio es 0). Si \(E=\infty\) pero el promedio temporal \(P = \lim_{T\to\infty}\frac{1}{2T}\int_{-T}^T |x(t)|^2\,dt\) es finito y positivo (típico de señales periódicas), es de **potencia**.

Tomando una resistencia unitaria \(R = 1\,\Omega\), la potencia instantánea es \(\lvert x(t)\rvert^2\). Integrando en todo el tiempo obtenemos la **energía total** \(E\), y promediando en un intervalo grande la **potencia media** \(P\):

\[
\boxed{\,E = \int_{-\infty}^\infty \lvert x(t)\rvert^2\,dt, \qquad P = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2} \lvert x(t)\rvert^2\,dt\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Energía y potencia de una señal)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Energía y potencia de una señal**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Energía y potencia de una señal**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Energía de exponencial causal](/content/figures/senales/senales-sistemas-m0-fig2-68.svg)

Calcula la energía total de \(x(t) = 4 e^{-2t} u(t)\) (donde \(u(t)=1\) para \(t \ge 0\) y \(0\) antes).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula la energía total de \(x(t) = 4 e^{-2t} u(t)\) (donde \(u(t)=1\) para \(t \ge 0\) y \(0\) antes). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Energía total de señal continua: \(E = \int_{-\infty}^{\infty} |x(t)|^2\,dt\) (normalizada en \(1\,\Omega\)); el escalón \(u(t)\) fija el límite inferior en \(0\).
- **Desarrollo paso a paso:** \[E = \int_0^\infty 16 e^{-4t}\,dt = 16\left[-\frac{1}{4}e^{-4t}\right]_0^\infty = \mathbf{4\,\text{J}}\]
- **Comprobación:** El integrando \(16e^{-4t} > 0\) decae exponencialmente y la energía resulta finita y positiva (\(4\,\text{J} > 0\)), por lo que es una señal de energía (\(P=0\)).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Potencia media de senoide](/content/figures/senales/senales-sistemas-m0-fig3-68.svg)

Calcula la potencia media de \(x(t) = 10\cos(50t + 30^\circ)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula la potencia media de \(x(t) = 10\cos(50t + 30^\circ)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Potencia media de una señal periódica: \(P = \frac{1}{T}\int_0^T |x(t)|^2\,dt\); para una senoide \(A\cos(\omega t + \phi)\), el promedio de \(\cos^2\) en un periodo es \(1/2\), independiente de \(\omega\) y \(\phi\).
- **Desarrollo paso a paso:** En un periodo, el promedio de \(\cos^2\) es \(1/2\): \(P = \frac{10^2}{2} = \mathbf{50\,\text{W}}\).
- **Comprobación:** Usando \(V_{\text{rms}} = A/\sqrt{2} = 10/\sqrt{2}\), \(P = V_{\text{rms}}^2 / 1\,\Omega = 100/2 = 50\,\text{W}\). Coincide.

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Descomposición par/impar](/content/figures/senales/senales-sistemas-m0-fig4-68.svg)

Halla la parte par e impar de \(x(t) = e^{-t} u(t)\) para \(t \neq 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla la parte par e impar de \(x(t) = e^{-t} u(t)\) para \(t \neq 0\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Descomposición única par/impar: \(x_p(t) = \frac{x(t) + x(-t)}{2}\) y \(x_i(t) = \frac{x(t) - x(-t)}{2}\).
- **Desarrollo paso a paso:** \(x_p(t) = \frac{1}{2}e^{-\lvert t\rvert}\), \(x_i(t) = \frac{1}{2}\operatorname{sgn}(t)e^{-\lvert t\rvert}\).
- **Comprobación:** Para \(t > 0\), \(x_p(t) + x_i(t) = \frac{1}{2}e^{-t} + \frac{1}{2}e^{-t} = e^{-t}\); para \(t < 0\), \(x_p(t) + x_i(t) = \frac{1}{2}e^{t} - \frac{1}{2}e^{t} = 0\). Reconstruye \(x(t)\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Periodo fundamental de suma de senoides](/content/figures/senales/senales-sistemas-m0-fig5-68.svg)

Halla el periodo fundamental de \(x(t) = \cos(2\pi t) + \operatorname{sen}(3\pi t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla el periodo fundamental de \(x(t) = \cos(2\pi t) + \operatorname{sen}(3\pi t)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Suma de señales periódicas: es periódica si el cociente \(T_1/T_2\) es racional, y el periodo fundamental es el mínimo común múltiplo \(\operatorname{mcm}(T_1, T_2)\).
- **Desarrollo paso a paso:** \(T_1 = 1\,\text{s}\), \(T_2 = 2/3\,\text{s}\). El mínimo común múltiplo es \(T = \mathbf{2\,\text{s}}\).
- **Comprobación:** \(x(t + 2) = \cos(2\pi t + 4\pi) + \operatorname{sen}(3\pi t + 6\pi) = x(t)\), y en \(t+1\) el término \(\operatorname{sen}(3\pi t + 3\pi) = -\operatorname{sen}(3\pi t) \neq \operatorname{sen}(3\pi t)\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Energía de señal discreta](/content/figures/senales/senales-sistemas-m0-fig6-68.svg)

Calcula la energía de \(x[n] = (0.5)^n u[n]\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula la energía de \(x[n] = (0.5)^n u[n]\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Energía de señal discreta: \(E = \sum_{n=-\infty}^{\infty} |x[n]|^2\), evaluada con la serie geométrica \(\sum_{n=0}^{\infty} r^n = \frac{1}{1-r}\) para \(|r| < 1\).
- **Desarrollo paso a paso:** Serie geométrica ([Cálculo, módulo 10](/curso/calculo/10)): \(E = \sum_{n=0}^\infty (0.25)^n = \frac{1}{1 - 0.25} = \mathbf{\frac{4}{3}}\).
- **Comprobación:** El primer término es \(x[0]^2 = 1\) y la razón \(r = 0.25 < 1\), por lo que \(E > 1\) y converge a \(4/3 \approx 1.333\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si una senoide infinita tiene energía finita o infinita.

<details>
<summary>Comprobar predicción</summary>

Energía infinita, pero potencia media finita (\(A^2/2\)).

</details>

#### Detecta el error
Un compañero calculó la energía de \(u(t)\) integrando solo de \(0\) a \(1\). Explica por qué el escalón es señal de potencia, no de energía.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa el inicio de esta unidad.
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 1](/curso/senales-sistemas/1).

## Resumen de fórmulas
\(E = \int_{-\infty}^\infty \lvert x(t)\rvert^2\,dt\), \(P = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2}\lvert x(t)\rvert^2\,dt\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 1.