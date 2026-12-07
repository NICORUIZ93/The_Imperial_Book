# Módulo 13: Sistemas lineales 3×3 por eliminación escalonada

**Vienes de:** [Módulo 12: Sistemas 2×2](/curso/matematicas-base/12).

**Objetivo:** Resolverás sistemas lineales \(3\times 3\) reduciéndolos ordenadamente a un sistema \(2\times 2\) sin perder el control de las variables.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas lineales 3×3 por eliminación escalonada**.

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales 3×3 por eliminación escalonada):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Al analizar un circuito de 3 nodos o 3 mallas obtienes 3 ecuaciones con \(V_1, V_2, V_3\). Si eliminas \(V_1\) entre (1) y (2), y luego eliminas \(V_2\) entre (2) y (3), ¿lograste avanzar?

#### Concepto mínimo
**No**, porque te quedarían dos ecuaciones con incógnitas distintas. La regla de oro es: **elige UNA sola variable y elimínala en dos parejas diferentes** para obtener un sistema \(2\times 2\) limpio.

#### Formalización y por qué funciona
1. Elige una variable pivote (p. ej. \(x\)) y elimínala usando (1)+(2) y (2)+(3) para obtener ecuaciones (4) y (5) sin \(x\).
2. Resuelve el \(2\times 2\) formado por (4) y (5) ([Módulo 12](/curso/matematicas-base/12)).
3. Sustituye hacia atrás para hallar \(x\).

#### Ejemplo resuelto
Resuelve \(\begin{cases} 3V_1 - V_2 - V_3 = 10 \\ -V_1 + 4V_2 - 2V_3 = 0 \\ -V_1 - 2V_2 + 5V_3 = 0 \end{cases}\).
Eliminamos \(V_1\): \((1)+3(2) \implies 11V_2 - 7V_3 = 10\); \((2)-(3) \implies 6V_2 - 7V_3 = 0\). Restando ambas: \(5V_2 = 10 \implies \mathbf{V_2 = 2}\), luego \(\mathbf{V_3 = 12/7}\) y \(\mathbf{V_1 = 32/7}\).

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
En \(\begin{cases} x+y+z=6 \\ 2x-y+z=3 \\ x+2y-z=2 \end{cases}\), **predice** qué variable desaparece al sumar directamente (1)+(3).

<details>
<summary>Comprobar predicción y desarrollo</summary>

La \(z\) desaparece al instante: \(2x + 3y = 8\). Sumando (2)+(3) también desaparece \(z\): \(3x + y = 5\). Resolviendo ese \(2\times 2\): \(\mathbf{x=1, y=2, z=3}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Resuelve \(\begin{cases} x + y + z = 6 \\ 2x - y + z = 3 \\ x + 2y - 3z = -4 \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\begin{cases} x + y + z = 6 \\ 2x - y + z = 3 \\ x + 2y - 3z = -4 \end{cases}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(\mathbf{x = 1,\; y = 2,\; z = 3}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Resuelve \(\begin{cases} 4V_1 - 2V_2 = 12 \\ -2V_1 + 7V_2 - 3V_3 = 0 \\ -3V_2 + 5V_3 = 10 \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\begin{cases} 4V_1 - 2V_2 = 12 \\ -2V_1 + 7V_2 - 3V_3 = 0 \\ -3V_2 + 5V_3 = 10 \end{cases}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(\mathbf{V_2 = 20/7,\; V_1 = 31/7,\; V_3 = 26/7}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Inventa un sistema \(3\times 3\) no trivial (con los 9 coeficientes distintos de cero) cuya solución exacta sea \((1, -2, 3)\) y resuélvelo para verificarlo.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Inventa un sistema \(3\times 3\) no trivial (con los 9 coeficientes distintos de cero) cuya solución exacta sea \((1, -2, 3)\) y resuélvelo para verificarlo. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento:** Por ejemplo: \(x+y+z=2\), \(2x-y+z=7\), \(x+2y-z=-6\).
- **Paso 2 · Despeje y cálculo:** Comprobación: \(1-2+3=2\), \(2+2+3=7\), \(1-4-3=-6\).
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un alumno eliminó \(z\) usando (1) y (2), y luego eliminó \(x\) usando (2) y (3), quedando atascado en un bucle. Explica qué debe corregir en su estrategia.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Eliminas la MISMA variable en dos pares de ecuaciones para reducir \(3\times 3\) a \(2\times 2\).** — *Si fallas:* Repasa el Concepto mínimo.
2. **Llevas orden en la numeración de tus ecuaciones (4) y (5).** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Compruebas la terna final en las tres ecuaciones originales.** — *Si fallas:* Repite los Problemas 1 y 2.

#### Puente a la siguiente unidad
Con los sistemas lineales dominados, en la **Unidad 15** resolverás ecuaciones de segundo grado que no se factorizan a ojo.
