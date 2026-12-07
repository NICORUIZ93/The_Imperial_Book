# Módulo 11: Ecuaciones con radicales y soluciones extrañas

**Vienes de:** [Módulo 10: Ecuación lineal y despeje](/curso/matematicas-base/10) y [Módulo 5: Raíces](/curso/matematicas-base/5).

**Objetivo:** Resolverás ecuaciones con radicales aislando la raíz y descartando soluciones extrañas mediante comprobación obligatoria.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Ecuaciones con radicales y soluciones extrañas**.

**Ficha conceptual (las 5 preguntas clave para Ecuaciones con radicales y soluciones extrañas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
La ecuación \(\sqrt{x} = -3\) no tiene solución real (una raíz cuadrada principal nunca es negativa). Pero si elevas ambos lados al cuadrado obtienes \(x = 9\). ¿De dónde apareció ese \(9\) falso?

#### Concepto mínimo
Elevar al cuadrado **no es una operación reversible**: convierte igualdades falsas como \(-3 = 3\) en verdaderas (\(9 = 9\)). Por eso puede inyectar **soluciones extrañas** que no cumplen la ecuación original.

#### Formalización y por qué funciona
1. **Aísla** el radical en un lado antes de elevar al cuadrado (si no lo aíslas, al hacer \((a + \sqrt{b})^2\) el doble producto conserva la raíz).
2. Eleva ambos lados al cuadrado y resuelve.
3. **Comprueba obligatoriamente** cada candidato en la ecuación original.

#### Ejemplo resuelto
Resuelve \(\sqrt{3x + 1} + 1 = x\).
Aislamos primero: \(\sqrt{3x + 1} = x - 1\). Elevamos al cuadrado:

\[
3x + 1 = x^2 - 2x + 1 \implies x^2 - 5x = 0 \implies x(x - 5) = 0 \implies x = 0 \text{ o } x = 5
\]
Comprobación: \(x = 0\) da \(\sqrt{1} + 1 = 2 \neq 0\) (extraña); \(x = 5\) da \(\sqrt{16} + 1 = 5\). **Solución única: \(x = 5\).**

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
En \(\sqrt{x + 7} = x + 1\), antes de elevar al cuadrado, **predice** qué condición mínima debe cumplir \(x\) para que el lado derecho no sea negativo.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Debe ser \(x + 1 \ge 0 \implies x \ge -1\). Al resolver \(x+7 = x^2+2x+1 \implies (x+3)(x-2)=0\), \(x=-3\) viola \(x\ge -1\) (extraña); queda \(\mathbf{x = 2}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Despeja \(L\) en la frecuencia de resonancia \(f = \dfrac{1}{2\pi\sqrt{LC}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Despeja \(L\) en la frecuencia de resonancia \(f = \dfrac{1}{2\pi\sqrt{LC}}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** \(\sqrt{LC} = \frac{1}{2\pi f} \implies LC = \frac{1}{4\pi^2 f^2} \implies \mathbf{L = \frac{1}{4\pi^2 f^2 C}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 2 (Intermedio)

Resuelve \((2x - 1)^{3/2} = 27\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \((2x - 1)^{3/2} = 27\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(2x - 1 = 27^{2/3} = 3^2 = 9 \implies \mathbf{x = 5}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Resuelve \(\sqrt{x + 5} - \sqrt{x} = 1\) (exige aislar un radical antes de elevar al cuadrado).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\sqrt{x + 5} - \sqrt{x} = 1\) (exige aislar un radical antes de elevar al cuadrado). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento:** \(\sqrt{x+5} = 1 + \sqrt{x} \implies x + 5 = 1 + 2\sqrt{x} + x \implies 4 = 2\sqrt{x} \implies \mathbf{x = 4}\).
- **Paso 2 · Despeje y cálculo:** Comprobación: \(\sqrt{9}-\sqrt{4} = 1\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Detecta el error
Un alumno elevó al cuadrado \(\sqrt{x+5} - \sqrt{x} = 1\) escribiendo \((x+5) - x = 1 \implies 5 = 1\). Explica qué regla de productos notables violó.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Aíslas el radical antes de elevar al cuadrado.** — *Si fallas:* Repasa el Problema 3 y Detecta el error.
2. **Compruebas cada raíz en la ecuación original para eliminar soluciones extrañas.** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Despejas variables atrapadas dentro de raíces en fórmulas de física/circuitos.** — *Si fallas:* Repite el Problema 1.

#### Puente a la siguiente unidad
Ahora que resuelves ecuaciones con una incógnita, en la **Unidad 13** resolverás dos ecuaciones simultáneas con dos incógnitas.
