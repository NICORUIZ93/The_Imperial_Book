# Módulo 1: Ley de signos en multiplicación y división

**Vienes de:** [Módulo 0: Números enteros y recta real](/curso/matematicas-base/0).

**Objetivo:** Multiplicarás y dividirás enteros con signos mixtos respetando la jerarquía de operaciones y justificando por qué menos por menos da más.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Ley de signos en multiplicación y división**.

**Ficha conceptual (las 5 preguntas clave para Ley de signos en multiplicación y división):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Si pierdes \(3\) puntos cada minuto durante \(4\) minutos, tu cambio neto es \((-3)\cdot 4 = -12\). Pero, ¿qué debería valer \((-3)\cdot(-4)\) para que todas las reglas de la aritmética sigan siendo coherentes?

#### Concepto mínimo
La multiplicación debe conservar la **propiedad distributiva** \(x(y + z) = xy + xz\) también cuando aparecen negativos; si no la conservara, el álgebra se rompería.

#### Formalización y por qué funciona
Partimos de \(b + (-b) = 0\) y multiplicamos ambos lados por \(-a\):

\[
\begin{aligned}
(-a)\bigl[b + (-b)\bigr] &= (-a)\cdot 0 = 0 \\
(-a)b + (-a)(-b) &= 0 && \text{(distributiva)} \\
-(ab) + (-a)(-b) &= 0 \implies \boxed{\,(-a)(-b) = +ab\,}
\end{aligned}
\]
Como dividir es multiplicar por el inverso, la misma regla aplica a la división.

#### Ejemplo resuelto
Evalúa \(E = -3^2 + (-3)^2 - 2\bigl[5 - 4(2 - 6)\bigr]\).
Observa que \(-3^2 = -(3^2) = -9\), mientras \((-3)^2 = (-3)(-3) = +9\):

\[
\begin{aligned}
E &= -9 + 9 - 2\bigl[5 - 4(-4)\bigr] = 0 - 2(5 + 16) = -2(21) = \mathbf{-42}
\end{aligned}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Antes de operar, **predice** si \((-2)^5 \div (-4)\) será positivo o negativo y calcúlalo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\((-2)^5 = -32\) (potencia impar de negativo es negativa). Negativo entre negativo da positivo: \(-32 / (-4) = \mathbf{+8}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Calcula \((-6)(4) \div (-3) + (-2)^3\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \((-6)(4) \div (-3) + (-2)^3\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \((-24)/(-3) + (-8) = 8 - 8 = \mathbf{0}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Evalúa \(-4^2 - 3(-2 - 5) + (-1)^{10}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Evalúa \(-4^2 - 3(-2 - 5) + (-1)^{10}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(-16 - 3(-7) + 1 = -16 + 21 + 1 = \mathbf{6}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

El producto de tres números enteros distintos es \(-30\) y su suma es \(4\). Encuentra una terna válida y justifica los signos posibles.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** El producto de tres números enteros distintos es \(-30\) y su suma es \(4\). **TE PIDEN:** Encuentra una terna válida y justifica los signos posibles.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento:** Para que el producto de tres enteros sea negativo, o hay 1 negativo o hay 3 negativos.
- **Paso 2 · Despeje y cálculo:** Si fueran 3 negativos su suma sería negativa (imposible sumar 4).
- **Paso 3 · Despeje y cálculo:** Con 1 negativo: \(30 = 2\cdot 3\cdot 5\); probando signos: \((-2) + 1 + 15\) no, \((-1) + (-5)\) no, \((-3) + 2 + 5 = 4\) y \((-3)(2)(5) = -30\).
- **Paso 4 · Resultado final:** Respuesta: \(\mathbf{-3,\; 2,\; 5}\).
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un estudiante calculó \(-5^2 + (-2)^2 = 25 + 4 = 29\). Detecta el error y corrígelo.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Distingues sin dudar \(-a^2\) de \((-a)^2\).** — *Si fallas:* Revisa el Ejemplo resuelto y Detecta el error.
2. **Aplicas paréntesis, potencias, productos/divisiones y sumas/restas en ese orden estricto.** — *Si fallas:* Vuelve al Ejemplo resuelto y repítelo tapando la solución.
3. **Justificas con la propiedad distributiva por qué \((-a)(-b) = +ab\).** — *Si fallas:* Repasa la Formalización de esta unidad.

#### Puente a la siguiente unidad
Ya dominas los signos en enteros. En la **Unidad 3** extenderás las sumas y restas a fracciones.
