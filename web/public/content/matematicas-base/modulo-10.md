# Módulo 10: Ecuación lineal y despeje de fórmulas

**Vienes de:** [Módulo 3: Fracciones compuestas](/curso/matematicas-base/3) y [Módulo 7: Distributiva](/curso/matematicas-base/7).

**Objetivo:** Resolverás ecuaciones lineales con fracciones y despejarás cualquier variable de fórmulas físicas aplicando operaciones inversas.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Ecuación lineal y despeje de fórmulas**.

**Ficha conceptual (las 5 preguntas clave para Ecuación lineal y despeje de fórmulas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Sabes que un divisor de voltaje cumple \(V_o = V_i \frac{R_2}{R_1 + R_2}\). Si necesitas \(V_o = 3.3\,\text{V}\) desde \(V_i = 12\,\text{V}\) con \(R_1 = 2\,\text{k}\Omega\), ¿cómo aíslas \(R_2\) cuando aparece arriba y abajo?

#### Concepto mínimo
Una ecuación es una balanza: lo que haces a un lado debes hacerlo exactamente al otro. Si la incógnita está en el denominador, primero multiplicas ambos lados por el denominador para dejarla en línea; si aparece en varios términos, los juntas en un mismo lado y sacas factor común.

#### Formalización y por qué funciona
Toda operación reversible (sumar/restar lo mismo, multiplicar/dividir por algo distinto de cero) conserva exactamente las soluciones:

\[
\boxed{\,A = B \iff A \pm c = B \pm c, \qquad A = B \iff cA = cB \; (c \neq 0)\,}
\]

#### Ejemplo resuelto
Resuelve \(\dfrac{2x - 1}{3} - \dfrac{x + 2}{4} = \dfrac{1}{2}\).
Multiplicamos todo por \(12\) (MCM de \(3, 4, 2\)):

\[
4(2x - 1) - 3(x + 2) = 6 \implies 8x - 4 - 3x - 6 = 6 \implies 5x = 16 \implies \mathbf{x = 3.2}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
En \(V_o = V_i \frac{R_2}{R_1 + R_2}\), **predice** qué paso elimina la fracción y despeja \(R_2\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

Multiplicar por \((R_1 + R_2)\): \(V_o R_1 + V_o R_2 = V_i R_2 \implies V_o R_1 = (V_i - V_o)R_2 \implies \mathbf{R_2 = \frac{V_o R_1}{V_i - V_o}}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Resuelve \(4(x - 3) - 2(3x + 1) = 5x - 7\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(4(x - 3) - 2(3x + 1) = 5x - 7\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(-2x - 14 = 5x - 7 \implies -7 = 7x \implies \mathbf{x = -1}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Despeja \(T\) de \(R = R_0\bigl[1 + \alpha(T - T_0)\bigr]\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Despeja \(T\) de \(R = R_0\bigl[1 + \alpha(T - T_0)\bigr]\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{R}{R_0} - 1 = \alpha(T - T_0) \implies \mathbf{T = T_0 + \frac{R - R_0}{\alpha R_0}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Resuelve \((x + 1)^2 = x^2\) (trampa clásica) y comprueba tu solución sustituyendo en la ecuación original.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \((x + 1)^2 = x^2\) (trampa clásica) y comprueba tu solución sustituyendo en la ecuación original. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento:** Expandiendo: \(x^2 + 2x + 1 = x^2 \implies 2x + 1 = 0 \implies \mathbf{x = -1/2}\).
- **Paso 2 · Despeje y cálculo:** Comprobación: \((1/2)^2 = (-1/2)^2 = 1/4\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Detecta el error
Un compañero resolvió \((x + 1)^2 = x^2\) sacando raíz cuadrada: \(x + 1 = x \implies 1 = 0\) (sin solución). Explica qué omitió al sacar raíz cuadrada.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Eliminas todos los denominadores multiplicando por el MCM (incluidos los términos enteros).** — *Si fallas:* Repasa el Ejemplo resuelto.
2. **Agrupas términos con la incógnita y sacas factor común para despejar.** — *Si fallas:* Repite la Práctica guiada.
3. **Verificas siempre tu respuesta sustituyéndola en la ecuación original.** — *Si fallas:* Repite el Problema 3.

#### Puente a la siguiente unidad
En la **Unidad 12** verás ecuaciones con raíces donde elevar al cuadrado puede fabricar soluciones falsas.
