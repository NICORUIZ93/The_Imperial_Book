# Módulo 5: La integral indefinida (antiderivada)

**Vienes de:** [Cálculo, módulo 4](/curso/calculo/4) — ya dominas la derivación y sus aplicaciones.
**Necesitas:** Reglas de derivación ([Módulo 3](/curso/calculo/3)).
**Al terminar podrás:**
- Encontrar antiderivadas (primitivas) como operación inversa de la derivada.
- Justificar cada fórmula de la tabla básica de integrales derivando el resultado.
- Resolver problemas con condiciones iniciales en cinemática y circuitos (\(v_C = \frac{1}{C}\int i\,dt\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
El cálculo unifica dos preguntas geométricas y físicas: cómo medir la **tasa de cambio instantánea** (derivada: pendiente de la tangente) y cómo reconstruir la **acumulación total** a partir de tasas variables (integral: área neta), conectadas por el Teorema Fundamental del Cálculo y extendidas a ecuaciones diferenciales. En este módulo aplicas exactamente ese principio al trabajar con **La integral indefinida (antiderivada)**.

**Ficha conceptual (las 5 preguntas clave para La integral indefinida (antiderivada)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Estudio formal del cambio instantáneo (derivadas), acumulación (integrales) y ecuaciones diferenciales. |
| **Para qué sirve** | Modelar movimiento, crecimiento, optimización y dinámica de sistemas físicos. |
| **De dónde sale** | De pasar al límite cocientes incrementales (\(\Delta y/\Delta x\)) y sumas infinitas de rectángulos (Riemann). |
| **Por qué se aplica aquí** | Porque toda ley física continua en ingeniería se formula como derivada o ecuación diferencial. |
| **Cómo se comprueba** | Derivando el resultado de una integral o sustituyendo la solución hallada de vuelta en la EDO. |


### Tema 1: Antiderivada como operación inversa de la derivada · Básico · 25 min

**Fundamento teórico:** Si derivar responde «¿cuál es la tasa de cambio de esta función?», antiderivar responde el problema inverso: «conocida la velocidad o tasa \(f(x)\), ¿qué función \(F(x)\) la produjo?». Como la derivada de cualquier constante \(C\) es cero, existen infinitas antiderivadas paralelas verticalmente \(F(x)+C\), llamadas integral indefinida.

#### Problema de apertura
Conoces la corriente \(i(t)\) que entra a un capacitor y su voltaje inicial \(v_C(0) = 3\,\text{V}\). ¿Cómo reconstruyes \(v_C(t)\) en cualquier instante?

Una función \(F(x)\) es una **antiderivada** de \(f(x)\) si \(F'(x) = f(x)\). Como la derivada de cualquier constante \(C\) es cero, todas las antiderivadas difieren en una constante arbitraria \(+ C\):

\[
\boxed{\,\int f(x)\,dx = F(x) + C \iff F'(x) = f(x)\,}
\]

### Tema 2: Tabla de integrales básicas deducida de la tabla de derivadas · Básico · 35 min

Cada regla se justifica derivando el lado derecho:

| Integral | Resultado | Justificación (derivando) |
|---|---|---|
| \(\int x^n\,dx\) (\(n \neq -1\)) | \(\dfrac{x^{n+1}}{n+1} + C\) | \(\frac{d}{dx}\left(\frac{x^{n+1}}{n+1}\right) = x^n\) |
| \(\int \dfrac{1}{x}\,dx\) | \(\ln\lvert x\rvert + C\) | \(\frac{d}{dx}(\ln\lvert x\rvert) = \frac{1}{x}\) |
| \(\int e^{kx}\,dx\) | \(\dfrac{1}{k}e^{kx} + C\) | \(\frac{d}{dx}(\frac{1}{k}e^{kx}) = e^{kx}\) |
| \(\int \operatorname{sen}(kx)\,dx\) | \(-\dfrac{1}{k}\cos(kx) + C\) | \(\frac{d}{dx}(-\frac{1}{k}\cos kx) = \operatorname{sen} kx\) |
| \(\int \cos(kx)\,dx\) | \(\dfrac{1}{k}\operatorname{sen}(kx) + C\) | \(\frac{d}{dx}(\frac{1}{k}\operatorname{sen} kx) = \cos kx\) |

#### Ejemplo resuelto 2.1: Granville pág. 239, problema 59
Calcula la integral indefinida siguiente:

![Integrando y antiderivada (Granville #59)](/content/figures/calculo/m05-integral-granville.svg)

**Planteamiento:** Separamos \(\sqrt{5x} = \sqrt{5}\,x^{1/2}\) y \(\frac{1}{\sqrt{5x}} = \frac{1}{\sqrt{5}}\,x^{-1/2}\) para aplicar directamente la regla de la potencia \(\int x^n\,dx = \frac{x^{n+1}}{n+1} + C\).

**Solución paso a paso:**

\[
\begin{aligned}
\int \left(\frac{\sqrt{5x}}{5} + \frac{5}{\sqrt{5x}}\right) dx &= \frac{\sqrt{5}}{5} \int x^{1/2}\,dx + \frac{5}{\sqrt{5}} \int x^{-1/2}\,dx \\
&= \frac{\sqrt{5}}{5} \cdot \frac{x^{3/2}}{3/2} + \sqrt{5} \cdot \frac{x^{1/2}}{1/2} + C && \text{(regla de la potencia)} \\
&= \mathbf{\frac{2\sqrt{5}}{15}\,x^{3/2} + 2\sqrt{5}\,\sqrt{x} + C}
\end{aligned}
\]

**Comprobación:** Derivando: \(\frac{2\sqrt{5}}{15}\cdot\frac{3}{2} x^{1/2} + 2\sqrt{5}\cdot\frac{1}{2}x^{-1/2} = \frac{\sqrt{5x}}{5} + \frac{5}{\sqrt{5x}}\). Verificación exacta.

### Tema 3: Condiciones iniciales: de la aceleración a la posición, de i(t) a q(t) · Intermedio · 30 min

**Fundamento teórico:** La familia \(F(x)+C\) describe infinitas trayectorias posibles con la misma dinámica; para seleccionar la única trayectoria física real necesitas una **condición inicial** (como posición inicial \(x(0)\) o carga inicial \(q(0)\) en un condensador). Al integrar la corriente \(i(t)\) desde \(t_0\) hasta \(t\), obtienes \(q(t) = q(t_0) + \int_{t_0}^t i(\tau)\,d\tau\).

#### Ejemplo resuelto 3.1: Voltaje en un capacitor a partir de la corriente
Un capacitor de \(C = 2\,\text{mF}\) tiene voltaje inicial \(v_C(0) = 3\,\text{V}\) y recibe \(i(t) = 6 e^{-10t}\,\text{mA}\). Halla \(v_C(t)\) usando \(v_C(t) = \frac{1}{C}\int i(t)\,dt\).

**Solución paso a paso:**

\[
\begin{aligned}
v_C(t) &= \frac{1}{2\times 10^{-3}} \int 6\times 10^{-3} e^{-10t}\,dt = 3\left(-\frac{1}{10}e^{-10t}\right) + K = -0.3 e^{-10t} + K \\
v_C(0) &= -0.3(1) + K = 3 \implies K = 3.3\,\text{V} \implies \mathbf{v_C(t) = 3.3 - 0.3 e^{-10t}\,\text{V}}
\end{aligned}
\]

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

Calcula \(\int (6x^2 - 4x + 7)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int (6x^2 - 4x + 7)\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(\mathbf{2x^3 - 2x^2 + 7x + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Calcula \(\int \left(\frac{3}{x^2} + 4\sqrt{x}\right)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int \left(\frac{3}{x^2} + 4\sqrt{x}\right)\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\int (3x^{-2} + 4x^{1/2})\,dx = \mathbf{-\frac{3}{x} + \frac{8}{3}x^{3/2} + C}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

Calcula \(\int (5e^{-2t} + 3\cos(4t))\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int (5e^{-2t} + 3\cos(4t))\,dt\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[\mathbf{-\frac{5}{2}e^{-2t} + \frac{3}{4}\operatorname{sen}(4t) + C}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

Calcula \(\int \dfrac{x^3 - 2x + 5}{x}\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int \dfrac{x^3 - 2x + 5}{x}\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Separamos término a término: \(\int (x^2 - 2 + \frac{5}{x})\,dx = \mathbf{\frac{x^3}{3} - 2x + 5\ln\lvert x\rvert + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

Una partícula tiene aceleración \(a(t) = 6t - 2\,\text{m/s}^2\), con \(v(0) = 4\,\text{m/s}\) y \(s(0) = 1\,\text{m}\). Halla \(s(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una partícula tiene aceleración \(a(t) = 6t - 2\,\text{m/s}^2\), con \(v(0) = 4\,\text{m/s}\) y \(s(0) = 1\,\text{m}\). **TE PIDEN:** Halla \(s(t)\).
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[v(t) = 3t^2 - 2t + 4, \qquad s(t) = \mathbf{t^3 - t^2 + 4t + 1}\]
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

Calcula \(\int (2x + 1)(x - 3)\,dx\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(\int (2x + 1)(x - 3)\,dx\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** Expandimos: \(\int (2x^2 - 5x - 3)\,dx = \mathbf{\frac{2}{3}x^3 - \frac{5}{2}x^2 - 3x + C}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

Halla \(f(x)\) sabiendo que \(f'(x) = \dfrac{4}{x} - 3e^x\) (\(x>0\)) y \(f(1) = 2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Halla \(f(x)\) sabiendo que \(f'(x) = \dfrac{4}{x} - 3e^x\) (\(x>0\)) y \(f(1) = 2\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \(f(x) = 4\ln x - 3e^x + C\). \(f(1) = 0 - 3e + C = 2 \implies C = 2 + 3e\). **Respuesta:** \(\mathbf{f(x) = 4\ln x - 3e^x + 2 + 3e}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

Un inductor de \(L = 0.25\,\text{H}\) con \(i_L(0) = 2\,\text{A}\) recibe \(v_L(t) = 5\cos(10t)\,\text{V}\). Halla \(i_L(t) = \frac{1}{L}\int v_L\,dt\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un inductor de \(L = 0.25\,\text{H}\) con \(i_L(0) = 2\,\text{A}\) recibe \(v_L(t) = 5\cos(10t)\,\text{V}\). Halla \(i_L(t) = \frac{1}{L}\int v_L\,dt\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Definición de límite/derivada/integral o ecuación diferencial lineal verificando sus hipótesis.
- **Desarrollo paso a paso:** \[i_L(t) = 4\int 5\cos(10t)\,dt = 2\operatorname{sen}(10t) + C\]\nCon \(i_L(0) = 0 + C = 2\), resulta \(\mathbf{i_L(t) = 2 + 2\operatorname{sen}(10t)\,\text{A}}\).
- **Comprobación:** Comprueba derivando el resultado (en integrales) o sustituyendo en la ecuación original (en EDOs).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la antiderivada de \(x^{-1/2}\) pensando qué potencia al derivar baja a \(-1/2\).

<details>
<summary>Comprobar predicción</summary>

\(2 x^{1/2} + C\).

</details>

#### Detecta el error
Un alumno integró \(\int \frac{1}{x^2}\,dx = \ln(x^2) + C\). Corrige el error aplicando la regla de la potencia \(x^{-2}\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 4](/curso/calculo/4).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 6](/curso/calculo/6).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(\int x^n\,dx = \frac{x^{n+1}}{n+1} + C\) | Regla de la potencia (\(n \neq -1\)) | Tema 2 |

## Bibliografía
- Granville, W. A. *Cálculo Diferencial e Integral*, Limusa, pág. 239.