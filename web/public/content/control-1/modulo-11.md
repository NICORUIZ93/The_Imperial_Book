# Módulo 11: Estabilidad y criterio de Routh-Hurwitz

Vas a decidir si un lazo es estable sin calcular sus raíces, y a encontrar el rango de ganancia \(K\) que lo mantiene estable.

**Objetivo:** Aplicar el criterio de Routh-Hurwitz (incluidos los casos especiales de cero en primera columna y fila completa de ceros) para acotar ganancias estables.

#### Problema de apertura
Tienes un polinomio característico de grado 5 con una ganancia variable \(K\). No puedes factorizar raíces de grado 5 a mano, pero necesitas el rango exacto de \(K\) para que no haya polos en el semiplano derecho.

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Estabilidad y criterio de Routh-Hurwitz**.

**Ficha conceptual (las 5 preguntas clave para Estabilidad y criterio de Routh-Hurwitz):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Estabilidad BIBO y polos

**Fundamento teórico:** En **Estabilidad BIBO y polos**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un sistema es **BIBO estable** si toda entrada acotada produce una salida acotada. Para un sistema LTI con función de transferencia propia, eso equivale a que todos los polos estén en el semiplano izquierdo:

\[
\begin{aligned}
\operatorname{Re}(s_i)<0 \quad \forall i &\iff \text{BIBO estable}
\end{aligned}
\]

**Por qué.** Cada polo aporta \(e^{s_i t}=e^{\sigma_i t}e^{j\omega_i t}\). Si \(\sigma_i<0\), el término decae; si \(\sigma_i>0\), crece sin límite; si \(\sigma_i=0\), no decae (marginal).

**Coeficientes positivos no bastan.** \(s^3+s^2+s+6\) tiene todos los coeficientes positivos y es inestable: sus raíces incluyen una con parte real positiva. Hay que examinar las raíces o usar Routh.

### Tema 2: El arreglo de Routh

Para el polinomio

\[
\begin{aligned}
a_n s^n+a_{n-1}s^{n-1}+\cdots+a_0
\end{aligned}
\]

se construye la tabla:

\[
\begin{aligned}
s^n &: a_n \quad a_{n-2} \quad a_{n-4} \quad \cdots \\
s^{n-1} &: a_{n-1} \quad a_{n-3} \quad a_{n-5} \quad \cdots \\
s^{n-2} &: b_1 \quad b_2 \quad \cdots \\
s^{n-3} &: c_1 \quad c_2 \quad \cdots \\
\vdots & \\
s^0 &: a_0
\end{aligned}
\]

con

\[
\begin{aligned}
b_1 &= \frac{a_{n-1}a_{n-2}-a_n a_{n-3}}{a_{n-1}}, \qquad
b_2 = \frac{a_{n-1}a_{n-4}-a_n a_{n-5}}{a_{n-1}}
\end{aligned}
\]

**Criterio.** El número de raíces en el semiplano derecho es igual al número de cambios de signo en la primera columna. Estable si no hay ningún cambio.

**Ejemplo resuelto.** \(s^3+4s^2+5s+2\):

\[
\begin{aligned}
s^3 &: 1 \quad 5 \\
s^2 &: 4 \quad 2 \\
s^1 &: \frac{4(5)-1(2)}{4}=4.5 \quad 0 \\
s^0 &: 2
\end{aligned}
\]

Primera columna: \(1,4,4.5,2\), todos positivos. **Estable.** De hecho \(s^3+4s^2+5s+2=(s+1)^2(s+2)\).

#### Ejercicio 1 (Nivel 1 · Básico)

Aplica Routh a \(s^3+3s^2+2s+1\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica Routh a \(s^3+3s^2+2s+1\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
s^3 &: 1 \quad 2 \\
s^2 &: 3 \quad 1 \\
s^1 &: \frac{6-1}{3}=1.667 \\
s^0 &: 1
\end{aligned}
\]

Sin cambios de signo: estable.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

### Tema 3: Casos especiales

**Fila de ceros.** Si una fila se anula completa, hay raíces simétricas respecto al origen (sobre el eje \(j\omega\) o pares \(\pm\sigma\)). Se reemplaza la fila por la derivada del polinomio auxiliar de la fila anterior.

**Ejemplo resuelto.** \(s^4+2s^3+3s^2+4s+2\):

\[
\begin{aligned}
s^4 &: 1 \quad 3 \quad 2 \\
s^3 &: 2 \quad 4 \quad 0 \\
s^2 &: 1 \quad 2 \\
s^1 &: 0 \quad 0
\end{aligned}
\]

Polinomio auxiliar de \(s^2\): \(s^2+2\). Su derivada: \(2s\). Se reemplaza la fila \(s^1\) por \(2\):

\[
\begin{aligned}
s^1 &: 2 \\
s^0 &: 2
\end{aligned}
\]

No hay cambios de signo, pero la fila de ceros delata raíces en \(\pm j\sqrt2\): el sistema es **marginal**, no asintóticamente estable. Factorizando: \((s^2+2)(s+1)^2\).

**Primer elemento cero.** Se sustituye por un \(\varepsilon>0\) pequeño y se toma el límite. Si el signo no cambia al pasar por \(\varepsilon\), no hay raíces en el semiplano derecho.

#### Ejercicio 2 (Nivel 2 · Aplicación)

¿Qué indica una fila completa de ceros?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué indica una fila completa de ceros? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento:** Que existen raíces en el eje imaginario o pares simétricos \(\pm\sigma\).
- **Paso 2 · Despeje y cálculo:** El sistema no es asintóticamente estable; puede ser marginal o inestable.
- **Paso 3 · Despeje y cálculo:** Hay que examinar el polinomio auxiliar.
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

### Tema 4: Rango de \(K\) para estabilidad

**Ejemplo resuelto.** Lazo con \(G(s)=\dfrac{K}{s(s+1)(s+5)}\), realimentación unitaria.

\[
\begin{aligned}
1+G &= 1+\frac{K}{s(s+1)(s+5)} = \frac{s^3+6s^2+5s+K}{s(s+1)(s+5)}
\end{aligned}
\]

Routh sobre \(s^3+6s^2+5s+K\):

\[
\begin{aligned}
s^3 &: 1 \quad 5 \\
s^2 &: 6 \quad K \\
s^1 &: \frac{30-K}{6} \\
s^0 &: K
\end{aligned}
\]

Condiciones: \(K>0\) y \(30-K>0\). Por tanto,

\[
\begin{aligned}
0<K<30
\end{aligned}
\]

En \(K=30\) el sistema es marginal (oscila); para \(K>30\), inestable.

#### Ejercicio 3 (Nivel 2 · Aplicación)

Halla el rango de \(K\) para \(s^3+2s^2+4s+K\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla el rango de \(K\) para \(s^3+2s^2+4s+K\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \[
\begin{aligned}
s^3 &: 1 \quad 4 \\
s^2 &: 2 \quad K \\
s^1 &: \frac{8-K}{2} \\
s^0 &: K
\end{aligned}
\]

Estable si \(0<K<8\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Un lazo tiene \(G(s)=\dfrac{K(s+1)}{s(s+2)(s+3)}\). Halla el rango de \(K\) para estabilidad.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Un lazo tiene \(G(s)=\dfrac{K(s+1)}{s(s+2)(s+3)}\). Halla el rango de \(K\) para estabilidad.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
1+G &= \frac{s(s+2)(s+3)+K(s+1)}{s(s+2)(s+3)} \\
&= \frac{s^3+5s^2+(6+K)s+K}{s(s+2)(s+3)}
\end{aligned}
\]

Routh:

\[
\begin{aligned}
s^3 &: 1 \quad 6+K \\
s^2 &: 5 \quad K \\
s^1 &: \frac{5(6+K)-K}{5}=\frac{30+4K}{5} \\
s^0 &: K
\end{aligned}
\]

Condiciones: \(K>0\) y \(30+4K>0\). El segundo se cumple para todo \(K>0\). Rango: \(K>0\). El cero en \(-1\) estabiliza el lazo para cualquier ganancia positiva.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

¿Puede ser estable \(s^4+2s^3+3s^2+4s+5\)? Usa Routh.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** ¿Puede ser estable \(s^4+2s^3+3s^2+4s+5\)? Usa Routh.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
\[
\begin{aligned}
s^4 &: 1 \quad 3 \quad 5 \\
s^3 &: 2 \quad 4 \quad 0 \\
s^2 &: \frac{6-4}{2}=1 \quad 5 \\
s^1 &: \frac{4-10}{1}=-6 \\
s^0 &: 5
\end{aligned}
\]

La primera columna cambia de signo dos veces (\(1,2,1,-6,5\)): dos raíces en el semiplano derecho. **Inestable.**
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 5; Nise, *Sistemas de control moderno*, Cap. 6.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 14](/curso/control-1/14) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 16](/curso/control-1/16).
