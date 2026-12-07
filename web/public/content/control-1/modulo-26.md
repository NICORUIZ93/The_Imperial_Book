# Módulo 26: Electrónica, sensores y control para software e IoT

Este módulo conecta el software con el mundo físico. Cada tema responde tres preguntas: de dónde sale la fórmula, qué límite impone el hardware y cómo se verifica.

**Objetivo:** Traducir modelos dinámicos y lazos PID continuos a implementaciones discretas para microcontroladores e IoT cuidando periodo de muestreo y anti-windup.

#### Problema de apertura
Ya diseñaste un PID continuo perfecto en papel, pero ahora debes programarlo en un ESP32 con un sensor de temperatura que lee cada \(T_s\) segundos. ¿Qué ocurre con el término integral cuando el actuador llega al \(100\%\) y cómo discretizas sin inestabilidad?

#### Marco teórico y modelo mental
Un sistema de control en lazo cerrado mide la salida real, la compara con la referencia deseada y calcula una acción correctiva para reducir el error y rechazar perturbaciones sin volverse inestable. Modelar en \(s\) o espacio de estados permite ubicar polos y márgenes de estabilidad con precisión matemática antes de implementar el controlador. En este módulo aplicas exactamente ese principio al trabajar con **Electrónica, sensores y control para software e IoT**.

### Tema 1: Matemáticas aplicadas: derivada, integral y modelos

**Fundamento teórico:** En **Matemáticas aplicadas: derivada, integral y modelos**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

La derivada mide una razón de cambio; la integral, una acumulación:

\[
\begin{aligned}
v(t)=\frac{dx}{dt}, \qquad x(t)=x(0)+\int_0^t v(\tau)d\tau
\end{aligned}
\]

De ahí salen las leyes de los componentes: \(i_C=C\,dv/dt\) (el condensador integra corriente) y \(v_L=L\,di/dt\) (la bobina integra voltaje). Un modelo de primer orden, \(\tau\dot y+y=Ku\), aparece en sensores, hornos y tanques.

#### Procedimiento y ejemplo resuelto paso a paso (Matemáticas aplicadas: derivada, integral y modelos)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Matemáticas aplicadas: derivada, integral y modelos**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 2: Circuitos DC y AC: Kirchhoff, Thévenin y Norton

**Fundamento teórico:** En **Circuitos DC y AC: Kirchhoff, Thévenin y Norton**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Divisor de voltaje.** Con dos resistencias en serie, la misma corriente las recorre; de ahí

\[
\begin{aligned}
V_{out} &= V_{in}\frac{R_2}{R_1+R_2}
\end{aligned}
\]

**Thévenin.** Cualquier red lineal vista desde dos terminales equivale a \(V_{th}\) (voltaje en abierto) en serie con \(R_{th}\) (resistencia con fuentes apagadas). Simplifica el análisis de sensores y cargas.

**AC.** La impedancia generaliza la resistencia: \(Z_R=R\), \(Z_L=j\omega L\), \(Z_C=1/(j\omega C)\). La potencia real es

\[
\begin{aligned}
P &= V_{rms}I_{rms}\cos\varphi
\end{aligned}
\]

donde \(\cos\varphi\) es el factor de potencia. Un motor con \(\cos\varphi=0.7\) consume más corriente para la misma potencia útil.

**Ejemplo.** Divisor con \(R_1=10\,\text{k}\Omega\), \(R_2=5\,\text{k}\Omega\), \(V_{in}=12\,\text{V}\):

\[
\begin{aligned}
V_{out} &= 12\frac{5}{15}=4\,\text{V}, \qquad I=\frac{12}{15\,\text{k}}=0.8\,\text{mA}
\end{aligned}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Circuitos DC y AC: Kirchhoff, Thévenin y Norton)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Circuitos DC y AC: Kirchhoff, Thévenin y Norton**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 3: Electrónica analógica: diodos, transistores y amplificadores

**Fundamento teórico:** En **Electrónica analógica: diodos, transistores y amplificadores**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Diodo.** Conduce con caída aproximadamente constante \(V_D\approx0.7\,\text{V}\) en silicio. En un rectificador de puente, dos diodos conducen por semiciclo:

\[
\begin{aligned}
V_{p,out} &= V_{p,in}-2V_D
\end{aligned}
\]

**BJT.** En activa, \(I_C=\beta I_B\) e \(I_E=(\beta+1)I_B\). La base controla una corriente mucho mayor.

**Op-amp ideal.** Con realimentación negativa, \(v_+=v_-\) e \(i_+=i_-=0\). Inversor: \(V_o/V_i=-R_f/R_{in}\). No inversor: \(1+R_f/R_1\).

**Ejemplo.** No inversor con \(R_1=1\,\text{k}\Omega\), \(R_f=10\,\text{k}\Omega\): \(A_v=11\). Con \(V_i=0.2\,\text{V}\), \(V_o=2.2\,\text{V}\) (si la alimentación lo permite).

#### Procedimiento y ejemplo resuelto paso a paso (Electrónica analógica: diodos, transistores y amplificadores)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Electrónica analógica: diodos, transistores y amplificadores**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 4: Electrónica digital: lógica y máquinas de estados

**Fundamento teórico:** En **Electrónica digital: lógica y máquinas de estados**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Las compuertas operan con \(\{0,1\}\): AND (\(A\cdot B\)), OR (\(A+B\)), NOT (\(\bar A\)). De Morgan:

\[
\begin{aligned}
\overline{A\cdot B}=\bar A+\bar B, \qquad \overline{A+B}=\bar A\cdot\bar B
\end{aligned}
\]

Karnaugh agrupa unos en bloques de \(2^n\) para eliminar variables. Un flip-flop D memoriza:

\[
\begin{aligned}
Q_{n+1} &= D \quad (\text{en el flanco de reloj})
\end{aligned}
\]

**Ejemplo.** \(F(A,B,C)=\sum m(1,3,5,7)\). Los cuatro mintérminos tienen \(C=1\): \(F=C\).

#### Procedimiento y ejemplo resuelto paso a paso (Electrónica digital: lógica y máquinas de estados)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Electrónica digital: lógica y máquinas de estados**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 5: Microcontroladores: GPIO, ADC, PWM e interrupciones

**Fundamento teórico:** En **Microcontroladores: GPIO, ADC, PWM e interrupciones**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**ADC.** Un conversor de \(N\) bits con referencia \(V_{ref}\) tiene \(2^N\) niveles:

\[
\begin{aligned}
\Delta V &= \frac{V_{ref}}{2^N-1}, \qquad \text{cuenta}=\operatorname{round}\left(\frac{V_{in}}{V_{ref}}(2^N-1)\right)
\end{aligned}
\]

**PWM.** El valor promedio de una onda cuadrada de ciclo de trabajo \(D\) es

\[
\begin{aligned}
V_{prom} &= D\,V_{cc}
\end{aligned}
\]

**Interrupciones.** Permiten atender un evento sin esperar en un bucle. El costo es el tiempo de entrada/salida a la rutina y el riesgo de condiciones de carrera.

**Ejemplo.** ADC de 10 bits, \(V_{ref}=5\,\text{V}\): \(\Delta V=5/1023=4.89\,\text{mV}\). Una lectura de 512 corresponde a \(2.50\,\text{V}\).

#### Procedimiento y ejemplo resuelto paso a paso (Microcontroladores: GPIO, ADC, PWM e interrupciones)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Microcontroladores: GPIO, ADC, PWM e interrupciones**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 6: Comunicaciones: modulación y detección de errores

**Fundamento teórico:** En **Comunicaciones: modulación y detección de errores**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Modular es montar la información sobre una portadora. AM varía la amplitud; FM, la frecuencia. La capacidad máxima de un canal con ruido es

\[
\begin{aligned}
C &= B\log_2(1+\text{SNR})
\end{aligned}
\]

**CRC.** Agrega bits de redundancia calculados como el resto de una división polinomial; detecta ráfagas de error. No corrige: si falla, se reenvía.

**Ejemplo.** \(B=1\,\text{MHz}\), \(\text{SNR}=100\) (20 dB):

\[
\begin{aligned}
C &= 10^6\log_2(101)=6.66\,\text{Mbit/s}
\end{aligned}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Comunicaciones: modulación y detección de errores)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Comunicaciones: modulación y detección de errores**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 7: Señales y sistemas: muestreo, Fourier y convolución

**Fundamento teórico:** En **Señales y sistemas: muestreo, Fourier y convolución**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Teorema de muestreo.** Para reconstruir una señal de ancho de banda \(f_{\max}\):

\[
\begin{aligned}
f_s &> 2f_{\max}
\end{aligned}
\]

En la práctica se usan 5–10 veces \(f_{\max}\) para dejar margen al filtro antialiasing.

**Fourier.** Toda señal periódica se descompone en senos y cosenos; un sistema LTI actúa sobre cada frecuencia por separado.

**Convolución.** La salida es \(y(t)=\int x(\tau)h(t-\tau)d\tau\): cada entrada pasada pesa según la respuesta al impulso.

#### Procedimiento y ejemplo resuelto paso a paso (Señales y sistemas: muestreo, Fourier y convolución)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Señales y sistemas: muestreo, Fourier y convolución**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 8: DSP: filtros digitales y compresión

**Fundamento teórico:** En **DSP: filtros digitales y compresión**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un filtro FIR de orden \(M\) calcula

\[
\begin{aligned}
y[n] &= \sum_{k=0}^{M} b_k x[n-k]
\end{aligned}
\]

Es siempre estable (no tiene polos) y de fase lineal si los coeficientes son simétricos. Un IIR usa salida pasada y puede ser más eficiente, pero puede volverse inestable.

**Aliasing.** Si \(f_s<2f_{\max}\), las frecuencias altas se pliegan sobre las bajas y ya no se pueden separar. No hay software que lo arregle: hay que filtrar antes de muestrear.

**Cuantización.** Cada bit agrega 6.02 dB de relación señal-ruido ideal.

#### Procedimiento y ejemplo resuelto paso a paso (DSP: filtros digitales y compresión)

- **Paso 1 — Reduce al formato estándar del dominio:** En **DSP: filtros digitales y compresión**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 9: Instrumentación: calibración, DAQ e incertidumbre

**Fundamento teórico:** En **Instrumentación: calibración, DAQ e incertidumbre**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Calibración lineal.** Se ajusta \(y=mx+b\) con patrones conocidos. La sensibilidad es \(m\); el offset, \(b\).

**Resolución y exactitud no son lo mismo.** Resolución es el cambio mínimo detectable; exactitud, la cercanía al valor real. Un ADC de 16 bits puede ser preciso y estar mal calibrado.

**Incertidumbre.** Para una suma, las incertidumbres absolutas se combinan en cuadratura:

\[
\begin{aligned}
u_{total} &= \sqrt{u_1^2+u_2^2+\cdots}
\end{aligned}
\]

**Ejemplo.** Sensor de \(0\text{–}10\,\text{V}\) con ADC de 12 bits: \(\Delta V=10/4095=2.44\,\text{mV}\). Un error de calibración de \(50\,\text{mV}\) es 20 veces la resolución: la exactitud manda.

### Tema 10: Control automático: realimentación, PID y estabilidad

**Fundamento teórico:** En **Control automático: realimentación, PID y estabilidad**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

PID en forma paralela:

\[
\begin{aligned}
u(t) &= K_p e(t)+K_i\int e\,dt+K_d\frac{de}{dt}
\end{aligned}
\]

El integrador elimina el error ante escalón; el derivativo anticipa pero amplifica ruido. La estabilidad exige que todos los polos del lazo estén en el semiplano izquierdo.

**Tiempo de muestreo.** Debe ser al menos 10 veces menor que la constante de tiempo dominante. Si el lazo es más rápido que el muestreo, el control discreto se vuelve inestable aunque el continuo no lo sea.

#### Procedimiento y ejemplo resuelto paso a paso (Control automático: realimentación, PID y estabilidad)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Control automático: realimentación, PID y estabilidad**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 11: Potencia: conversión, eficiencia y disipación

**Fundamento teórico:** En **Potencia: conversión, eficiencia y disipación**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Eficiencia.**

\[
\begin{aligned}
\eta &= \frac{P_{out}}{P_{in}}
\end{aligned}
\]

**Regulador lineal.** Disipa la diferencia de voltaje por la corriente:

\[
\begin{aligned}
P_{dis} &= (V_{in}-V_{out})I
\end{aligned}
\]

**Conmutación.** El MOSFET se comporta como \(R_{DS(on)}\): \(P=I^2R_{DS(on)}\). La eficiencia típica supera el 85%.

**Ejemplo.** Pasar de \(12\,\text{V}\) a \(5\,\text{V}\) con \(1\,\text{A}\) en lineal: \(P_{dis}=7\,\text{W}\), \(\eta=5/12=41.7\%\). En un buck con 90% de eficiencia, la pérdida sería \(0.56\,\text{W}\).

#### Procedimiento y ejemplo resuelto paso a paso (Potencia: conversión, eficiencia y disipación)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Potencia: conversión, eficiencia y disipación**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 12: PCB: esquemático, ERC, DRC y fabricación

**Fundamento teórico:** En **PCB: esquemático, ERC, DRC y fabricación**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Resistencia de una pista.** \(R=\rho L/A\), con \(\rho\approx1.68\times10^{-8}\,\Omega\cdot\text{m}\) para cobre. Una pista de \(1\,\text{mm}\) de ancho y \(35\,\mu\text{m}\) de espesor tiene sección \(3.5\times10^{-8}\,\text{m}^2\).

**Caída de voltaje.** \(V=IR\). Si la caída es grande, el sensor mide mal o el regulador pierde regulación.

**Buenas prácticas.** Plano de masa continuo, desacoplo cerámico junto a cada integrado, separar potencia de señal, y verificar ERC (conexiones) y DRC (dimensiones) antes de fabricar.

**Ejemplo.** Pista de \(10\,\text{cm}\), \(1\,\text{A}\):

\[
\begin{aligned}
R &= \frac{(1.68\times10^{-8})(0.1)}{3.5\times10^{-8}}=0.048\,\Omega \\
V &= IR=0.048\,\text{V}=48\,\text{mV}
\end{aligned}
\]

#### Procedimiento y ejemplo resuelto paso a paso (PCB: esquemático, ERC, DRC y fabricación)

- **Paso 1 — Reduce al formato estándar del dominio:** En **PCB: esquemático, ERC, DRC y fabricación**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 13: Sistemas embebidos: RTOS, buses y firmware

**Fundamento teórico:** En **Sistemas embebidos: RTOS, buses y firmware**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un RTOS planifica tareas por prioridad. El **priority inversion** ocurre cuando una tarea de baja prioridad retiene un recurso que necesita una de alta; se resuelve con herencia de prioridad o con un mutex acotado.

**Buses.**
- UART: asíncrono, punto a punto.
- I²C: dos hilos, direcciones, hasta \(400\,\text{kHz}\) típico.
- SPI: cuatro hilos, full-duplex, decenas de MHz.

**Watchdog.** Reinicia el sistema si el firmware deja de refrescarlo; es la última defensa contra un bloqueo.

#### Procedimiento y ejemplo resuelto paso a paso (Sistemas embebidos: RTOS, buses y firmware)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Sistemas embebidos: RTOS, buses y firmware**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 14: Programación de bajo nivel: C, memoria y depuración

**Fundamento teórico:** En **Programación de bajo nivel: C, memoria y depuración**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

En C, un puntero guarda una dirección; la aritmética avanza en unidades del tipo apuntado. `volatile` impide que el compilador optimice accesos a registros de hardware o variables modificadas por una interrupción.

**Errores típicos.** Buffer overflow, uso después de liberar, condición de carrera y desbordamiento de enteros. Se detectan con sanitizers, revisiones y pruebas de estrés, no “leyendo el código”.

#### Procedimiento y ejemplo resuelto paso a paso (Programación de bajo nivel: C, memoria y depuración)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Programación de bajo nivel: C, memoria y depuración**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 15: Electromagnetismo: Faraday y líneas de transmisión

**Fundamento teórico:** En **Electromagnetismo: Faraday y líneas de transmisión**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

**Ley de Faraday.**

\[
\begin{aligned}
v &= -N\frac{d\Phi}{dt}
\end{aligned}
\]

Explica el transformador, el motor y el ruido inducido en cables largos.

**Línea de transmisión.** La impedancia característica es

\[
\begin{aligned}
Z_0 &= \sqrt{\frac{L}{C}}
\end{aligned}
\]

y una línea mal terminada refleja parte de la señal. En baja frecuencia se desprecia; en RF y en cables largos, no.

#### Procedimiento y ejemplo resuelto paso a paso (Electromagnetismo: Faraday y líneas de transmisión)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Electromagnetismo: Faraday y líneas de transmisión**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 16: Gestión profesional: requisitos, riesgos y evidencia

**Fundamento teórico:** En **Gestión profesional: requisitos, riesgos y evidencia**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un requisito verificable tiene condición, umbral y método de prueba. “El sensor debe ser preciso” no es verificable; “error ≤ 0.5 °C entre 0 y 50 °C, calibrado contra patrón” sí.

**Riesgo.** Se prioriza con \(RPN=S\times O\times D\) (severidad, ocurrencia, detección). Un fallo de seguridad con \(S=10\) no se acepta aunque sea improbable.

**Evidencia.** Registro de calibración, versión de firmware, condiciones de prueba y resultados. Sin evidencia, la simulación no acredita el dispositivo.

#### Procedimiento y ejemplo resuelto paso a paso (Gestión profesional: requisitos, riesgos y evidencia)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Gestión profesional: requisitos, riesgos y evidencia**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

### Tema 17: PLC y control industrial: ciclo de scan e IEC 61131-3

**Fundamento teórico:** En **PLC y control industrial: ciclo de scan e IEC 61131-3**, el análisis en ingeniería de control traduce la dinámica física del sistema en relaciones entrada-salida manipulables (dominio del tiempo, plano complejo \(s\) o respuesta en frecuencia). Comprender el significado físico de cada parámetro (ganancia, constante de tiempo, polos y ceros) te permite predecir estabilidad y desempeño antes de calcular cualquier controlador.

Un PLC ejecuta un ciclo repetido: lee entradas, resuelve la lógica, escribe salidas y actualiza el watchdog. El **tiempo de scan** debe ser menor que la dinámica del proceso; si no, el control llega tarde.

IEC 61131-3 define lenguajes: Ladder (LD), texto estructurado (ST), diagrama de bloques (FBD), lista de instrucciones (IL) y secuencia (SFC).

```text
(* Texto estructurado: enclavamiento de motor *)
IF start AND NOT stop AND NOT fault THEN
    motor := TRUE;
ELSIF stop OR fault THEN
    motor := FALSE;
END_IF;
```

**Ejemplo.** Si el scan es de \(10\,\text{ms}\) y el proceso tiene \(\tau=2\,\text{s}\), hay 200 scans por constante de tiempo: suficiente. Con \(\tau=20\,\text{ms}\), el PLC no puede controlar ese lazo.

### Tema 18: Ejercicios integradores

#### Ejercicio 1 (Nivel 1 · Básico)

Un divisor usa \(R_1=4.7\,\text{k}\Omega\) y \(R_2=10\,\text{k}\Omega\) con \(V_{in}=5\,\text{V}\). Halla \(V_{out}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{out} &= 5\frac{10}{14.7}=3.40\,\text{V}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)

ADC de 12 bits y \(V_{ref}=3.3\,\text{V}\). ¿Qué resolución tiene y qué cuenta entrega \(1.65\,\text{V}\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\Delta V &= \frac{3.3}{4095}=0.806\,\text{mV} \\
\text{cuenta} &= \frac{1.65}{3.3}(4095)=2047.5 \approx 2048
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

PWM de \(3.3\,\text{V}\) con \(D=0.25\) sobre una carga resistiva. ¿Voltaje promedio y potencia media en \(100\,\Omega\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
V_{prom} &= 0.25(3.3)=0.825\,\text{V} \\
P_{media} &= \frac{D V^2}{R} = \frac{0.25(10.89)}{100}=0.0272\,\text{W}
\end{aligned}
\]

No se usa \(V_{prom}^2/R\): la potencia media depende del valor eficaz, no del promedio.

</details>

#### Ejercicio 4 (Nivel 3 · Tipo Parcial)

Una señal de \(2\,\text{kHz}\) se muestrea a \(3\,\text{kHz}\). ¿Qué ocurre y cómo se evita?

<details>
<summary>Ver solución paso a paso</summary>

\(f_s=3\,\text{kHz}<2(2\,\text{kHz})=4\,\text{kHz}\): no cumple Nyquist. La componente de \(2\,\text{kHz}\) se pliega a \(|3-2|=1\,\text{kHz}\) y aparece como una señal falsa. Se evita con un filtro pasa-bajos analógico antes del ADC y subiendo \(f_s\) por encima de \(4\,\text{kHz}\).

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Diseña un regulador lineal de \(9\,\text{V}\) a \(3.3\,\text{V}\) con \(0.5\,\text{A}\). Calcula la potencia disipada y la eficiencia. ¿Qué alternativa usarías?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
P_{dis} &= (9-3.3)(0.5)=2.85\,\text{W} \\
\eta &= \frac{3.3}{9}=36.7\%
\end{aligned}
\]

Con \(2.85\,\text{W}\) hace falta disipador. Alternativa: convertidor buck, con eficiencia típica del 85–90% y mucha menos pérdida.

</details>

**Referencia de estudio:** Floyd, *Dispositivos electrónicos*; Malvino & Bates, *Principios de electrónica*; Ogata, *Ingeniería de control moderna*; IEC 61131-3.

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 28](/curso/control-1/28) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **control-1**.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios integradores)

- **Paso 1 — Reduce al formato estándar del dominio:** En **Ejercicios integradores**, expresa la planta o polinomio en su forma normalizada (ganancia DC \(K\), constante de tiempo \(\tau\), \(\omega_n, \zeta\) o matrices \((A,B,C,D)\)).
- **Paso 2 — Calcula polos, ceros o márgenes clave:** Aplica el criterio correspondiente (Routh, ángulo/magnitud, Bode, Nyquist o Ackermann) mostrando cada fila o término intermedio.
- **Paso 3 — Contrasta con las especificaciones de diseño:** Verifica estabilidad absoluta (todos los polos en \(\operatorname{Re}\{s\}<0\)) y desempeño (\(M_p, t_s, e_{ss}\)).

*Ejemplo rápido:* Dada la planta de prueba \(G(s)=\frac{4}{s+2}\) en lazo unitario, la función cerrada es \(T(s)=\frac{4}{s+6}\), el polo se mueve a \(s=-6\) (estable), \(\tau=1/6\,\text{s}\) y el valor estacionario ante escalón es \(T(0)=4/6=0.667\).

