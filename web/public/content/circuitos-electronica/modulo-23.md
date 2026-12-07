# Módulo 23: Aplicaciones del op-amp: integrador, derivador, filtros activos y controladores analógicos

**Vienes de:** [Circuitos, módulo 22](/curso/circuitos-electronica/22).
**Necesitas:** Op-amp ideal ([Módulo 9](/curso/circuitos-electronica/9)) y capacitores ([Módulo 10](/curso/circuitos-electronica/10)).
**Al terminar podrás:**
- Deducir las ecuaciones temporales de un op-amp integrador y derivador.
- Deducir la ley de control de un **controlador analógico PI** con op-amps (puente directo a Ogata).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Aplicaciones del op-amp: integrador, derivador, filtros activos y controladores analógicos**.

### Tema 1: Integrador, derivador y controlador PI con op-amps · Integración · 40 min

#### Problema de apertura
Necesitas implementar un controlador analógico Proporcional-Integral (PI) real antes de ver la teoría de Ogata. ¿Cómo lo construyes con un op-amp?

Si en el amplificador inversor del [Módulo 9](/curso/circuitos-electronica/9) reemplazamos \(R_f\) por un capacitor \(C\), la corriente \(i_1 = \frac{v_i}{R_1}\) que entra al nodo virtual \(v_- = 0\) pasa íntegra al capacitor: \(i_C = C\frac{d(0 - v_o)}{dt} = -C\frac{dv_o}{dt}\). Integrando:

\[
\boxed{\,v_o(t) = -\frac{1}{R_1 C}\int_0^t v_i(\tau)\,d\tau + v_o(0)\,}
\]

Si ponemos \(R_f\) y \(C_f\) en **serie** en la realimentación (ver figura) con \(R_1\) en la entrada de error \(e(t)\), la caída total sobre \(R_f + C_f\) da la ley exacta de un **controlador Proporcional-Integral (PI)** analógico:

\[
u(t) = -\left[\frac{R_f}{R_1}\,e(t) + \frac{1}{R_1 C_f}\int_0^t e(\tau)\,d\tau\right]
\]

![Controlador analógico PI con amplificador operacional](/content/figures/circuitos/c23-opamp-pi.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Integrador, derivador y controlador PI con op-amps)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Integrador, derivador y controlador PI con op-amps**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Integrador, derivador y controlador PI con op-amps** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Integrador ante entrada constante](/content/figures/circuitos/c23-opamp-pi.svg)

Un integrador ideal con \(R_1 = 10\,\text{k}\Omega\) y \(C = 10\,\mu\text{F}\) parte de \(v_o(0)=0\) y recibe \(v_i = 2\,\text{V}\) DC. Halla \(v_o(t)\) y su valor en \(t = 0.5\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

\(v_o(t) = -\frac{1}{(10^4)(10^{-5})}\int_0^t 2\,d\tau = \mathbf{-20 t\,\text{V}}\). En \(0.5\,\text{s}\): \(\mathbf{-10\,\text{V}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Ganancias Kp y Ki del controlador PI](/content/figures/circuitos/c23-opamp-pi.svg)

En la figura, \(R_1 = 10\,\text{k}\Omega, R_f = 50\,\text{k}\Omega, C_f = 20\,\mu\text{F}\). Calcula la ganancia proporcional \(K_p = R_f/R_1\) y la ganancia integral \(K_i = 1/(R_1 C_f)\).

<details>
<summary>Ver solución paso a paso</summary>

\(K_p = 50/10 = \mathbf{5}\), \(K_i = \frac{1}{(10^4)(20\times 10^{-6})} = \mathbf{5\,\text{s}^{-1}}\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Comparador con histéresis (Schmitt Trigger)](/content/figures/circuitos/c23-opamp-pi.svg)

Un comparador sin realimentación negativa satura en \(\pm 12\,\text{V}\). Con realimentación positiva por divisor \(R_1 = 10\,\text{k}\Omega, R_2 = 20\,\text{k}\Omega\) a \(v_+\), halla los umbrales de conmutación \(\pm V_{\text{umbral}}\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_{\text{umbral}} = \pm 12\cdot\frac{10}{10+20} = \mathbf{\pm 4\,\text{V}}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Filtro activo pasa-bajas](/content/figures/circuitos/c23-opamp-pi.svg)

Un inversor con \(R_1 = 10\,\text{k}\Omega\) y paralelo \(R_f = 100\,\text{k}\Omega \parallel C_f = 10\,\text{nF}\). Halla la ganancia DC en dB y su frecuencia de corte \(f_c\).

<details>
<summary>Ver solución paso a paso</summary>

Ganancia DC \(= -10 \implies \mathbf{20\,\text{dB}}\). \(\omega_c = \frac{1}{R_f C_f} = 1000\,\text{rad/s} \implies f_c \approx \mathbf{159.2\,\text{Hz}}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Fuente regulada Zener + Op-Amp + BJT](/content/figures/circuitos/c23-opamp-pi.svg)

Un op-amp no inversor tiene referencia Zener \(V_Z = 5.0\,\text{V}\) en \(v_+\), realimentación desde el emisor de un BJT de paso con \(R_a = 10\,\text{k}\Omega\) (a tierra) y \(R_b = 14\,\text{k}\Omega\) (a salida). Halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_o = V_Z(1 + R_b/R_a) = 5(1 + 1.4) = \mathbf{12\,\text{V}}\).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Derivador ideal](/content/figures/circuitos/c23-opamp-pi.svg)

Si ponemos \(C\) en la entrada y \(R_f\) en la realimentación, deduce la ecuación de salida \(v_o(t)\).

<details>
<summary>Ver solución paso a paso</summary>

\(i_C = C\frac{dv_i}{dt} = -\frac{v_o}{R_f} \implies \mathbf{v_o(t) = -R_f C\frac{dv_i}{dt}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué función cumple el capacitor \(C_f\) en serie con \(R_f\) en la realimentación.

<details>
<summary>Comprobar predicción</summary>

Integra el error acumulado en el tiempo.

</details>

#### Detecta el error
Un compañero usó un integrador ideal sin resistencia de realimentación en DC ante un pequeño offset de entrada. Explica por qué satura.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 22](/curso/circuitos-electronica/22).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 24](/curso/circuitos-electronica/24).

## Resumen de fórmulas
Integrador: \(v_o = -\frac{1}{RC}\int v_i\,dt\); Controlador PI: \(K_p = R_f/R_1,\; K_i = 1/(R_1 C_f)\).

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.4 (Circuitos con op-amps).

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

