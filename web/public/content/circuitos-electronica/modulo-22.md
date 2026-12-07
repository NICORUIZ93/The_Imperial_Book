# Módulo 22: Transistores MOSFET

**Vienes de:** [Circuitos, módulo 21](/curso/circuitos-electronica/21) — ya dominas BJT en DC y pequeña señal.
**Necesitas:** Ley de Ohm y análisis nodal ([Módulo 5](/curso/circuitos-electronica/5)).
**Al terminar podrás:**
- Distinguir corte, región óhmica (triodo) y saturación en un MOSFET de canal N.
- Usar el MOSFET como interruptor de potencia con **diodo flyback** para cargas inductivas.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Transistores MOSFET**.

### Tema 1: Regiones de corte, triodo y saturación e interruptor · Integración · 40 min

#### Problema de apertura
Quieres encender y apagar una bobina de \(12\,\text{V}\) desde un microcontrolador sin consumir corriente de control ni quemar el transistor al apagar.

En un MOSFET de enriquecimiento canal N, la compuerta (Gate) está aislada por óxido (\(I_G = 0\)). El voltaje \(V_{GS}\) controla el canal:
- **Corte (\(V_{GS} < V_{th}\)):** \(I_D = 0\) (interruptor abierto).
- **Triodo / óhmica (\(V_{GS} > V_{th}\) y \(V_{DS} < V_{GS} - V_{th}\)):** actúa como resistencia baja \(R_{DS(\text{on})}\).
- **Saturación (\(V_{GS} > V_{th}\) y \(V_{DS} \ge V_{GS} - V_{th}\)):** \(I_D = \frac{1}{2}k_n(V_{GS} - V_{th})^2\).

Cuando un MOSFET conmuta una bobina (motor o relé), al apagarse de golpe la bobina genera \(v_L = L\,di/dt\) gigante que destruiría al transistor; el **diodo flyback** en antiparalelo ofrece un camino cerrado seguro a la corriente inductiva.

![MOSFET como interruptor de bobina con diodo flyback](/content/figures/circuitos/c22-mosfet-flyback.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Regiones de corte, triodo y saturación e interruptor)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Regiones de corte, triodo y saturación e interruptor**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Regiones de corte, triodo y saturación e interruptor** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Corriente en saturación MOSFET](/content/figures/circuitos/c22-mosfet-flyback.svg)

Un NMOS tiene \(V_{th} = 2\,\text{V}\) y \(k_n = 4\,\text{mA/V}^2\). Con \(V_{GS} = 5\,\text{V}\) y \(V_{DS} = 6\,\text{V}\), verifica la región y calcula \(I_D\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_{DS} = 6 \ge V_{GS}-V_{th} = 3\,\text{V}\) (saturación). \(I_D = \frac{1}{2}(4)(5-2)^2 = \mathbf{18\,\text{mA}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![MOSFET como interruptor encendido](/content/figures/circuitos/c22-mosfet-flyback.svg)

Un MOSFET de potencia tiene \(R_{DS(\text{on})} = 0.05\,\Omega\) y conmuta una carga de \(12\,\text{V}\) que consume \(6\,\text{A}\). Calcula la caída \(V_{DS}\) y el calor disipado.

<details>
<summary>Ver solución paso a paso</summary>

\(V_{DS} = 6(0.05) = \mathbf{0.3\,\text{V}}\), \(P = 6^2(0.05) = \mathbf{1.8\,\text{W}}\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Transconductancia MOSFET](/content/figures/circuitos/c22-mosfet-flyback.svg)

Calcula \(g_m = k_n(V_{GS} - V_{th})\) para el MOSFET del ejercicio 1 en \(V_{GS} = 5\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

\(g_m = 4(5 - 2) = \mathbf{12\,\text{mS}}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Papel del diodo flyback](/content/figures/circuitos/c22-mosfet-flyback.svg)

En la figura, si la bobina conduce \(1.5\,\text{A}\) y el MOSFET se abre en \(t=0\), ¿qué corriente inicial circula por el diodo flyback y en qué sentido?

<details>
<summary>Ver solución paso a paso</summary>

Por continuidad de \(i_L\), inicialmente circulan \(\mathbf{1.5\,\text{A}}\) hacia arriba a través del diodo flyback regresando a \(+12\,\text{V}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Verificación entre triodo y saturación](/content/figures/circuitos/c22-mosfet-flyback.svg)

Con \(V_{DD} = 10\,\text{V}, R_D = 500\,\Omega, V_{th} = 2\,\text{V}, k_n = 2\,\text{mA/V}^2, V_{GS} = 6\,\text{V}\), comprueba si está en saturación.

<details>
<summary>Ver solución paso a paso</summary>

Si estuviera en saturación, \(I_D = 0.5(2)(4)^2 = 16\,\text{mA}\), luego \(V_{DS} = 10 - 16\,\text{mA}(500) = 2\,\text{V} < V_{GS} - V_{th} = 4\,\text{V}\) (**contradicción**: está en **región triodo**).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Amplificador fuente común](/content/figures/circuitos/c22-mosfet-flyback.svg)

Con \(g_m = 12\,\text{mS}\) y \(R_D \parallel R_L = 2\,\text{k}\Omega\), calcula la ganancia \(A_v = -g_m(R_D \parallel R_L)\).

<details>
<summary>Ver solución paso a paso</summary>

\(A_v = -0.012(2000) = \mathbf{-24}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice por qué un MOSFET consume prácticamente \(0\,\text{A}\) en la compuerta en DC.

<details>
<summary>Comprobar predicción</summary>

La compuerta está aislada por una capa de óxido.

</details>

#### Detecta el error
Un alumno omitió el diodo flyback en paralelo con una bobina inductiva. Explica qué voltaje aparece al abrir el MOSFET.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 21](/curso/circuitos-electronica/21).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 23](/curso/circuitos-electronica/23).

## Resumen de fórmulas
\(I_D = \frac{1}{2}k_n(V_{GS}-V_{th})^2\) (saturación), \(g_m = k_n(V_{GS}-V_{th})\).

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 5.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

