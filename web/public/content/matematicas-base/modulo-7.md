# Módulo 7: Variables, términos semejantes y distributiva algebraica

**Vienes de:** [Módulo 6: Notación científica y prefijos SI](/curso/matematicas-base/6).

**Objetivo:** Reducirás polinomios aplicando la propiedad distributiva y agrupando únicamente términos semejantes.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Variables, términos semejantes y distributiva algebraica**.

**Ficha conceptual (las 5 preguntas clave para Variables, términos semejantes y distributiva algebraica):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Si compras \(3\) resistencias iguales de precio \(x\) y luego devuelves \(1\), pagas \(2x\). Pero si compras \(3\) resistencias de precio \(x\) y \(2\) capacitores de precio \(y\), ¿por qué no puedes juntar \(3x + 2y\) en \(5xy\)?

#### Concepto mínimo
Porque \(x\) e \(y\) representan cantidades distintas. Solo puedes sumar coeficientes cuando la parte literal (las mismas letras con los mismos exponentes) coincide exactamente (**términos semejantes**).

#### Formalización y por qué funciona
La propiedad distributiva \(a(b + c) = ab + ac\) leída al revés justifica agrupar términos semejantes: \(3x^2 + 5x^2 = (3 + 5)x^2 = 8x^2\). Al restar un paréntesis, el signo menos multiplica por \(-1\) a cada término interior.

#### Ejemplo resuelto
Simplifica \(P(x) = (4x^3 - 2x^2 + 5x - 1) - (2x^3 + 3x^2 - x + 4)\):

\[
\begin{aligned}
P(x) &= 4x^3 - 2x^2 + 5x - 1 - 2x^3 - 3x^2 + x - 4 \\
     &= \mathbf{2x^3 - 5x^2 + 6x - 5}
\end{aligned}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** el signo del término en \(x\) al desarrollar \(3(x - 2) - 5(x - 4)\), y calcúlalo completo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(3x - 5x = -2x\) (negativo). Completo: \(3x - 6 - 5x + 20 = \mathbf{-2x + 14}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Simplifica \(5x^2 - 3x + 7 - (2x^2 + 4x - 1)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Simplifica \(5x^2 - 3x + 7 - (2x^2 + 4x - 1)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(\mathbf{3x^2 - 7x + 8}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Desarrolla y reduce \((2x - 3)(x^2 + 4x - 1)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Desarrolla y reduce \((2x - 3)(x^2 + 4x - 1)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(2x^3 + 8x^2 - 2x - 3x^2 - 12x + 3 = \mathbf{2x^3 + 5x^2 - 14x + 3}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Demuestra que para cualquier entero \(n\), la suma de tres enteros consecutivos \(n + (n+1) + (n+2)\) siempre es múltiplo de 3.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Demuestra que para cualquier entero \(n\), la suma de tres enteros consecutivos \(n + (n+1) + (n+2)\) siempre es múltiplo de 3. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** \(n + n + 1 + n + 2 = 3n + 3 = 3(n + 1)\), que es exactamente \(3\) multiplicado por un entero.
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un alumno escribió \(-(x - 4) + 2x = -x - 4 + 2x = x - 4\). Detecta el error y corrígelo.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Distribuyes signos negativos a todos los términos dentro de un paréntesis.** — *Si fallas:* Revisa Detecta el error y el Ejemplo resuelto.
2. **Agrupas solo términos con exactamente las mismas potencias.** — *Si fallas:* Repite el Problema 1.
3. **Multiplicas un binomio por un trinomio sin perder términos.** — *Si fallas:* Repite el Problema 2.

#### Puente a la siguiente unidad
En la **Unidad 9** usarás esta distributiva para deducir geométricamente los productos notables.
