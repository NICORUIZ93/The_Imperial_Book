# Módulo 9: Transistores MOSFET

**Vienes de:** [Circuitos, módulo 21](/curso/electronica-i/8) — ya dominas BJT en DC y pequeña señal.
**Necesitas:** Ley de Ohm y análisis nodal ([Módulo 5](/curso/circuitos-i/6)).
**Al terminar podrás:**
- Distinguir corte, región óhmica (triodo) y saturación en un MOSFET de canal N.
- Usar el MOSFET como interruptor de potencia con **diodo flyback** para cargas inductivas.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Transistores MOSFET**.

**Ficha conceptual (las 5 preguntas clave para Transistores MOSFET):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Comportamiento dinámico de \(C, L\) y dispositivos activos (Op-Amp, diodos, BJT, MOSFET). |
| **Para qué sirve** | Amplificar señales, filtrar ruido, conmutar cargas y modelar transitorios reales. |
| **De dónde sale** | De la física de campos (\(i=C\,dv/dt, v=L\,di/dt\)) y uniones semiconductoras. |
| **Por qué se aplica aquí** | Porque conecta el análisis de circuitos lineales con la electrónica real de sensores y actuadores. |
| **Cómo se comprueba** | Validando continuidad en \(t=0^+\), región de operación (activa/saturación/corte) y límites de rieles. |


### Tema 1: Regiones de corte, triodo y saturación e interruptor · Integración · 40 min

#### Problema de apertura
Quieres encender y apagar una bobina de \(12\,\text{V}\) desde un microcontrolador sin consumir corriente de control ni quemar el transistor al apagar.

En un MOSFET de enriquecimiento canal N, la compuerta (Gate) está aislada por óxido (\(I_G = 0\)). El voltaje \(V_{GS}\) controla el canal:
- **Corte (\(V_{GS} < V_{th}\)):** \(I_D = 0\) (interruptor abierto).
- **Triodo / óhmica (\(V_{GS} > V_{th}\) y \(V_{DS} < V_{GS} - V_{th}\)):** actúa como resistencia baja \(R_{DS(\text{on})}\).
- **Saturación (\(V_{GS} > V_{th}\) y \(V_{DS} \ge V_{GS} - V_{th}\)):** \(I_D = \frac{1}{2}k_n(V_{GS} - V_{th})^2\).

Cuando un MOSFET conmuta una bobina (motor o relé), al apagarse de golpe la bobina genera \(v_L = L\,di/dt\) gigante que destruiría al transistor; el **diodo flyback** en antiparalelo ofrece un camino cerrado seguro a la corriente inductiva.

![MOSFET como interruptor de bobina con diodo flyback](/content/figures/circuitos/c22-mosfet-flyback.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Corriente en saturación MOSFET](/content/figures/circuitos/electronica-i-m9-fig2-167.svg)

Un NMOS tiene \(V_{th} = 2\,\text{V}\) y \(k_n = 4\,\text{mA/V}^2\). Con \(V_{GS} = 5\,\text{V}\) y \(V_{DS} = 6\,\text{V}\), verifica la región y calcula \(I_D\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Quieres encender y apagar una bobina de \(12\,\text{V}\) desde un microcontrolador sin consumir corriente de control ni quemar el transistor al apagar. En un MOSFET de enriquecimiento canal N, la compuerta (Gate) está aislada por óxido (\(I_G = 0\)). El voltaje \(V_{GS}\) controla el canal: - **Corte (\(V_{GS} < V_{th}\)):** \(I_D = 0\) (interruptor abierto). - **Triodo / óhmica (\(V_{GS} > V_{th}\) y \(V_{DS} < V_{GS} - V_{th}\)):** actúa como resistencia baja \(R_{DS(\text{on})}\). - **Saturación (\(V_{GS} > V_{th}\) y \(V_{DS} \ge V_{GS} - V_{th}\)):** \(I_D = \frac{1}{2}k_n(V_{GS} - V_{th})^2\). Cuando un MOSFET conmuta una bobina (motor o relé), al apagarse de golpe la bobina genera \(v_L = L\,di/dt\) gigante que destruiría al transistor; el **diodo flyback** en antiparalelo ofrece un camino cerrado seguro a la corriente inductiva. Un NMOS tiene \(V_{th} = 2\,\text{V}\) y \(k_n = 4\,\text{mA/V}^2\). Con \(V_{GS} = 5\,\text{V}\) y \(V_{DS} = 6\,\text{V}\), **TE PIDEN:** verifica la región y calcula \(I_D\).
- **Regla aplicada y por qué (teoría):** Por el modelo de caída constante de la unión PN, si la fuente supera la barrera \(V_\gamma\) (\(\approx 0.7\,\text{V}\) en Si, \(1.8\text{–}3.3\,\text{V}\) en LED), el diodo conduce fijando \(V_D = V_\gamma\) y la malla (LKV) determina la corriente \(I_D = (V_i - V_\gamma)/R\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(V_{DS} = 6 \ge V_{GS}-V_{th} = 3\,\text{V}\) (saturación). \(I_D = \frac{1}{2}(4)(5-2)^2 = \mathbf{18\,\text{mA}}\).
- **Comprobación:** Confirma que \(I_D > 0\) (sentido ánodo a cátodo) y que la suma de caídas \(I_D R + V_D\) iguala la fuente.

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![MOSFET como interruptor encendido](/content/figures/circuitos/electronica-i-m9-fig3-167.svg)

Un MOSFET de potencia tiene \(R_{DS(\text{on})} = 0.05\,\Omega\) y conmuta una carga de \(12\,\text{V}\) que consume \(6\,\text{A}\). Calcula la caída \(V_{DS}\) y el calor disipado.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un MOSFET de potencia tiene \(R_{DS(\text{on})} = 0.05\,\Omega\) y conmuta una carga de \(12\,\text{V}\) que consume \(6\,\text{A}\). **TE PIDEN:** Calcula la caída \(V_{DS}\) y el calor disipado.
- **Regla aplicada y por qué (teoría):** En un MOSFET de enriquecimiento, el canal se forma solo si \(V_{GS} > V_{\text{th}}\) (con \(I_G = 0\)). En saturación (\(V_{DS} \ge V_{GS} - V_{\text{th}}\)) actúa como fuente de corriente cuadrática \(I_D = k_n(V_{GS} - V_{\text{th}})^2\); en triodo depende de \(V_{DS}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(V_{DS} = 6(0.05) = \mathbf{0.3\,\text{V}}\), \(P = 6^2(0.05) = \mathbf{1.8\,\text{W}}\).
- **Comprobación:** Verifica las dos desigualdades de región: \(V_{GS} > V_{\text{th}}\) y si \(V_{DS} \ge V_{GS} - V_{\text{th}}\) (saturación) o menor (triodo).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Transconductancia MOSFET](/content/figures/circuitos/electronica-i-m9-fig4-167.svg)

Calcula \(g_m = k_n(V_{GS} - V_{th})\) para el MOSFET del ejercicio 1 en \(V_{GS} = 5\,\text{V}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Calcula \(g_m = k_n(V_{GS} - V_{th})\) para el MOSFET del ejercicio 1 en \(V_{GS} = 5\,\text{V}\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué (teoría):** En un MOSFET de enriquecimiento, el canal se forma solo si \(V_{GS} > V_{\text{th}}\) (con \(I_G = 0\)). En saturación (\(V_{DS} \ge V_{GS} - V_{\text{th}}\)) actúa como fuente de corriente cuadrática \(I_D = k_n(V_{GS} - V_{\text{th}})^2\); en triodo depende de \(V_{DS}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(g_m = 4(5 - 2) = \mathbf{12\,\text{mS}}\).
- **Comprobación:** Verifica las dos desigualdades de región: \(V_{GS} > V_{\text{th}}\) y si \(V_{DS} \ge V_{GS} - V_{\text{th}}\) (saturación) o menor (triodo).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Papel del diodo flyback](/content/figures/circuitos/electronica-i-m9-fig5-167.svg)

En la figura, si la bobina conduce \(1.5\,\text{A}\) y el MOSFET se abre en \(t=0\), ¿qué corriente inicial circula por el diodo flyback y en qué sentido?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** En la figura, si la bobina conduce \(1.5\,\text{A}\) y el MOSFET se abre en \(t=0\), **TE PIDEN:** ¿qué corriente inicial circula por el diodo flyback y en qué sentido?
- **Regla aplicada y por qué (teoría):** Por el modelo de caída constante de la unión PN, si la fuente supera la barrera \(V_\gamma\) (\(\approx 0.7\,\text{V}\) en Si, \(1.8\text{–}3.3\,\text{V}\) en LED), el diodo conduce fijando \(V_D = V_\gamma\) y la malla (LKV) determina la corriente \(I_D = (V_i - V_\gamma)/R\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** Por continuidad de \(i_L\), inicialmente circulan \(\mathbf{1.5\,\text{A}}\) hacia arriba a través del diodo flyback regresando a \(+12\,\text{V}\).
- **Comprobación:** Confirma que \(I_D > 0\) (sentido ánodo a cátodo) y que la suma de caídas \(I_D R + V_D\) iguala la fuente.

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Verificación entre triodo y saturación](/content/figures/circuitos/electronica-i-m9-fig6-167.svg)

Con \(V_{DD} = 10\,\text{V}, R_D = 500\,\Omega, V_{th} = 2\,\text{V}, k_n = 2\,\text{mA/V}^2, V_{GS} = 6\,\text{V}\), comprueba si está en saturación.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Con \(V_{DD} = 10\,\text{V}, R_D = 500\,\Omega, V_{th} = 2\,\text{V}, k_n = 2\,\text{mA/V}^2, V_{GS} = 6\,\text{V}\), comprueba si está en saturación.
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
Si estuviera en saturación, \(I_D = 0.5(2)(4)^2 = 16\,\text{mA}\), luego \(V_{DS} = 10 - 16\,\text{mA}(500) = 2\,\text{V} < V_{GS} - V_{th} = 4\,\text{V}\) (**contradicción**: está en **región triodo**).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Amplificador fuente común](/content/figures/circuitos/electronica-i-m9-fig7-167.svg)

Con \(g_m = 12\,\text{mS}\) y \(R_D \parallel R_L = 2\,\text{k}\Omega\), calcula la ganancia \(A_v = -g_m(R_D \parallel R_L)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Con \(g_m = 12\,\text{mS}\) y \(R_D \parallel R_L = 2\,\text{k}\Omega\), **TE PIDEN:** calcula la ganancia \(A_v = -g_m(R_D \parallel R_L)\).
- **Regla aplicada y por qué (teoría):** En un MOSFET de enriquecimiento, el canal se forma solo si \(V_{GS} > V_{\text{th}}\) (con \(I_G = 0\)). En saturación (\(V_{DS} \ge V_{GS} - V_{\text{th}}\)) actúa como fuente de corriente cuadrática \(I_D = k_n(V_{GS} - V_{\text{th}})^2\); en triodo depende de \(V_{DS}\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(A_v = -0.012(2000) = \mathbf{-24}\).
- **Comprobación:** Verifica las dos desigualdades de región: \(V_{GS} > V_{\text{th}}\) y si \(V_{DS} \ge V_{GS} - V_{\text{th}}\) (saturación) o menor (triodo).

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
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 21](/curso/electronica-i/8).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 23](/curso/electronica-i/10).

## Resumen de fórmulas
\(I_D = \frac{1}{2}k_n(V_{GS}-V_{th})^2\) (saturación), \(g_m = k_n(V_{GS}-V_{th})\).

## Bibliografía
- Sedra, A. & Smith, K. *Circuitos microelectrónicos*, Oxford, Cap. 5.