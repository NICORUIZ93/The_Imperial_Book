# Módulo 14: Completar el cuadrado y fórmula general cuadrática

**Vienes de:** [Módulo 8: Productos notables](/curso/matematicas-base/8) y [Módulo 10: Ecuación lineal](/curso/matematicas-base/10).

**Objetivo:** Deducirás la fórmula general cuadrática completando el cuadrado y resolverás cualquier ecuación de segundo grado con raíces reales.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Completar el cuadrado y fórmula general cuadrática**.

**Ficha conceptual (las 5 preguntas clave para Completar el cuadrado y fórmula general cuadrática):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
¿Cómo encuentras las soluciones exactas de \(x^2 + 6x - 3 = 0\) si ningún par de enteros suma \(6\) y multiplica \(-3\)?

#### Concepto mínimo
Mira el cuadrado de área \(x^2\) pegado a dos rectángulos de área \(\frac{b}{2}x\): para completar un cuadrado perfecto de lado \(x + \frac{b}{2}\) falta exactamente el cuadradito de la esquina \(\left(\frac{b}{2}\right)^2\).

![Completar el cuadrado: falta (b/2)² en la esquina](/content/figures/matematicas-base/m05-completar-cuadrado.svg)

#### Formalización y por qué funciona
Completando el cuadrado sobre \(ax^2 + bx + c = 0\) (\(a \neq 0\)):

\[
\begin{aligned}
x^2 + \frac{b}{a}x + \frac{c}{a} &= 0 \implies \left(x + \frac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2} \implies \boxed{\,x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}\,}
\end{aligned}
\]

#### Ejemplo resuelto
Resuelve \(2x^2 - 4x - 3 = 0\):

\[
x = \frac{4 \pm \sqrt{16 - 4(2)(-3)}}{4} = \frac{4 \pm \sqrt{40}}{4} = \mathbf{1 \pm \frac{\sqrt{10}}{2}}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Sin resolver, **predice** cuántas raíces reales tiene \(3s^2 - 6s + 3 = 0\) mirando solo \(\Delta = b^2 - 4ac\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

\(\Delta = (-6)^2 - 4(3)(3) = 36 - 36 = 0\): **una raíz real repetida** (\(s = 1\)).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

Resuelve \(x^2 + 6x - 7 = 0\) completando el cuadrado.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(x^2 + 6x - 7 = 0\) completando el cuadrado. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La manipulación algebraica y trigonométrica exige respetar la prioridad de operaciones, las leyes de exponentes/logaritmos y las identidades en el círculo unitario (\(\operatorname{sen}^2\theta + \cos^2\theta = 1\)), cuidando el cuadrante al pasar a forma polar.
- **Paso 1 · Planteamiento y cálculo:** \((x+3)^2 = 16 \implies \mathbf{x = 1,\; x = -7}\).
- **Comprobación:** Sustituye el valor obtenido en la expresión o ecuación original para confirmar la igualdad numérica.

</details>

#### Problema 2 (Intermedio)

Resuelve \(s^4 - 5s^2 + 4 = 0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Resuelve \(s^4 - 5s^2 + 4 = 0\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** Se identifican las variables conocidas y la incógnita del problema en matematicas base, aplicando la ley física o relación matemática deducida en el módulo en unidades consistentes del SI.
- **Paso 1 · Planteamiento y cálculo:** Cambio \(u = s^2\): \((u-1)(u-4)=0 \implies \mathbf{s \in \{-2, -1, 1, 2\}}\).
- **Comprobación:** Sustituye el resultado obtenido en la relación original, verifica las unidades y confirma el sentido físico de la magnitud.

</details>

#### Problema 3 (Esfuerzo real · Abierto)

¿Para qué valor positivo de \(K\) la ecuación \(s^2 + 6s + (K + 4) = 0\) tiene exactamente una raíz real repetida?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Para qué valor positivo de \(K\) la ecuación \(s^2 + 6s + (K + 4) = 0\) tiene exactamente una raíz real repetida? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La conversión electromecánica enlaza el circuito eléctrico del estator/rotor con el flujo magnético (Ley de Faraday) y el par mecánico. En máquinas de inducción, el deslizamiento \(s = (n_s - n)/n_s\) gobierna la frecuencia rotórica y el par desarrollado.
- **Paso 1 · Planteamiento y cálculo:** Exigimos \(\Delta = 36 - 4(K + 4) = 0 \implies 4K = 20 \implies \mathbf{K = 5}\).
- **Comprobación:** Comprueba que el deslizamiento esté en \(s \in (0, 1)\) como motor, la relación de transformación y eficiencia \(\eta \le 100\%\).

</details>

#### Detecta el error
Un compañero escribió para \(x^2 - 5x + 6 = 0\) la fórmula \(x = \frac{-5 \pm \sqrt{25 - 24}}{2}\). Detecta el error de signo en \(-b\).

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Deduces la fórmula general completando el cuadrado sin mirarla.** — *Si fallas:* Revisa la Formalización y la figura.
2. **Calculas \(\Delta = b^2 - 4ac\) cuidando signos cuando \(c < 0\).** — *Si fallas:* Repite el Ejemplo resuelto.
3. **Respetas el signo \(-b\) al inicio de la fórmula.** — *Si fallas:* Revisa Detecta el error.

#### Puente a la siguiente unidad
¿Y qué ocurre cuando \(\Delta = b^2 - 4ac < 0\)? En la **Unidad 16** abrirás la puerta a los números complejos.
