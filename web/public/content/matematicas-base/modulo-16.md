# Módulo 16: Función, pendiente de una recta y punto-pendiente

**Vienes de:** [Módulo 10: Ecuación lineal](/curso/matematicas-base/10) y [Módulo 12: Sistemas 2×2](/curso/matematicas-base/12).

**Objetivo:** Calcularás la pendiente de una recta y escribirás su ecuación punto-pendiente a partir de dos puntos o de una gráfica.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Función, pendiente de una recta y punto-pendiente**.

**Ficha conceptual (las 5 preguntas clave para Función, pendiente de una recta y punto-pendiente):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Un sensor entrega \(1\,\text{V}\) a \(1\,\text{kg}\) y \(4\,\text{V}\) a \(3\,\text{kg}\) de forma lineal. ¿Cuántos voltios entrega a \(5\,\text{kg}\)?

#### Concepto mínimo
En una recta, la razón entre lo que sube verticalmente (\(\Delta y\)) y lo que avanza horizontalmente (\(\Delta x\)) es constante en cualquier tramo: esa razón es la **pendiente** \(m\).

![Recta y parábola: pendiente y vértice](/content/figures/matematicas-base/m06-recta-parabola.svg)

#### Formalización y por qué funciona
Entre \((x_1, y_1)\) y cualquier punto \((x, y)\) de la recta:

\[
\boxed{\,m = \frac{y_2 - y_1}{x_2 - x_1}, \qquad y - y_1 = m(x - x_1), \qquad y = mx + b\,}
\]

#### Ejemplo resuelto
Halla la recta por \((1, 1)\) y \((3, 4)\):
\(m = \frac{4 - 1}{3 - 1} = 1.5 \implies y - 1 = 1.5(x - 1) \implies \mathbf{y = 1.5x - 0.5}\). En \(x=5\): \(y = 7\,\text{V}\).

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Observando la gráfica, **predice** qué corte con el eje \(x\) tiene la recta \(y = 2x - 1\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

Haciendo \(y = 0\): \(2x - 1 = 0 \implies \mathbf{x = 0.5}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

![Función, pendiente de una recta y punto-pendiente - Problema 1](/content/figures/matematicas-base/m06-ex-recta.svg)

Verifica en la gráfica la pendiente y escribe la recta paralela que pasa por \((0, 3)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Verifica en la gráfica la pendiente y escribe la recta paralela que pasa por \((0, 3)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En electrónica de potencia los interruptores operan en conmutación (corte/saturación) para minimizar pérdidas. En régimen periódico estable, el voltaje promedio en el inductor durante un ciclo \(T_s\) es cero (balance volt-segundo) y la corriente promedio en el capacitor es cero (balance de carga).
- **Paso 1 · Planteamiento y cálculo:** \(m = 2\), corte en \(3 \implies \mathbf{y = 2x + 3}\).
- **Comprobación:** Verifica que el ciclo útil esté en \(D \in (0, 1)\), las pérdidas térmicas sean seguras y el rizado cumpla la cota.

</details>

#### Problema 2 (Intermedio)

Halla la recta perpendicular a \(3x + 2y = 6\) (\(m_1 m_2 = -1\)) que pasa por \((3, 1)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla la recta perpendicular a \(3x + 2y = 6\) (\(m_1 m_2 = -1\)) que pasa por \((3, 1)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(m_1 = -3/2 \implies m_2 = 2/3 \implies y - 1 = \frac{2}{3}(x-3) \implies \mathbf{y = \frac{2}{3}x - 1}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Determina el dominio real de \(f(x) = \dfrac{\sqrt{x - 2}}{x - 5}\) justificando cada exclusión.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Determina el dominio real de \(f(x) = \dfrac{\sqrt{x - 2}}{x - 5}\) justificando cada exclusión. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** Raíz exige \(x \ge 2\); denominador exige \(x \neq 5\).
- **Paso 2 · Despeje y cálculo:** Dominio: \(\mathbf{[2, 5) \cup (5, \infty)}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Detecta el error
Un compañero calculó la pendiente entre \((1, 2)\) y \((4, 8)\) como \(\frac{4 - 1}{8 - 2} = \frac{1}{2}\). ¿Qué invirtió?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Calculas \(m = (y_2-y_1)/(x_2-x_1)\) poniendo siempre \(y\) arriba.** — *Si fallas:* Repasa la Formalización y Detecta el error.
2. **Escribes la ecuación de la recta desde dos puntos sin equivocarte.** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Identificas restricciones de dominio (división entre cero y raíz par).** — *Si fallas:* Repite el Problema 3.

#### Puente a la siguiente unidad
En la **Unidad 18** pasarás de rectas a funciones exponenciales, el número \(e\) y logaritmos.
