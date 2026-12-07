# Módulo 24: Electrónica digital combinacional

**Vienes de:** [Circuitos, módulo 23](/curso/circuitos-electronica/23).
**Necesitas:** Aritmética básica ([Matemáticas Base, módulo 0](/curso/matematicas-base/0)).
**Al terminar podrás:**
- Convertir entre binario, hexadecimal y complemento a 2.
- Simplificar funciones lógicas con álgebra de Boole, De Morgan y mapas de Karnaugh.

### Tema 1: Sistemas numéricos, Boole, De Morgan y Mapas de Karnaugh · Experto · 45 min

La lógica digital trabaja con dos niveles: **0** (bajo, \(0\,\text{V}\)) y **1** (alto, \(3.3\,\text{V}\) o \(5\,\text{V}\)). Sus leyes fundamentales de De Morgan permiten invertir expresiones compuestas: \(\overline{A\cdot B} = \overline{A} + \overline{B}\) y \(\overline{A + B} = \overline{A}\cdot\overline{B}\). En un **mapa de Karnaugh**, ordenamos las celdas en código Gray (solo cambia 1 bit entre celdas vecinas) para agrupar potencias de 2 (\(1, 2, 4, 8\)) y cancelar variables complementadas.

![Circuito lógico combinacional Y = AB + C](/content/figures/circuitos/c24-logica.svg)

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

## Resumen de fórmulas
\(\overline{A\cdot B} = \overline{A} + \overline{B}\); \(\overline{A+B} = \overline{A}\cdot\overline{B}\).

## Bibliografía
- Floyd, T. *Fundamentos de sistemas digitales*, Pearson, Caps. 2–4.
