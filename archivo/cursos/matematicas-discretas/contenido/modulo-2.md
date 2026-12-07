# Módulo 2: Conjuntos, relaciones y funciones discretas

**Objetivo:** Unión, intersección, producto cartesiano (base de SQL JOIN), relaciones de equivalencia y funciones inyectivas/biyectivas.

#### Problema de apertura
Si una tabla tiene 4 filas y otra 5 filas, ¿cuántas filas produce su producto cartesiano?

#### Marco teórico y modelo mental
Las bases de datos relacionales implementan álgebra de conjuntos: un `CROSS JOIN` es un producto cartesiano \(A \times B\) y una clave primaria garantiza una función inyectiva.

### Tema 1: Conjuntos, relaciones y funciones discretas · Fundamentos · 2 h

Las bases de datos relacionales implementan álgebra de conjuntos: un `CROSS JOIN` es un producto cartesiano \(A \times B\) y una clave primaria garantiza una función inyectiva.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** \(|A \times B| = |A|\cdot|B|\). **Paso 2:** \(4 \times 5 = 20\) pares ordenados.

#### Práctica guiada (predice antes de desplegar)
¿Qué significa que una función hash ideal sea inyectiva sobre un conjunto pequeño?

<details>
<summary>Comprobar predicción</summary>

Que entradas distintas producen salidas distintas (cero colisiones).

</details>

#### Detecta el error
Un estudiante confunde subconjunto (\(\subseteq\)) con pertenencia (\(\in\)).

