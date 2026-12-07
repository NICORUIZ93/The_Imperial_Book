# Módulo 3: Respuesta al impulso y convolución

**Vienes de:** [Señales y Sistemas, módulo 2](/curso/senales-sistemas/2).
**Necesitas:** Propiedad de muestreo del impulso ([Módulo 1](/curso/senales-sistemas/1)) e integrales ([Cálculo, módulo 6](/curso/calculo/6)).
**Al terminar podrás:**
- Deducir la integral de convolución \(y(t) = \int_{-\infty}^\infty x(\tau)h(t-\tau)\,d\tau\) desde la linealidad e invarianza.
- Calcular convoluciones gráficas paso a paso y determinar estabilidad BIBO desde \(h(t)\).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Una señal representa la evolución de una magnitud física y un sistema LTI se caracteriza por completo mediante su **respuesta al impulso** \(h(t)\) en el tiempo (convolución) o su **función de transferencia / respuesta en frecuencia** \(H(s), H(j\omega)\) en el dominio transformado, donde las ecuaciones diferenciales se vuelven productos algebraicos. En este módulo aplicas exactamente ese principio al trabajar con **Respuesta al impulso y convolución**.

### Tema 1: De dónde sale la integral de convolución · Aplicación · 35 min

#### Problema de apertura
Conoces únicamente la respuesta de un sistema a un golpe unitario \(h(t)\). ¿Cómo calculas su salida ante **cualquier** señal \(x(t)\)?

Cualquier señal \(x(t)\) se puede escribir por la propiedad de muestreo del impulso ([Módulo 1](/curso/senales-sistemas/1)) como una suma continua de impulsos desplazados: \(x(t) = \int_{-\infty}^\infty x(\tau)\,\delta(t - \tau)\,d\tau\). Si la respuesta al impulso \(\delta(t)\) es \(h(t)\):
- Por **invarianza temporal**, la respuesta a \(\delta(t - \tau)\) es \(h(t - \tau)\).
- Por **linealidad**, la respuesta a la suma ponderada es la suma ponderada de respuestas:

\[
\boxed{\,y(t) = (x * h)(t) = \int_{-\infty}^{\infty} x(\tau)\,h(t - \tau)\,d\tau\,}
\]

![Convolución de un pulso rectangular con exponencial causal](/content/figures/senales/s03-convolucion.svg)

#### Cómo no perder los límites de integración en la convolución gráfica
El error más frecuente al evaluar \(\int_{-\infty}^{\infty} x(\tau) h(t - \tau)\,d\tau\) está en los límites de \(\tau\). Regla infalible:
1. Si \(x(\tau)\) solo vive en \([a, b]\), entonces **\(a \le \tau \le b\)**.
2. Si \(h(u)\) solo vive en \([c, d]\), entonces para \(h(t - \tau)\) exige \(c \le t - \tau \le d \iff \mathbf{t - d \le \tau \le t - c}\).
3. La integral solo corre sobre la **intersección** de ambos intervalos: \([\max(a, t-d),\; \min(b, t-c)]\). Si el límite inferior supera al superior, la convolución vale \(0\).

### Tema 2: Convolución gráfica y estabilidad BIBO · Aplicación · 35 min

**Fundamento teórico:** La integral de convolución \(y(t) = \int_{-\infty}^{\infty} x(\tau)h(t-\tau)\,d\tau\) se interpreta gráficamente en cuatro pasos: (1) refleja \(h(\tau)\) para obtener \(h(-\tau)\), (2) desplázala en \(t\) para tener \(h(t-\tau)\), (3) multiplica punto a punto con \(x(\tau)\) e (4) integra el área de traslape. Un sistema LTI es BIBO estable si y solo si su respuesta al impulso es absolutamente integrable: \(\int_{-\infty}^\infty |h(t)|\,dt < \infty\).

Para evaluar \(\int x(\tau)h(t-\tau)\,d\tau\) gráficamente: (1) dibuja \(x(\tau)\) y \(h(\tau)\); (2) **voltea** \(h(-\tau)\); (3) **desplaza** a \(h(t-\tau)\); (4) **multiplica e integra** el área superpuesta según los intervalos de \(t\). Además, un sistema LTI es BIBO estable si y solo si su respuesta al impulso es absolutamente integrable: \(\boxed{\,\int_{-\infty}^\infty \lvert h(t)\rvert\,dt < \infty\,}\).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Convolución con impulso desplazado](/content/figures/senales/s03-convolucion.svg)

Calcula \(x(t) * \delta(t - 3)\) si \(x(t) = e^{-2t}u(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\[\int_{-\infty}^\infty x(\tau)\delta(t - 3 - \tau)\,d\tau = x(t - 3) = \mathbf{e^{-2(t-3)}u(t - 3)}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Estabilidad BIBO desde h(t)](/content/figures/senales/s03-convolucion.svg)

¿Es BIBO estable un sistema con \(h(t) = e^{-3t}u(t)\)? ¿Y con \(h(t) = u(t)\)?

<details>
<summary>Ver solución paso a paso</summary>

1. \(\int_0^\infty e^{-3t}dt = 1/3 < \infty\) (**estable**).
2. \(\int_0^\infty 1\,dt = \infty\) (**inestable**).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Convolución de escalón con exponencial](/content/figures/senales/s03-convolucion.svg)

Calcula \(y(t) = u(t) * e^{-2t}u(t)\).

<details>
<summary>Ver solución paso a paso</summary>

Para \(t \ge 0\): \(y(t) = \int_0^t e^{-2\tau}\,d\tau = \mathbf{\frac{1}{2}(1 - e^{-2t})u(t)}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Convolución de pulso rectangular con exponencial](/content/figures/senales/s03-convolucion.svg)

Calcula la convolución mostrada en la figura: \(x(t) = u(t) - u(t-1)\) y \(h(t) = e^{-t}u(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- Para \(0 \le t \le 1\): \(\int_0^t e^{-(t-\tau)}d\tau = \mathbf{1 - e^{-t}}\).
- Para \(t > 1\): \(\int_0^1 e^{-(t-\tau)}d\tau = \mathbf{(e - 1)e^{-t}}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Convolución discreta](/content/figures/senales/s03-convolucion.svg)

Calcula \(y[n] = x[n] * h[n]\) para \(x[n] = \{1, 2, 1\}\) y \(h[n] = \{1, -1\}\) (empezando en \(n=0\)).

<details>
<summary>Ver solución paso a paso</summary>

\(y[0]=1\), \(y[1]=2-1=1\), \(y[2]=1-2=-1\), \(y[3]=-1 \implies \mathbf{y[n] = \{1, 1, -1, -1\}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice \(x(t) * \delta(t - 3)\) antes de integrar.

<details>
<summary>Comprobar predicción</summary>

\(x(t - 3)\).

</details>

#### Detecta el error
Un alumno olvidó voltear \(h(-\tau)\) al hacer la convolución gráfica. Explica por qué aparece \(h(t - \tau)\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 2](/curso/senales-sistemas/2).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 4](/curso/senales-sistemas/4).

## Resumen de fórmulas
\(y(t) = \int_{-\infty}^\infty x(\tau)h(t - \tau)\,d\tau\); BIBO \(\iff \int_{-\infty}^\infty \lvert h(t)\rvert\,dt < \infty\).

## Bibliografía
- Oppenheim, A. *Señales y sistemas*, Pearson, Cap. 2.
