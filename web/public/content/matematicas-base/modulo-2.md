# Módulo 2: Fracciones equivalentes y suma/resta con denominador común

**Vienes de:** [Módulo 1: Ley de signos](/curso/matematicas-base/1).

**Objetivo:** Sumarás y restarás fracciones positivas y negativas reduciéndolas primero a un denominador común.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Fracciones equivalentes y suma/resta con denominador común**.

**Ficha conceptual (las 5 preguntas clave para Fracciones equivalentes y suma/resta con denominador común):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Tienes dos resistencias de valor \(1/2\) y \(1/3\) en una fórmula y necesitas sumarlas: \(\frac{1}{2} + \frac{1}{3}\). ¿Por qué no vale decir \(\frac{2}{5}\)?

#### Concepto mínimo
No puedes sumar mitades con tercios porque las porciones tienen distinto tamaño. Si partes cada mitad en 3 (quedan sextos) y cada tercio en 2 (quedan sextos), todas las piezas miden lo mismo: \(\frac{3}{6} + \frac{2}{6} = \frac{5}{6}\).

#### Formalización y por qué funciona
Multiplicar numerador y denominador por un mismo \(k \neq 0\) equivale a multiplicar por \(1 = k/k\), así que no altera el valor: \(\frac{a}{b} = \frac{ak}{bk}\). Llevando ambas fracciones al denominador común \(bd\) (o al mínimo común múltiplo):

\[
\boxed{\,\frac{a}{b} \pm \frac{c}{d} = \frac{ad \pm bc}{bd}\,}
\]

#### Ejemplo resuelto
Calcula \(\dfrac{3}{4} - \dfrac{5}{6} + \dfrac{7}{12}\).
El mínimo común múltiplo de \(4, 6, 12\) es \(12\):

\[
\frac{9}{12} - \frac{10}{12} + \frac{7}{12} = \frac{9 - 10 + 7}{12} = \frac{6}{12} = \mathbf{\frac{1}{2}}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** si \(\frac{5}{8} - \frac{2}{3}\) es positivo o negativo comparando con \(1/2\), y calcúlalo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(5/8 = 0.625\) y \(2/3 \approx 0.667\), así que será ligeramente negativo. Con denominador \(24\): \(\frac{15 - 16}{24} = \mathbf{-\frac{1}{24}}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Calcula \(\dfrac{2}{5} + \dfrac{3}{10} - \dfrac{1}{2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\dfrac{2}{5} + \dfrac{3}{10} - \dfrac{1}{2}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{4 + 3 - 5}{10} = \frac{2}{10} = \mathbf{\frac{1}{5}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 2 (Intermedio)

Calcula \(-\dfrac{5}{6} + \dfrac{3}{8} - \dfrac{1}{4}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(-\dfrac{5}{6} + \dfrac{3}{8} - \dfrac{1}{4}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** MCM = 24: \(\frac{-20 + 9 - 6}{24} = \mathbf{-\frac{17}{24}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Encuentra dos fracciones positivas distintas con denominadores diferentes cuya suma sea exactamente \(\dfrac{7}{12}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Encuentra dos fracciones positivas distintas con denominadores diferentes cuya suma sea exactamente \(\dfrac{7}{12}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** Por ejemplo, \(\frac{1}{3} + \frac{1}{4} = \frac{4+3}{12} = \frac{7}{12}\), o \(\frac{1}{2} + \frac{1}{12} = \frac{7}{12}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Detecta el error
Un alumno escribió \(\dfrac{3}{5} + \dfrac{1}{2} = \dfrac{4}{7}\). Explica por qué \(4/7\) es imposible (compáralo con \(3/5\)) y corrígelo.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Llevas cualquier pareja o trío de fracciones a su mínimo común denominador.** — *Si fallas:* Repasa el Ejemplo resuelto.
2. **Manejas signos negativos en numeradores sin perder ningún signo.** — *Si fallas:* Vuelve al Módulo 0 (ley de signos en suma/resta).
3. **Simplificas el resultado final dividiendo numerador y denominador entre su factor común.** — *Si fallas:* Repite los Problemas 1 y 2.

#### Puente a la siguiente unidad
Ya sumas y restas fracciones. En la **Unidad 4** aprenderás a multiplicarlas, dividirlas y simplificar fracciones dentro de fracciones.
