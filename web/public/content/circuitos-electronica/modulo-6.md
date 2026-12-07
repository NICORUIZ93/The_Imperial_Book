# Módulo 6: Análisis de mallas

**Vienes de:** [Circuitos, módulo 5](/curso/circuitos-electronica/5) — ya dominas el análisis nodal.
**Necesitas:** LKV ([Módulo 4](/curso/circuitos-electronica/4)) y sistemas lineales ([Matemáticas Base, módulo 4](/curso/matematicas-base/4)).
**Al terminar podrás:**
- Plantear ecuaciones de corrientes de malla aplicando LKV sistemáticamente.
- Resolver redes con fuentes de corriente compartidas mediante **supermallas**.
- Elegir con criterio entre análisis nodal y de mallas según la topología.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Análisis de mallas**.

### Tema 1: Corrientes de malla y método paso a paso · Aplicación · 35 min

**Fundamento teórico:** En **Corrientes de malla y método paso a paso**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
En un circuito plano de dos ventanas alimentado por fuentes de voltaje, ¿cómo reduces las incógnitas a las corrientes de cada malla?

Una **malla** es un lazo que no contiene ningún otro lazo en su interior (como los cuadros de una ventana). Asignamos a cada malla una corriente ficticia horaria \(I_1, I_2, \dots\) y aplicamos **LKV** en cada una: la corriente real por una rama compartida es la diferencia \(I_1 - I_2\).

![Circuito de dos mallas](/content/figures/circuitos/c06-mallas.svg)

#### Ejemplo resuelto paso a paso: Equivalente de Thévenin

Sea una fuente \(V_s = 20\,\text{V}\) en serie con \(R_1 = 4\,\Omega\) y en paralelo con \(R_2 = 12\,\Omega\) hacia los terminales abiertos \(a,b\).

- **Paso 1 — Retira la carga y halla \(V_{\text{th}} = V_{ab}\):** Por divisor de tensión,
  \[V_{\text{th}} = 20 \cdot \frac{12}{4 + 12} = \mathbf{15\,\text{V}}\]
- **Paso 2 — Apaga fuentes independientes y halla \(R_{\text{th}}\):** Cortocircuitando \(V_s\), \(R_1\) y \(R_2\) quedan en paralelo vistos desde \(a,b\):
  \[R_{\text{th}} = 4 \parallel 12 = \frac{4 \cdot 12}{4 + 12} = \mathbf{3\,\Omega}\]
- **Paso 3 — Conecta cualquier carga \(R_L\):** Por ejemplo, para máxima transferencia de potencia elige \(R_L = R_{\text{th}} = 3\,\Omega\), obteniendo \(P_{\max} = \frac{V_{\text{th}}^2}{4R_{\text{th}}} = \frac{225}{12} = \mathbf{18.75\,\text{W}}\).

### Tema 2: Mallas con fuentes de corriente: supermalla · Aplicación · 30 min

**Fundamento teórico:** En **Mallas con fuentes de corriente: supermalla**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Si una fuente de corriente \(I_s\) está en la rama **exterior** de una malla, fija directamente esa corriente de malla. Si está **compartida** entre dos mallas 1 y 2:
1. Escribimos la restricción \(I_2 - I_1 = I_s\) (según la flecha).
2. Excluimos esa rama y aplicamos **LKV al contorno exterior (supermalla)** que rodea ambas mallas.

#### Procedimiento y ejemplo resuelto paso a paso (Mallas con fuentes de corriente: supermalla)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Mallas con fuentes de corriente: supermalla**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Mallas con fuentes de corriente: supermalla** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Nodos o mallas: cómo elegir · Básico · 15 min

**Fundamento teórico:** En **Nodos o mallas: cómo elegir**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Elige el método que produzca **menos ecuaciones** (el número de nodos esenciales menos 1 frente al número de mallas), o el que tenga fuentes que ya fijen variables directamente (fuentes de voltaje a tierra favorecen nodos; fuentes de corriente exteriores favorecen mallas).

#### Procedimiento y ejemplo resuelto paso a paso (Nodos o mallas: cómo elegir)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Nodos o mallas: cómo elegir**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Nodos o mallas: cómo elegir** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 4: Ejercicios propuestos · Aplicación · 60 min

> **Receta infalible de Thévenin/Norton:** (1) Retira la carga \(R_L\) dejando los terminales \(a,b\) abiertos; (2) Halla \(V_{\text{th}} = V_{ab}\) con las fuentes activas; (3) Si solo hay fuentes independientes, apágalas (tensión \(\to\) corto, corriente \(\to\) abierto) para calcular \(R_{\text{th}}\). Si hay fuentes dependientes, no las apagues: aplica \(V_{\text{prueba}} = 1\,\text{V}\) o halla \(I_{\text{cc}}\) y usa \(R_{\text{th}} = V_{\text{th}}/I_{\text{cc}}\).

#### Ejercicio 1 (Nivel 1 · Básico)

![Análisis de dos mallas](/content/figures/circuitos/c06-mallas.svg)

En el circuito de dos mallas de la figura (\(20\,\text{V}, 2\,\Omega, 4\,\Omega, 6\,\Omega, 10\,\text{V}\)), halla las corrientes de malla \(I_1, I_2\) en sentido horario.

<details>
<summary>Ver solución paso a paso</summary>

Malla 1: \(6 I_1 - 4 I_2 = 20\).\nMalla 2: \(-4 I_1 + 10 I_2 = -10\).\nDe (1) \(3I_1 - 2I_2 = 10\); multiplicando por 5: \(15I_1 - 10I_2 = 50\). Sumando con (2): \(11I_1 = 40 \implies \mathbf{I_1 = 40/11 \approx 3.636\,\text{A}}\), \(\mathbf{I_2 = 5/11 \approx 0.455\,\text{A}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Corriente en la rama central](/content/figures/circuitos/c06-mallas.svg)

Para el ejercicio 1, halla la corriente real que baja por la resistencia central de \(4\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\(I_{4\Omega} = I_1 - I_2 = \frac{40 - 5}{11} = \mathbf{\frac{35}{11} \approx 3.182\,\text{A}}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Malla con fuente de corriente exterior](/content/figures/circuitos/ex06-3.svg)

La malla 1 tiene \(10\,\text{V}\) y \(2\,\Omega\) más \(4\,\Omega\) compartida con la malla 2; la malla 2 tiene en su borde exterior una fuente de corriente de \(3\,\text{A}\) subiendo (opuesta a \(I_2\)). Halla \(I_1, I_2\).

<details>
<summary>Ver solución paso a paso</summary>

\(I_2 = -3\,\text{A}\) directamente. Malla 1: \(6I_1 - 4(-3) = 10 \implies 6I_1 = -2 \implies \mathbf{I_1 = -1/3\,\text{A}}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Supermalla](/content/figures/circuitos/c06-mallas.svg)

Entre la malla 1 y la malla 2 hay una fuente de corriente de \(4\,\text{A}\) hacia arriba (y ninguna resistencia en esa rama). Malla 1 tiene \(12\,\text{V}\) y \(2\,\Omega\); malla 2 tiene \(4\,\Omega\) y \(6\,\Omega\) a tierra. Halla \(I_1, I_2\).

<details>
<summary>Ver solución paso a paso</summary>

Restricción: \(I_2 - I_1 = 4 \implies I_2 = I_1 + 4\). Supermalla: \(12 - 2I_1 - 10I_2 = 0 \implies 2I_1 + 10(I_1+4) = 12 \implies 12I_1 = -28 \implies \mathbf{I_1 = -7/3\,\text{A}},\; \mathbf{I_2 = 5/3\,\text{A}}\).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Mallas con fuente dependiente](/content/figures/circuitos/c06-mallas.svg)

En el circuito de la figura, reemplaza la fuente de \(10\,\text{V}\) derecha por una fuente dependiente \(2 I_x\) (con \(+\) arriba) donde \(I_x = I_1 - I_2\) baja por \(4\,\Omega\). Halla \(I_1, I_2\).

<details>
<summary>Ver solución paso a paso</summary>

Malla 1: \(6I_1 - 4I_2 = 20\). Malla 2: \(-4I_1 + 10I_2 + 2(I_1 - I_2) = 0 \implies -2I_1 + 8I_2 = 0 \implies I_1 = 4I_2\).\nSustituyendo: \(24I_2 - 4I_2 = 20 \implies \mathbf{I_2 = 1\,\text{A},\; I_1 = 4\,\text{A}}\).

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Elección nodos vs mallas](/content/figures/circuitos/c05-nodal.svg)

Un circuito tiene 2 nodos no de referencia y 4 mallas independientes. ¿Qué método genera menos ecuaciones y por qué?

<details>
<summary>Ver solución paso a paso</summary>

**Análisis nodal** genera solo 2 ecuaciones frente a 4 de mallas.

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Tres mallas simétricas](/content/figures/circuitos/c06-mallas.svg)

Tres mallas en fila tienen \(R = 2\,\Omega\) en sus ramas superiores y \(R = 2\,\Omega\) en las dos ramas compartidas; la malla 1 tiene fuente de \(14\,\text{V}\). Halla \(I_1, I_2, I_3\).

<details>
<summary>Ver solución paso a paso</summary>

Sistema: \(4I_1 - 2I_2 = 14\), \(-2I_1 + 6I_2 - 2I_3 = 0\), \(-2I_2 + 4I_3 = 0 \implies I_2 = 2I_3\).\nLuego \(-2I_1 + 10I_3 = 0 \implies I_1 = 5I_3\). En ec. 1: \(20I_3 - 4I_3 = 14 \implies \mathbf{I_3 = 0.875\,\text{A},\; I_2 = 1.75\,\text{A},\; I_1 = 4.375\,\text{A}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Potencia en fuente dependiente](/content/figures/circuitos/ex06-8.svg)

Calcula la potencia de la fuente dependiente \(2I_x\) del ejercicio 5 (\(I_1=4\,\text{A}, I_2=1\,\text{A}\)).

<details>
<summary>Ver solución paso a paso</summary>

\(I_x = 3\,\text{A}\), voltaje \(6\,\text{V}\) (\(+\) arriba), corriente horaria \(I_2 = 1\,\text{A}\) entra por el \(+\): \(P = +6(1) = \mathbf{+6\,\text{W}}\) (absorbe).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice la corriente neta por la rama compartida entre la malla 1 y la malla 2.

<details>
<summary>Comprobar predicción</summary>

\(I_1 - I_2\) (en el sentido de \(I_1\)).

</details>

#### Detecta el error
Un compañero olvidó restar \(I_2\) en la resistencia compartida de la malla 1. Corrige la ecuación.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 5](/curso/circuitos-electronica/5).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 7](/curso/circuitos-electronica/7).

## Resumen de fórmulas

| Concepto | Regla | Dónde se dedujo |
|---|---|---|
| Malla | LKV por cada ventana interior | Tema 1 |
| Supermalla | LKV alrededor de la fuente de corriente compartida | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 3.4–3.6.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

