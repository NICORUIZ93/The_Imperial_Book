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

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** \(\mathbf{x = 2,\; y = 3}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 2 (Intermedio)

Resuelve \(\begin{cases} \frac{x}{2} + \frac{y}{3} = 4 \\ \frac{x}{4} - \frac{y}{6} = \frac{1}{2} \end{cases}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** Multiplicando por 6 y 12: \(3x+2y=24\), \(3x-2y=6 \implies \mathbf{x = 5,\; y = 4.5}\).
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

¿Qué valor de \(k\) hace que el sistema \(\begin{cases} 2x - 4y = 6 \\ -x + ky = 5 \end{cases}\) NO tenga ninguna solución?

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Propiedades algebraicas de números reales, exponentes, radicales o complejos.
- **Desarrollo paso a paso:** Si \(k = 2\), multiplicar la segunda por 2 da \(-2x + 4y = 10\); al sumar con la primera resulta \(0 = 16\) (rectas paralelas). **Respuesta: \(k = 2\).**
- **Comprobación:** Sustituye la solución obtenida en la expresión inicial para comprobar la igualdad.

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
