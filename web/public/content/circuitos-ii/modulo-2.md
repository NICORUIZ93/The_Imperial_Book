# Módulo 2: Análisis de circuitos AC en estado estacionario

**Vienes de:** [Circuitos, módulo 14](/curso/circuitos-ii/1) — ya dominas fasores e impedancias.
**Necesitas:** Nodos, mallas, superposición y Thévenin ([Módulos 5–8](/curso/circuitos-i/6)) con números complejos.
**Al terminar podrás:**
- Aplicar nodos, mallas, Thévenin y op-amps directamente sobre impedancias complejas \(Z(j\omega)\).
- Usar superposición correctamente cuando hay fuentes a distintas frecuencias.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Análisis de circuitos AC en estado estacionario**.

**Ficha conceptual (las 5 preguntas clave para Análisis de circuitos AC en estado estacionario):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Análisis en régimen sinusoidal permanente mediante fasores e impedancias complejas \(Z = R + jX\). |
| **Para qué sirve** | Resolver redes AC, corregir factor de potencia y diseñar filtros pasivos sin resolver EDOs cada vez. |
| **De dónde sale** | De la fórmula de Euler \(e^{j\omega t}\) que convierte derivadas temporales en productos por \(j\omega\). |
| **Por qué se aplica aquí** | Porque la red eléctrica industrial, los motores AC y los filtros trabajan con señales senoidales. |
| **Cómo se comprueba** | Comprobando el triángulo de potencias \(S^2 = P^2 + Q^2\) y evaluando límites en \(\omega \to 0\) y \(\omega \to \infty\). |


### Tema 1: Nodos, mallas y Thévenin con fasores · Integración · 35 min

#### Problema de apertura
Tienes un circuito AC con resistores, bobinas, capacitores y fuentes dependientes a \(60\,\text{Hz}\). ¿Cómo aplicas nodos y mallas sin volver a las EDO?

Todas las leyes de Kirchhoff y teoremas de red que aprendiste en DC (nodos, mallas, superposición, Thévenin, op-amp ideal) son **100 % válidos en AC**: solo reemplaza cada resistencia \(R\) por su impedancia compleja \(Z(j\omega)\) y opera con aritmética compleja ([Matemáticas Base, módulo 10](/curso/matematicas-base/10)).

**Regla crucial para superposición multifrecuencia:** si dos fuentes oscilan a frecuencias distintas (p. ej. \(\omega_1 = 0\,\text{rad/s}\) DC y \(\omega_2 = 100\,\text{rad/s}\) AC), **no puedes sumar sus fasores**; calcula la respuesta temporal \(v_1(t)\) y \(v_2(t)\) por separado (recalculando \(Z(j\omega)\) para cada frecuencia) y suma en el tiempo: \(v(t) = v_1(t) + v_2(t)\).

![Circuito AC para análisis nodal y de mallas](/content/figures/circuitos/c14-fasor-rlc.svg)

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Análisis nodal en AC](/content/figures/circuitos/circuitos-ii-m2-fig2-510.svg)

Al nodo \(\mathbf{V}_1\) entra \(2\angle 0^\circ\,\text{A}\) y se conectan a tierra \(R = 4\,\Omega\) y \(Z_C = -j4\,\Omega\). Halla \(\mathbf{V}_1\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Al nodo \(\mathbf{V}_1\) entra \(2\angle 0^\circ\,\text{A}\) y se conectan a tierra \(R = 4\,\Omega\) y \(Z_C = -j4\,\Omega\). **TE PIDEN:** Halla \(\mathbf{V}_1\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento y cálculo:** \(Y = \frac{1}{4} + \frac{1}{-j4} = 0.25 + j0.25 = 0.3536\angle 45^\circ\,\text{S}\). \(\mathbf{V}_1 = \frac{2\angle 0^\circ}{0.3536\angle 45^\circ} = \mathbf{5.657\angle -45^\circ\,\text{V}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Malla única AC](/content/figures/circuitos/circuitos-ii-m2-fig3-510.svg)

Halla \(\mathbf{I}\) si \(\mathbf{V}_s = 24\angle 30^\circ\,\text{V}\) alimenta \(6\,\Omega\) en serie con \(j8\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Halla \(\mathbf{I}\) si \(\mathbf{V}_s = 24\angle 30^\circ\,\text{V}\) alimenta \(6\,\Omega\) en serie con \(j8\,\Omega\). **TE PIDEN:** Obtener la magnitud o expresión solicitada paso a paso con sus unidades.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(Z = 6+j8 = 10\angle 53.13^\circ\,\Omega \implies \mathbf{I} = 2.4\angle -23.13^\circ\,\text{A}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Thévenin en AC](/content/figures/circuitos/c08-thevenin.svg)

Una fuente \(10\angle 0^\circ\,\text{V}\) en serie con \(j5\,\Omega\) y \(5\,\Omega\) a tierra (salida en el paralelo sobre \(5\,\Omega\)). Halla \(\mathbf{V}_{\text{th}}\) y \(Z_{\text{th}}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una fuente \(10\angle 0^\circ\,\text{V}\) en serie con \(j5\,\Omega\) y \(5\,\Omega\) a tierra (salida en el paralelo sobre \(5\,\Omega\)). **TE PIDEN:** Halla \(\mathbf{V}_{\text{th}}\) y \(Z_{\text{th}}\).
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \(\mathbf{V}_{\text{th}} = 10\frac{5}{5+j5} = \mathbf{7.071\angle -45^\circ\,\text{V}}\), \(Z_{\text{th}} = 5\parallel j5 = \mathbf{2.5 + j2.5\,\Omega}\).
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Superposición DC + AC](/content/figures/circuitos/c10-capacitor.svg)

Una fuente \(v_s(t) = 10 + 10\cos(100t)\,\text{V}\) alimenta \(R = 10\,\Omega\) en serie con \(C = 1\,\text{mF}\). Halla \(v_C(t)\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Una fuente \(v_s(t) = 10 + 10\cos(100t)\,\text{V}\) alimenta \(R = 10\,\Omega\) en serie con \(C = 1\,\text{mF}\). **TE PIDEN:** Halla \(v_C(t)\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** 1.
- **Paso 3 · Despeje y cálculo:** En DC (\(\omega=0\)): \(C\) abierto \(\implies V_{C,1} = 10\,\text{V}\).
- **Paso 4 · Resultado final:** 2. En AC (\(\omega=100\)): \(Z_C = -j10\,\Omega\), divisor \(\mathbf{V}_{C,2} = 7.071\angle -45^\circ\,\text{V}\). **Respuesta:** \(\mathbf{v_C(t) = 10 + 7.071\cos(100t - 45^\circ)\,\text{V}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Op-amp integrador/filtro en AC](/content/figures/circuitos/c09-opamp-inversor.svg)

Un op-amp inversor tiene \(R_1 = 10\,\text{k}\Omega\) y en la realimentación \(R_f = 10\,\text{k}\Omega \parallel C_f = 10\,\text{nF}\). Calcula la ganancia \(\mathbf{V}_o/\mathbf{V}_i\) a \(\omega = 10\,000\,\text{rad/s}\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Un op-amp inversor tiene \(R_1 = 10\,\text{k}\Omega\) y en la realimentación \(R_f = 10\,\text{k}\Omega \parallel C_f = 10\,\text{nF}\). **TE PIDEN:** Calcula la ganancia \(\mathbf{V}_o/\mathbf{V}_i\) a \(\omega = 10\,000\,\text{rad/s}\).
- **Regla aplicada y por qué (teoría):** Con realimentación negativa, el Op-Amp ideal cumple dos reglas físicas: no entra corriente por sus entradas (\(i_+ = i_- = 0\)) y las iguala en tensión (\(v_+ = v_-\), cortocircuito virtual). En Op-Amp reales se añaden límites de rieles (\(\pm V_{CC}\)), ancho de banda (\(f_c = \text{GBWP}/|A_v|\)) y Slew Rate.
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \(Z_C = -j10\,\text{k}\Omega\); \(Z_f = 10\,\text{k}\parallel(-j10\,\text{k}) = 5 - j5\,\text{k}\Omega\).
- **Paso 3 · Despeje y cálculo:** Ganancia \(-Z_f/R_1 = \mathbf{-0.5 + j0.5 = 0.707\angle 135^\circ}\).
- **Comprobación:** Comprueba \(|V_o| < V_{\text{sat}}\) (sin recorte contra rieles) y la LKC en el nodo inversor.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Dos mallas AC](/content/figures/circuitos/c06-mallas.svg)

Malla 1: \(10\angle 0^\circ\,\text{V}\), \(4\,\Omega\) y \(j4\,\Omega\) compartida con Malla 2; Malla 2 tiene \(-j4\,\Omega\) y \(4\,\Omega\). Halla \(\mathbf{I}_2\).

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Malla 1: \(10\angle 0^\circ\,\text{V}\), \(4\,\Omega\) y \(j4\,\Omega\) compartida con Malla 2; Malla 2 tiene \(-j4\,\Omega\) y \(4\,\Omega\). **TE PIDEN:** Halla \(\mathbf{I}_2\).
- **Regla aplicada y por qué (teoría):** La energía almacenada impide saltos instantáneos en el voltaje del capacitor (\(i_C = C\,dv_C/dt\)) y la corriente del inductor (\(v_L = L\,di_L/dt\)). La respuesta de primer orden evoluciona exponencialmente con constante de tiempo \(\tau\) (\(RC\) o \(L/R\)) entre el estado inicial \(t=0^+\) y el estado estable \(t \to \infty\).
- **Paso 1 · Lectura por colores del diagrama:** Identifica la fuente/entrada (**verde**), los elementos reactivos o semiconductores (**naranja**), los nodos de conexión (**azul**), las mallas o resistencias de paso (**morado**) y la carga o salida (**rojo**).
- **Paso 2 · Planteamiento:** \((4+j4)\mathbf{I}_1 - j4\mathbf{I}_2 = 10\); \(-j4\mathbf{I}_1 + 4\mathbf{I}_2 = 0 \implies \mathbf{I}_1 = -j\mathbf{I}_2\).
- **Paso 3 · Despeje y cálculo:** Sustituyendo: \((-j4+4)\mathbf{I}_2 - j4\mathbf{I}_2 = (4-j8)\mathbf{I}_2 = 10 \implies \mathbf{I}_2 = \frac{10}{4-j8} = \mathbf{0.5 + j1\,\text{A}}\).
- **Comprobación:** Evalúa la solución en \(t = 0^+\) (continuidad de \(v_C\) o \(i_L\)) y en \(t \to \infty\) (C abierto, L corto en DC).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Fuente dependiente en AC](/content/figures/circuitos/c05-nodal.svg)

Un circuito tiene nodo \(\mathbf{V}_o\) con \(5\,\Omega\) y \(-j5\,\Omega\) a tierra, alimentado por \(10\angle 0^\circ\,\text{V}\) vía \(5\,\Omega\) y una fuente de corriente dependiente \(0.1\mathbf{V}_o\) entrando al nodo. Halla \(\mathbf{V}_o\).

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** Las leyes de conservación dictan que la suma algebraica de corrientes en todo nodo es cero (LKC) y la suma de voltajes en toda malla cerrada es cero (LKV). Combinadas con la Ley de Ohm (\(v = R\,i\)) reducen cualquier red resistiva a un sistema lineal.
- **Mapa de la pregunta — TE DAN:** Un circuito tiene nodo \(\mathbf{V}_o\) con \(5\,\Omega\) y \(-j5\,\Omega\) a tierra, alimentado por \(10\angle 0^\circ\,\text{V}\) vía \(5\,\Omega\) y una fuente de corriente depe
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
LKC: \(\frac{10 - \mathbf{V}_o}{5} + 0.1\mathbf{V}_o = \frac{\mathbf{V}_o}{5} + \frac{\mathbf{V}_o}{-j5} \implies 2 = \mathbf{V}_o(0.4 - 0.1 + j0.2) = \mathbf{V}_o(0.3 + j0.2) \implies \mathbf{V}_o = \frac{2}{0.3+j0.2} = \mathbf{5.547\angle -33.69^\circ\,\text{V}}\).
- **Comprobación:** Comprueba el balance de potencia en la red (\(\sum P_{\text{entregada}} = \sum P_{\text{absorbida}}\)) y la LKC en cada nodo.

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Puente de impedancias equilibrado](/content/figures/circuitos/circuitos-ii-m2-fig4-510.svg)

Un puente de Wheatstone AC tiene en sus 4 brazos \(Z_1 = 10\,\Omega\), \(Z_2 = 20\,\Omega\), \(Z_3 = 5 - j5\,\Omega\). ¿Qué \(Z_4\) anula la corriente central (\(Z_1 Z_4 = Z_2 Z_3\))?

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta — TE DAN:** Un puente de Wheatstone AC tiene en sus 4 brazos \(Z_1 = 10\,\Omega\), \(Z_2 = 20\,\Omega\), \(Z_3 = 5 - j5\,\Omega\). ¿Qué \(Z_4\) anula la corriente central (\(Z_1 Z_4 = Z_2 Z_3\))?
- **Mapa de la pregunta — TE PIDEN:** Calcular y justificar paso a paso la magnitud/respuesta solicitada con unidades y verificación.
- **¿Por qué este procedimiento?** Permite descomponer el problema de examen en pasos verificables sin adivinar fórmulas.
- **Regla aplicada y por qué:** Álgebra fasorial compleja y relación de impedancias \(Z = R + jX\).
- **Desarrollo paso a paso:** \[Z_4 = \frac{Z_2 Z_3}{Z_1} = \frac{20(5 - j5)}{10} = \mathbf{10 - j10\,\Omega}\]
- **Comprobación:** Comprueba magnitud y fase en grados/radianes y el triángulo de potencias \(S^2 = P^2 + Q^2\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice si puedes sumar directamente los fasores de una fuente DC y una fuente AC de \(60\,\text{Hz}\).

<details>
<summary>Comprobar predicción</summary>

No: en superposición multifrecuencia se resuelve cada frecuencia aparte y se suma en el tiempo.

</details>

#### Detecta el error
Un compañero olvidó invertir \(-j\) al calcular admitancia \(Y_C = 1/(-jX_C)\). Recuerda que \(1/(-j) = +j\).

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 14](/curso/circuitos-ii/1).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 16](/curso/circuitos-ii/3).

## Resumen de fórmulas
En régimen senoidal permanente a una sola frecuencia \(\omega\), toda ecuación DC se mantiene reemplazando \(R \to Z(j\omega)\).

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 10.