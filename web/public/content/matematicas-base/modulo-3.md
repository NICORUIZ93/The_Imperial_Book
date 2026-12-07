# Módulo 3: Producto, cociente de fracciones y fracciones compuestas

**Vienes de:** [Módulo 2: Suma y resta de fracciones](/curso/matematicas-base/2).

**Objetivo:** Multiplicarás, dividirás y simplificarás fracciones compuestas como las de resistencias en paralelo.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Producto, cociente de fracciones y fracciones compuestas**.

**Ficha conceptual (las 5 preguntas clave para Producto, cociente de fracciones y fracciones compuestas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
En electricidad, dos caminos en paralelo de \(6\,\Omega\) y \(12\,\Omega\) se combinan mediante \(R = \dfrac{1}{\frac{1}{6} + \frac{1}{12}}\). ¿Cómo se calcula un número dividido entre otra fracción?

#### Concepto mínimo
Multiplicar por \(\frac{c}{d}\) escala \(c\) veces y parte en \(d\) trozos. Dividir entre \(\frac{c}{d}\) es deshacer esa operación: multiplicar por su **recíproco** \(\frac{d}{c}\), porque \(\frac{c}{d}\cdot\frac{d}{c} = 1\).

#### Formalización y por qué funciona
\[
\boxed{\,\frac{a}{b} \cdot \frac{c}{d} = \frac{ac}{bd}, \qquad \frac{a}{b} \div \frac{c}{d} = \frac{a}{b}\cdot\frac{d}{c} = \frac{ad}{bc}\,}
\]
En una fracción compuesta, primero simplifica completamente el numerador a una sola fracción y el denominador a una sola fracción, y luego aplica el producto por el recíproco.

#### Ejemplo resuelto
Calcula \(R = \dfrac{1}{\dfrac{1}{6} + \dfrac{1}{12} - \dfrac{1}{24}}\).

\[
\begin{aligned}
\frac{1}{6} + \frac{1}{12} - \frac{1}{24} &= \frac{4 + 2 - 1}{24} = \frac{5}{24} \\
R &= 1 \div \frac{5}{24} = \mathbf{\frac{24}{5} = 4.8}
\end{aligned}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Sin hacer la cuenta completa, **predice** si \(10 \div \frac{1}{2}\) es mayor o menor que \(10\), y calcúlalo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Dividir entre \(1/2\) pregunta cuántas mitades caben en 10: **mayor**, caben \(10 \cdot 2 = \mathbf{20}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Calcula \(\left(-\dfrac{4}{9}\right)\cdot\left(\dfrac{15}{8}\right)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\left(-\dfrac{4}{9}\right)\cdot\left(\dfrac{15}{8}\right)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** Simplificando antes: \(-\frac{1}{3}\cdot\frac{5}{2} = \mathbf{-\frac{5}{6}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 2 (Intermedio)

Calcula \(D = \dfrac{\frac{1}{2} + \frac{1}{3}}{\frac{1}{4} - \frac{1}{6}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(D = \dfrac{\frac{1}{2} + \frac{1}{3}}{\frac{1}{4} - \frac{1}{6}}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{5/6}{1/12} = \frac{5}{6}\cdot 12 = \mathbf{10}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Si \(a/b\) es una fracción positiva menor que 1, ¿qué ocurre con \(1/(1 + a/b)\) frente a \(1\)? Compruébalo con dos valores y demuéstralo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(a/b\) es una fracción positiva menor que 1, **TE PIDEN:** ¿qué ocurre con \(1/(1 + a/b)\) frente a \(1\)? Compruébalo con dos valores y demuéstralo.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** Como \(a/b > 0\), el denominador \(1 + a/b > 1\), así que al invertir es siempre **estrictamente menor que 1** (y mayor que \(1/2\) si \(a/b < 1\)).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Detecta el error
Un compañero simplificó \(\dfrac{6 + 4}{2} = 6 + 2 = 8\). ¿Por qué es falso y cuál es el resultado real?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Simplificas factores comunes antes de multiplicar fracciones.** — *Si fallas:* Repasa el Problema 1.
2. **Conviertes cualquier división de fracciones en multiplicación por el recíproco.** — *Si fallas:* Repasa la Formalización.
3. **Reduces fracciones compuestas resolviendo primero numerador y denominador por separado.** — *Si fallas:* Repite el Ejemplo resuelto y el Problema 2.

#### Puente a la siguiente unidad
Con las cuatro operaciones en fracciones listas, en la **Unidad 5** deducirás todas las leyes de las potencias enteras.
