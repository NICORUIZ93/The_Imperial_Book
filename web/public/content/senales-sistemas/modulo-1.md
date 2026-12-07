# Módulo 1: Operaciones con señales y señales singulares

**Vienes de:** [Señales y Sistemas, módulo 0](/curso/senales-sistemas/0).
**Necesitas:** Transformaciones de gráficas ([Matemáticas Base, módulo 6](/curso/matematicas-base/6)) e integrales ([Cálculo, módulo 6](/curso/calculo/6)).
**Al terminar podrás:**
- Desplazar, escalar e invertir señales en el tiempo sin errores de orden.
- Definir escalón unitario \(u(t)\), rampa \(r(t)\) e impulso de Dirac \(\delta(t)\) con su propiedad de muestreo.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Operaciones con señales y señales singulares**.

### Tema 1: Desplazamiento, escalamiento e inversión en el tiempo · Básico · 25 min

**Fundamento teórico:** Para transformar \(x(t)\) en \(x(at - b)\) sin cometer errores de orden, **desplaza primero y escala después** (o factoriza \(x(a(t - b/a))\)). El parámetro \(b\) traslada en el tiempo (retardo si es \(t - t_0\), adelanto si es \(t + t_0\)), mientras que \(|a|>1\) comprime temporalmente la señal y \(a<0\) la refleja respecto a \(t=0\).

#### Problema de apertura
¿Cómo representas un pulso de ancho cero y área 1 (un golpe instantáneo) para probar la respuesta de cualquier sistema?

En \(y(t) = x(a t - b)\): si \(b > 0\), \(x(t - b)\) **retrasa** (mueve a la derecha) \(b\) segundos; si \(a = -1\), \(x(-t)\) **invierte** respecto a \(t=0\); si \(\lvert a\rvert > 1\) **comprime** la señal.

### Tema 2: Escalón, rampa e impulso de Dirac · Básico · 35 min

**Fundamento teórico:** El escalón unitario \(u(t)\) enciende una señal en \(t=0\); su derivada formal es el impulso de Dirac \(\delta(t)\), una distribución ideal de área unitaria concentrada en un instante de duración nula. Su propiedad más útil es el **muestreo**: \(\int_{-\infty}^{\infty} f(t)\delta(t-t_0)\,dt = f(t_0)\), que extrae el valor puntual de cualquier señal continua.

- **Escalón unitario:** \(u(t) = 1\) para \(t > 0\) y \(0\) para \(t < 0\).
- **Impulso de Dirac \(\delta(t)\):** límite de un pulso rectangular de ancho \(\varepsilon \to 0\) y altura \(1/\varepsilon\) (área unitaria \(\int_{-\infty}^\infty \delta(t)\,dt = 1\)). Como solo es distinto de cero en \(t = t_0\), al multiplicar por una función continua \(f(t)\) extrae su valor exacto en \(t_0\) (**propiedad de muestreo**):

\[
\boxed{\,\int_{-\infty}^\infty f(t)\,\delta(t - t_0)\,dt = f(t_0), \qquad \frac{du(t)}{dt} = \delta(t)\,}
\]

![Señales elementales: impulso, escalón, rampa y exponencial](/content/figures/senales/senales-elementales.svg)

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Propiedad de muestreo del impulso](/content/figures/senales/senales-elementales.svg)

Evalúa \(\int_{-\infty}^{\infty} (t^2 + 3t + 5)\,\delta(t - 2)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

Evaluando en \(t = 2\): \(2^2 + 3(2) + 5 = \mathbf{15}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Pulso rectangular con escalones](/content/figures/senales/senales-elementales.svg)

Escribe un pulso de altura \(5\) activo entre \(t = 1\) y \(t = 4\) usando escalones unitarios.

<details>
<summary>Ver solución paso a paso</summary>

\(x(t) = \mathbf{5\bigl[u(t - 1) - u(t - 4)\bigr]}\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Orden de desplazamiento e inversión](/content/figures/senales/senales-elementales.svg)

Si \(x(t) = u(t) - u(t - 2)\) (activo en \([0, 2]\)), ¿en qué intervalo es distinto de cero \(x(3 - t)\)?

<details>
<summary>Ver solución paso a paso</summary>

Exigimos \(0 \le 3 - t \le 2 \implies -3 \le -t \le -1 \implies \mathbf{1 \le t \le 3}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Derivada de señal por tramos](/content/figures/senales/senales-elementales.svg)

Calcula \(\frac{dx}{dt}\) para \(x(t) = 3u(t) - 3u(t - 2)\).

<details>
<summary>Ver solución paso a paso</summary>

\(\frac{dx}{dt} = \mathbf{3\delta(t) - 3\delta(t - 2)}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Muestreo con escalamiento en δ(at)](/content/figures/senales/senales-elementales.svg)

Usa \(\delta(a t) = \frac{1}{\lvert a\rvert}\delta(t)\) para evaluar \(\int_{-\infty}^\infty \cos(\pi t)\,\delta(2t - 1)\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

\(\delta(2(t - 0.5)) = \frac{1}{2}\delta(t - 0.5) \implies \frac{1}{2}\cos(0.5\pi) = \mathbf{0}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice \(\int_{-\infty}^\infty (t^2 + 3)\delta(t - 2)\,dt\).

<details>
<summary>Comprobar predicción</summary>

\(2^2 + 3 = \mathbf{7}\).

</details>

#### Detecta el error
Un alumno graficó \(x(t - 3)\) moviendo \(x(t)\) hacia la izquierda. Corrige el sentido del desplazamiento.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 0](/curso/senales-sistemas/0).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 2](/curso/senales-sistemas/2).

## Resumen de fórmulas
\(\int_{-\infty}^\infty f(t)\delta(t - t_0)\,dt = f(t_0)\); \(\frac{du}{dt} = \delta(t)\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 1.2–1.4.
