# Módulo 9: Factorización de expresiones cuadráticas

**Vienes de:** [Módulo 8: Productos notables](/curso/matematicas-base/8).

**Objetivo:** Factorizarás polinomios cuadráticos por factor común, diferencia de cuadrados y descomposición de trinomios.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Factorización de expresiones cuadráticas**.

**Ficha conceptual (las 5 preguntas clave para Factorización de expresiones cuadráticas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
En sistemas de control necesitarás encontrar los valores de \(s\) que anulan \(s^2 + 5s + 6 = 0\). ¿Cómo reescribes esa suma como una multiplicación para leer las raíces de inmediato?

#### Concepto mínimo
De multiplicar \((s + p)(s + q) = s^2 + (p + q)s + pq\) vemos el patrón inverso: el coeficiente lineal es la **suma** \(p+q\) y el término independiente es el **producto** \(pq\).

#### Formalización y por qué funciona
1. Extrae primero factor común si existe.
2. Reconoce \(A^2 - B^2 = (A-B)(A+B)\).
3. Para \(ax^2 + bx + c\), busca dos números cuya suma sea \(b\) y cuyo producto sea \(a\cdot c\), separa \(bx\) y agrupa por parejas.

#### Ejemplo resuelto
Factoriza \(6s^2 + 11s + 3\) (suma \(11\), producto \(6\cdot 3 = 18\): \(9\) y \(2\)):

\[
6s^2 + 9s + 2s + 3 = 3s(2s + 3) + 1(2s + 3) = \mathbf{(3s + 1)(2s + 3)}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Para factorizar \(s^2 - 7s + 12\), **predice** los signos de ambos factores antes de buscar los números.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Producto positivo (\(+12\)) y suma negativa (\(-7\)) exige **ambos negativos**: \((s - 3)(s - 4)\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Factoriza \(3x^3 - 27x\) completamente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Factoriza \(3x^3 - 27x\) completamente. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** \(3x(x^2 - 9) = \mathbf{3x(x - 3)(x + 3)}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Problema 2 (Intermedio)

Factoriza \(4x^2 - 4x - 15\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Factoriza \(4x^2 - 4x - 15\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** Producto \(-60\), suma \(-4\) (\(-10\) y \(+6\)): \(\mathbf{(2x + 3)(2x - 5)}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Simplifica \(\dfrac{x^2 - 9}{x^2 + 5x + 6}\) indicando qué valor de \(x\) sigue prohibido tras simplificar.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Simplifica \(\dfrac{x^2 - 9}{x^2 + 5x + 6}\) indicando qué valor de \(x\) sigue prohibido tras simplificar. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{(x-3)(x+3)}{(x+2)(x+3)} = \mathbf{\frac{x - 3}{x + 2}}\), con \(x \neq -2\) y \(\mathbf{x \neq -3}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Detecta el error
Un compañero simplificó \(\dfrac{s^2 - 4}{s - 2} = s + 2\) sustituyendo \(s=2\) y diciendo que vale \(4\). ¿Por qué en \(s=2\) la expresión original no está definida?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Extraes factor común antes de intentar factorizar trinomios.** — *Si fallas:* Repite el Problema 1.
2. **Usas \(a\cdot c\) (no solo \(c\)) al factorizar \(ax^2 + bx + c\).** — *Si fallas:* Repasa el Ejemplo resuelto.
3. **Verificas toda factorización multiplicando los factores mentalmente.** — *Si fallas:* Repite el Problema 2.

#### Puente a la siguiente unidad
Ya factorizas expresiones cuadráticas. En la **Unidad 11** aprenderás a despejar cualquier variable en una ecuación.
