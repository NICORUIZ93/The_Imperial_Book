# Módulo 0: Límites: la idea de acercarse

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** `matematicas-base` (especialmente álgebra, exponenciales, logaritmos y trigonometría).
> - **Resultado verificable:** Calcular límites, derivadas, integrales, series de Taylor, derivadas parciales y resolver EDOs lineales de 1.º y 2.º orden.
> - **Qué NO cubre (Fuente Única de Verdad):** No re-enseña complejos (`matematicas-base`), álgebra lineal matricial (`algebra-lineal`) ni Transformada de Laplace (`senales-sistemas`).

**Vienes de:** [Matemáticas Base, módulo 14](/curso/matematicas-base/14) — ya dominas álgebra, factorización, funciones y trigonometría.
**Necesitas:** Factorización ([Matemáticas Base, módulo 2](/curso/matematicas-base/2)) y gráficas ([Matemáticas Base, módulo 6](/curso/matematicas-base/6)).
**Al terminar podrás:**
- Explicar qué significa \(\lim_{x \to a} f(x) = L\) aunque \(f(a)\) no exista.
- Evaluar límites laterales y detectar cuándo un límite no existe.
- Resolver indeterminaciones \(0/0\) mediante factorización y racionalización.
- Calcular límites al infinito y determinar asíntotas horizontales.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Límites: la idea de acercarse**.

**Ficha conceptual (las 5 preguntas clave para Límites: la idea de acercarse):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Del problema de la velocidad instantánea al límite · Básico · 25 min

#### Problema de apertura
¿Cómo calculas la velocidad exacta en un instante \(t = 2\) si \(s(t) = t^2\) y al dividir \(\Delta s / \Delta t\) con \(\Delta t = 0\) te da \(0/0\)?

#### Idea intuitiva
Si un vehículo recorre una distancia \(s(t) = t^2\) metros en \(t\) segundos, su velocidad promedio entre \(t = 2\) y \(t = 2 + h\) es \(\frac{(2+h)^2 - 4}{h} = \frac{4h + h^2}{h} = 4 + h\). Para hallar la **velocidad instantánea** en \(t = 2\), no podemos sustituir \(h = 0\) directamente porque aparece \(0/0\); en cambio, observamos a qué valor se acerca \(4 + h\) cuando \(h\) se aproxima tanto como queramos a \(0\) sin ser cero: se acerca a **\(4\,\text{m/s}\)**. Ese valor al que tiende la salida se llama **límite**.

![Límite en x = 2 aunque exista un hueco](/content/figures/calculo/m00-limite-hueco.svg)

### Tema 2: Límites por tabla y por gráfica; límites laterales · Básico · 30 min

**Fundamento teórico:** El límite \(\lim_{x\to a} f(x) = L\) describe el valor al que se acerca la *salida* \(f(x)\) cuando la *entrada* \(x\) se aproxima a \(a\) desde ambos lados, sin importar si \(f(a)\) está definida o vale algo distinto. Para que el límite bilateral exista, deben existir y coincidir el límite por la izquierda (\(x\to a^-\)) y el límite por la derecha (\(x\to a^+\)). Si ambos existen pero son diferentes, hay un salto y el límite no existe.

#### Idea intuitiva
Nos podemos acercar a \(x = a\) por la izquierda (\(x \to a^-\), valores menores que \(a\)) o por la derecha (\(x \to a^+\), valores mayores que \(a\)). El límite bilateral existe si y solo si ambos límites laterales existen y son iguales:

\[
\boxed{\,\lim_{x \to a} f(x) = L \iff \lim_{x \to a^-} f(x) = L \;\text{ y }\; \lim_{x \to a^+} f(x) = L\,}
\]

### Tema 3: Leyes de los límites y cálculo algebraico (indeterminación 0/0) · Intermedio · 40 min

#### Idea intuitiva
El límite respeta sumas, productos y cocientes (si el denominador no tiende a cero). Cuando al sustituir \(x = a\) obtenemos \(\frac{0}{0}\), significa que numerador y denominador comparten el factor \((x - a)\) y se anulan en \(a\); para eliminarlo, **factorizamos** o **racionalizamos** (multiplicando por el conjugado).

#### Ejemplo resuelto 3.1: Indeterminación \(0/0\) con raíz cuadrada
Calcula \(L = \lim_{x \to 4} \dfrac{\sqrt{x} - 2}{x - 4}\).

**Planteamiento:** Al evaluar \(x = 4\) resulta \(0/0\). Multiplicamos numerador y denominador por el conjugado \(\sqrt{x} + 2\) aprovechando \((a-b)(a+b) = a^2 - b^2\).

**Solución paso a paso:**

\[
\begin{aligned}
L &= \lim_{x \to 4} \frac{(\sqrt{x} - 2)(\sqrt{x} + 2)}{(x - 4)(\sqrt{x} + 2)} \\
  &= \lim_{x \to 4} \frac{x - 4}{(x - 4)(\sqrt{x} + 2)} && \text{(cancelamos } x - 4 \text{ porque } x \neq 4\text{)} \\
  &= \lim_{x \to 4} \frac{1}{\sqrt{x} + 2} = \frac{1}{\sqrt{4} + 2} = \mathbf{\frac{1}{4}}
\end{aligned}
\]

**Comprobación:** Con \(x = 4.001\), \(\frac{\sqrt{4.001}-2}{0.001} \approx 0.24998 \approx 0.25\).

### Tema 4: Límites al infinito y asíntotas · Intermedio · 30 min

**Fundamento teórico:** Un límite al infinito \(\lim_{x\to\pm\infty} f(x) = L\) responde qué altura estabiliza la gráfica cuando te alejas indefinidamente en el eje horizontal. En funciones racionales \(P(x)/Q(x)\), el término de mayor grado domina el crecimiento cuando \(|x|\) es enorme; por eso dividir numerador y denominador entre la mayor potencia de \(x\) del denominador convierte los términos menores en \(c/x^k \to 0\), revelando asíntotas horizontales u oblicuas.

#### Idea intuitiva
Cuando \(x \to \infty\), cualquier fracción del tipo \(\frac{c}{x^k}\) (con \(k > 0\)) tiende a \(0\). Dividiendo numerador y denominador entre la mayor potencia de \(x\) del denominador, se evalúa cualquier cociente de polinomios al instante.

#### Ejemplo resuelto 4.1: Asíntota horizontal
Calcula \(\lim_{x \to \infty} \dfrac{3x^2 - 5x + 1}{2x^2 + 7}\).

\[
\begin{aligned}
\lim_{x \to \infty} \frac{3 - \frac{5}{x} + \frac{1}{x^2}}{2 + \frac{7}{x^2}} &= \frac{3 - 0 + 0}{2 + 0} = \mathbf{\frac{3}{2}}
\end{aligned}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\lim_{x \to 3} (2x^2 - 4x + 5)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 3} (2x^2 - 4x + 5)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Es un polinomio continuo: sustituimos directamente \(2(9) - 4(3) + 5 = \mathbf{11}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\lim_{x \to -2} \dfrac{x^2 - 4}{x^2 + 5x + 6}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to -2} \dfrac{x^2 - 4}{x^2 + 5x + 6}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\lim_{x \to -2} \frac{(x-2)(x+2)}{(x+2)(x+3)} = \lim_{x \to -2} \frac{x-2}{x+3} = \frac{-4}{1} = \mathbf{-4}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Para \(f(x) = \dfrac{\lvert x - 3\rvert}{x - 3}\), calcula \(\lim_{x \to 3^-} f(x)\), \(\lim_{x \to 3^+} f(x)\) y di si existe el límite bilateral.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** Para \(f(x) = \dfrac{\lvert x - 3\rvert}{x - 3}\), calcula \(\lim_{x \to 3^-} f(x)\), \(\lim_{x \to 3^+} f(x)\) y di si existe el límite bilateral.
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** Para \(x < 3\), \(\lvert x-3\rvert = -(x-3)\) \(\implies\) límite izquierdo \(\mathbf{-1}\). Para \(x > 3\), límite derecho \(\mathbf{+1}\). Como \(-1 \neq 1\), **el límite bilateral no existe**.
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\lim_{h \to 0} \dfrac{\sqrt{9 + h} - 3}{h}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{h \to 0} \dfrac{\sqrt{9 + h} - 3}{h}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Multiplicamos por \(\sqrt{9+h} + 3\):
\[\lim_{h \to 0} \frac{(9 + h) - 9}{h(\sqrt{9+h} + 3)} = \lim_{h \to 0} \frac{1}{\sqrt{9+h} + 3} = \mathbf{\frac{1}{6}}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Calcula \(\lim_{t \to \infty} \dfrac{5t^3 + 2t}{4t^3 - t^2 + 9}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{t \to \infty} \dfrac{5t^3 + 2t}{4t^3 - t^2 + 9}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Dividiendo entre \(t^3\): \(\frac{5 + 0}{4 - 0 + 0} = \mathbf{\frac{5}{4}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\lim_{x \to 2} \dfrac{\frac{1}{x} - \frac{1}{2}}{x - 2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 2} \dfrac{\frac{1}{x} - \frac{1}{2}}{x - 2}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\lim_{x \to 2} \frac{\frac{2 - x}{2x}}{x - 2} = \lim_{x \to 2} \frac{-(x-2)}{2x(x-2)} = \lim_{x \to 2} \frac{-1}{2x} = \mathbf{-\frac{1}{4}}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Calcula \(\lim_{x \to \infty} \dfrac{4x - 1}{\sqrt{9x^2 + 5}}\)

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula \(\lim_{x \to \infty} \dfrac{4x - 1}{\sqrt{9x^2 + 5}}\)
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Para \(x > 0\), \(\sqrt{x^2} = x\). Dividiendo entre \(x\): \(\lim_{x\to\infty} \frac{4 - 1/x}{\sqrt{9 + 5/x^2}} = \mathbf{\frac{4}{3}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Calcula \(\lim_{s \to 1} \dfrac{s^3 - 1}{s^2 - 1}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula \(\lim_{s \to 1} \dfrac{s^3 - 1}{s^2 - 1}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Usando \(s^3 - 1 = (s-1)(s^2+s+1)\):
\[\lim_{s \to 1} \frac{(s-1)(s^2+s+1)}{(s-1)(s+1)} = \frac{1+1+1}{1+1} = \mathbf{\frac{3}{2}}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice a qué valor se acerca \(\frac{(2+h)^2 - 4}{h}\) cuando \(h = 0.01\) y \(h = 0.001\).

<details>
<summary>Comprobar predicción</summary>

\(4 + h \to \mathbf{4}\).

</details>

#### Detecta el error
Un compañero evaluó \(\lim_{x\to 2}\frac{x^2-4}{x-2}\) sustituyendo \(x=2\) y dijo «da \(0/0 = 1\)». Explica por qué \(0/0\) es indeterminado y factoriza.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa el inicio de esta unidad.
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 1](/curso/calculo/1).

## Resumen de fórmulas

| Regla | Significado | Dónde se dedujo |
|---|---|---|
| \(\lim_{x\to a} f(x) = L\) | Existencia vía límites laterales iguales | Tema 2 |
| \(\lim_{x\to \infty} \frac{c}{x^k} = 0\) | Base de límites al infinito (\(k>0\)) | Tema 4 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 2.