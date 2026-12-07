# Módulo 1: Continuidad y límites notables

**Vienes de:** [Cálculo, módulo 0](/curso/calculo/0) — ya calculas límites algebraicos y laterales.
**Necesitas:** Trigonometría ([Matemáticas Base, módulo 8](/curso/matematicas-base/8)) y número \(e\) ([Matemáticas Base, módulo 7](/curso/matematicas-base/7)).
**Al terminar podrás:**
- Verificar las tres condiciones de continuidad en un punto y clasificar discontinuidades.
- Aplicar el Teorema del Valor Intermedio para garantizar existencia de raíces.
- Demostrar geométricamente \(\lim_{x\to 0} \frac{\operatorname{sen} x}{x} = 1\) y resolver límites trigonométricos (incluida la captura real).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Continuidad y límites notables**.

**Ficha conceptual (las 5 preguntas clave para Continuidad y límites notables):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Definición de continuidad y tipos de discontinuidad · Básico · 25 min

**Fundamento teórico:** La continuidad formal exige tres condiciones simultáneas en \(x=a\): (1) \(f(a)\) existe, (2) \(\lim_{x\to a} f(x)\) existe y (3) ambos coinciden. Cuando falla (1) o (3) pero el límite existe, la discontinuidad es *evitable* (un hueco rellenable). Cuando los límites laterales difieren, es de *salto*; cuando alguno tiende a \(\pm\infty\), es *esencial/infinita*.

#### Problema de apertura
Un puente de función tiene un hueco en \(x=1\): \(\frac{\operatorname{sen}(x-1)}{2x^2-7x+5}\). ¿Cómo garantizas que no hay salto y evalúas el hueco?

#### Idea intuitiva
Una función \(f\) es **continua** en \(x = a\) si su gráfica no tiene saltos, huecos ni asíntotas verticales en \(a\):

\[
\boxed{\,f(a) \text{ existe}, \qquad \lim_{x \to a} f(x) \text{ existe}, \qquad \lim_{x \to a} f(x) = f(a)\,}
\]

Si el límite existe pero difiere de \(f(a)\) (un hueco), la discontinuidad es **evitable**; si los límites laterales son distintos, es **de salto**; si tiende a \(\pm\infty\), es **infinita**.

### Tema 2: Teorema del valor intermedio · Básico · 20 min

**Fundamento teórico:** El Teorema del Valor Intermedio (TVI) garantiza que una función continua en un intervalo cerrado \([a,b]\) no puede saltar de una altura \(f(a)\) a otra \(f(b)\) sin atravesar **todos** los valores intermedios. Su aplicación más potente es el *Teorema de Bolzano*: si \(f\) es continua en \([a,b]\) y \(f(a)\cdot f(b) < 0\) (cambio de signo), existe al menos una raíz \(c\in(a,b)\) donde \(f(c)=0\).

Si \(f\) es continua en un intervalo cerrado \([a, b]\) y \(f(a)\) y \(f(b)\) tienen signos opuestos, la gráfica **tiene que cruzar** el eje \(x\) al menos una vez: existe algún \(c \in (a, b)\) con \(f(c) = 0\).

### Tema 3: El límite sen(x)/x = 1 demostrado geométricamente · Intermedio · 40 min

#### Demostración con el Teorema del Sándwich
En el círculo unitario (radio \(1\)), para \(0 < x < \frac{\pi}{2}\) radianes, comparamos el área del triángulo interior, el sector circular de ángulo \(x\) y el triángulo exterior (ver figura):

![Teorema del sándwich en el círculo unitario](/content/figures/calculo/m01-sandwich-senx.svg)

\[
\begin{aligned}
\text{Área}(\triangle\text{ int.}) &< \text{Área}(\text{sector}) < \text{Área}(\triangle\text{ ext.}) \\
\frac{1}{2}(1)\operatorname{sen} x &< \frac{1}{2}(1)^2 x < \frac{1}{2}(1)\tan x && \text{(dividimos entre } \frac{1}{2}\operatorname{sen} x > 0\text{)} \\
1 &< \frac{x}{\operatorname{sen} x} < \frac{1}{\cos x} && \text{(invertimos las desigualdades)} \\
\cos x &< \frac{\operatorname{sen} x}{x} < 1
\end{aligned}
\]

Cuando \(x \to 0\), \(\cos x \to 1\). Al quedar atrapada entre \(1\) y \(1\), la razón central tiende a \(1\) (**en radianes**):

\[
\boxed{\,\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1, \qquad \lim_{x \to 0} \frac{1 - \cos x}{x} = 0\,}
\]

(La segunda se deduce multiplicando por \(1 + \cos x\): \(\frac{1-\cos^2 x}{x(1+\cos x)} = \frac{\operatorname{sen} x}{x}\cdot\frac{\operatorname{sen} x}{1+\cos x} \to 1 \cdot 0 = 0\).)

#### Ejemplo resuelto 3.1: Límite notable — \(\lim_{x\to 1} \frac{\operatorname{sen}(x-1)}{2x^2 - 7x + 5}\)
Calcula el límite trigonométrico de la gráfica:

![Límite trigonométrico en x = 1](/content/figures/calculo/m01-limite-seno-cuadratica.svg)

**Planteamiento:** Al sustituir \(x = 1\) obtenemos \(\frac{\operatorname{sen}(0)}{2 - 7 + 5} = \frac{0}{0}\). Factorizamos el denominador para aislar \((x - 1)\) y usar \(\lim_{u\to 0}\frac{\operatorname{sen} u}{u} = 1\) con \(u = x - 1\).

**Solución paso a paso:**

\[
\begin{aligned}
2x^2 - 7x + 5 &= (x - 1)(2x - 5) && \text{(factorización del denominador)} \\
\lim_{x \to 1} \frac{\operatorname{sen}(x - 1)}{2x^2 - 7x + 5} &= \lim_{x \to 1} \left(\frac{\operatorname{sen}(x - 1)}{x - 1} \cdot \frac{1}{2x - 5}\right) \\
&= 1 \cdot \frac{1}{2(1) - 5} = \mathbf{-\frac{1}{3}} && \text{(con } u = x - 1 \to 0\text{)}
\end{aligned}
\]

**Comprobación:** Para \(x = 1.001\), \(\frac{\operatorname{sen}(0.001)}{2(1.001)^2 - 7(1.001) + 5} = \frac{0.001}{-0.002998} \approx -0.3335 \approx -\frac{1}{3}\).

### Tema 4: El límite que define a e y límites exponenciales · Intermedio · 25 min

**Fundamento teórico:** La constante \(e = \lim_{n\to\infty}(1+1/n)^n \approx 2.71828\) surge al capitalizar un crecimiento de forma continua en lugar de hacerlo en pasos discretos. En general, \(\lim_{x\to\infty}(1 + a/x)^{bx} = e^{ab}\), porque cada incremento infinitesimal aporta una tasa proporcional al valor acumulado, base de toda dinámica exponencial y de las ecuaciones diferenciales lineales.

Del estudio numérico del [Módulo 7 de Matemáticas Base](/curso/matematicas-base/7), el límite fundamental exponencial es:

\[
\boxed{\,\lim_{n \to \infty} \left(1 + \frac{1}{n}\right)^n = e, \qquad \lim_{h \to 0} (1 + h)^{1/h} = e, \qquad \lim_{x \to \infty} \left(1 + \frac{k}{x}\right)^x = e^k\,}
\]

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Halla el valor de \(k\) para que \(f(x) = \begin{cases} x^2 + 1 & x \le 2 \\ kx - 1 & x > 2 \end{cases}\) sea continua en \(x = 2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla el valor de \(k\) para que \(f(x) = \begin{cases} x^2 + 1 & x \le 2 \\ kx - 1 & x > 2 \end{cases}\) sea continua en \(x = 2\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Igualamos los límites laterales en \(x=2\): \(2^2 + 1 = 2k - 1 \implies 5 = 2k - 1 \implies \mathbf{k = 3}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\lim_{x \to 0} \dfrac{\operatorname{sen}(5x)}{3x}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 0} \dfrac{\operatorname{sen}(5x)}{3x}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Multiplicamos y dividimos por 5: \(\frac{5}{3}\lim_{x\to 0}\frac{\operatorname{sen}(5x)}{5x} = \frac{5}{3}(1) = \mathbf{\frac{5}{3}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Demuestra que la ecuación \(x^3 + x - 3 = 0\) tiene al menos una raíz real en \((1, 2)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Demuestra que la ecuación \(x^3 + x - 3 = 0\) tiene al menos una raíz real en \((1, 2)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Sea \(f(x) = x^3 + x - 3\) (continua por ser polinomio). \(f(1) = -1 < 0\) y \(f(2) = 7 > 0\). Por el TVI existe \(c \in (1, 2)\) tal que \(f(c) = 0\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\lim_{x \to 0} \dfrac{\tan(4x)}{\operatorname{sen}(2x)}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 0} \dfrac{\tan(4x)}{\operatorname{sen}(2x)}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\lim_{x \to 0} \frac{\operatorname{sen}(4x)}{4x} \cdot \frac{2x}{\operatorname{sen}(2x)} \cdot \frac{4}{2\cos(4x)} = 1 \cdot 1 \cdot \frac{4}{2(1)} = \mathbf{2}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Calcula \(\lim_{x \to 0} \dfrac{1 - \cos(2x)}{x^2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to 0} \dfrac{1 - \cos(2x)}{x^2}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Usando \(1 - \cos(2x) = 2\operatorname{sen}^2 x\):
\[\lim_{x \to 0} 2\left(\frac{\operatorname{sen} x}{x}\right)^2 = 2(1)^2 = \mathbf{2}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\lim_{x \to \infty} \left(1 + \dfrac{3}{x}\right)^{2x}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\lim_{x \to \infty} \left(1 + \dfrac{3}{x}\right)^{2x}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\left[\lim_{x\to\infty}\left(1 + \frac{3}{x}\right)^x\right]^2 = (e^3)^2 = \mathbf{e^6}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Calcula \(\lim_{x \to \pi/2} \dfrac{\cos x}{x - \pi/2}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Calcula \(\lim_{x \to \pi/2} \dfrac{\cos x}{x - \pi/2}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Hacemos \(u = x - \pi/2 \to 0\), luego \(\cos(u + \pi/2) = -\operatorname{sen} u\):
\[\lim_{u \to 0} \frac{-\operatorname{sen} u}{u} = \mathbf{-1}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Halla \(a\) y \(b\) para que \(f(x) = \begin{cases} 2 & x \le -1 \\ ax + b & -1 < x < 3 \\ -2 & x \ge 3 \end{cases}\) sea continua en todo \(\mathbb{R}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Halla \(a\) y \(b\) para que \(f(x) = \begin{cases} 2 & x \le -1 \\ ax + b & -1 < x < 3 \\ -2 & x \ge 3 \end{cases}\) sea continua en todo \(\mathbb{R}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** En \(x=-1\): \(-a + b = 2\). En \(x=3\): \(3a + b = -2\). Restando: \(4a = -4 \implies \mathbf{a = -1}\), y \(\mathbf{b = 1}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice \(\lim_{x\to 0}\frac{\operatorname{sen}(4x)}{2x}\) antes de operar.

<details>
<summary>Comprobar predicción</summary>

\(2\cdot\frac{\operatorname{sen}(4x)}{4x} \to \mathbf{2}\).

</details>

#### Detecta el error
Un alumno escribió \(\lim_{x\to 0}\frac{\operatorname{sen} x}{x} = 1\) usando \(x\) en **grados**. ¿Por qué falla? (En grados da \(\pi/180\)).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 0](/curso/calculo/0).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 2](/curso/calculo/2).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\lim_{x\to 0}\frac{\operatorname{sen} x}{x} = 1\) | Límite trigonométrico fundamental | Tema 3 |
| \(\lim_{x\to\infty}(1 + k/x)^x = e^k\) | Límite exponencial fundamental | Tema 4 |

## Bibliografía
- Stewart, J. *Cálculo de una variable*, Cengage, Cap. 2.5 y 3.3.