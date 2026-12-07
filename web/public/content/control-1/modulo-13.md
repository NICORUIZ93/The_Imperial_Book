# Módulo 13: Lugar geométrico de las raíces

El lugar de las raíces muestra dónde se mueven los polos del lazo cerrado cuando cambia \(K\). Aquí deduces las dos condiciones que lo definen y las reglas para dibujarlo a mano.

**Objetivo:** Trazar las ramas del lugar geométrico de las raíces (asíntotas, puntos de ruptura, ángulos de salida y cruces por \(j\omega\)) y calcular ganancias de diseño.

#### Problema de apertura
Quieres ver cómo se mueven todos los polos del lazo cerrado al variar la ganancia proporcional \(K\) de \(0\) a \(\infty\), sin resolver ecuaciones de grado alto punto por punto.

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Lugar geométrico de las raíces**.

**Ficha conceptual (las 5 preguntas clave para Lugar geométrico de las raíces):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Las dos condiciones

**Fundamento teórico:** En **Las dos condiciones**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

El lazo cerrado con \(G(s)=KG_0(s)\) y realimentación unitaria tiene polinomio característico

\[
\begin{aligned}
1+KG_0(s) &= 0 \implies KG_0(s)=-1
\end{aligned}
\]

Como \(-1=e^{j(2k+1)\pi}\), se separan módulo y ángulo:

\[
\begin{aligned}
|KG_0(s)| &= 1 \qquad \text{(condición de magnitud)} \\
\angle G_0(s) &= (2k+1)180^\circ \qquad \text{(condición de ángulo)}
\end{aligned}
\]

**La condición de ángulo define la forma** del lugar: todos los puntos \(s\) que cumplen el ángulo pertenecen al lugar, sin importar \(K\). **La condición de magnitud elige \(K\)** en cada punto:

\[
\begin{aligned}
K &= \frac{1}{|G_0(s)|}
\end{aligned}
\]

### Tema 2: Reglas de construcción

Para \(G_0=\dfrac{\prod(s+z_i)}{\prod(s+p_j)}\), con \(n\) polos y \(m\) ceros:

1. **Ramas.** Hay \(n\) ramas; empiezan en los polos (\(K=0\)) y terminan en los ceros o en infinito (\(K\to\infty\)).
2. **Eje real.** Pertenece al lugar si a la derecha del punto hay un número **impar** de polos y ceros.
3. **Asíntotas.** Hay \(n-m\) asíntotas con ángulos
\[
\begin{aligned}
\theta_k &= \frac{(2k+1)180^\circ}{n-m}
\end{aligned}
\]
y centro
\[
\begin{aligned}
\sigma_a &= \frac{\sum p_j-\sum z_i}{n-m}
\end{aligned}
\]
4. **Quiebre.** Donde dos ramas se separan del eje real: se resuelve \(\frac{dK}{ds}=0\) con \(K=-\frac{D(s)}{N(s)}\).
5. **Cruce del eje \(j\omega\).** Se sustituye \(s=j\omega\) o se usa Routh con \(K\) como parámetro.

**Por qué la regla del eje real.** Un punto del eje real tiene ángulo \(0^\circ\) o \(180^\circ\) respecto de cada polo o cero real. La suma alterna \(180^\circ\) por cada polo o cero a la derecha; para que el total sea \((2k+1)180^\circ\), el número a la derecha debe ser impar.

**Ejemplo resuelto 1.** \(G_0=\dfrac{1}{s(s+2)}\).

- Ramas: dos, desde \(0\) y \(-2\).
- Eje real: entre \(0\) y \(-2\) (a la derecha de un punto intermedio hay un polo, número impar).
- Quiebre: \(K=-s(s+2)=-s^2-2s\), \(dK/ds=-2s-2=0 \implies s=-1\), \(K=1\).
- Asíntotas: \(n-m=2\), ángulos \(90^\circ\) y \(270^\circ\); el lugar sale vertical desde \(-1\).

Para \(\zeta=0.5\), los polos son \(-1\pm j\sqrt3\). \(K=|s||s+2|=2\cdot2=4\).

**Ejemplo resuelto 2.** \(G_0=\dfrac{1}{s(s+1)(s+2)}\).

- Asíntotas: \(n-m=3\), ángulos \(60^\circ,180^\circ,300^\circ\); centro \((0-1-2)/3=-1\).
- Eje real: entre \(0\) y \(-1\), y a la izquierda de \(-2\).
- Quiebre: \(K=-s(s+1)(s+2)\), \(dK/ds=-(3s^2+6s+2)=0 \implies s=-0.423\) (válido) y \(-1.577\) (fuera del lugar).
- Cruce \(j\omega\): \(s^3+3s^2+2s+K=0\). Routh da \(K=6\); sustituyendo, \(\omega=\sqrt2\).

#### Ejercicio 1 (Nivel 1 · Básico)

¿Cuántas ramas y asíntotas tiene \(G_0=\dfrac{1}{(s+1)(s+3)(s+5)}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Cuántas ramas y asíntotas tiene \(G_0=\dfrac{1}{(s+1)(s+3)(s+5)}\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** Tres polos, ningún cero: 3 ramas y 3 asíntotas, con ángulos \(60^\circ,180^\circ,300^\circ\) y centro \(( -1-3-5)/3=-3\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué parte del eje real pertenece al lugar de \(G_0=\dfrac{1}{s(s+2)}\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué parte del eje real pertenece al lugar de \(G_0=\dfrac{1}{s(s+2)}\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** El segmento entre \(0\) y \(-2\). A la derecha de un punto de ese segmento hay un solo polo (número impar); fuera, hay dos o cero.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla el quiebre de \(G_0=\dfrac{1}{s(s+4)}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla el quiebre de \(G_0=\dfrac{1}{s(s+4)}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
K &= -s(s+4)=-s^2-4s \\
\frac{dK}{ds} &= -2s-4=0 \implies s=-2, \quad K=4
\end{aligned}
\]

Las ramas se separan en \(-2\) con \(K=4\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Para \(G_0=\dfrac{1}{s(s+1)(s+2)}\), halla \(K\) en el cruce del eje \(j\omega\) y la frecuencia de oscilación.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(G_0=\dfrac{1}{s(s+1)(s+2)}\), **TE PIDEN:** halla \(K\) en el cruce del eje \(j\omega\) y la frecuencia de oscilación.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** s^3+3s^2+2s+K &= 0 \\
- **Paso 4 · Resultado final:** \text{Routh: } s^1&: \frac{6-K}{3} \implies K=6 \\ s=j\omega&: -j\omega^3-3\omega^2+2j\omega+6=0 \\ \text{parte real: } -3\omega^2+6=0 &\implies \omega=\sqrt2 \end{aligned} \] En \(K=6\) el lazo es marginal; por encima, inestable.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Dibuja el lugar de \(G_0=\dfrac{s+2}{s(s+1)}\) e indica si el sistema puede ser inestable para algún \(K>0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Dibuja el lugar de \(G_0=\dfrac{s+2}{s(s+1)}\) e indica si el sistema puede ser inestable para algún \(K>0\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Polos en \(0\) y \(-1\), cero en \(-2\). El eje real pertenece al lugar entre \(0\) y \(-1\), y a la izquierda de \(-2\) (allí hay tres elementos a la derecha: dos polos y un cero). Entre \(-1\) y \(-2\) no hay lugar, porque a la derecha quedan dos elementos (par).

Quiebres: con \(K=-\dfrac{s(s+1)}{s+2}\),

\[
\begin{aligned}
\frac{dK}{ds} &= -\frac{s^2+4s+2}{(s+2)^2}=0
\implies s=-2\pm\sqrt2
\end{aligned}
\]

Son \(s=-0.586\) (quiebre, \(K=0.172\)) y \(s=-3.414\) (reingreso, \(K=5.828\)). Las ramas salen de \(0\) y \(-1\), se separan hacia el plano complejo, vuelven al eje en \(-3.414\) y entonces una termina en el cero \(-2\) y la otra se va a \(-\infty\). Todo el lugar queda en \(\operatorname{Re}(s)<0\).

Verificación por Routh: el polinomio característico es \(s^2+(1+K)s+2K\). Para \(K>0\), todos los coeficientes son positivos: **estable para todo \(K>0\)**.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 6; Nise, *Sistemas de control moderno*, Cap. 8.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/control-1/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 18](/curso/control-1/18).
