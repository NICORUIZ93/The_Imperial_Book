# Módulo 15: Unidad imaginaria j y raíces complejas

**Vienes de:** [Módulo 14: Fórmula cuadrática](/curso/matematicas-base/14).

**Objetivo:** Calcularás raíces complejas conjugadas de ecuaciones cuadráticas usando la unidad imaginaria \(j\).

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Unidad imaginaria j y raíces complejas**.

**Ficha conceptual (las 5 preguntas clave para Unidad imaginaria j y raíces complejas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
En la ecuación característica de un circuito RLC aparece \(s^2 + 2s + 5 = 0\). Su discriminante es \(\Delta = 4 - 20 = -16 < 0\). ¿Significa que el circuito no tiene solución, o nos falta un número nuevo?

#### Concepto mínimo
Ningún número real al cuadrado da negativo. Para resolver \(s^2 + 1 = 0\) definimos la **unidad imaginaria** \(j\) (en ingeniería usamos \(j\) para no confundirla con la corriente \(i\)), tal que \(j^2 = -1\).

#### Formalización y por qué funciona
Para cualquier \(k > 0\), \((j\sqrt{k})^2 = j^2 k = -k\). Por tanto:

\[
\boxed{\,j^2 = -1, \qquad \sqrt{-k} = j\sqrt{k} \quad (k > 0)\,}
\]
Siempre que una ecuación con coeficientes reales tiene \(\Delta < 0\), sus raíces vienen en pareja **compleja conjugada** \(\sigma \pm j\omega\).

#### Ejemplo resuelto
Resuelve \(s^2 + 2s + 5 = 0\) completando el cuadrado:

\[
(s + 1)^2 + 4 = 0 \implies (s + 1)^2 = -4 \implies s + 1 = \pm j2 \implies \mathbf{s = -1 \pm j2}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Si \(z_1 = 4 - j3\) y \(z_2 = -2 + j5\), **predice** la parte real e imaginaria de \(z_1\cdot z_2\) recordando \(j^2 = -1\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

\((4 - j3)(-2 + j5) = -8 + j20 + j6 - j^2(15) = (-8 + 15) + j26 = \mathbf{7 + j26}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Resuelve \(s^2 + 4s + 13 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(s^2 + 4s + 13 = 0\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \((s+2)^2 = -9 \implies \mathbf{s = -2 \pm j3}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Divide multiplicando por el conjugado: \(\dfrac{10 + j5}{3 - j4}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Divide multiplicando por el conjugado: \(\dfrac{10 + j5}{3 - j4}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\frac{(10+j5)(3+j4)}{9 + 16} = \frac{10 + j55}{25} = \mathbf{0.4 + j2.2}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Construye una ecuación cuadrática con coeficientes reales una de cuyas raíces sea \(s = -3 + j4\) y comprueba la otra raíz.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Construye una ecuación cuadrática con coeficientes reales una de cuyas raíces sea \(s = -3 + j4\) y comprueba la otra raíz. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** La otra raíz debe ser su conjugada \(-3 - j4\). \((s + 3 - j4)(s + 3 + j4) = (s+3)^2 + 16 = \mathbf{s^2 + 6s + 25 = 0}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Detecta el error
Un compañero calculó \(\sqrt{-4}\cdot\sqrt{-9} = \sqrt{(-4)(-9)} = \sqrt{36} = +6\). ¿Por qué es falso (compáralo pasando primero a \(j\))?

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Conviertes \(\sqrt{-k}\) en \(j\sqrt{k}\) antes de operar.** — *Si fallas:* Revisa la Formalización y Detecta el error.
2. **Resuelves ecuaciones cuadráticas con raíces complejas completando el cuadrado.** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Divides complejos multiplicando por el conjugado del denominador.** — *Si fallas:* Repite el Problema 2.

#### Puente a la siguiente unidad
En la **Unidad 17** empezarás a dibujar funciones en el plano cartesiano.
