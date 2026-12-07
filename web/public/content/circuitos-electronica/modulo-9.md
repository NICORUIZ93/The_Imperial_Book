# Módulo 9: Amplificador operacional ideal

**Vienes de:** [Circuitos, módulo 8](/curso/circuitos-electronica/8) — ya dominas Thévenin y análisis nodal.
**Necesitas:** Análisis nodal ([Módulo 5](/curso/circuitos-electronica/5)).
**Al terminar podrás:**
- Justificar las dos reglas de oro del op-amp ideal con realimentación negativa (\(v_+ = v_-\) e \(i_+ = i_- = 0\)).
- Deducir las ganancias del inversor, no inversor, sumador y seguidor.
- Calcular corrientes de salida y carga en problemas tipo parcial (incluida la captura real).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Amplificador operacional ideal**.

### Tema 1: Modelo del op-amp y por qué v+ = v- e i = 0 · Aplicación · 30 min

**Fundamento teórico:** En **Modelo del op-amp y por qué v+ = v- e i = 0**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
Un amplificador operacional real tiene ganancia \(10^5\), pero en lazo abierto satura al instante. ¿Qué logra conectarle una resistencia desde su salida hacia su entrada inversora?

Un amplificador operacional (op-amp) amplifica la diferencia entre sus entradas por una ganancia en lazo abierto gigantesca (\(A \sim 10^5\text{–}10^6\)): \(V_o = A(v_+ - v_-)\). Como \(V_o\) está acotado (por ejemplo \(\pm 15\,\text{V}\)) cuando hay **realimentación negativa** (de la salida hacia \(v_-\)), la diferencia \(v_+ - v_- = V_o / A \approx 0\), y su impedancia de entrada es tan enorme que no entra corriente:

\[
\boxed{\,v_+ = v_- \quad \text{(cortocircuito virtual)}, \qquad i_+ = i_- = 0\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Modelo del op-amp y por qué v+ = v- e i = 0)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Modelo del op-amp y por qué v+ = v- e i = 0**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Modelo del op-amp y por qué v+ = v- e i = 0** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Amplificador inversor y no inversor deducidos · Aplicación · 35 min

En el **inversor** de la figura, \(v_+ = 0 \implies v_- = 0\). Aplicando LKC en el nodo \(v_-\) (como \(i_- = 0\)):

\[
\frac{V_i - 0}{R_1} + \frac{V_o - 0}{R_f} = 0 \implies \boxed{\,\frac{V_o}{V_i} = -\frac{R_f}{R_1}\,}
\]

![Amplificador operacional inversor](/content/figures/circuitos/c09-opamp-inversor.svg)

Para el **no inversor** (la señal \(V_i\) entra en \(v_+\) y \(R_1\) va a tierra desde \(v_-\)), \(v_- = V_i\) y \(R_1, R_f\) forman un divisor desde \(V_o\): \(V_i = V_o \frac{R_1}{R_1 + R_f} \implies \boxed{\,\frac{V_o}{V_i} = 1 + \frac{R_f}{R_1}\,}\).

#### Ejemplo resuelto 2.1: Problema de examen — Op-Amp inversor con carga \(R_L = 25\,\text{k}\Omega\)
Calcula \(I\), \(V_o\), \(I_L\) y \(I_o\) para el amplificador operacional ideal de la figura (\(V_i = 1\,\text{V}\), \(R_1 = 10\,\text{k}\Omega\), \(R_f = 100\,\text{k}\Omega\), \(R_L = 25\,\text{k}\Omega\)):

![Problema real: Op-Amp inversor con carga RL = 25 kΩ](/content/figures/circuitos/c09-opamp-carga-25k.svg)

**Solución paso a paso:**
1. Por tierra virtual: \(V_p = V_n = 0\,\text{V}\).
2. Corriente de entrada y realimentación: \(I = \frac{1 - 0}{10\,\text{k}\Omega} = \mathbf{0.1\,\text{mA}}\).
3. Voltaje de salida: \(V_o = -\frac{100\,\text{k}\Omega}{10\,\text{k}\Omega}(1\,\text{V}) = \mathbf{-10\,\text{V}}\).
4. Corriente en la carga \(R_L = 25\,\text{k}\Omega\) (con la flecha hacia arriba): \(I_L = \frac{0 - (-10)}{25\,\text{k}\Omega} = \mathbf{0.4\,\text{mA}}\) hacia arriba.
5. LKC en el nodo de salida \(V_o\): el op-amp **absorbe** ambas corrientes: \(I_o = I + I_L = 0.1 + 0.4 = \mathbf{0.5\,\text{mA}}\).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Amplificador inversor básico](/content/figures/circuitos/c09-opamp-inversor.svg)

En el amplificador inversor de la figura, \(R_1 = 2\,\text{k}\Omega\), \(R_f = 10\,\text{k}\Omega\) y \(V_i = 1.5\,\text{V}\). Calcula \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\[V_o = -\frac{R_f}{R_1}V_i = -\frac{10}{2}(1.5) = \mathbf{-7.5\,\text{V}}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Amplificador no inversor](/content/figures/circuitos/c09-opamp-inversor.svg)

Un amplificador no inversor recibe \(V_i = 0.8\,\text{V}\) en su entrada \(+\) y tiene \(R_1 = 1\,\text{k}\Omega\) a tierra y \(R_f = 9\,\text{k}\Omega\). Calcula \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\[V_o = \left(1 + \frac{R_f}{R_1}\right)V_i = \left(1 + \frac{9}{1}\right)(0.8) = \mathbf{8\,\text{V}}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Seguidor de voltaje (buffer)](/content/figures/circuitos/c09-opamp-inversor.svg)

Si conectas la salida directamente a la entrada inversora (\(R_f = 0, R_1 = \infty\)) y aplicas \(3.3\,\text{V}\) en \(v_+\), ¿qué voltaje entrega \(V_o\)?

<details>
<summary>Ver solución paso a paso</summary>

Como \(v_- = v_+\) y \(v_- = V_o\), entonces \(\mathbf{V_o = 3.3\,\text{V}}\) (aisla impedancias sin cargar la fuente).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Amplificador sumador inversor](/content/figures/circuitos/c09-opamp-inversor.svg)

Dos entradas \(V_1 = 2\,\text{V}\) (por \(10\,\text{k}\Omega\)) y \(V_2 = -1\,\text{V}\) (por \(5\,\text{k}\Omega\)) entran al nodo \(v_-\) con \(R_f = 20\,\text{k}\Omega\). Halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

LKC en el nodo virtual \(v_- = 0\): \(\frac{2}{10\,\text{k}} + \frac{-1}{5\,\text{k}} + \frac{V_o}{20\,\text{k}} = 0 \implies 0.2 - 0.2 + \frac{V_o}{20} = 0 \implies \mathbf{V_o = 0\,\text{V}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Saturación de rieles](/content/figures/circuitos/c09-opamp-inversor.svg)

Un op-amp alimentado con \(\pm 12\,\text{V}\) tiene ganancia \(-15\) y recibe \(V_i = 1.2\,\text{V}\). ¿Qué entrega realmente a la salida?

<details>
<summary>Ver solución paso a paso</summary>

Idealmente sería \(-15(1.2) = -18\,\text{V}\), pero no puede superar la alimentación: **satura en \(-12\,\text{V}\)**.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Amplificador diferencial](/content/figures/circuitos/c09-opamp-inversor.svg)

En un amplificador diferencial con las cuatro resistencias iguales \(R = 10\,\text{k}\Omega\), \(V_1 = 3.2\,\text{V}\) (rama inversora) y \(V_2 = 5.0\,\text{V}\) (rama no inversora). Halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\[V_o = V_2 - V_1 = 5.0 - 3.2 = \mathbf{1.8\,\text{V}}\]

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Dos etapas en cascada](/content/figures/circuitos/c09-opamp-inversor.svg)

Una primera etapa inversora (\(R_1 = 2\,\text{k}\Omega, R_f = 6\,\text{k}\Omega\)) alimenta a una segunda etapa no inversora (\(R_a = 1\,\text{k}\Omega, R_b = 4\,\text{k}\Omega\)). Si \(V_i = 0.5\,\text{V}\), halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_{o1} = -3(0.5) = -1.5\,\text{V}\). \(V_o = (1 + 4/1)(-1.5) = \mathbf{-7.5\,\text{V}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Corriente de salida con carga en inversor](/content/figures/circuitos/c09-opamp-inversor.svg)

En el circuito inversor con \(V_i = 2\,\text{V}, R_1 = 4\,\text{k}\Omega, R_f = 12\,\text{k}\Omega\) y carga \(R_L = 3\,\text{k}\Omega\) a tierra, calcula \(V_o\) y la corriente que entrega el pin de salida del op-amp.

<details>
<summary>Ver solución paso a paso</summary>

\(V_o = -3(2) = -6\,\text{V}\). Corriente desde \(v_-=0\) hacia salida: \(0.5\,\text{mA}\). Corriente hacia carga \(R_L\): \(6/3\,\text{k} = 2\,\text{mA}\). El op-amp absorbe \(I_o = 0.5 + 2 = \mathbf{2.5\,\text{mA}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la diferencia \(v_+ - v_-\) cuando el op-amp no está saturado.

<details>
<summary>Comprobar predicción</summary>

Prácticamente cero (\(v_+ = v_-\)).

</details>

#### Detecta el error
Un alumno asumió \(v_+ = v_-\) en un circuito con realimentación **positiva**. Explica por qué esa regla solo vale con realimentación negativa.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 8](/curso/circuitos-electronica/8).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 10](/curso/circuitos-electronica/10).

## Resumen de fórmulas

| Configuración | Ganancia | Dónde se dedujo |
|---|---|---|
| Inversor | \(V_o/V_i = -R_f/R_1\) | Tema 2 |
| No inversor | \(V_o/V_i = 1 + R_f/R_1\) | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 5.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

