# Módulo 4: Potencias enteras y leyes de exponentes

**Vienes de:** [Módulo 3: Producto y cociente de fracciones](/curso/matematicas-base/3).

**Objetivo:** Simplificarás productos y cocientes con exponentes positivos, nulos y negativos deduciendo cada ley desde la definición de potencia.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Potencias enteras y leyes de exponentes**.

**Ficha conceptual (las 5 preguntas clave para Potencias enteras y leyes de exponentes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Si \(2^3 = 8\), \(2^2 = 4\), \(2^1 = 2\), ¿por qué \(2^0 = 1\) y \(2^{-3} = \frac{1}{8}\) en lugar de \(0\) y \(-8\)?

#### Concepto mínimo
Cada vez que bajas 1 en el exponente, **divides entre la base** \(2\). De \(2^1 = 2\) bajas un paso: \(2^0 = 2/2 = 1\). Bajas tres pasos más: \(2^{-1} = 1/2\), \(2^{-2} = 1/4\), \(2^{-3} = 1/8\).

#### Formalización y por qué funciona
Para \(a \neq 0\), contando factores se tiene \(a^m a^n = a^{m+n}\), \((a^m)^n = a^{mn}\) y \(\frac{a^m}{a^n} = a^{m-n}\). Haciendo \(m = n\) y \(m = 0\) en el cociente:

\[
\boxed{\,a^0 = \frac{a^m}{a^m} = 1, \qquad a^{-n} = \frac{a^0}{a^n} = \frac{1}{a^n}\,}
\]

#### Ejemplo resuelto
Simplifica \(M = \dfrac{(2\cdot 3^{-1})^2}{4\cdot 3^{-3}}\).

\[
M = \frac{2^2 \cdot 3^{-2}}{2^2 \cdot 3^{-3}} = 2^{2-2}\cdot 3^{-2 - (-3)} = 1\cdot 3^1 = \mathbf{3}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** el valor de \((-2)^{-4}\) (¿negativo o positivo?, ¿mayor o menor que 1?) y compruébalo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Exponente par da positivo; exponente negativo invierte: \((-2)^{-4} = \frac{1}{(-2)^4} = \mathbf{\frac{1}{16}}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Evalúa \(5^{-2} + \left(\dfrac{2}{3}\right)^{-2} - 7^0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Evalúa \(5^{-2} + \left(\dfrac{2}{3}\right)^{-2} - 7^0\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{1}{25} + \frac{9}{4} - 1 = \mathbf{\frac{129}{100} = 1.29}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 2 (Intermedio)

Simplifica \(\dfrac{10^4 \cdot 10^{-7}}{10^{-5}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Simplifica \(\dfrac{10^4 \cdot 10^{-7}}{10^{-5}}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(10^{4 - 7 - (-5)} = 10^2 = \mathbf{100}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

¿Existe algún número entero \(n\) tal que \(2^n + 2^n = 2^{10}\)? Halla \(n\) sin usar logaritmos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Existe algún número entero \(n\) tal que \(2^n + 2^n = 2^{10}\)? Halla \(n\) sin usar logaritmos. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** \(2^n + 2^n = 2\cdot 2^n = 2^{n+1} = 2^{10} \implies n + 1 = 10 \implies \mathbf{n = 9}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Detecta el error
Un alumno escribió \(3^{-2} = -9\). Explica por qué el signo menos en el exponente no vuelve negativo el resultado.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Explicas por qué \(a^0 = 1\) y \(a^{-n} = 1/a^n\) usando cocientes.** — *Si fallas:* Revisa la Formalización.
2. **Restas correctamente exponentes negativos en el denominador (\(a^m / a^{-n} = a^{m+n}\)).** — *Si fallas:* Repite el Problema 2.
3. **Distribuyes exponentes sobre productos y cocientes, nunca sobre sumas.** — *Si fallas:* Revisa el Ejemplo resuelto.

#### Puente a la siguiente unidad
Ya dominas exponentes enteros. En la **Unidad 6** darás el salto a los exponentes fraccionarios (raíces).
