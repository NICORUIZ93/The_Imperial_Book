# Módulo 9: Series de Fourier

**Vienes de:** [Señales y Sistemas, módulo 8](/curso/senales-sistemas/8).
**Necesitas:** Integrales trigonométricas ([Cálculo, módulo 6](/curso/calculo/6)).
**Al terminar podrás:**
- Deducir los coeficientes \(a_0, a_n, b_n\) de la Serie de Fourier mediante ortogonalidad.
- Interpretar espectros discretos de amplitud y el fenómeno de Gibbs.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Series de Fourier**.

**Ficha conceptual (las 5 preguntas clave para Series de Fourier):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Representación de señales y sistemas LTI en el tiempo (convolución) y en frecuencia/Laplace/Z. |
| **Para qué sirve** | Predecir la salida de cualquier sistema lineal y convertir ecuaciones diferenciales en álgebra. |
| **De dónde sale** | De la superposición de impulsos desplazados (convolución) y autofunciones exponenciales \(e^{st}\). |
| **Por qué se aplica aquí** | Porque es la base matemática directa de filtros, comunicaciones y Control 1–2. |
| **Cómo se comprueba** | Comprobando la Región de Convergencia (ROC), polos en \(\operatorname{Re}(s)<0\) y estabilidad BIBO. |


### Tema 1: Ortogonalidad y deducción de los coeficientes de Fourier · Integración · 40 min

**Fundamento teórico:** Las funciones armónicas \(e^{jk\omega_0 t}\) son **mutuamente ortogonales** sobre un periodo completo \(T_0\): el producto interno entre dos armónicos distintos vale exactamente cero. Gracias a esta ortogonalidad, al multiplicar \(x(t)\) por \(e^{-jn\omega_0 t}\) e integrar en un periodo desaparecen todos los términos salvo el \(n\)-ésimo coeficiente \(c_n\).

#### Problema de apertura
¿Cómo descompones una onda cuadrada periódica en suma de senoides puras para saber cómo responde un filtro ante ella?

Toda señal periódica \(x(t)\) de periodo \(T\) (\(\omega_0 = 2\pi/T\)) se expresa como suma de armónicos:

\[
x(t) = a_0 + \sum_{n=1}^{\infty} \bigl(a_n\cos(n\omega_0 t) + b_n\operatorname{sen}(n\omega_0 t)\bigr)
\]

¿Cómo se despeja un coeficiente particular \(a_m\)? Multiplicando ambos lados por \(\cos(m\omega_0 t)\) e integrando sobre un periodo completo \(T\): todas las integrales cruzadas de frecuencias distintas dan **cero** (ortogonalidad), y solo sobrevive \(\int_0^T \cos^2(m\omega_0 t)\,dt = \frac{T}{2}\). Así nacen las fórmulas:

\[
\boxed{\,a_0 = \frac{1}{T}\int_0^T x(t)\,dt, \qquad a_n = \frac{2}{T}\int_0^T x(t)\cos(n\omega_0 t)\,dt, \qquad b_n = \frac{2}{T}\int_0^T x(t)\operatorname{sen}(n\omega_0 t)\,dt\,}
\]

![Aproximación de onda cuadrada por Serie de Fourier](/content/figures/senales/s09-fourier-cuadrada.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Ortogonalidad y deducción de los coeficientes de Fourier)

- **Paso 1 — Caracteriza soporte temporal y linealidad/invariancia:** Para **Ortogonalidad y deducción de los coeficientes de Fourier**, escribe primero la expresión analítica por tramos con escalones \(u(t)\) o verifica si la señal es de energía/potencia y causal.
- **Paso 2 — Aplica la integral o transformada correspondiente:** Evalúa los límites de integración con cuidado (especialmente cuando intervienen \(\delta(t)\) o regiones de convergencia) y simplifica términos algebraicos.
- **Paso 3 — Interpreta física y espectralmente:** Verifica valores extremos (\(t=0\), \(t\to\infty\), \(\omega=0\)) y estabilidad BIBO.

*Ejemplo ilustrativo:* Al analizar \(x(t) = 2e^{-3t}u(t)\) en el contexto de **Ortogonalidad y deducción de los coeficientes de Fourier**, el escalón fija el límite inferior en \(t=0\), la parte exponencial garantiza convergencia para \(t\to\infty\) (polo en \(s=-3 < 0\)) y la evaluación directa produce un resultado finito verificable.

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Componente DC (a₀)](/content/figures/senales/senales-sistemas-m9-fig2-742.svg)

Calcula \(a_0\) para un tren de pulsos de periodo \(T = 4\,\text{ms}\) que vale \(12\,\text{V}\) durante \(1\,\text{ms}\) y \(0\,\text{V}\) el resto.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(a_0\) para un tren de pulsos de periodo \(T = 4\,\text{ms}\) que vale \(12\,\text{V}\) durante \(1\,\text{ms}\) y \(0\,\text{V}\) el resto. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \(a_0 = \frac{1}{4}\int_0^1 12\,dt = \mathbf{3\,\text{V}}\) (el promedio temporal).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Simetría par e impar](/content/figures/senales/senales-sistemas-m9-fig3-742.svg)

La onda cuadrada impar de la figura vale \(+1\) en \((0, \pi)\) y \(-1\) en \((-\pi, 0)\). ¿Qué coeficientes valen cero sin integrar?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** La onda cuadrada impar de la figura vale \(+1\) en \((0, \pi)\) y \(-1\) en \((-\pi, 0)\). **TE PIDEN:** ¿Qué coeficientes valen cero sin integrar?
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** Al ser **impar**, \(a_0 = 0\) y todos los \(\mathbf{a_n = 0}\) (solo hay senos \(b_n\)).
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Coeficientes b_n de la onda cuadrada](/content/figures/senales/senales-sistemas-m9-fig4-742.svg)

Calcula \(b_n = \frac{2}{\pi}\int_0^\pi (1)\operatorname{sen}(nt)\,dt\) para la onda cuadrada impar.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(b_n = \frac{2}{\pi}\int_0^\pi (1)\operatorname{sen}(nt)\,dt\) para la onda cuadrada impar. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Linealidad, invariancia en el tiempo y transformadas con su Región de Convergencia (ROC).
- **Desarrollo paso a paso:** \[b_n = \frac{2}{n\pi}(1 - \cos n\pi) = \begin{cases} \mathbf{\frac{4}{n\pi}} & n\text{ impar} \\ \mathbf{0} & n\text{ par} \end{cases}\]
- **Comprobación:** Verifica polos en \(\operatorname{Re}(s)<0\) para causalidad/estabilidad y valores en \(t=0, \infty\).

</details>

#### Ejercicio 4 (Nivel 3 · Examen)

![Respuesta de un filtro RC a señal periódica](/content/figures/senales/senales-sistemas-m9-fig5-742.svg)

La onda cuadrada anterior (\(\omega_0 = 100\,\text{rad/s}\)) entra a un filtro pasa-bajas RC con \(H(j\omega) = \frac{1}{1 + j\omega/100}\). Halla la amplitud de salida del primer armónico (\(n=1\)).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Superposición en sistemas LTI: en estado estacionario sinusoidal, cada armónico de frecuencia \(n\omega_0\) de la Serie de Fourier es escalado en amplitud por la magnitud de la respuesta en frecuencia \(|H(jn\omega_0)|\).
- **Mapa de la pregunta — TE DAN:** La onda cuadrada anterior (\(\omega_0 = 100\,\text{rad/s}\)) entra a un filtro pasa-bajas RC con \(H(j\omega) = \frac{1}{1 + j\omega/100}\). Halla la amplitud de salida del primer armónico (\(n=1\)).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Desarrollo paso a paso:** Entrada en \(n=1\): \(b_1 = 4/\pi \approx 1.273\). Ganancia en \(\omega_0 = 100\): \(\lvert H(j100)\rvert = 1/\sqrt{2}\). Salida: \(\mathbf{\frac{4}{\pi\sqrt{2}} \approx 0.900}\).
- **Comprobación:** \(\omega_0 = 100\,\text{rad/s}\) coincide con la frecuencia de corte (\(-3\,\text{dB}\)) del filtro, donde la ganancia es exactamente \(1/\sqrt{2} \approx 0.7071\), por lo que \(1.273 \times 0.7071 \approx 0.900\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si una onda cuadrada impar tiene términos coseno \(a_n\).

<details>
<summary>Comprobar predicción</summary>

No: todos los \(a_n = 0\) por simetría impar.

</details>

#### Detecta el error
Un alumno escribió \(a_0 = 0\) para un tren de pulsos que vale \(+5\,\text{V}\) medio periodo y \(0\,\text{V}\) el otro medio. Corrige (el promedio es \(2.5\,\text{V}\)).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 8](/curso/senales-sistemas/8).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 10](/curso/senales-sistemas/10).

## Resumen de fórmulas
\(a_0 = \frac{1}{T}\int_0^T x(t)dt\), \(a_n = \frac{2}{T}\int_0^T x(t)\cos(n\omega_0 t)dt\), \(b_n = \frac{2}{T}\int_0^T x(t)\operatorname{sen}(n\omega_0 t)dt\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 3.