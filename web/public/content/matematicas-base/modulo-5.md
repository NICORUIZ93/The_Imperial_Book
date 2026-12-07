# Módulo 5: Raíces como exponentes fraccionarios

**Vienes de:** [Módulo 4: Potencias enteras](/curso/matematicas-base/4).

**Objetivo:** Convertirás entre raíces y exponentes racionales \(a^{m/n}\) para simplificar expresiones numéricas.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Raíces como exponentes fraccionarios**.

**Ficha conceptual (las 5 preguntas clave para Raíces como exponentes fraccionarios):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Si \(a^m \cdot a^n = a^{m+n}\) funciona para enteros, ¿qué tendría que significar \(9^{1/2}\) para que \(9^{1/2} \cdot 9^{1/2} = 9^{1/2 + 1/2} = 9^1 = 9\)?

#### Concepto mínimo
Un número positivo que multiplicado por sí mismo da \(9\) es exactamente la **raíz cuadrada** \(\sqrt{9} = 3\). De la misma forma, \(a^{1/n}\) multiplicado \(n\) veces da \(a\), es decir, es la raíz \(n\)-ésima.

#### Formalización y por qué funciona
Por la ley \((a^{1/n})^n = a^{n/n} = a\) definimos (para \(a > 0\)):

\[
\boxed{\,a^{1/n} = \sqrt[n]{a}, \qquad a^{m/n} = \left(\sqrt[n]{a}\right)^m = \sqrt[n]{a^m}\,}
\]
Extraer la raíz primero suele mantener los números pequeños.

#### Ejemplo resuelto
Calcula \(27^{2/3} + 16^{-3/4}\).

\[
27^{2/3} = (\sqrt[3]{27})^2 = 3^2 = 9, \qquad 16^{-3/4} = \frac{1}{(\sqrt[4]{16})^3} = \frac{1}{2^3} = \frac{1}{8} \implies \mathbf{9 + \frac{1}{8} = 9.125}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
**Predice** si \(8^{4/3}\) es mayor o menor que \(8\), y calcúlalo sacando primero la raíz cúbica.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Como \(4/3 > 1\), es mayor que 8: \((\sqrt[3]{8})^4 = 2^4 = \mathbf{16}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Evalúa \(64^{1/2} - 64^{1/3} + 64^{-1/6}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(8 - 4 + \frac{1}{2} = \mathbf{4.5}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 2 (Intermedio)

Simplifica \(\sqrt{5}\cdot 5^{3/2} \div 5^{-1}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(5^{1/2 + 3/2 - (-1)} = 5^3 = \mathbf{125}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Ordena de menor a mayor sin calculadora: \(2^{1/2}\), \(3^{1/3}\) y \(6^{1/6}\). Pista: eleva los tres a la potencia 6.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** Elevando a la 6: \((2^{1/2})^6 = 2^3 = 8\); \((3^{1/3})^6 = 3^2 = 9\); \((6^{1/6})^6 = 6^1 = 6\). Orden: \(\mathbf{6^{1/6} < 2^{1/2} < 3^{1/3}}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Detecta el error
Un estudiante escribió \(\sqrt{9 + 16} = \sqrt{9} + \sqrt{16} = 3 + 4 = 7\). Compruébalo contra \(\sqrt{25}\) y explica el error.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Conviertes cualquier raíz \(\sqrt[n]{a^m}\) a \(a^{m/n}\) y viceversa.** — *Si fallas:* Revisa la Formalización.
2. **Evalúas potencias fraccionarias negativas sacando primero la raíz.** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Evitas distribuir raíces sobre sumas.** — *Si fallas:* Revisa Detecta el error.

#### Puente a la siguiente unidad
Ya dominas potencias y raíces numéricas. En la **Unidad 7** las usarás para manejar escalas gigantes y microscópicas de ingeniería.
