# Módulo 19: Complejos en forma polar y fórmula de Euler

**Vienes de:** [Módulo 15: Unidad imaginaria j](/curso/matematicas-base/15) y [Módulo 18: Senoides](/curso/matematicas-base/18).

**Objetivo:** Convertirás complejos entre forma rectangular y polar cuidando el cuadrante y operarás productos, cocientes y potencias con la fórmula de Euler.

#### Marco teórico y modelo mental
Las matemáticas no son memorización de recetas mecánicas: son un sistema deductivo donde cada regla nueva (fracciones, potencias, ecuaciones, funciones) se justifica a partir de propiedades fundamentales de los números reales y relaciones geométricas. En este módulo aplicas exactamente ese principio al trabajar con **Complejos en forma polar y fórmula de Euler**.

**Ficha conceptual (las 5 preguntas clave para Complejos en forma polar y fórmula de Euler):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Propiedades fundamentales de aritmética, álgebra, funciones, logaritmos y números complejos. |
| **Para qué sirve** | Manipular expresiones y despejar incógnitas con rapidez y cero errores de signo. |
| **De dónde sale** | De los axiomas de los números reales y su extensión al plano complejo con \(j = \sqrt{-1}\). |
| **Por qué se aplica aquí** | Porque todo error en Cálculo, Circuitos o Control suele originarse en un despeje o signo básico. |
| **Cómo se comprueba** | Sustituyendo el valor numérico hallado en la ecuación original para comprobar la igualdad. |


### Tema 1: De la situación concreta a la regla · Básico · 25 min

#### Problema de apertura
Multiplicar \((3 + j4)(2 - j1)/(1 + j1)\) en forma rectangular es lento y propenso a errores. ¿Existe una forma de convertir multiplicaciones y divisiones complejas en simples sumas y restas?

#### Concepto mínimo
Al multiplicar cualquier complejo \(z = a + jb\) por \(j\) obtienes \(-b + ja\), que está exactamente girado **\(+90^\circ\)**. Con las identidades de suma de ángulos, multiplicar unitarios **suma sus ángulos**, igual que multiplicar potencias suma sus exponentes: así nace \(e^{j\theta} = \cos\theta + j\operatorname{sen}\theta\).

![Multiplicar por j gira el vector +90 grados](/content/figures/matematicas-base/m10-rotacion-j.svg)

#### Formalización y por qué funciona
\[
\boxed{\,z = a + jb = r\,e^{j\theta} = r\angle\theta, \quad r = \sqrt{a^2+b^2}, \quad z_1 z_2 = (r_1 r_2)\angle(\theta_1 + \theta_2), \quad \frac{z_1}{z_2} = \frac{r_1}{r_2}\angle(\theta_1 - \theta_2)\,}
\]
**Cuidado con el cuadrante:** si \(a < 0\), suma \(180^\circ\) al resultado de \(\arctan(b/a)\).

#### Ejemplo resuelto
Calcula \(Z = \dfrac{(12\angle 40^\circ)(5\angle -15^\circ)}{3\angle 70^\circ}\):

\[
\lvert Z\rvert = \frac{12\cdot 5}{3} = 20, \qquad \theta = 40^\circ - 15^\circ - 70^\circ = -45^\circ \implies \mathbf{Z = 20\angle -45^\circ}
\]

### Tema 2: Práctica activa, error típico y verificación · Aplicación · 35 min

#### Práctica guiada (predice antes de desplegar)
Para \(z_2 = -3 + j3\), **predice** en qué cuadrante está (¿entre \(90^\circ\) y \(180^\circ\)?) antes de usar \(\arctan(-1)\).

<details>
<summary>Comprobar predicción y desarrollo</summary>

Tiene parte real negativa y parte imaginaria positiva: **cuadrante II** (\(-45^\circ + 180^\circ = \mathbf{135^\circ}\)). Módulo \(3\sqrt{2} \approx 4.243\).

</details>

#### Práctica sola (incluye problema de esfuerzo real)
#### Problema 1 (Básico)

![Complejos en forma polar y fórmula de Euler - Problema 1](/content/figures/matematicas-base/m10-ex-complejos.svg)

Convierte \(z_1 = 4 + j3\) y \(z_2 = -3 + j3\) (figura) a forma polar.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Convierte \(z_1 = 4 + j3\) y \(z_2 = -3 + j3\) (figura) a forma polar. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento y cálculo:** \(z_1 = \mathbf{5\angle 36.87^\circ}\), \(z_2 = \mathbf{4.243\angle 135^\circ}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Problema 2 (Intermedio)

Calcula \((1 + j)^8\) pasando primero a forma polar.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \((1 + j)^8\) pasando primero a forma polar. **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento y cálculo:** \(1+j = \sqrt{2}\angle 45^\circ \implies (\sqrt{2})^8 \angle (8\cdot 45^\circ) = 16\angle 360^\circ = \mathbf{16}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Problema 3 (Esfuerzo real · Abierto)

Calcula el paralelo de impedancias \(Z_{\text{eq}} = \dfrac{Z_1 Z_2}{Z_1 + Z_2}\) para \(Z_1 = 4 + j3\) y \(Z_2 = 6 - j8\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula el paralelo de impedancias \(Z_{\text{eq}} = \dfrac{Z_1 Z_2}{Z_1 + Z_2}\) para \(Z_1 = 4 + j3\) y \(Z_2 = 6 - j8\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** \(Z_1 + Z_2 = 10 - j5 = 11.18\angle -26.57^\circ\). \(Z_1 Z_2 = (5\angle 36.87^\circ)(10\angle -53.13^\circ) = 50\angle -16.26^\circ\).
- **Paso 2 · Despeje y cálculo:** Cociente: \(\mathbf{4.472\angle 10.30^\circ = 4.4 + j0.8}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Detecta el error
Un compañero convirtió \(-4 - j4\) a polar calculando \(\arctan(-4/-4) = +45^\circ\) y escribió \(5.66\angle 45^\circ\). Explica en qué cuadrante está realmente y corrígelo.

#### Verificación autónoma (rutas de retorno)
Comprueba estos 3 criterios sin mirar tus apuntes:
1. **Corriges el ángulo sumando \(180^\circ\) cuando la parte real es negativa.** — *Si fallas:* Repasa Detecta el error y el Problema 1.
2. **Multiplicas, divides y elevas a potencias en forma polar sin pasar a rectangular.** — *Si fallas:* Repite el Ejemplo resuelto y el Problema 2.
3. **Combinas suma en rectangular con producto/cociente en polar en un mismo problema.** — *Si fallas:* Repite el Problema 3.

#### Puente a la siguiente unidad
¡Completaste las 20 unidades base! Continúa ahora con el siguiente curso: [Cálculo, módulo 0](/curso/calculo/0) (y recuerda que matrices y autovalores se conectan en [Cálculo, módulo 14](/curso/calculo/14)).
