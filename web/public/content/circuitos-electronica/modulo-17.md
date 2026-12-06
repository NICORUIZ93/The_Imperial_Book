# Módulo 17: Electrónica secuencial (flip-flops, contadores) e integración de sistemas

Añadirás memoria y reloj a la lógica digital mediante flip-flops síncronos, contadores y máquinas de estado finitas.

### Tema 1: Teoría puntual y esquema eléctrico

A diferencia de un circuito combinacional, un circuito **secuencial** recuerda su estado previo usando celdas de memoria sincronizadas por un reloj (**Flip-Flops**). Un **Flip-Flop D** copia la entrada \(D\) a la salida \(Q\) exactamente en el **flanco de subida** (\(\uparrow\)) del reloj. Con \(k\) flip-flops se pueden codificar hasta \(2^k\) estados distintos.

\[
Q_{n+1} = D \quad (\text{en } \uparrow \text{CLK}), \qquad N_{\text{estados}} \le 2^k, \qquad f_{\text{out}} = \frac{f_{\text{CLK}}}{2^k}
\]

![Símbolo de Flip-Flop D disparado por flanco y diagrama temporal](/content/figures/circuitos/m17-flipflop-d.svg)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Número mínimo de flip-flops y divisor de frecuencia

Diseña un contador de décadas (0 a 9, módulo 10) y calcula la frecuencia de salida de un divisor binario de 4 bits con reloj de \(16\,\text{kHz}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
2^3 = 8 < 10 \le 2^4 = 16 &\implies \text{Se requieren } \mathbf{4\text{ flip-flops}} \\
f_{\text{out}} &= \frac{16\,\text{kHz}}{2^4} = \frac{16\,\text{kHz}}{16} = 1\,\text{kHz}
\end{aligned}
\]

#### Ejemplo 2: Máquina de estados con histéresis para control de bomba

Una bomba se enciende si el nivel cae a \(\le 20\%\) y se apaga al llegar a \(\ge 80\%\). Determina su estado ante la secuencia de niveles \(50\%, 18\%, 45\%, 82\%, 60\%\) partiendo de APAGADA.

**Desarrollo paso a paso:**

\[
\begin{aligned}
50\% &\to \text{APAGADA} \;(\text{conserva estado}) \\
18\% &\to \text{ENCENDIDA} \;(\le 20\%) \\
45\% &\to \text{ENCENDIDA} \;(\text{memoria activa}) \\
82\% &\to \text{APAGADA} \;(\ge 80\%) \\
60\% &\to \text{APAGADA} \;(\text{histéresis evita encendidos repetidos})
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

¿Cuántos estados máximos codifican 5 flip-flops?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2^5 = 32 \text{ estados (del } 0 \text{ al } 31\text{)}
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Un Flip-Flop T (toggle) recibe \(f_{\text{CLK}} = 1\,\text{kHz}\). ¿Cuál es la frecuencia en \(Q\)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
f_Q = \frac{1000}{2} = 500\,\text{Hz}
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

¿Cuántos flip-flops mínimos necesita un contador de segundos (0 a 59, módulo 60)?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
2^5 = 32 < 60 \le 2^6 = 64 \implies 6\text{ flip-flops}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Un registro de desplazamiento de 8 bits recibe datos serie a \(f_{\text{CLK}} = 1\,\text{MHz}\). ¿Cuánto tarda en cargarse un byte completo?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
T_{\text{byte}} = 8 \times T_{\text{CLK}} = 8 \times 1\,\mu\text{s} = 8\,\mu\text{s}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Conecta toda la cadena: un sensor entrega \(0\text{–}100\,\text{mV}\) con ruido HF y quieres leerlo en un ADC de \(0\text{–}5\,\text{V}\). ¿Qué dos etapas analógicas van antes del ADC y con qué ganancia?

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{1) Filtro pasa-bajos RC antialiasing} \quad + \quad \text{2) Op-Amp no inversor de ganancia } A_v = \frac{5\,\text{V}}{0.1\,\text{V}} = 50
\end{aligned}
\]

</details>

**Referencia de estudio:** Floyd, *Fundamentos de Sistemas Digitales* (9ª ed.), Caps. 7–8. Siguiente curso: [Señales, Sistemas y Automatización](/curso/senales-sistemas/0).
