# Módulo 12: Sistemas lineales 2×2 por eliminación

**Vienes de:** [Módulo 10: Ecuación lineal](/curso/matematicas-base/10).

**Objetivo:** Resolverás sistemas lineales \(2\times 2\) de corrientes o voltajes eliminando incógnitas sistemáticamente e interpretando su cruce gráfico.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Sistemas lineales 2×2 por eliminación**.

**Ficha conceptual (las 5 preguntas clave para Sistemas lineales 2×2 por eliminación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
En un circuito de dos mallas aparecen juntas las ecuaciones \(2x + y = 7\) y \(x - y = -1\). ¿Cómo encuentras el único par \((x, y)\) que satisface ambas a la vez?

#### Concepto mínimo
Cada ecuación lineal es una recta en el plano. El par \((x, y)\) que cumple ambas es exactamente el **punto donde se cruzan**.

![Solución de un sistema 2x2 como intersección de dos rectas](/content/figures/matematicas-base/m04-sistema-2x2.svg)

#### Formalización y por qué funciona
Si multiplicamos una ecuación por un número \(k \neq 0\) y sumamos dos igualdades verdaderas miembro a miembro, obtenemos otra igualdad verdadera. Eligiendo multiplicadores que creen coeficientes opuestos (como \(+10 I_1\) y \(-10 I_1\)), una incógnita desaparece al sumar.

#### Ejemplo resuelto
Resuelve \(\begin{cases} 5I_1 - 2I_2 = 12 \\ -2I_1 + 6I_2 = 4 \end{cases}\).
Multiplicamos (1) por 2 y (2) por 5:

\[
\begin{aligned}
10 I_1 - 4 I_2 &= 24 \\
-10 I_1 + 30 I_2 &= 20 \\
\hline
26 I_2 &= 44 \implies \mathbf{I_2 = \frac{22}{13}}
\end{aligned}
\]
Sustituyendo en (2): \(-2I_1 + \frac{132}{13} = 4 \implies \mathbf{I_1 = \frac{40}{13}}\).

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
En \(\begin{cases} 3x + 4y = 18 \\ 5x - 4y = 14 \end{cases}\), **predice** qué operación instantánea elimina \(y\) y halla \(x\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

Sumar directamente ambas ecuaciones: \(8x = 32 \implies \mathbf{x = 4}\), \(\mathbf{y = 1.5}\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Resuelve \(\begin{cases} x + 3y = 11 \\ 2x - y = 1 \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\begin{cases} x + 3y = 11 \\ 2x - y = 1 \end{cases}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** \(\mathbf{x = 2,\; y = 3}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 2 (Intermedio)

Resuelve \(\begin{cases} \frac{x}{2} + \frac{y}{3} = 4 \\ \frac{x}{4} - \frac{y}{6} = \frac{1}{2} \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(\begin{cases} \frac{x}{2} + \frac{y}{3} = 4 \\ \frac{x}{4} - \frac{y}{6} = \frac{1}{2} \end{cases}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento y cálculo:** Multiplicando por 6 y 12: \(3x+2y=24\), \(3x-2y=6 \implies \mathbf{x = 5,\; y = 4.5}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

¿Qué valor de \(k\) hace que el sistema \(\begin{cases} 2x - 4y = 6 \\ -x + ky = 5 \end{cases}\) NO tenga ninguna solución?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué valor de \(k\) hace que el sistema \(\begin{cases} 2x - 4y = 6 \\ -x + ky = 5 \end{cases}\) NO tenga ninguna solución? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** Si \(k = 2\), multiplicar la segunda por 2 da \(-2x + 4y = 10\); al sumar con la primera resulta \(0 = 16\) (rectas paralelas). **Respuesta: \(k = 2\).**
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un compañero resolvió \(\begin{cases} 2x + 3y = 8 \\ 2x - y = 4 \end{cases}\) restando las ecuaciones y escribió \(3y - y = 4 \implies 2y = 4\). Detecta el error de signos al restar.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Multiplicas toda la ecuación (incluido el lado derecho) al escalar para eliminar.** — *Si fallas:* Repasa el Ejemplo resuelto.
2. **Restas términos negativos con paréntesis: \(3y - (-y) = 4y\).** — *Si fallas:* Repasa Detecta el error.
3. **Compruebas \((x, y)\) en ambas ecuaciones originales.** — *Si fallas:* Repite los Problemas 1 y 2.

#### Puente a la siguiente unidad
En la **Unidad 14** aplicarás exactamente esta misma idea escalonada para resolver sistemas de **3 ecuaciones con 3 incógnitas**.
