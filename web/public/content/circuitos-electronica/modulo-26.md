# Módulo 26: Taller integrador de Circuitos y Electrónica

**Vienes de:** [Circuitos, módulo 25](/curso/circuitos-electronica/25) — completaste el recorrido completo de Circuitos DC, AC, Transitorios y Electrónica.
**Necesitas:** Dominio de los módulos 0 al 25.
**Al terminar podrás:**
- Resolver problemas completos de nivel parcial universitario en DC, transitorios, AC, potencia y electrónica analógica.
- Continuar sin vacíos con [Señales, Sistemas y Automatización, módulo 0](/curso/senales-sistemas/0).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Taller integrador de Circuitos y Electrónica**.

### Tema 1: Problemas tipo parcial de DC y teoremas · Aplicación · 45 min

#### Problema de apertura
Integra todo Circuitos y Electrónica en problemas de nivel parcial universitario antes de pasar a Señales y Sistemas.

#### Ejercicio 1 (Examen · Nodos)

![Análisis nodal con supernodo](/content/figures/circuitos/c08-thevenin.svg)

Entre \(V_1\) y \(V_2\) hay \(6\,\text{V}\) (\(+\) en \(V_1\)). \(V_1\) tiene \(2\,\Omega\) a tierra y entra \(5\,\text{A}\); \(V_2\) tiene \(3\,\Omega\) a tierra. Halla \(V_1, V_2\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_1 - V_2 = 6\); \(5 = \frac{V_1}{2} + \frac{V_2}{3} \implies 30 = 3(V_2+6) + 2V_2 = 5V_2 + 18 \implies \mathbf{V_2 = 2.4\,\text{V},\; V_1 = 8.4\,\text{V}}\).

</details>

#### Ejercicio 2 (Examen · Thévenin)

![Máxima transferencia con dos fuentes](/content/figures/circuitos/c08-thevenin.svg)

En el circuito de superposición (\(12\,\text{V}\) vía \(6\,\Omega\) y \(2\,\text{A}\) paralela sobre \(3\,\Omega\)), halla la carga \(R_L\) óptima y \(P_{\max}\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_{\text{th}} = 8\,\text{V}\), \(R_{\text{th}} = 2\,\Omega\). Luego \(R_L = \mathbf{2\,\Omega}\) y \(P_{\max} = \frac{8^2}{4(2)} = \mathbf{8\,\text{W}}\).

</details>

#### Ejercicio 3 (Examen · Op-Amp)

![Op-amp inversor con carga](/content/figures/circuitos/c08-thevenin.svg)

Inversor con \(V_i = 2\,\text{V}, R_1 = 5\,\text{k}\Omega, R_f = 25\,\text{k}\Omega\) y carga \(R_L = 5\,\text{k}\Omega\). Halla \(V_o\) y la corriente total de salida del op-amp.

<details>
<summary>Ver solución paso a paso</summary>

\(V_o = -5(2) = \mathbf{-10\,\text{V}}\). \(I_f = 0.4\,\text{mA}\), \(I_L = 2\,\text{mA} \implies I_o = \mathbf{2.4\,\text{mA}}\).

</details>

#### Ejercicio 4 (Examen · Kirchhoff)

![Balance de potencias](/content/figures/circuitos/c08-thevenin.svg)

Comprueba la potencia de la fuente de \(20\,\text{V}\) del circuito de dos mallas (\(I_1 = 3.636\,\text{A}\)).

<details>
<summary>Ver solución paso a paso</summary>

Entrega \(20(3.636) = \mathbf{72.73\,\text{W}}\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas tipo parcial de DC y teoremas)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Problemas tipo parcial de DC y teoremas**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Problemas tipo parcial de DC y teoremas** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Problemas tipo parcial de transitorios y AC · Aplicación · 45 min

**Fundamento teórico:** En **Problemas tipo parcial de transitorios y AC**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Ejercicio 1 (Examen · Primer orden)

![RC con interruptor](/content/figures/circuitos/c13-rlc-serie.svg)

Un capacitor de \(20\,\mu\text{F}\) parte de \(v_C(0)=4\,\text{V}\) y se conecta en \(t=0\) a \(10\,\text{V}\) vía \(5\,\text{k}\Omega\). Halla \(v_C(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(\tau = 5\,\text{k}(20\,\mu\text{F}) = 0.1\,\text{s}\). \(\mathbf{v_C(t) = 10 - 6e^{-10t}\,\text{V}}\).

</details>

#### Ejercicio 2 (Examen · Segundo orden)

![RLC subamortiguado](/content/figures/circuitos/c13-rlc-serie.svg)

Un RLC serie tiene \(R = 4\,\Omega, L = 1\,\text{H}, C = 0.05\,\text{F}\). Calcula \(\alpha, \omega_0, \omega_d\).

<details>
<summary>Ver solución paso a paso</summary>

\(\alpha = 2\,\text{Np/s},\; \omega_0 = \sqrt{20} \approx 4.472\,\text{rad/s},\; \omega_d = \sqrt{20 - 4} = \mathbf{4\,\text{rad/s}}\).

</details>

#### Ejercicio 3 (Examen · Fasores)

![Divisor de impedancias](/content/figures/circuitos/c13-rlc-serie.svg)

Fuente \(10\angle 0^\circ\,\text{V}\) sobre \(R = 6\,\Omega\) en serie con \(Z_L = j8\,\Omega\). Halla \(\mathbf{V}_L\).

<details>
<summary>Ver solución paso a paso</summary>

\(\mathbf{V}_L = 10\frac{j8}{6+j8} = \mathbf{8\angle 36.87^\circ\,\text{V}}\).

</details>

#### Ejercicio 4 (Examen · Potencia AC)

![Corrección de factor de potencia](/content/figures/circuitos/c13-rlc-serie.svg)

Una carga de \(1200\,\text{W}\) con \(\text{fp}=0.6\) atraso a \(120\,\text{V}, 60\,\text{Hz}\) se corrige a \(\text{fp}=1\). Halla \(Q_C\) y \(C\).

<details>
<summary>Ver solución paso a paso</summary>

\(Q_C = 1200\tan(53.13^\circ) = \mathbf{1600\,\text{var}}\), \(C = \frac{1600}{377(120^2)} \approx \mathbf{294.7\,\mu\text{F}}\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas tipo parcial de transitorios y AC)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Problemas tipo parcial de transitorios y AC**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Problemas tipo parcial de transitorios y AC** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Problemas tipo parcial de electrónica analógica · Aplicación · 45 min

**Fundamento teórico:** En **Problemas tipo parcial de electrónica analógica**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Ejercicio 1 (Examen · Zener)

![Regulador bajo carga](/content/figures/circuitos/c20-bjt-divisor.svg)

\(V_i = 15\,\text{V}, R_s = 100\,\Omega, V_Z = 5\,\text{V}, R_L = 100\,\Omega\). Halla \(I_Z\).

<details>
<summary>Ver solución paso a paso</summary>

\(I_s = (15-5)/100 = 100\,\text{mA}\), \(I_L = 5/100 = 50\,\text{mA} \implies I_Z = \mathbf{50\,\text{mA}}\).

</details>

#### Ejercicio 2 (Examen · BJT DC)

![Realimentación de colector](/content/figures/circuitos/c20-bjt-divisor.svg)

\(V_{CC} = 12\,\text{V}, R_C = 2\,\text{k}\Omega, R_B = 200\,\text{k}\Omega, \beta = 100\). Halla \(I_C\) y \(V_{CE}\).

<details>
<summary>Ver solución paso a paso</summary>

\(I_B = \frac{11.3}{200\,\text{k} + 101(2\,\text{k})} = 28.11\,\mu\text{A} \implies I_C = \mathbf{2.81\,\text{mA}},\; V_{CE} \approx \mathbf{6.32\,\text{V}}\).

</details>

#### Ejercicio 3 (Examen · BJT AC)

![Ganancia en pequeña señal](/content/figures/circuitos/c20-bjt-divisor.svg)

Con \(I_{CQ} = 2.58\,\text{mA}\) y \(R_C \parallel R_L = 2\,\text{k}\Omega\), halla \(A_v\).

<details>
<summary>Ver solución paso a paso</summary>

\(g_m = 0.1\,\text{S} \implies A_v = \mathbf{-200}\).

</details>

#### Ejercicio 4 (Examen · Op-Amp PI)

![Controlador analógico](/content/figures/circuitos/c20-bjt-divisor.svg)

Diseña \(R_f\) y \(C_f\) con \(R_1 = 10\,\text{k}\Omega\) para \(K_p = 4\) y \(K_i = 10\,\text{s}^{-1}\).

<details>
<summary>Ver solución paso a paso</summary>

\(R_f = 4 R_1 = \mathbf{40\,\text{k}\Omega}\), \(C_f = \frac{1}{10\cdot 10^4} = \mathbf{10\,\mu\text{F}}\).

</details>

#### Procedimiento y ejemplo resuelto paso a paso (Problemas tipo parcial de electrónica analógica)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Problemas tipo parcial de electrónica analógica**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Problemas tipo parcial de electrónica analógica** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 4: Simulacro de examen con solución · Aplicación · 60 min

#### Ejercicio 1 (Simulacro · Punto 1)

![Bode de primer orden](/content/figures/circuitos/c18-bode-rc.svg)

Un filtro RC tiene \(R = 1\,\text{k}\Omega, C = 1\,\mu\text{F}\). Halla \(\omega_c\) y la ganancia en dB a \(\omega = 100\,000\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

\(\omega_c = 1000\,\text{rad/s}\). A 2 décadas por encima: \(\mathbf{-40\,\text{dB}}\).

</details>

#### Ejercicio 2 (Simulacro · Punto 2)

![Trifásico Y-Y](/content/figures/circuitos/c18-bode-rc.svg)

En estrella con \(V_f = 220\,\text{V}\), carga \(Z_Y = 10\angle 0^\circ\,\Omega\), halla \(V_L\) y \(P_{3\phi}\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_L = 220\sqrt{3} \approx \mathbf{381\,\text{V}}\), \(P_{3\phi} = 3\frac{220^2}{10} = \mathbf{14\,520\,\text{W}}\).

</details>

#### Ejercicio 3 (Simulacro · Punto 3)

![Energía en inductor y capacitor](/content/figures/circuitos/c18-bode-rc.svg)

Un circuito DC estable con \(V = 10\,\text{V}, R = 5\,\Omega\) en serie con \(L = 0.4\,\text{H}\) y un capacitor \(C = 100\,\mu\text{F}\) en paralelo con la salida. Halla la energía total almacenada.

<details>
<summary>Ver solución paso a paso</summary>

En DC estable, \(L\) es corto y \(C\) abierto: \(I_L = 10/5 = 2\,\text{A}\), \(V_C = 0\,\text{V}\). Energía total: \(\frac{1}{2}(0.4)(4) + 0 = \mathbf{0.8\,\text{J}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué método (DC, Thévenin, Laplace/EDO o Fasores) aplica a cada enunciado.

<details>
<summary>Comprobar predicción</summary>

DC constante -> nodos/Thévenin; transitorio -> EDO 1.º/2.º orden; senoide estable -> fasores.

</details>

#### Detecta el error
Revisa los errores clásicos de signo, cuadrante fasorial y saturación BJT en las soluciones paso a paso.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 25](/curso/circuitos-electronica/25).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
Continúa ahora con [Señales y Sistemas, módulo 0](/curso/senales-sistemas/0).

## Resumen de fórmulas
Continúa ahora con el último escalón antes de Ogata: [Señales, Sistemas y Automatización, módulo 0](/curso/senales-sistemas/0).

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill.
- Boylestad, R. *Electrónica: teoría de circuitos y dispositivos electrónicos*, Pearson.

#### Procedimiento y ejemplo resuelto paso a paso (Simulacro de examen con solución)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Simulacro de examen con solución**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Simulacro de examen con solución** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

