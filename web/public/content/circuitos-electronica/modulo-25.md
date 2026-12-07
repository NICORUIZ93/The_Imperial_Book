# Módulo 25: Electrónica digital secuencial

**Vienes de:** [Circuitos, módulo 24](/curso/circuitos-electronica/24) — ya dominas lógica combinacional.
**Necesitas:** Compuertas lógicas ([Módulo 24](/curso/circuitos-electronica/24)).
**Al terminar podrás:**
- Distinguir circuitos combinacionales de secuenciales (con memoria y reloj).
- Analizar flip-flops D y JK, diagramas de tiempo, contadores y registros.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Electrónica digital secuencial**.

### Tema 1: Flip-flops D y JK, reloj y máquinas de estado · Experto · 40 min

**Fundamento teórico:** En **Flip-flops D y JK, reloj y máquinas de estado**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
La lógica combinacional no recuerda qué pasó hace un segundo. ¿Cómo almacenas un bit de estado sincronizado con un reloj?

A diferencia de la lógica combinacional (cuya salida solo depende de la entrada actual), un circuito **secuencial** posee memoria. El elemento básico síncrono es el **Flip-Flop D**: en cada flanco ascendente de reloj (`CLK`), copia la entrada `D` hacia la salida `Q` (`Q_next = D`) y mantiene ese bit guardado hasta el siguiente flanco.

![Flip-Flop tipo D síncrono](/content/figures/circuitos/c25-flipflop-d.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Flip-flops D y JK, reloj y máquinas de estado)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Flip-flops D y JK, reloj y máquinas de estado**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Flip-flops D y JK, reloj y máquinas de estado** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Divisor de frecuencia con Flip-Flop D](/content/figures/circuitos/c25-flipflop-d.svg)

Si conectamos la salida negada \(\overline{Q}\) a la entrada \(D\) de un flip-flop D con reloj de \(10\,\text{kHz}\), ¿qué frecuencia sale por \(Q\)?

<details>
<summary>Ver solución paso a paso</summary>

En cada flanco ascendente \(Q\) cambia de estado (conmuta), dividiendo la frecuencia entre 2: \(\mathbf{5\,\text{kHz}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Tabla característica del Flip-Flop JK](/content/figures/circuitos/c25-flipflop-d.svg)

Si en un flip-flop JK ponemos \(J = 1\) y \(K = 1\), ¿qué hace \(Q\) en el flanco de reloj?

<details>
<summary>Ver solución paso a paso</summary>

Conmuta al estado opuesto (**toggle**: \(Q_{\text{next}} = \overline{Q}\)).

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Contador binario asíncrono de 4 bits](/content/figures/circuitos/c25-flipflop-d.svg)

¿Cuántos flip-flops se necesitan para contar de \(0\) a \(15\) y cuál es el módulo del contador?

<details>
<summary>Ver solución paso a paso</summary>

\(2^4 = 16\) estados \(\implies\) **4 flip-flops**, contador **módulo 16**.

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Tiempo de establecimiento (Setup Time)](/content/figures/circuitos/c25-flipflop-d.svg)

Un registro exige \(t_{\text{setup}} = 3\,\text{ns}\), retardo de propagación \(t_{pd} = 5\,\text{ns}\) y lógica combinacional de \(12\,\text{ns}\). ¿Cuál es la frecuencia máxima de reloj?

<details>
<summary>Ver solución paso a paso</summary>

\(T_{\min} = 5 + 12 + 3 = 20\,\text{ns} \implies f_{\max} = \frac{1}{20\times 10^{-9}} = \mathbf{50\,\text{MHz}}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Registro de desplazamiento (Shift Register)](/content/figures/circuitos/c25-flipflop-d.svg)

Un registro serie de 4 bits inicia en \(0000\) y recibe en \(D\) la secuencia \(1, 0, 1, 1\) en 4 flancos consecutivos. ¿Qué guarda al final?

<details>
<summary>Ver solución paso a paso</summary>

Entrando por la izquierda en cada flanco: \(1000 \to 0100 \to 1010 \to \mathbf{1101}\).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Codificación de estados FSM](/content/figures/circuitos/c25-flipflop-d.svg)

Una máquina de estados tiene 6 estados distintos. ¿Cuántos flip-flops requiere en codificación binaria compacta y cuántos en one-hot?

<details>
<summary>Ver solución paso a paso</summary>

Binaria: \(\lceil\log_2 6\rceil = \mathbf{3}\); One-hot: **6 flip-flops**.

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué frecuencia sale de un Flip-Flop D si conectas \(\overline{Q}\) a \(D\) con reloj de \(10\,\text{kHz}\).

<details>
<summary>Comprobar predicción</summary>

\(5\,\text{kHz}\) (divisor por 2).

</details>

#### Detecta el error
Un compañero olvidó el tiempo de setup antes del flanco de reloj. Explica qué falla si \(D\) cambia justo en el flanco.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 24](/curso/circuitos-electronica/24).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 26](/curso/circuitos-electronica/26).

## Resumen de fórmulas
\(Q_{\text{next}} = D\) (Flip-Flop D); \(f_{\max} = \frac{1}{t_{pd} + t_{\text{comb}} + t_{\text{setup}}}\).

## Bibliografía
- Floyd, T. *Fundamentos de sistemas digitales*, Pearson, Caps. 7–8.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

