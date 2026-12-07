# Módulo 8: Productos notables deducidos geométricamente

**Vienes de:** [Módulo 7: Variables y distributiva](/curso/matematicas-base/7).

**Objetivo:** Deducirás y aplicarás de memoria sin fallos \((a \pm b)^2\) y \((a+b)(a-b)\) a partir de áreas.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Productos notables deducidos geométricamente**.

**Ficha conceptual (las 5 preguntas clave para Productos notables deducidos geométricamente):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Un cuadrado de lado \(a\) aumenta cada lado en \(b\). ¿Su área aumenta solo en \(b^2\), o falta algo más?

#### Concepto mínimo
Al alargar ambos lados de un cuadrado de lado \(a\) en \(b\), aparecen dos rectángulos de área \(ab\) en los bordes más un cuadradito \(b^2\) en la esquina.

![Demostración geométrica: (a+b)² = a² + 2ab + b²](/content/figures/matematicas-base/m01-cuadrado-binomio.svg)

#### Formalización y por qué funciona
Sumando las cuatro áreas (y aplicando distributiva):

\[
\boxed{\,(a + b)^2 = a^2 + 2ab + b^2, \qquad (a - b)^2 = a^2 - 2ab + b^2, \qquad (a+b)(a-b) = a^2 - b^2\,}
\]

#### Ejemplo resuelto
Desarrolla \((3x - 2)^2 - (2x + 5)(2x - 5)\):

\[
(9x^2 - 12x + 4) - (4x^2 - 25) = \mathbf{5x^2 - 12x + 29}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Usa la diferencia de cuadrados para **predecir** mentalmente \(103 \times 97\) sin multiplicar en columna.

<details>
<summary>Comprobar predicción y desarrollo</summary>

\((100 + 3)(100 - 3) = 100^2 - 3^2 = 10000 - 9 = \mathbf{9991}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Desarrolla \((4s + 3)^2\) y \((2\omega - 5)^2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(\mathbf{16s^2 + 24s + 9}\) y \(\mathbf{4\omega^2 - 20\omega + 25}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 2 (Intermedio)

Simplifica \((x + y + 2)(x + y - 2)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \((x+y)^2 - 4 = \mathbf{x^2 + 2xy + y^2 - 4}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Si \(x + \dfrac{1}{x} = 5\), halla \(x^2 + \dfrac{1}{x^2}\) sin hallar \(x\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** Elevando al cuadrado: \(x^2 + 2(x)(1/x) + 1/x^2 = 25 \implies x^2 + \frac{1}{x^2} = \mathbf{23}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Detecta el error
Un compañero escribió \((s + 4)^2 = s^2 + 16\). Explica qué parte geométrica de la figura olvidó.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Incluyes siempre el término \(\pm 2ab\) al elevar un binomio al cuadrado.** — *Si fallas:* Revisa la figura geométrica.
2. **Reconoces \((A+B)(A-B) = A^2 - B^2\) al instante.** — *Si fallas:* Repite la Práctica guiada.
3. **Combinas productos notables cuidando el signo menos delante de un paréntesis.** — *Si fallas:* Repite el Ejemplo resuelto.

#### Puente a la siguiente unidad
En la **Unidad 10** recorrerás este camino en sentido inverso: pasar de un trinomio a su producto de factores.
