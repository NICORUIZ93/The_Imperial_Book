# Módulo 10: Aplicaciones del op-amp: integrador, derivador, filtros activos y controladores analógicos

**Vienes de:** [Circuitos, módulo 22](/curso/electronica-i/9).
**Necesitas:** Op-amp ideal ([Módulo 9](/curso/electronica-i/1)) y capacitores ([Módulo 10](/curso/electronica-i/2)).
**Al terminar podrás:**
- Deducir las ecuaciones temporales de un op-amp integrador y derivador.
- Deducir la ley de control de un **controlador analógico PI** con op-amps (puente directo a Ogata).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Aplicaciones del op-amp: integrador, derivador, filtros activos y controladores analógicos**.

**Ficha conceptual (las 5 preguntas clave para Aplicaciones del op-amp: integrador, derivador, filtros activos y controladores analógicos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Comportamiento dinámico de \(C, L\) y dispositivos activos (Op-Amp, diodos, BJT, MOSFET). |
| **Para qué sirve** | Amplificar señales, filtrar ruido, conmutar cargas y modelar transitorios reales. |
| **De dónde sale** | De la física de campos (\(i=C\,dv/dt, v=L\,di/dt\)) y uniones semiconductoras. |
| **Por qué se aplica aquí** | Porque conecta el análisis de circuitos lineales con la electrónica real de sensores y actuadores. |
| **Cómo se comprueba** | Validando continuidad en \(t=0^+\), región de operación (activa/saturación/corte) y límites de rieles. |


### Tema 1: Integrador, derivador y controlador PI con op-amps · Integración · 40 min

#### Problema de apertura
Necesitas implementar un controlador analógico Proporcional-Integral (PI) real antes de ver la teoría de Ogata. ¿Cómo lo construyes con un op-amp?

Si en el amplificador inversor del [Módulo 9](/curso/electronica-i/1) reemplazamos \(R_f\) por un capacitor \(C\), la corriente \(i_1 = \frac{v_i}{R_1}\) que entra al nodo virtual \(v_- = 0\) pasa íntegra al capacitor: \(i_C = C\frac{d(0 - v_o)}{dt} = -C\frac{dv_o}{dt}\). Integrando:

\[
\boxed{\,v_o(t) = -\frac{1}{R_1 C}\int_0^t v_i(\tau)\,d\tau + v_o(0)\,}
\]

Si ponemos \(R_f\) y \(C_f\) en **serie** en la realimentación (ver figura) con \(R_1\) en la entrada de error \(e(t)\), la caída total sobre \(R_f + C_f\) da la ley exacta de un **controlador Proporcional-Integral (PI)** analógico:

\[
u(t) = -\left[\frac{R_f}{R_1}\,e(t) + \frac{1}{R_1 C_f}\int_0^t e(\tau)\,d\tau\right]
\]

![Controlador analógico PI con amplificador operacional](/content/figures/circuitos/c23-opamp-pi.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Integrador ante entrada constante](/content/figures/circuitos/electronica-i-m10-fig2-231.svg)

Un integrador ideal con \(R_1 = 10\,\text{k}\Omega\) y \(C = 10\,\mu\text{F}\) parte de \(v_o(0)=0\) y recibe \(v_i = 2\,\text{V}\) DC. Halla \(v_o(t)\) y su valor en \(t = 0.5\,\text{s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Necesitas implementar un controlador analógico Proporcional-Integral (PI) real antes de ver la teoría de Ogata. **TE PIDEN:** ¿Cómo lo construyes con un op-amp? Si en el amplificador inversor del [Módulo 9](/curso/electronica-i/1) reemplazamos \(R_f\) por un capacitor \(C\), la corriente \(i_1 = \frac{v_i}{R_1}\) que entra al nodo virtual \(v_- = 0\) pasa íntegra al capacitor: \(i_C = C\frac{d(0 - v_o)}{dt} = -C\frac{dv_o}{dt}\). Integrando: \[ \boxed{\,v_o(t) = -\frac{1}{R_1 C}\int_0^t v_i(\tau)\,d\tau + v_o(0)\,} \] Si ponemos \(R_f\) y \(C_f\) en **serie** en la realimentación (ver figura) con \(R_1\) en la entrada de error \(e(t)\), la caída total sobre \(R_f + C_f\) da la ley exacta de un **controlador Proporcional-Integral (PI)** analógico: \[ u(t) = -\left[\frac{R_f}{R_1}\,e(t) + \frac{1}{R_1 C_f}\int_0^t e(\tau)\,d\tau\right] \] Un integrador ideal con \(R_1 = 10\,\text{k}\Omega\) y \(C = 10\,\mu\text{F}\) parte de \(v_o(0)=0\) y recibe \(v_i = 2\,\text{V}\) DC. Halla \(v_o(t)\) y su valor en \(t = 0.5\,\text{s}\).
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \(v_o(t) = -\frac{1}{(10^4)(10^{-5})}\int_0^t 2\,d\tau = \mathbf{-20 t\,\text{V}}\).
- **Paso 3 · Despeje y cálculo:** En \(0.5\,\text{s}\): \(\mathbf{-10\,\text{V}}\).
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Ganancias Kp y Ki del controlador PI](/content/figures/circuitos/electronica-i-m10-fig3-231.svg)

En la figura, \(R_1 = 10\,\text{k}\Omega, R_f = 50\,\text{k}\Omega, C_f = 20\,\mu\text{F}\). Calcula la ganancia proporcional \(K_p = R_f/R_1\) y la ganancia integral \(K_i = 1/(R_1 C_f)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En la figura, \(R_1 = 10\,\text{k}\Omega, R_f = 50\,\text{k}\Omega, C_f = 20\,\mu\text{F}\). **TE PIDEN:** Calcula la ganancia proporcional \(K_p = R_f/R_1\) y la ganancia integral \(K_i = 1/(R_1 C_f)\).
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(K_p = 50/10 = \mathbf{5}\), \(K_i = \frac{1}{(10^4)(20\times 10^{-6})} = \mathbf{5\,\text{s}^{-1}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Comparador con histéresis (Schmitt Trigger)](/content/figures/circuitos/electronica-i-m10-fig4-231.svg)

Un comparador sin realimentación negativa satura en \(\pm 12\,\text{V}\). Con realimentación positiva por divisor \(R_1 = 10\,\text{k}\Omega, R_2 = 20\,\text{k}\Omega\) a \(v_+\), halla los umbrales de conmutación \(\pm V_{\text{umbral}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un comparador sin realimentación negativa satura en \(\pm 12\,\text{V}\). Con realimentación positiva por divisor \(R_1 = 10\,\text{k}\Omega, R_2 = 20\,\text{k}\Omega\) a \(v_+\), **TE PIDEN:** halla los umbrales de conmutación \(\pm V_{\text{umbral}}\).
- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(V_{\text{umbral}} = \pm 12\cdot\frac{10}{10+20} = \mathbf{\pm 4\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Filtro activo pasa-bajas](/content/figures/circuitos/electronica-i-m10-fig5-231.svg)

Un inversor con \(R_1 = 10\,\text{k}\Omega\) y paralelo \(R_f = 100\,\text{k}\Omega \parallel C_f = 10\,\text{nF}\). Halla la ganancia DC en dB y su frecuencia de corte \(f_c\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un inversor con \(R_1 = 10\,\text{k}\Omega\) y paralelo \(R_f = 100\,\text{k}\Omega \parallel C_f = 10\,\text{nF}\). **TE PIDEN:** Halla la ganancia DC en dB y su frecuencia de corte \(f_c\).
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Ganancia DC \(= -10 \implies \mathbf{20\,\text{dB}}\). \(\omega_c = \frac{1}{R_f C_f} = 1000\,\text{rad/s} \implies f_c \approx \mathbf{159.2\,\text{Hz}}\).
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Fuente regulada Zener + Op-Amp + BJT](/content/figures/circuitos/electronica-i-m10-fig6-231.svg)

Un op-amp no inversor tiene referencia Zener \(V_Z = 5.0\,\text{V}\) en \(v_+\), realimentación desde el emisor de un BJT de paso con \(R_a = 10\,\text{k}\Omega\) (a tierra) y \(R_b = 14\,\text{k}\Omega\) (a salida). Halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un op-amp no inversor tiene referencia Zener \(V_Z = 5.0\,\text{V}\) en \(v_+\), realimentación desde el emisor de un BJT de paso con \(R_a = 10\,\text{k}\Omega\) (a tierra) y \(R_b = 14\,\text{k}\Omega\) (a salida). **TE PIDEN:** Halla \(V_o\).
- **Regla aplicada y por qué (teoría):** Un diodo Zener en ruptura inversa fija \(V_o \approx V_Z\) solo si el circuito sin él entrega \(V_{\text{th}} > V_Z\). Por LKC en el nodo de salida, la corriente de entrada \(I_s = (V_i - V_Z)/R_s\) se reparte entre la carga y el Zener (\(I_Z = I_s - I_L\)); en el límite de regulación \(I_Z = 0\) y el divisor \(R_s\text{–}R_L\) entrega exactamente \(V_Z\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(V_o = V_Z(1 + R_b/R_a) = 5(1 + 1.4) = \mathbf{12\,\text{V}}\).
- **Comprobación:** Comprueba que \(I_Z \ge 0\) (si es negativa deja de regular) y que \(I_s = I_Z + I_L\) en el nodo de salida.

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Derivador ideal](/content/figures/circuitos/electronica-i-m10-fig7-231.svg)

Si ponemos \(C\) en la entrada y \(R_f\) en la realimentación, deduce la ecuación de salida \(v_o(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Si ponemos \(C\) en la entrada y \(R_f\) en la realimentación, deduce la ecuación de salida \(v_o(t)\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En régimen sinusoidal permanente, las derivadas temporales se convierten en productos por \(j\omega\): \(Z_R = R\), \(Z_L = j\omega L\), \(Z_C = 1/(j\omega C)\). Esto permite aplicar Ohm, LKC y LKV con números complejos y calcular potencia compleja \(S = P + jQ\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(i_C = C\frac{dv_i}{dt} = -\frac{v_o}{R_f} \implies \mathbf{v_o(t) = -R_f C\frac{dv_i}{dt}}\).
- **Comprobación:** Verifica coherencia de unidades (\(\Omega\), W, var, VA), ángulos en grados y el triángulo \(S^2 = P^2 + Q^2\).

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
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 22](/curso/electronica-i/9).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 24](/curso/diseno-digital/2).

## Resumen de fórmulas
Integrador: \(v_o = -\frac{1}{RC}\int v_i\,dt\); Controlador PI: \(K_p = R_f/R_1,\; K_i = 1/(R_1 C_f)\).

## Bibliografía
- Ogata, K. *Ingeniería de control moderna*, Pearson, Cap. 2.4 (Circuitos con op-amps).