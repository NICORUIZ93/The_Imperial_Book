# Módulo 11: Funciones de varias variables y derivadas parciales

**Vienes de:** [Cálculo, módulo 10](/curso/calculo/10) — ya dominas derivación, integración y series en una variable.
**Necesitas:** Reglas de derivación ([Módulo 3](/curso/calculo/3)) y linealización ([Módulo 4](/curso/calculo/4)).
**Al terminar podrás:**
- Calcular derivadas parciales \(\frac{\partial f}{\partial x}\) y \(\frac{\partial f}{\partial y}\) manteniendo constantes las demás variables.
- Aplicar la regla de la cadena multivariable y el diferencial total.
- Linealizar funciones no lineales de dos o más variables \(f(x, u)\) alrededor de un punto de operación (directamente como en Ogata, cap. 2).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **Funciones de varias variables y derivadas parciales**.

**Ficha conceptual (las 5 preguntas clave para Funciones de varias variables y derivadas parciales):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Funciones de dos variables y derivadas parciales · Básico · 30 min

**Fundamento teórico:** En funciones de varias variables \(z = f(x,y)\), una derivada parcial \(\partial f/\partial x\) congela todas las demás variables (tratando a \(y\) como constante) para medir la pendiente de la superficie en la dirección exclusiva del eje \(x\). El vector gradiente \(\nabla f = (\partial f/\partial x, \partial f/\partial y)\) apunta en la dirección de máximo crecimiento de la superficie.

#### Problema de apertura
El flujo por una válvula depende de dos variables: \(q(h, u) = K u\sqrt{h}\). ¿Cómo obtienes un modelo lineal para Ogata alrededor de \((h_0, u_0)\)?

#### Idea intuitiva
Si la altura de un terreno depende de la longitud \(x\) y la latitud \(y\), \(z = f(x, y)\), podemos preguntar: *¿qué pendiente hay si camino solo hacia el este (manteniendo \(y\) fija)?* Esa pendiente es la **derivada parcial** respecto a \(x\), denotada \(\frac{\partial f}{\partial x}\): simplemente derivas respecto a \(x\) tratando a \(y\) como una constante cualquiera.

### Tema 2: Regla de la cadena multivariable y diferencial total · Intermedio · 25 min

**Fundamento teórico:** Si \(z = f(x,y)\) depende de variables que a su vez cambian con el tiempo \(x(t), y(t)\), la variación total combina la contribución de cada canal: \(\frac{dz}{dt} = \frac{\partial f}{\partial x}\frac{dx}{dt} + \frac{\partial f}{\partial y}\frac{dy}{dt}\). En forma infinitesimal, el diferencial total \(dz = f_x\,dx + f_y\,dy\) linealiza cualquier función suave de varias variables.

Si \(z = f(x, y)\) cambia ligeramente en \(\Delta x\) y \(\Delta y\), el cambio total \(\Delta z\) se suma linealmente en primer orden:

\[
\boxed{\,dz = \frac{\partial f}{\partial x}\,dx + \frac{\partial f}{\partial y}\,dy\,}
\]

### Tema 3: Linealización de funciones de varias variables (puente a Ogata) · Intermedio · 35 min

#### De dónde sale la linealización en sistemas no lineales
Alrededor de un punto de equilibrio \((x_0, u_0)\), usando el primer orden del desarrollo de Taylor en varias variables definimos las variables incrementales \(\Delta x = x - x_0\), \(\Delta u = u - u_0\):

\[
\boxed{\,f(x, u) \approx f(x_0, u_0) + \left.\frac{\partial f}{\partial x}\right|_{(x_0, u_0)} (x - x_0) + \left.\frac{\partial f}{\partial u}\right|_{(x_0, u_0)} (u - u_0)\,}
\]

#### Ejemplo resuelto 3.1: Válvula de drenaje en un tanque (flujo \(q = c\sqrt{h}\))
Un tanque tiene flujo de salida \(q(h, u) = K\,u\sqrt{h}\), donde \(h\) es el nivel y \(u\) es la apertura de la válvula. Linealiza \(q\) alrededor de \((h_0, u_0) = (4\,\text{m}, 0.5)\) con \(K = 2\).

**Solución paso a paso:**
1. En el equilibrio: \(q_0 = 2(0.5)\sqrt{4} = 2\).
2. Derivadas parciales evaluadas en \((4, 0.5)\):

\[
\begin{aligned}
\frac{\partial q}{\partial h} &= K u \cdot \frac{1}{2\sqrt{h}} \implies \left.\frac{\partial q}{\partial h}\right|_0 = 2(0.5)\frac{1}{2(2)} = 0.25 \\
\frac{\partial q}{\partial u} &= K\sqrt{h} \implies \left.\frac{\partial q}{\partial u}\right|_0 = 2\sqrt{4} = 4
\end{aligned}
\]

3. Modelo lineal incremental (\(\Delta q = q - q_0\)):

\[
\mathbf{\Delta q \approx 0.25\,\Delta h + 4\,\Delta u}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Para \(f(x, y) = 3x^2 y - 2y^3 + 5x\), calcula \(\frac{\partial f}{\partial x}\) y \(\frac{\partial f}{\partial y}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(f(x, y) = 3x^2 y - 2y^3 + 5x\), **TE PIDEN:** calcula \(\frac{\partial f}{\partial x}\) y \(\frac{\partial f}{\partial y}\).
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\frac{\partial f}{\partial x} = \mathbf{6xy + 5}, \qquad \frac{\partial f}{\partial y} = \mathbf{3x^2 - 6y^2}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Halla las dos derivadas parciales de \(g(x, t) = e^{-2t}\operatorname{sen}(3x)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla las dos derivadas parciales de \(g(x, t) = e^{-2t}\operatorname{sen}(3x)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\frac{\partial g}{\partial x} = \mathbf{3e^{-2t}\cos(3x)}, \qquad \frac{\partial g}{\partial t} = \mathbf{-2e^{-2t}\operatorname{sen}(3x)}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(dz\) para \(z = x^2 y + 3y\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(dz\) para \(z = x^2 y + 3y\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[dz = \mathbf{(2xy)\,dx + (x^2 + 3)\,dy}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

La potencia es \(P(V, R) = \frac{V^2}{R}\). Si \(V = 10\,\text{V}\) (error \(\pm 0.1\,\text{V}\)) y \(R = 5\,\Omega\) (error \(\pm 0.1\,\Omega\)), estima el error máximo \(\Delta P\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** La potencia es \(P(V, R) = \frac{V^2}{R}\). Si \(V = 10\,\text{V}\) (error \(\pm 0.1\,\text{V}\)) y \(R = 5\,\Omega\) (error \(\pm 0.1\,\Omega\)), estima el error máximo 
- **Regla aplicada y por qué:** Definición de límite, regla de derivación/integración o EDO verificando hipótesis.
- **Desarrollo paso a paso:** \(\frac{\partial P}{\partial V} = \frac{2V}{R} = 4\); \(\frac{\partial P}{\partial R} = -\frac{V^2}{R^2} = -4\). En el peor caso los errores se suman en valor absoluto:
\[\Delta P_{\max} \approx \lvert 4\rvert(0.1) + \lvert -4\rvert(0.1) = \mathbf{0.8\,\text{W}}\]
- **Comprobación:** Deriva el resultado (en integrales) o sustitúyelo en la EDO original.

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Si \(z = x^2 + y^2\) con \(x = \cos t\) e \(y = \operatorname{sen} t\), halla \(\frac{dz}{dt}\) por regla de la cadena.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si \(z = x^2 + y^2\) con \(x = \cos t\) e \(y = \operatorname{sen} t\), **TE PIDEN:** halla \(\frac{dz}{dt}\) por regla de la cadena.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\frac{dz}{dt} = 2x(-\operatorname{sen} t) + 2y(\cos t) = -2\cos t\operatorname{sen} t + 2\operatorname{sen} t\cos t = \mathbf{0}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Linealiza \(f(x, u) = x^2 u\) alrededor de \((x_0, u_0) = (2, 3)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Linealiza \(f(x, u) = x^2 u\) alrededor de \((x_0, u_0) = (2, 3)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(f_0 = 12\), \(f_x(2,3) = 2xu = 12\), \(f_u(2,3) = x^2 = 4\).
**Respuesta:** \(\mathbf{f(x, u) \approx 12 + 12(x - 2) + 4(u - 3)}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Verifica que \(\frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x}\) para \(f(x, y) = x e^{xy}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Verifica que \(\frac{\partial^2 f}{\partial x \partial y} = \frac{\partial^2 f}{\partial y \partial x}\) para \(f(x, y) = x e^{xy}\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\(f_x = e^{xy} + xy e^{xy}\), derivando en \(y\): \(f_{xy} = 2x e^{xy} + x^2 y e^{xy}\).
\(f_y = x^2 e^{xy}\), derivando en \(x\): \(f_{yx} = 2x e^{xy} + x^2 y e^{xy}\) (idénticas).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

En levitación magnética, la fuerza es \(F(i, x) = K\dfrac{i^2}{x^2}\). Obtén \(\Delta F\) alrededor de \((i_0, x_0)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** En levitación magnética, la fuerza es \(F(i, x) = K\dfrac{i^2}{x^2}\). Obtén \(\Delta F\) alrededor de \((i_0, x_0)\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[\left.\frac{\partial F}{\partial i}\right|_0 = \frac{2Ki_0}{x_0^2}, \qquad \left.\frac{\partial F}{\partial x}\right|_0 = -\frac{2Ki_0^2}{x_0^3} \implies \mathbf{\Delta F \approx \frac{2Ki_0}{x_0^2}\Delta i - \frac{2Ki_0^2}{x_0^3}\Delta x}\]
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué pasa con \(\frac{\partial q}{\partial h}\) si tratas \(u\) como constante.

<details>
<summary>Comprobar predicción</summary>

\(\frac{K u}{2\sqrt{h}}\).

</details>

#### Detecta el error
Un alumno derivó \(f(x, y) = x^2 y\) respecto a \(x\) escribiendo \(2x + x^2\). ¿Qué regla de derivadas parciales violó?

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 10](/curso/calculo/10).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 12](/curso/calculo/12).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\Delta f \approx f_x(x_0,u_0)\Delta x + f_u(x_0,u_0)\Delta u\) | Linealización multivariable | Tema 3 |

## Bibliografía
- Stewart, J. *Cálculo de varias variables*, Cengage, Cap. 14.
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.7.