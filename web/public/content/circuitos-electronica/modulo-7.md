# Módulo 7: Linealidad, superposición y transformación de fuentes

**Vienes de:** [Circuitos, módulo 6](/curso/circuitos-electronica/6) — ya dominas nodos y mallas.
**Necesitas:** Nodos/mallas ([Módulos 5–6](/curso/circuitos-electronica/5)).
**Al terminar podrás:**
- Usar el principio de superposición apagando fuentes independientes una a la vez.
- Recordar por qué la potencia **no** es superponible.
- Deducir y aplicar la equivalencia de transformación de fuentes (\(V_s = I_s R\)).

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Linealidad, superposición y transformación de fuentes**.

### Tema 1: Principio de superposición paso a paso · Aplicación · 35 min

**Fundamento teórico:** En **Principio de superposición paso a paso**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
Un circuito tiene una fuente de \(12\,\text{V}\) y otra de \(2\,\text{A}\) actuando juntas. ¿Cómo hallas el aporte individual de cada una?

En cualquier circuito **lineal**, la respuesta (voltaje o corriente) debida a varias fuentes independientes actuando juntas es la **suma algebraica** de las respuestas causadas por cada fuente independiente actuando sola, con las demás fuentes independientes apagadas:
- Apagar una **fuente de voltaje** (\(V_s = 0\)) equivale a sustituirla por un **cortocircuito**.
- Apagar una **fuente de corriente** (\(I_s = 0\)) equivale a sustituirla por un **circuito abierto**.
- Las **fuentes dependientes nunca se apagan**.

![Circuito con fuente de voltaje y fuente de corriente para superposición](/content/figures/circuitos/c07-superposicion.svg)

#### Ejemplo resuelto paso a paso: Principio de superposición

Considera el circuito con una fuente de voltaje \(V_s = 12\,\text{V}\), una fuente de corriente \(I_s = 2\,\text{A}\), \(R_1 = 6\,\Omega\) en serie con \(V_s\) y \(R_2 = 3\,\Omega\) en paralelo con \(I_s\) hacia el nodo superior \(V_A\). Hallar \(V_A\) aplicando superposición.

- **Paso 1 — Identifica las fuentes independientes y define tu incógnita:** Hay \(2\) fuentes independientes (\(V_s\) e \(I_s\)), así que resolveremos \(2\) subcircuitos y sumaremos \(V_A = V_A' + V_A''\).
- **Paso 2 — Subcircuito 1 (solo \(V_s = 12\,\text{V}\) activa; apagamos \(I_s \to\) circuito abierto):**
  Al abrir \(I_s\), \(R_1\) y \(R_2\) quedan en serie como un divisor de tensión:
  \[V_A' = V_s \cdot \frac{R_2}{R_1 + R_2} = 12 \cdot \frac{3}{6 + 3} = \mathbf{4\,\text{V}}\]
- **Paso 3 — Subcircuito 2 (solo \(I_s = 2\,\text{A}\) activa; apagamos \(V_s \to\) cortocircuito):**
  Al cortocircuitar \(V_s\), \(R_1\) y \(R_2\) quedan en paralelo entre el nodo \(A\) y tierra:
  \[R_{\text{eq}} = R_1 \parallel R_2 = \frac{6 \cdot 3}{6 + 3} = 2\,\Omega \implies V_A'' = I_s \cdot R_{\text{eq}} = 2 \cdot 2 = \mathbf{4\,\text{V}}\]
- **Paso 4 — Suma algebraica y comprobación (nota sobre potencia):**
  \[V_A = V_A' + V_A'' = 4\,\text{V} + 4\,\text{V} = \mathbf{8\,\text{V}}\]
  *Advertencia:* si ahora calculas potencia en \(R_2\), **nunca** sumes \(P_1 + P_2\); primero suma tensiones/corrientes totales y al final calcula \(P = V_A^2 / R_2 = 8^2 / 3 \approx 21.33\,\text{W}\).

### Tema 2: Transformación de fuentes deducida · Aplicación · 25 min

**Fundamento teórico:** En **Transformación de fuentes deducida**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

Una fuente de voltaje \(V_s\) en serie con \(R\) entrega a cualquier carga externa el voltaje en terminales \(V = V_s - I R \iff I = \frac{V_s}{R} - \frac{V}{R}\). Exactamente la misma relación \(I\text{–}V\) cumple una fuente de corriente \(I_s = V_s/R\) en **paralelo** con la misma \(R\):

\[
\boxed{\,V_s = I_s R \qquad \text{(misma } R \text{ de serie a paralelo)}\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Transformación de fuentes deducida)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Transformación de fuentes deducida**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Transformación de fuentes deducida** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Superposición con dos fuentes](/content/figures/circuitos/c07-superposicion.svg)

En el circuito de la figura (\(12\,\text{V}\), \(6\,\Omega\), \(3\,\Omega\), \(2\,\text{A}\)), halla \(V_x\) sumando el aporte de cada fuente independiente por separado.

<details>
<summary>Ver solución paso a paso</summary>

1. Solo \(12\,\text{V}\) (\(2\,\text{A}\) abierto): divisor \(V_{x1} = 12\cdot\frac{3}{6+3} = 4\,\text{V}\).
2. Solo \(2\,\text{A}\) (\(12\,\text{V}\) corto): \(6\parallel 3 = 2\,\Omega \implies V_{x2} = 2\,\text{A}\cdot 2\,\Omega = 4\,\text{V}\).\nTotal: \(V_x = 4 + 4 = \mathbf{8\,\text{V}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Linealidad y escalamiento](/content/figures/circuitos/ex07-2.svg)

Si en una red lineal puramente resistiva una fuente de \(5\,\text{V}\) produce \(I_o = 2\,\text{mA}\), ¿qué fuente hace falta para obtener \(I_o = 14\,\text{mA}\)?

<details>
<summary>Ver solución paso a paso</summary>

Por proporcionalidad lineal: \(V_s = 5 \cdot \frac{14}{2} = \mathbf{35\,\text{V}}\).

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Transformación de fuentes](/content/figures/circuitos/ex07-3.svg)

Convierte la fuente de voltaje \(18\,\text{V}\) en serie con \(6\,\Omega\) en una fuente de corriente en paralelo.

<details>
<summary>Ver solución paso a paso</summary>

\[I_s = \frac{18}{6} = \mathbf{3\,\text{A}} \quad \text{en paralelo con } \mathbf{6\,\Omega}\]

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Error clásico: ¡la potencia NO es superponible!](/content/figures/circuitos/c07-superposicion.svg)

En el ejercicio 1, \(V_{x1} = 4\,\text{V}\) y \(V_{x2} = 4\,\text{V}\). Compara la potencia real en \(3\,\Omega\) con la suma \(P_1 + P_2\).

<details>
<summary>Ver solución paso a paso</summary>

Real: \(P = 8^2 / 3 = \mathbf{21.33\,\text{W}}\). Suma separada: \(4^2/3 + 4^2/3 = 10.67\,\text{W} \neq 21.33\,\text{W}\) (porque \(P = V^2/R\) es **cuadrática**, no lineal).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Superposición con fuente dependiente](/content/figures/circuitos/c07-superposicion.svg)

En un circuito hay \(10\,\text{V}\), \(2\,\text{A}\) y una fuente dependiente \(2I_x\). Al apagar \(2\,\text{A}\) para hallar el primer aporte, ¿qué se hace con la fuente dependiente \(2I_x\)?

<details>
<summary>Ver solución paso a paso</summary>

**Nunca se apaga una fuente dependiente** durante la superposición; permanece activa en todos los subcircuitos.

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Simplificar circuito por transformación de fuentes](/content/figures/circuitos/c07-superposicion.svg)

Transforma la fuente izquierda \(12\,\text{V}, 6\,\Omega\) a corriente en paralelo, combínala con la fuente de \(2\,\text{A}\) y halla \(V_x\).

<details>
<summary>Ver solución paso a paso</summary>

\(12\,\text{V}, 6\,\Omega \to 2\,\text{A} \parallel 6\,\Omega\). Sumando con \(2\,\text{A}\): \(4\,\text{A}\) en paralelo con \(6\parallel 3 = 2\,\Omega \implies V_x = 4\cdot 2 = \mathbf{8\,\text{V}}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Superposición con tres fuentes](/content/figures/circuitos/c07-superposicion.svg)

Una salida lineal cumple \(V_o = 2 V_1 - 3 I_2 + 0.5 V_3\). Si \(V_1 = 4\,\text{V}, I_2 = 2\,\text{A}, V_3 = 10\,\text{V}\), halla \(V_o\).

<details>
<summary>Ver solución paso a paso</summary>

\(V_o = 2(4) - 3(2) + 0.5(10) = 8 - 6 + 5 = \mathbf{7\,\text{V}}\).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Doble transformación de fuentes](/content/figures/circuitos/ex07-8.svg)

Convierte \(I_s = 5\,\text{A} \parallel 4\,\Omega\) a voltaje, ponlo en serie con \(6\,\Omega\) y reconviértelo a corriente en paralelo.

<details>
<summary>Ver solución paso a paso</summary>

1. \(5\cdot 4 = 20\,\text{V}\) en serie con \(4\,\Omega\).
2. Serie con \(6\,\Omega \to 20\,\text{V}\) en serie con \(10\,\Omega\).
3. Reconvertido: \(20/10 = \mathbf{2\,\text{A} \parallel 10\,\Omega}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice con qué se reemplaza una fuente de corriente al apagarla.

<details>
<summary>Comprobar predicción</summary>

Circuito abierto (\(I = 0\)), nunca cortocircuito.

</details>

#### Detecta el error
Un alumno apagó \(12\,\text{V}\) y \(2\,\text{A}\), calculó \(P_1\) y \(P_2\) por separado y las sumó para hallar la potencia total. Explica por qué la potencia NO es superponible.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 6](/curso/circuitos-electronica/6).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 8](/curso/circuitos-electronica/8).

## Resumen de fórmulas

| Regla | Significado | Dónde se dedujo |
|---|---|---|
| \(V_s = 0 \to\) corto; \(I_s = 0 \to\) abierto | Apagado de fuentes en superposición | Tema 1 |
| \(V_s = I_s R\) | Transformación de fuentes | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 4.2–4.4.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

