# Módulo 24: Electrónica digital combinacional

**Vienes de:** [Circuitos, módulo 23](/curso/circuitos-electronica/23).
**Necesitas:** Aritmética básica ([Matemáticas Base, módulo 0](/curso/matematicas-base/0)).
**Al terminar podrás:**
- Convertir entre binario, hexadecimal y complemento a 2.
- Simplificar funciones lógicas con álgebra de Boole, De Morgan y mapas de Karnaugh.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Electrónica digital combinacional**.

### Tema 1: Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh · Experto · 45 min

**Fundamento teórico:** En **Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh**, las relaciones entre tensión, corriente y potencia derivan directamente de las leyes de Kirchhoff (conservación de carga en nodos y conservación de energía en lazos) combinadas con la ecuación constitutiva de cada elemento lineal o semiconductor. Antes de sustituir valores numéricos, define explícitamente tus nodos de referencia, sentidos positivos de corriente y polaridades para evitar inconsistencias de signo.

#### Problema de apertura
Un sistema industrial dispara una alarma solo bajo ciertas combinaciones lógicas de 3 sensores. ¿Cómo simplificas las compuertas al mínimo?

La lógica digital trabaja con dos niveles: **0** (bajo, \(0\,\text{V}\)) y **1** (alto, \(3.3\,\text{V}\) o \(5\,\text{V}\)). Sus leyes fundamentales de De Morgan permiten invertir expresiones compuestas: \(\overline{A\cdot B} = \overline{A} + \overline{B}\) y \(\overline{A + B} = \overline{A}\cdot\overline{B}\). En un **mapa de Karnaugh**, ordenamos las celdas en código Gray (solo cambia 1 bit entre celdas vecinas) para agrupar potencias de 2 (\(1, 2, 4, 8\)) y cancelar variables complementadas.

![Circuito lógico combinacional Y = AB + C](/content/figures/circuitos/c24-logica.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Conversión binario-decimal-hex](/content/figures/circuitos/c24-logica.svg)

Convierte \(10110110_2\) a decimal y hexadecimal.

<details>
<summary>Ver solución paso a paso</summary>

\(128+32+16+4+2 = \mathbf{182_{10}}\). Agrupando de a 4 bits (\(1011\;|\;0110\)): \(\mathbf{\text{0xB6}}\).

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Tabla de verdad de Y = AB + C](/content/figures/circuitos/c24-logica.svg)

Para el circuito de la figura, ¿para cuántas de las 8 combinaciones de \((A,B,C)\) vale \(Y = 1\)?

<details>
<summary>Ver solución paso a paso</summary>

Vale 1 siempre que \(C=1\) (4 casos) más el caso \(A=1, B=1, C=0\) (1 caso): **5 combinaciones**.

</details>

#### Ejercicio 3 (Nivel 2 · Intermedio)

![Teorema de De Morgan](/content/figures/circuitos/c24-logica.svg)

Simplifica \(F = \overline{\overline{A} \cdot (B + \overline{C})}\).

<details>
<summary>Ver solución paso a paso</summary>

Por De Morgan: \(F = \mathbf{A + \overline{B}\cdot C}\).

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Simplificación por Karnaugh de 3 variables](/content/figures/circuitos/c24-logica.svg)

Simplifica \(F(A,B,C) = \sum m(1, 3, 5, 7)\).

<details>
<summary>Ver solución paso a paso</summary>

Los cuatro minitérminos corresponden exactamente a todos los casos donde \(C = 1\). **Respuesta:** \(\mathbf{F = C}\).

</details>

#### Ejercicio 5 (Nivel 3 · Examen)

![Complemento a 2 de 8 bits](/content/figures/circuitos/c24-logica.svg)

Representa \(-25_{10}\) en complemento a 2 de 8 bits.

<details>
<summary>Ver solución paso a paso</summary>

\(+25 = 00011001_2\). Invertimos bits: \(11100110\). Sumamos 1: \(\mathbf{11100111_2}\).

</details>

#### Ejercicio 6 (Nivel 3 · Examen)

![Multiplexor 2 a 1](/content/figures/circuitos/c24-logica.svg)

Escribe la ecuación booleana de un multiplexor 2:1 con entradas \(D_0, D_1\) y selector \(S\).

<details>
<summary>Ver solución paso a paso</summary>

\(Y = \overline{S}D_0 + S D_1\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice cuántas filas tiene la tabla de verdad de 3 variables.

<details>
<summary>Comprobar predicción</summary>

\(2^3 = \mathbf{8}\) filas.

</details>

#### Detecta el error
Un alumno aplicó De Morgan escribiendo \(\overline{A\cdot B} = \overline{A}\cdot\overline{B}\). Corrige la ley.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 23](/curso/circuitos-electronica/23).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 25](/curso/circuitos-electronica/25).

## Resumen de fórmulas
\(\overline{A\cdot B} = \overline{A} + \overline{B}\); \(\overline{A+B} = \overline{A}\cdot\overline{B}\).

## Bibliografía
- Floyd, T. *Fundamentos de sistemas digitales*, Pearson, Caps. 2–4.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

