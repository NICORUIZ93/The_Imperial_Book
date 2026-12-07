# Módulo 3: Reducción de diagramas de bloques y regla de Mason

Vas a mover bloques sin cambiar la función de transferencia y a resolver cualquier diagrama con la regla de Mason, incluidos los lazos que no se tocan.

**Objetivo:** Simplificar diagramas de bloques acoplados y aplicar la fórmula de ganancia de Mason en gráficos de flujo de señal sin errores de signo.

#### Problema de apertura
Cuando un diagrama tiene tres lazos traslapados y dos trayectorias directas, mover puntos de suma a mano se vuelve propenso a errores. ¿Cómo garantizas que ningún lazo ni término de acoplamiento quede fuera del denominador?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Reducción de diagramas de bloques y regla de Mason**.

**Ficha conceptual (las 5 preguntas clave para Reducción de diagramas de bloques y regla de Mason):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Reglas para mover bloques

Mover un bloque cambia el dibujo, no la relación entre señales. Las dos reglas que más se usan:

**Mover un punto de derivación (takeoff).** Si la señal se toma antes de \(G\) y se quiere tomar después, hay que dividir por \(G\) en la rama derivada:

\[
\begin{aligned}
Y &= GX, \qquad \text{rama derivada antes: } X = \frac{Y}{G}
\end{aligned}
\]

**Mover un punto de suma.** Si una suma está antes de \(G\) y se quiere después, hay que multiplicar la entrada sumada por \(G\):

\[
\begin{aligned}
G(X+Z) &= GX+GZ
\end{aligned}
\]

**Regla de signos en lazos.** La realimentación negativa aporta un signo menos al lazo: \(L=-GH\). Si se invierte una resta por una suma, cambia el signo del lazo y con él todo el denominador.

![Diagrama de bloques de un lazo cerrado](/content/figures/control-1/lazo-cerrado.svg)

### Tema 2: Grafos de flujo de señal

**Fundamento teórico:** En **Grafos de flujo de señal**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un grafo de flujo representa las mismas ecuaciones que el diagrama, pero sin bloques: nodos (señales) y ramas (transmitancias).

- **Camino directo \(P_k\):** va de la entrada a la salida sin repetir nodos.
- **Lazo \(L_i\):** camino cerrado que no repite nodos.
- **Lazos que se tocan:** comparten al menos un nodo. Si no comparten ninguno, son **no tocantes**.

**Ejemplo.** Un lazo \(L_1=-G_2H_1\) alrededor de \(G_2\) y un lazo \(L_2=-G_1G_2H_2\) alrededor de toda la cadena comparten el nodo de salida de \(G_2\): se tocan.

### Tema 3: Regla de Mason

La ganancia de entrada a salida es

\[
\begin{aligned}
T &= \frac{1}{\Delta}\sum_k P_k\Delta_k \\
\Delta &= 1-\sum_i L_i+\sum_{i<j}L_iL_j-\sum_{i<j<k}L_iL_jL_k+\cdots
\end{aligned}
\]

**De dónde sale.** Es la solución de Cramer del sistema lineal de nodos. El determinante \(\Delta\) acumula todos los caminos cerrados; el signo alterna porque cada lazo aporta un signo menos. \(\Delta_k\) es el determinante que queda al eliminar los lazos que tocan el camino \(P_k\).

**Ejemplo resuelto.** Cadena \(G_1\to G_2\), con realimentación interna \(H_1\) alrededor de \(G_2\) y realimentación externa \(H_2\) alrededor de \(G_1G_2\).

\[
\begin{aligned}
P_1 &= G_1G_2 \\
L_1 &= -G_2H_1, \qquad L_2 = -G_1G_2H_2 \\
\Delta &= 1+G_2H_1+G_1G_2H_2 \quad (\text{se tocan: no hay producto}) \\
\Delta_1 &= 1 \\
T &= \frac{G_1G_2}{1+G_2H_1+G_1G_2H_2}
\end{aligned}
\]

Con \(G_1=2\), \(G_2=\frac{1}{s}\), \(H_1=H_2=1\):

\[
\begin{aligned}
T &= \frac{\frac{2}{s}}{1+\frac{1}{s}+\frac{2}{s}} = \frac{2}{s+3}
\end{aligned}
\]

Comprobación por reducción: el lazo interno da \(\frac{1/s}{1+1/s}=\frac{1}{s+1}\); el externo, \(\frac{2/(s+1)}{1+2/(s+1)}=\frac{2}{s+3}\). \(\checkmark\)

#### Ejercicio 1 (Nivel 1 · Básico)

¿Qué bloque hay que añadir al mover un punto de derivación de antes a después de \(G\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Cuando un diagrama tiene tres lazos traslapados y dos trayectorias directas, mover puntos de suma a mano se vuelve propenso a errores. **TE PIDEN:** ¿Cómo garantizas que ningún lazo ni término de acoplamiento quede fuera del denominador? Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Reducción de diagramas de bloques y regla de Mason**. **Ficha conceptual (las 5 preguntas clave para Reducción de diagramas de bloques y regla de Mason):** | Pregunta | Respuesta directa | |---|---| | **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. | | **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. | | **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. | | **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. | | **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. | Mover un bloque cambia el dibujo, no la relación entre señales. Las dos reglas que más se usan: **Mover un punto de derivación (takeoff).** Si la señal se toma antes de \(G\) y se quiere tomar después, hay que dividir por \(G\) en la rama derivada: \[ \begin{aligned} Y &= GX, \qquad \text{rama derivada antes: } X = \frac{Y}{G} \end{aligned} \] **Mover un punto de suma.** Si una suma está antes de \(G\) y se quiere después, hay que multiplicar la entrada sumada por \(G\): \[ \begin{aligned} G(X+Z) &= GX+GZ \end{aligned} \] **Regla de signos en lazos.** La realimentación negativa aporta un signo menos al lazo: \(L=-GH\). Si se invierte una resta por una suma, cambia el signo del lazo y con él todo el denominador. **Fundamento teórico:** En **Grafos de flujo de señal**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador. Un grafo de flujo representa las mismas ecuaciones que el diagrama, pero sin bloques: nodos (señales) y ramas (transmitancias). - **Camino directo \(P_k\):** va de la entrada a la salida sin repetir nodos. - **Lazo \(L_i\):** camino cerrado que no repite nodos. - **Lazos que se tocan:** comparten al menos un nodo. Si no comparten ninguno, son **no tocantes**. **Ejemplo.** Un lazo \(L_1=-G_2H_1\) alrededor de \(G_2\) y un lazo \(L_2=-G_1G_2H_2\) alrededor de toda la cadena comparten el nodo de salida de \(G_2\): se tocan. La ganancia de entrada a salida es \[ \begin{aligned} T &= \frac{1}{\Delta}\sum_k P_k\Delta_k \\ \Delta &= 1-\sum_i L_i+\sum_{i<j}L_iL_j-\sum_{i<j<k}L_iL_jL_k+\cdots \end{aligned} \] **De dónde sale.** Es la solución de Cramer del sistema lineal de nodos. El determinante \(\Delta\) acumula todos los caminos cerrados; el signo alterna porque cada lazo aporta un signo menos. \(\Delta_k\) es el determinante que queda al eliminar los lazos que tocan el camino \(P_k\). **Ejemplo resuelto.** Cadena \(G_1\to G_2\), con realimentación interna \(H_1\) alrededor de \(G_2\) y realimentación externa \(H_2\) alrededor de \(G_1G_2\). \[ \begin{aligned} P_1 &= G_1G_2 \\ L_1 &= -G_2H_1, \qquad L_2 = -G_1G_2H_2 \\ \Delta &= 1+G_2H_1+G_1G_2H_2 \quad (\text{se tocan: no hay producto}) \\ \Delta_1 &= 1 \\ T &= \frac{G_1G_2}{1+G_2H_1+G_1G_2H_2} \end{aligned} \] Con \(G_1=2\), \(G_2=\frac{1}{s}\), \(H_1=H_2=1\): \[ \begin{aligned} T &= \frac{\frac{2}{s}}{1+\frac{1}{s}+\frac{2}{s}} = \frac{2}{s+3} \end{aligned} \] Comprobación por reducción: el lazo interno da \(\frac{1/s}{1+1/s}=\frac{1}{s+1}\); el externo, \(\frac{2/(s+1)}{1+2/(s+1)}=\frac{2}{s+3}\). \(\checkmark\) ¿Qué bloque hay que añadir al mover un punto de derivación de antes a después de \(G\)?
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Planteamiento:** Hay que añadir \(1/G\) en la rama derivada.
- **Paso 2 · Despeje y cálculo:** Antes de mover, la rama lleva \(X\); después del bloque la señal es \(GX\), así que para recuperar \(X\) se multiplica por \(1/G\).
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Escribe \(\Delta\) para dos lazos no tocantes \(L_1=-2/(s+1)\) y \(L_2=-3/(s+2)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Escribe \(\Delta\) para dos lazos no tocantes \(L_1=-2/(s+1)\) y \(L_2=-3/(s+2)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** \[
- **Paso 2 · Despeje y cálculo:** \begin{aligned}
- **Paso 3 · Despeje y cálculo:** \Delta &= 1-(L_1+L_2)+L_1L_2 \\
- **Paso 4 · Resultado final:** &= 1+\frac{2}{s+1}+\frac{3}{s+2}+\frac{6}{(s+1)(s+2)} \end{aligned} \] El producto aparece porque los lazos no comparten ningún nodo.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

En el ejemplo resuelto, cambia \(H_2\) por \(3\). Calcula \(T(s)\) y sus polos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
T &= \frac{2/s}{1+1/s+6/s} = \frac{2}{s+7}
\end{aligned}
\]

Polo en \(s=-7\): más rápida que antes (el polo estaba en \(-3\)) y sin sobrepico.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Para el lazo del ejemplo, añade una perturbación \(D\) que entra justo antes de \(G_2\). Halla \(Y/D\) con \(R=0\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para el lazo del ejemplo, añade una perturbación \(D\) que entra justo antes de \(G_2\). **TE PIDEN:** Halla \(Y/D\) con \(R=0\).
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Planteamiento:** Con \(R=0\), el camino de \(D\) a \(Y\) es \(P_D=G_2\), y el lazo externo sigue siendo \(L_2=-G_1G_2H_2\):
- **Paso 2 · Despeje y cálculo:** \[
- **Paso 3 · Despeje y cálculo:** \begin{aligned}
- **Paso 4 · Resultado final:** \frac{Y}{D} &= \frac{G_2}{1+G_2H_1+G_1G_2H_2} \end{aligned} \] La perturbación se atenúa por el mismo denominador que la referencia.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Un diagrama tiene \(P_1=G_1G_2G_3\), \(L_1=-G_2H_1\), \(L_2=-G_3H_2\), y \(L_1,L_2\) no se tocan. Escribe \(T(s)\) y explica por qué aparece \(L_1L_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un diagrama tiene \(P_1=G_1G_2G_3\), \(L_1=-G_2H_1\), \(L_2=-G_3H_2\), y \(L_1,L_2\) no se tocan. Escribe \(T(s)\) y explica por qué aparece \(L_1L_2\).
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
\Delta &= 1+G_2H_1+G_3H_2+G_2G_3H_1H_2 \\
T &= \frac{G_1G_2G_3}{\Delta}
\end{aligned}
\]

\(L_1L_2\) aparece porque los dos lazos no comparten nodos: se pueden recorrer simultáneamente sin conflicto, y el determinante incluye ese producto con signo positivo.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 3; Nise, *Sistemas de control moderno*, Cap. 5.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/control-1/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/control-1/7).
