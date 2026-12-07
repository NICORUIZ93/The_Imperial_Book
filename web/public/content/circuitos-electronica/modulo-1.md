# Módulo 1: Elementos de circuito: resistencia, Ley de Ohm y fuentes

**Vienes de:** [Circuitos, módulo 0](/curso/circuitos-electronica/0) — ya dominas corriente, voltaje y potencia.
**Necesitas:** Despejes básicos ([Matemáticas Base, módulo 3](/curso/matematicas-base/3)).
**Al terminar podrás:**
- Calcular resistencias a partir de su geometría (\(R = \rho\ell/A\)) y aplicar la Ley de Ohm.
- Deducir \(P = I^2 R = V^2/R\) y distinguir fuentes independientes de dependientes.
- Identificar nodos, ramas y lazos en cualquier diagrama eléctrico.

**Objetivo:** Resolverás los problemas del módulo justificando cada paso con las leyes deducidas.

#### Marco teórico y modelo mental
Todo análisis de circuitos descansa sobre dos leyes físicas de conservación (**LKC** para carga en nodos y **LKV** para energía en lazos) unidas a las ecuaciones constitutivas de cada elemento (\(R, L, C\), diodos y transistores). En dominio temporal describen ecuaciones diferenciales; en régimen sinusoidal y Laplace se transforman en álgebra de impedancias. En este módulo aplicas exactamente ese principio al trabajar con **Elementos de circuito: resistencia, Ley de Ohm y fuentes**.

### Tema 1: Resistencia y resistividad: R = ρL/A · Básico · 20 min

**Fundamento teórico:** Todo material opone resistencia al paso de portadores debido a colisiones con la red cristalina. La resistencia física \(R = \rho\frac{\ell}{A}\) crece linealmente con la longitud \(\ell\) (más camino de choques) y disminuye con el área transversal \(A\) (más carriles en paralelo), siendo \(\rho\) la resistividad intrínseca del material.

#### Problema de apertura
Necesitas alimentar una carga de \(8\,\Omega\) desde \(24\,\text{V}\) y saber cuánta potencia se disipa en calor sin quemar el resistor.

Todo material real opone resistencia al paso de los electrones: cuanto más largo es el cable (\(\ell\)) más colisiones sufren, y cuanto mayor es su área transversal (\(A\)) más espacio hay para circular. La constante del material es su **resistividad** \(\rho\):

\[
\boxed{\,R = \rho\frac{\ell}{A} \quad [\Omega]\,}
\]

#### Procedimiento y ejemplo resuelto paso a paso (Resistencia y resistividad: R = ρL/A)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Resistencia y resistividad: R = ρL/A**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Resistencia y resistividad: R = ρL/A** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 2: Ley de Ohm y potencia disipada (P = I²R = V²/R deducidas) · Básico · 30 min

**Fundamento teórico:** En un resistor lineal óhmico, la tensión entre sus bornes es proporcional a la corriente que lo atraviesa: \(v = iR\). Sustituyendo la Ley de Ohm en \(p = vi\) obtienes \(p = i^2 R = \frac{v^2}{R}\), lo cual demuestra que un resistor ideal **siempre absorbe** potencia (nunca entrega energía), disipándola como calor por efecto Joule.

Georg Ohm comprobó que en un resistor lineal el voltaje entre sus extremos es directamente proporcional a la corriente: \(V = I\,R\). Combinando esta relación con \(P = V I\) ([Módulo 0](/curso/circuitos-electronica/0)):

\[
\begin{aligned}
P &= (I R)\cdot I = \boxed{\,I^2 R\,} && \text{(sustituyendo } V = IR\text{)} \\
P &= V \cdot \left(\frac{V}{R}\right) = \boxed{\,\frac{V^2}{R}\,} && \text{(sustituyendo } I = V/R\text{)}
\end{aligned}
\]

Como \(R > 0\) y \(I^2 \ge 0\), un resistor **siempre absorbe potencia** y la disipa en calor.

#### Procedimiento y ejemplo resuelto paso a paso (Ley de Ohm y potencia disipada (P = I²R = V²/R deducidas))

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ley de Ohm y potencia disipada (P = I²R = V²/R deducidas)**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ley de Ohm y potencia disipada (P = I²R = V²/R deducidas)** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 3: Fuentes independientes y dependientes · Básico · 25 min

**Fundamento teórico:** Una fuente **independiente** fija su voltaje (o su corriente) sin importar qué red conectes a sus bornes (mientras no viole las leyes de Kirchhoff, como cortocircuitar una fuente ideal de voltaje). Una fuente **dependiente** (representada con rombo) modela amplificadores o transistores, pues su salida es controlada por otra tensión o corriente del circuito.

- **Fuente independiente** (círculo): fija su voltaje \(V_s\) (o corriente \(I_s\)) sin importar qué se conecte.
- **Fuente dependiente** (rombo): su valor depende de otra variable del circuito (\(k V_x\) o \(k I_x\)); modela transistores y amplificadores.

![Circuito con fuente independiente y fuente dependiente VCVS](/content/figures/circuitos/c01-fuentes.svg)

#### Procedimiento y ejemplo resuelto paso a paso (Fuentes independientes y dependientes)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Fuentes independientes y dependientes**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Fuentes independientes y dependientes** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 4: Nodos, ramas y lazos · Básico · 15 min

**Fundamento teórico:** La topología de circuitos reduce cualquier plano físico a tres objetos abstractos: una **rama** es un único elemento de dos terminales; un **nodo** es el punto de conexión equipotencial donde se unen dos o más ramas (todo cable ideal continuo forma un único nodo); y un **lazo** es cualquier trayectoria cerrada que vuelve al nodo de partida sin repetir nodos intermedios.

- **Rama:** cualquier elemento único de dos terminales.
- **Nodo:** punto de conexión entre dos o más ramas (todo cable ideal sin elementos es el mismo nodo).
- **Lazo:** cualquier trayectoria cerrada que vuelve al nodo de partida sin repetir nodos intermedios.

#### Procedimiento y ejemplo resuelto paso a paso (Nodos, ramas y lazos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Nodos, ramas y lazos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Nodos, ramas y lazos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

### Tema 5: Ejercicios propuestos · Aplicación · 60 min

#### Ejercicio 1 (Nivel 1 · Básico)

![Ley de Ohm directa](/content/figures/circuitos/ex01-1.svg)

Calcula la corriente \(I\) y la potencia disipada si \(V = 18\,\text{V}\) y \(R = 6\,\Omega\).

<details>
<summary>Ver solución paso a paso</summary>

\[I = \frac{18}{6} = \mathbf{3\,\text{A}}, \qquad P = I^2 R = 9(6) = \mathbf{54\,\text{W}}\]

</details>

#### Ejercicio 2 (Nivel 1 · Básico)

![Resistividad de un cable](/content/figures/circuitos/ex01-2.svg)

Un cable de cobre (\(\rho = 1.72\times 10^{-8}\,\Omega\cdot\text{m}\)) mide \(\ell = 100\,\text{m}\) y tiene área transversal \(A = 2\,\text{mm}^2 = 2\times 10^{-6}\,\text{m}^2\). Halla su resistencia \(R\).

<details>
<summary>Ver solución paso a paso</summary>

\[R = \rho\frac{\ell}{A} = \frac{1.72\times 10^{-8}\cdot 100}{2\times 10^{-6}} = \mathbf{0.86\,\Omega}\]

</details>

#### Ejercicio 3 (Nivel 1 · Básico)

![Conductancia G = 1/R](/content/figures/circuitos/ex01-3.svg)

Si \(R = 250\,\Omega\) recibe \(V = 10\,\text{V}\), halla su conductancia \(G\) en siemens (\(\text{S}\)) y la corriente \(I = G V\).

<details>
<summary>Ver solución paso a paso</summary>

\[G = \frac{1}{250} = \mathbf{4\,\text{mS}}, \qquad I = (4\times 10^{-3})(10) = \mathbf{40\,\text{mA}}\]

</details>

#### Ejercicio 4 (Nivel 2 · Intermedio)

![Fuente dependiente VCVS](/content/figures/circuitos/c01-fuentes.svg)

En el circuito de la figura, \(V_x\) es el voltaje sobre el resistor de \(8\,\Omega\). Si la fuente controlada vale \(2V_x\) y se mide \(V_x = 12\,\text{V}\), halla la corriente y potencia de la fuente dependiente si por ella bajan \(1.5\,\text{A}\).

<details>
<summary>Ver solución paso a paso</summary>

\(2V_x = 24\,\text{V}\). Con \(1.5\,\text{A}\) entrando por el terminal superior \(+\): \(P = +24(1.5) = \mathbf{36\,\text{W}}\) (absorbe).

</details>

#### Ejercicio 5 (Nivel 2 · Intermedio)

![Cálculo de R desde potencia](/content/figures/circuitos/ex01-5.svg)

Un calentador conectado a \(120\,\text{V}\) disipa \(1440\,\text{W}\). Halla su resistencia \(R\) y corriente \(I\).

<details>
<summary>Ver solución paso a paso</summary>

\[P = \frac{V^2}{R} \implies R = \frac{120^2}{1440} = \mathbf{10\,\Omega}, \qquad I = \frac{120}{10} = \mathbf{12\,\text{A}}\]

</details>

#### Ejercicio 6 (Nivel 2 · Intermedio)

![Efecto de duplicar el diámetro](/content/figures/circuitos/ex01-6.svg)

Un alambre cilíndrico tiene resistencia \(R_1 = 8\,\Omega\). Si se reemplaza por otro del mismo material y longitud pero **doble diámetro**, ¿cuál es su nueva resistencia \(R_2\)?

<details>
<summary>Ver solución paso a paso</summary>

El área \(A = \pi d^2/4\) crece por \(2^2 = 4\), luego \(R_2 = R_1 / 4 = \mathbf{2\,\Omega}\).

</details>

#### Ejercicio 7 (Nivel 3 · Examen)

![Fuente dependiente de corriente](/content/figures/circuitos/ex01-7.svg)

En el lazo simple, la fuente dependiente vale \(3I_x\) y alimenta \(R = 6\,\Omega\) en serie con una fuente de \(12\,\text{V}\). Si \(I_x\) circula en sentido horario y vale \(I_x = 4\,\text{A}\), verifica la igualdad de voltajes.

<details>
<summary>Ver solución paso a paso</summary>

Si \(12 + 3I_x = 6I_x \implies 3I_x = 12 \implies I_x = \mathbf{4\,\text{A}}\) (coherente; voltaje en \(R\) es \(24\,\text{V}\)).

</details>

#### Ejercicio 8 (Nivel 3 · Examen)

![Cortocircuito vs circuito abierto](/content/figures/circuitos/ex01-8.svg)

En el divisor mostrado, ¿qué corriente pasa por \(R_2\) si se abre el lazo antes de \(R_2\)? ¿Y qué voltaje hay en un cortocircuito ideal?

<details>
<summary>Ver solución paso a paso</summary>

En circuito abierto \(I = \mathbf{0\,\text{A}}\) (toda la fuente cae en la abertura). En un cortocircuito ideal \(R = 0 \implies V = I\cdot 0 = \mathbf{0\,\text{V}}\).

</details>

#### Práctica guiada (predice antes de desplegar)
Predice qué pasa con la corriente si duplicas la resistencia manteniendo el mismo voltaje.

<details>
<summary>Comprobar predicción</summary>

Se reduce a la mitad (\(I = V/R\)).

</details>

#### Detecta el error
Un compañero usó \(P = V^2/R\) olvidando elevar \(V\) al cuadrado. Compruébalo numéricamente.

#### Verificación autónoma (rutas de retorno)
1. **Deduces la fórmula principal sin copiarla de memoria.** — *Si fallas:* vuelve a la sección de derivación del Tema 1 de este módulo.
2. **Identificas y corriges el error típico planteado sin ayuda.** — *Si fallas:* repasa [Módulo 0](/curso/circuitos-electronica/0).
3. **Resuelves al menos los dos primeros ejercicios con sus unidades SI correctas.** — *Si fallas:* rehace los ejemplos resueltos paso a paso.

#### Puente a la siguiente unidad
En la siguiente unidad avanzarás al [Módulo 2](/curso/circuitos-electronica/2).

## Resumen de fórmulas

| Fórmula | Significado | Dónde se dedujo |
|---|---|---|
| \(V = IR\) | Ley de Ohm | Tema 2 |
| \(P = I^2R = V^2/R\) | Potencia disipada en un resistor | Tema 2 |

## Bibliografía
- Sadiku, M. *Fundamentos de circuitos eléctricos*, McGraw-Hill, Cap. 2.1–2.3.

#### Procedimiento y ejemplo resuelto paso a paso (Ejercicios propuestos)

- **Paso 1 — Define polaridades, nodo de referencia y modelo del componente:** Antes de escribir ecuaciones para **Ejercicios propuestos**, marca tierra (\(0\,\text{V}\)), sentidos positivos de corriente y el modelo válido del elemento (lineal, fasorial o por tramos en diodos/transistores).
- **Paso 2 — Aplica LKC/LKV y la ecuación constitutiva:** Plantea las ecuaciones del circuito en orden simbólico antes de reemplazar valores numéricos.
- **Paso 3 — Resuelve y valida el balance de potencia:** Calcula la variable pedida y verifica que las unidades (\(\text{V}, \text{A}, \Omega, \text{W}\)) y signos físicos sean coherentes (\(\sum P = 0\)).

*Ejemplo rápido:* En una red sencilla asociada a **Ejercicios propuestos** con fuente de \(12\,\text{V}\) y resistencias/impedancias de \(4\,\Omega\) y \(2\,\Omega\), primero obtienes la magnitud equivalente (\(6\,\Omega\) en serie o \(1.33\,\Omega\) en paralelo), calculas la corriente principal (\(2\,\text{A}\)) y verificas caídas parciales (\(8\,\text{V} + 4\,\text{V} = 12\,\text{V}\)).

