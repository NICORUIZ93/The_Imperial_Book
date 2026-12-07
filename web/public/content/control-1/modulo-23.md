# Módulo 23: Criterio de Nyquist

Bode dice cuánto margen hay; Nyquist dice además **cuántas** raíces inestables hay. Aquí deduces el criterio \(Z=N+P\) y lo aplicas a plantas inestables.

**Objetivo:** Aplicar el criterio de Nyquist \(N = Z - P\) contando rodeos al punto crítico \(-1 + j0\) para determinar estabilidad en lazo cerrado incluso con retardos o polos inestables.

#### Problema de apertura
Cuando una planta ya es inestable en lazo abierto (\(P > 0\)) o tiene un retardo puro \(e^{-Ts}\), Routh-Hurwitz o Bode básico pueden fallar o no aplicar directo. ¿Cómo usas el contorno cerrado en frecuencia para saber exactamente cuántos polos inestables quedan en lazo cerrado?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Criterio de Nyquist**.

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

#### Procedimiento y ejemplo resuelto paso a paso (Del Bode al diagrama polar)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Del Bode al diagrama polar**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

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

#### Procedimiento y ejemplo resuelto paso a paso (El criterio \(Z=N+P\))

- **Paso 1 — Reduce al formato estándar del dominio:** En **El criterio \(Z=N+P\)**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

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

\(N=-P=-2\): dos vueltas antihorarias (es decir, dos horarias negativas) alrededor de \(-1\) para que \(Z=0\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

¿Qué representa el punto \(-1\) en el diagrama?

<details>
<summary>Ver solución paso a paso</summary>

Es el punto donde \(L=-1\), es decir, \(1+L=0\): el límite de estabilidad. Si el diagrama lo rodea, hay polos del lazo cerrado en el semiplano derecho (según \(P\)).

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Para \(L=\dfrac{K}{(s+1)(s+2)(s+3)}\), ¿qué pasa en \(K=60\)?

<details>
<summary>Ver solución paso a paso</summary>

El cruce cae exactamente en \(-1\): el lazo es marginal, con polos sobre el eje \(j\omega\). Para \(K<60\), estable; para \(K>60\), inestable.

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Dibuja cualitativamente el Nyquist de \(L=\dfrac{1}{s(s+1)}\) e indica si rodea \(-1\).

<details>
<summary>Ver solución paso a paso</summary>

Por el integrador, en \(\omega\to0^+\) la magnitud tiende a infinito y la fase empieza en \(-90^\circ\). Para \(\omega>0\),

\[
\begin{aligned}
L(j\omega) &= \frac{1}{-\omega^2+j\omega}
= -\frac{1}{1+\omega^2}-j\frac{1}{\omega(1+\omega^2)}
\end{aligned}
\]

La parte real es siempre negativa y la imaginaria siempre negativa: la rama vive en el tercer cuadrante. En \(\omega=1\), \(L=-0.5-j0.5\). Cuando \(\omega\to\infty\), \(L\to0\) con fase \(-180^\circ\). El eje real solo se alcanza en el límite \(\omega\to\infty\), no en \(\omega=1\). La curva no encierra \(-1\): el lazo es estable.

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Para \(L=\dfrac{K}{s-1}\), demuestra con \(Z=N+P\) que el lazo es estable para \(K>1\) y explica por qué subir \(K\) estabiliza.

<details>
<summary>Ver solución paso a paso</summary>

Con \(P=1\): para \(K>1\), el círculo de diámetro \([-K,0]\) contiene a \(-1\) y se recorre una vez antihoraria, \(N=-1\). \(Z=-1+1=0\): estable. Para \(K<1\), \(-1\) queda fuera, \(N=0\), \(Z=1\): inestable.

Subir \(K\) agranda el círculo y obliga a que \(-1\) quede dentro. Físicamente, la realimentación gana autoridad suficiente para invertir la dinámica inestable.

</details>

**Referencia de estudio:** Ogata, *Ingeniería de control moderna* (5ª ed.), Cap. 7; Nise, *Sistemas de control moderno*, Cap. 10.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 22](/curso/control-1/22) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 24](/curso/control-1/24).
