# Módulo 10: Transformada de Fourier

**Vienes de:** [Señales y Sistemas, módulo 9](/curso/senales-sistemas/9).
**Necesitas:** Series de Fourier ([Módulo 9](/curso/senales-sistemas/9)) y Laplace ([Módulo 5](/curso/senales-sistemas/5)).
**Al terminar podrás:**
- Definir la Transformada de Fourier continua y calcular espectros de señales aperiódicas.
- Conectar la Transformada de Fourier con Laplace evaluando en \(s = j\omega\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Transformada de Fourier**.

**Ficha conceptual (las 5 preguntas clave para Transformada de Fourier):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Del tiempo al espectro y relación s = jω · Integración · 35 min

**Fundamento teórico:** La Transformada de Fourier \(X(j\omega) = \int_{-\infty}^\infty x(t)e^{-j\omega t}\,dt\) extiende la serie de Fourier a señales no periódicas haciendo tender el periodo \(T_0\to\infty\), de modo que el espectro discreto se vuelve continuo. Coincide exactamente con la Transformada de Laplace bilateral evaluada sobre el eje imaginario \(s = j\omega\), siempre que dicho eje pertenezca a la ROC de \(X(s)\).

#### Problema de apertura
¿Cómo analizas el espectro de frecuencias de un pulso único que nunca se repite?

Cuando el periodo \(T \to \infty\), las líneas discretas del espectro se juntan en un espectro continuo \(X(j\omega)\):

\[
\boxed{\,X(j\omega) = \int_{-\infty}^{\infty} x(t)\,e^{-j\omega t}\,dt, \qquad x(t) = \frac{1}{2\pi}\int_{-\infty}^{\infty} X(j\omega)\,e^{j\omega t}\,d\omega\,}
\]

Si \(x(t)\) es causal y estable, evaluando su Transformada de Laplace \(X(s)\) sobre el eje imaginario \(s = j\omega\) obtenemos directamente su Transformada de Fourier \(X(j\omega)\). Además, la **convolución en el tiempo se vuelve multiplicación en frecuencia**: \(Y(j\omega) = H(j\omega)X(j\omega)\).

![Convolución y respuesta en frecuencia](/content/figures/senales/s03-convolucion.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Del tiempo al espectro y relación s = jω)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Del tiempo al espectro y relación s = jω**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Del tiempo al espectro y relación s = jω**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Fourier de exponencial causal](/content/figures/senales/senales-sistemas-m10-fig2-813.svg)

Calcula la Transformada de Fourier de \(x(t) = e^{-3t}u(t)\) y su magnitud en \(\omega = 3\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula la Transformada de Fourier de \(x(t) = e^{-3t}u(t)\) y su magnitud en \(\omega = 3\,\text{rad/s}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(X(j\omega) = \mathbf{\frac{1}{3 + j\omega}}\). En \(\omega=3\): \(\lvert X(j3)\rvert = \frac{1}{\sqrt{18}} = \mathbf{0.2357}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Fourier del pulso rectangular](/content/figures/senales/senales-sistemas-m10-fig3-813.svg)

Calcula \(X(j\omega)\) para el pulso \(x(t) = 1\) en \([-1, 1]\) y \(0\) fuera.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(X(j\omega)\) para el pulso \(x(t) = 1\) en \([-1, 1]\) y \(0\) fuera. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[X(j\omega) = \int_{-1}^1 e^{-j\omega t}\,dt = \frac{e^{j\omega} - e^{-j\omega}}{j\omega} = \mathbf{\frac{2\operatorname{sen}\omega}{\omega}}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Teorema de Parseval (energía espectral)](/content/figures/senales/senales-sistemas-m10-fig4-813.svg)

Calcula la energía de \(x(t) = e^{-2t}u(t)\) en el tiempo y confirma que coincide con \(\frac{1}{2\pi}\int_{-\infty}^\infty \frac{d\omega}{4 + \omega^2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Calcula la energía de \(x(t) = e^{-2t}u(t)\) en el tiempo y confirma que coincide con \(\frac{1}{2\pi}\int_{-\infty}^\infty \frac{d\omega}{4 + \omega^2}\).
- **Regla aplicada y por qué:** Convolución LTI, Transformada de Laplace/Fourier/Z y su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** En tiempo: \(E = \int_0^\infty e^{-4t}dt = \mathbf{1/4}\). En frecuencia: \(\frac{1}{2\pi}\left[\frac{1}{2}\arctan(\omega/2)\right]_{-\infty}^\infty = \frac{\pi/2}{2\pi} = \mathbf{1/4}\).
- **Comprobación:** Verifica polos en Re(s)<0 (o |z|<1) para estabilidad BIBO.

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Filtrado ideal en frecuencia](/content/figures/senales/senales-sistemas-m10-fig5-813.svg)

Una señal \(x(t) = 4 + 6\cos(10t) + 2\cos(500t)\) pasa por un filtro pasa-bajas ideal de corte \(\omega_c = 100\,\text{rad/s}\) y ganancia 1. Escribe la salida \(y(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Una señal \(x(t) = 4 + 6\cos(10t) + 2\cos(500t)\) pasa por un filtro pasa-bajas ideal de corte \(\omega_c = 100\,\text{rad/s}\) y ganancia 1. Escribe la salida \(y(t)\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Solo pasan frecuencias \(\le 100\,\text{rad/s}\): \(\mathbf{y(t) = 4 + 6\cos(10t)}\).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué ancho de espectro requiere un pulso temporal cada vez más estrecho.

<details>
<summary>Comprobar predicción</summary>

Cada vez más ancho (dualidad tiempo-frecuencia).

</details>

#### Detecta el error
Un compañero evaluó \(X(s)\) en \(s = j\omega\) para un sistema inestable con polo en \(s = +2\). Explica por qué no existe su Transformada de Fourier.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 9](/curso/senales-sistemas/9).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 11](/curso/senales-sistemas/11).

## Resumen de fórmulas
\(X(j\omega) = \int_{-\infty}^\infty x(t)e^{-j\omega t}dt\); \(Y(j\omega) = H(j\omega)X(j\omega)\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 4.