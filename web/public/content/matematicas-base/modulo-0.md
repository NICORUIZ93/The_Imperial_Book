# Módulo 0: Números enteros negativos y suma/resta en la recta real

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** Ninguno (punto de entrada de Capa 1). Si fallas el diagnóstico de signos o fracciones, comienza aquí desde el primer módulo.
> - **Resultado verificable:** Resolver expresiones algebraicas, potencias, ecuaciones lineales/cuadráticas, logaritmos, trigonometría básica y números complejos en forma polar/Euler.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre cálculo diferencial/integral (`calculo`), matrices y autovalores (`algebra-lineal`) ni circuitos físicos (`circuitos-electronica`). **Es dueño único de Números Complejos (M15, M19).**

#### Puerta de entrada (Orientación y Diagnóstico de 10 preguntas)
Antes de iniciar el contenido técnico, comprueba tu punto de partida: **(1)** ¿Cuánto es `-7 + 3`?; **(2)** `(-4)·(-5)`; **(3)** `1/2 + 1/3`; **(4)** `(2/3)/(4/5)`; **(5)** `2^3 · 2^4`; **(6)** `√16`; **(7)** `10^-3` en prefijo SI; **(8)** `3(x - 2)`; **(9)** despeja `x` en `2x + 4 = 10`; **(10)** ¿cuál es el grado de `x^2 + 3x + 2`?

<details>
<summary>Ver respuestas del diagnóstico inicial</summary>

1) `-4`, 2) `20`, 3) `5/6`, 4) `5/6`, 5) `128`, 6) `4`, 7) `mili (m)`, 8) `3x - 6`, 9) `x = 3`, 10) `2`.

</details>

**Inicio de la ruta Ingeniería: De cero a Ogata.** Solo asume operaciones con números naturales (0, 1, 2, …).

**Objetivo:** Calcularás sumas y restas con números positivos y negativos representándolas como desplazamientos sobre la recta real.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Números enteros negativos y suma/resta en la recta real**.

**Ficha conceptual (las 5 preguntas clave para Números enteros negativos y suma/resta en la recta real):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Un ascensor está en el piso \(2\). Baja \(5\) pisos y luego sube \(1\) piso. ¿En qué piso queda? Con solo los números naturales (\(0, 1, 2, \dots\)) no puedes escribir el resultado intermedio \(2 - 5\).

#### Concepto mínimo
Extendemos la recta hacia la izquierda del cero: \(-1, -2, -3, \dots\). Sumar un positivo mueve a la **derecha**; sumar un negativo (o restar un positivo) mueve a la **izquierda**.

![Ubicación de enteros y fracciones en la recta real](/content/figures/matematicas-base/m00-recta-numerica.svg)

#### Formalización y por qué funciona
Restar un número \(b\) equivale a sumar su opuesto \(-b\). ¿Por qué restar un negativo \(a - (-b)\) suma \(+b\)? Porque quitar una deuda de \(b\) te deja \(b\) unidades más rico (en la recta, invertir dos veces el sentido apunta a la derecha):

\[
\boxed{\,a - b = a + (-b), \qquad a - (-b) = a + b\,}
\]

#### Ejemplo resuelto
Evalúa \(E = -4 - (-9) + (-7)\).

\[
\begin{aligned}
E &= -4 + 9 - 7 && \text{(restar }-9\text{ equivale a sumar }9\text{)} \\
  &= 5 - 7 = \mathbf{-2} && \text{(de }5\text{ bajamos }7\text{ a la izquierda)}
\end{aligned}
\]
**Comprobación:** Total a la derecha: \(+9\); total a la izquierda: \(-4 - 7 = -11\); neto: \(9 - 11 = -2\).

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Sin hacer cuentas todavía, **predice el signo** (positivo o negativo) de \(-18 + 25 - 12\) y luego calcúlalo paso a paso.

<details>
<summary>Comprobar predicción y desarrollo</summary>

Como los negativos suman \(-30\) y el positivo es \(+25\), gana el negativo. Resultado: \(-30 + 25 = \mathbf{-5}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Calcula \(-7 + 12 - 9\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(-7 + 12 - 9\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(-7 + 12 = 5\); \(5 - 9 = \mathbf{-4}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Calcula \(6 - (-8) - 15 + (-3)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(6 - (-8) - 15 + (-3)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(6 + 8 - 15 - 3 = 14 - 18 = \mathbf{-4}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

La suma de dos enteros es \(-3\) y su diferencia es \(11\). Encuentra ambos números razonando sobre la recta real (sin usar álgebra).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** La suma de dos enteros es \(-3\) y su diferencia es \(11\). **TE PIDEN:** Encuentra ambos números razonando sobre la recta real (sin usar álgebra).
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento:** Si están separados 11 unidades y su punto medio está en \(-3/2 = -1.5\), están a \(5.5\) unidades a cada lado de \(-1.5\): \(-1.5 + 5.5 = \mathbf{4}\) y \(-1.5 - 5.5 = \mathbf{-7}\).
- **Paso 2 · Despeje y cálculo:** Comprobación: \(4 + (-7) = -3\) y \(4 - (-7) = 11\).
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un compañero escribió: \(-5 - (-3) = -5 - 3 = -8\). Explica qué regla violó y corrige el cálculo.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Ubicas cualquier entero negativo en la recta y sumas/restas desplazándote sin dudar.** — *Si fallas:* Revisa la figura y el Concepto mínimo de esta unidad.
2. **Conviertes \(a - (-b)\) en \(a + b\) automáticamente.** — *Si fallas:* Repasa la Formalización de esta unidad.
3. **Resuelves cadenas de 4 sumas y restas con signos mixtos en menos de 30 s sin fallar.** — *Si fallas:* Repite los Problemas 1 y 2 cambiando los signos.

#### Puente a la siguiente unidad
Ya dominas sumar y restar con signos. En la **Unidad 2** deducirás por qué multiplicar dos negativos da positivo.

#### Procedimiento y ejemplo resuelto paso a paso (Práctica activa, error típico y verificación)

- **Paso 1 — Identifica datos y propiedades aplicables.**
- **Paso 2 — Opera paso a paso respetando orden de operaciones y signos.**
- **Paso 3 — Comprueba sustituyendo el resultado en el enunciado original.**

