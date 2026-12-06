# Módulo 16: Electrónica digital: álgebra de Boole, compuertas y mapas de Karnaugh

Dominarás el álgebra booleana, las leyes de De Morgan y la minimización de circuitos combinacionales con mapas de Karnaugh.

### Tema 1: Teoría puntual y esquema eléctrico

Todo circuito digital procesa valores binarios \(\{0, 1\}\) con las operaciones básicas AND (\(A\cdot B\)), OR (\(A + B\)) y NOT (\(\bar{A}\)). Las **leyes de De Morgan** permiten convertir cualquier función a compuertas universales NAND o NOR. Los **mapas de Karnaugh** ordenan las casillas en **código Gray** (`00, 01, 11, 10`) para agrupar unos en bloques de \(1, 2, 4, 8\) y eliminar variables redundantes visualmente.

\[
\overline{A \cdot B} = \bar{A} + \bar{B}, \qquad \overline{A + B} = \bar{A} \cdot \bar{B}, \qquad A\bar{B} + AB = A
\]

![Compuertas lógicas AND/OR y mapa de Karnaugh en código Gray](/content/figures/circuitos/m16-digital-karnaugh.svg)

[Simulador interactivo: Compuertas Lógicas en vivo (Pestaña 4)](/visuals/temas/ingenieria/electronica-lab.html)

### Tema 2: Ejemplos resueltos paso a paso

#### Ejemplo 1: Simplificación booleana y por mapa de Karnaugh

Minimiza \(F(A,B,C) = \sum m(1, 2, 5, 6)\) usando el mapa de Karnaugh de la figura superior.

**Desarrollo paso a paso:**

\[
\begin{aligned}
\text{Los mintérminos } 1\,(001),\; 2\,(010)? \text{ Revisando el mapa: } m(1,3,5,7): \\
\text{En la figura los unos ocupan las columnas } BC \in \{01, 11\} \text{ para } A=0 \text{ y } A=1. \\
\text{En ese bloque de } 4 \text{ casillas, } A \text{ y } B \text{ cambian, mientras } C = 1 \text{ permanece fija.} \\
\therefore F(A, B, C) &= \mathbf{C}
\end{aligned}
\]

#### Ejemplo 2: Aplicación directa de De Morgan

Simplifica \(F = \overline{\overline{A\cdot B} + C}\).

**Desarrollo paso a paso:**

\[
\begin{aligned}
F &= \overline{\overline{A\cdot B}} \cdot \bar{C} = (A \cdot B) \cdot \bar{C} = A B \bar{C}
\end{aligned}
\]

### Tema 3: Ejercicios propuestos (con solución paso a paso)

Resuelve cada problema primero en papel con unidades SI antes de desplegar la solución.

#### Ejercicio 1 (Nivel 1 · Básico)

Convierte el binario `10110` a decimal y el decimal `29` a binario.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
10110_2 &= 16 + 4 + 2 = 22_{10}; \qquad 29_{10} = 16 + 8 + 4 + 1 = 11101_2
\end{aligned}
\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

Simplifica algebraicamente \(F = A + AB\) y \(G = (A + B)(A + \bar{B})\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
F &= A(1 + B) = A; \qquad G = A + B\bar{B} = A
\end{aligned}
\]

</details>

#### Ejercicio 3 (Nivel 2 · Aplicación)

Aplica De Morgan a \(\overline{A + \bar{B}\cdot C}\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\overline{A + \bar{B}C} &= \bar{A} \cdot \overline{\bar{B}C} = \bar{A}(B + \bar{C}) = \bar{A}B + \bar{A}\bar{C}
\end{aligned}
\]

</details>

#### Ejercicio 4 (Nivel 2 · Aplicación)

Simplifica por Karnaugh \(F(A,B,C) = \sum m(0, 1, 4, 5)\).

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
\text{Columnas } BC \in \{00, 01\} \text{ con } A=0,1 \implies B=0 \text{ constante} \implies F = \bar{B}
\end{aligned}
\]

</details>

#### Ejercicio 5 (Nivel 3 · Tipo Parcial)

Una alarma \(Y\) suena si el sensor de puerta \(P=1\) o el de ventana \(W=1\), siempre que el sistema esté armado \(A=1\). Escribe la expresión mínima.

<details>
<summary>Ver solución paso a paso</summary>

\[
\begin{aligned}
Y &= A \cdot (P + W)
\end{aligned}
\]

</details>

**Referencia de estudio:** Floyd, *Fundamentos de Sistemas Digitales* (9ª ed.), Caps. 3–4; Morris Mano, *Diseño Digital* (3ª ed.), Cap. 2–3.
