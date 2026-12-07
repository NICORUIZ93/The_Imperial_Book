# Módulo 17: Criterio de Nyquist

Bode dice cuánto margen hay; Nyquist dice además **cuántas** raíces inestables hay. Aquí deduces el criterio \(Z=N+P\) y lo aplicas a plantas inestables.

**Objetivo:** Aplicar el criterio de Nyquist \(N = Z - P\) contando rodeos al punto crítico \(-1 + j0\) para determinar estabilidad en lazo cerrado incluso con retardos o polos inestables.

#### Problema de apertura
Cuando una planta ya es inestable en lazo abierto (\(P > 0\)) o tiene un retardo puro \(e^{-Ts}\), Routh-Hurwitz o Bode básico pueden fallar o no aplicar directo. ¿Cómo usas el contorno cerrado en frecuencia para saber exactamente cuántos polos inestables quedan en lazo cerrado?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Criterio de Nyquist**.

**Ficha conceptual (las 5 preguntas clave para Criterio de Nyquist):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelado entrada-salida en \(s\) y diseño de lazos cerrados estables con especificaciones temporales/frecuenciales. |
| **Para qué sirve** | Lograr que una planta física siga la referencia con error acotado, rapidez y sin oscilar ni inestabilizarse. |
| **De dónde sale** | De combinar ecuaciones diferenciales de la planta con retroalimentación negativa y criterio de Nyquist/Routh. |
| **Por qué se aplica aquí** | Porque permite diseñar PID y compensadores matemáticamente antes de tocar el hardware. |
| **Cómo se comprueba** | Verificando polos cerrados en semiplano izquierdo, margen de fase positivo y error estacionario esperado. |


### Tema 1: Del Bode al diagrama polar

**Fundamento teórico:** En **Del Bode al diagrama polar**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

El diagrama de Nyquist es el lugar de \(L(j\omega)\) en el plano complejo cuando \(\omega\) va de \(0\) a \(\infty\), completado con su simétrico para \(\omega<0\).

- \(|L(j\omega)|\) es la distancia al origen.
- \(\angle L(j\omega)\) es el ángulo.
- El punto crítico es \(-1\).

**Ejemplo.** \(L(s)=\dfrac{K}{(s+1)(s+2)(s+3)}\). Evaluando en \(j\omega\):

\[
\begin{aligned}
L(j\omega) &= \frac{K}{(6-6\omega^2)+j\omega(11-\omega^2)}
\end{aligned}
\]

En \(\omega=0\), \(L=K/6\) (ángulo \(0^\circ\)). En \(\omega=\sqrt{11}=3.317\), la parte imaginaria se anula y

\[
\begin{aligned}
L(j\sqrt{11}) &= \frac{K}{6-6(11)} = -\frac{K}{60}
\end{aligned}
\]

El cruce del eje real negativo está en \(-K/60\).

![Nyquist de \(K/((s+1)(s+2)(s+3))\) para dos ganancias](/content/figures/control-1/nyquist-tercer-orden.svg)

### Tema 2: El criterio \(Z=N+P\)

Sea \(P\) el número de polos de \(L(s)\) en el semiplano derecho, \(N\) el número de vueltas **horarias** alrededor de \(-1\) (las antihorarias cuentan como negativas), y \(Z\) el número de polos del lazo cerrado en el semiplano derecho. Entonces

\[
\begin{aligned}
Z &= N+P
\end{aligned}
\]

El lazo cerrado es estable si \(Z=0\), es decir, si

\[
\begin{aligned}
N &= -P
\end{aligned}
\]

**De dónde sale.** El criterio de Cauchy aplicado a \(1+L(s)\): los ceros de \(1+L\) son los polos del lazo cerrado. Al recorrer el contorno del semiplano derecho, el número de vueltas de \(1+L\) alrededor del origen es \(Z-P\). Contar alrededor de \(-1\) en \(L\) es lo mismo que contar alrededor de \(0\) en \(1+L\).

**Lectura práctica.**
- Planta estable (\(P=0\)): no debe haber vueltas. \(N=0\).
- Planta con un polo inestable (\(P=1\)): hace falta **una** vuelta antihoraria. \(N=-1\).

### Tema 3: Polos en el origen y estabilidad relativa

Un polo en \(s=0\) no está dentro del semiplano derecho, pero el contorno lo rodea con un semicírculo de radio \(\varepsilon\). Ese rodeo se traduce en un arco de radio infinito en \(L(j\omega)\), que se recorre en sentido horario. Por eso los integradores aportan \(-90^\circ\) por cada uno y el diagrama se cierra por el infinito.

**Ejemplo resuelto 1.** \(L(s)=\dfrac{K}{(s+1)(s+2)(s+3)}\), \(P=0\). El cruce está en \(-K/60\). Para \(K<60\), \(-1\) queda fuera del lazo y \(N=0\): estable. Para \(K>60\), el diagrama rodea a \(-1\) dos veces en sentido horario: \(N=2\), y \(Z=N+P=2\). Hay dos polos inestables. El límite es \(K=60\). \(\checkmark\)

**Ejemplo resuelto 2.** \(L(s)=\dfrac{K}{s-1}\), \(P=1\). El diagrama es un círculo de diámetro \([-K,0]\). Para \(K>1\), el punto \(-1\) queda dentro y se recorre una vez en sentido antihorario: \(N=-1\). Entonces

\[
\begin{aligned}
Z &= N+P = -1+1=0 \quad \text{estable}
\end{aligned}
\]

Para \(K<1\), \(-1\) queda fuera, \(N=0\), \(Z=1\): inestable. Cuanto más grande la ganancia, más estable: es lo contrario de una planta estable.

**Por qué los márgenes de Bode engañan aquí.** Para \(K/(s-1)\), el margen de ganancia calculado con la fórmula clásica puede ser menor que 1 y aun así el lazo ser estable. La razón: la fórmula supone \(P=0\). Con plantas inestables hay que contar vueltas, no solo medir distancias.

#### Ejercicio 1 (Nivel 1 · Básico)

¿Cuántas vueltas y en qué sentido hacen falta si \(P=2\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Cuántas vueltas y en qué sentido hacen falta si \(P=2\)? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** \(N=-P=-2\): dos vueltas antihorarias (es decir, dos horarias negativas) alrededor de \(-1\) para que \(Z=0\).
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué representa el punto \(-1\) en el diagrama?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** ¿Qué representa el punto \(-1\) en el diagrama? **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La dinámica de un sistema LTI está gobernada por los polos de su función de transferencia en lazo cerrado: la parte real \(-\sigma\) fija la rapidez de decaimiento (\(t_s \approx 4/\sigma\)) y la parte imaginaria \(\omega_d\) fija la oscilación. Todos los polos deben tener \(\operatorname{Re}(s) < 0\) para estabilidad.
- **Paso 1 · Planteamiento:** Es el punto donde \(L=-1\), es decir, \(1+L=0\): el límite de estabilidad.
- **Paso 2 · Despeje y cálculo:** Si el diagrama lo rodea, hay polos del lazo cerrado en el semiplano derecho (según \(P\)).
- **Comprobación:** Comprueba que los coeficientes del polinomio característico sean positivos y que los polos queden en el semiplano izquierdo.

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(L=\dfrac{K}{(s+1)(s+2)(s+3)}\), ¿qué pasa en \(K=60\)?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Para \(L=\dfrac{K}{(s+1)(s+2)(s+3)}\), **TE PIDEN:** ¿qué pasa en \(K=60\)?
- **Regla aplicada y por qué:** Forma estándar del sistema en \(s\), polos dominantes y criterios de estabilidad clásica.
- **Desarrollo paso a paso:** El cruce cae exactamente en \(-1\): el lazo es marginal, con polos sobre el eje \(j\omega\). Para \(K<60\), estable; para \(K>60\), inestable.
- **Comprobación:** Verifica polos en semiplano izquierdo, margen de fase positivo y sentido físico de la ganancia.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Dibuja cualitativamente el Nyquist de \(L=\dfrac{1}{s(s+1)}\) e indica si rodea \(-1\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Dibuja cualitativamente el Nyquist de \(L=\dfrac{1}{s(s+1)}\) e indica si rodea \(-1\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Planteamiento:** Por el integrador, en \(\omega\to0^+\) la magnitud tiende a infinito y la fase empieza en \(-90^\circ\).
- **Paso 2 · Despeje y cálculo:** Para \(\omega>0\),
- **Paso 3 · Despeje y cálculo:** \[
- **Paso 4 · Resultado final:** \begin{aligned} L(j\omega) &= \frac{1}{-\omega^2+j\omega} = -\frac{1}{1+\omega^2}-j\frac{1}{\omega(1+\omega^2)} \end{aligned} \] La parte real es siempre negativa y la imaginaria siempre negativa: la rama vive en el tercer cuadrante. En \(\omega=1\), \(L=-0.5-j0.5\). Cuando \(\omega\to\infty\), \(L\to0\) con fase \(-180^\circ\). El eje real solo se alcanza en el límite \(\omega\to\infty\), no en \(\omega=1\). La curva no encierra \(-1\): el lazo es estable.
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(L=\dfrac{K}{s-1}\), demuestra con \(Z=N+P\) que el lazo es estable para \(K>1\) y explica por qué subir \(K\) estabiliza.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Mapa de la pregunta — TE DAN:** Para \(L=\dfrac{K}{s-1}\), demuestra con \(Z=N+P\) que el lazo es estable para \(K>1\) y explica por qué subir \(K\) estabiliza.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Con \(P=1\): para \(K>1\), el círculo de diámetro \([-K,0]\) contiene a \(-1\) y se recorre una vez antihoraria, \(N=-1\). \(Z=-1+1=0\): estable. Para \(K<1\), \(-1\) queda fuera, \(N=0\), \(Z=1\): inestable.

Subir \(K\) agranda el círculo y obliga a que \(-1\) quede dentro. Físicamente, la realimentación gana autoridad suficiente para invertir la dinámica inestable.
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 7; Nise, *Sistemas de control moderno*, Cap. 10.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 22](/curso/control-1/20) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 24](/curso/control-1/18).
