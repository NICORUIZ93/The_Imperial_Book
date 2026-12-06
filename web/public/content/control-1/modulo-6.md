# Módulo 6: Reducción de diagramas de bloques y regla de Mason

> Los sistemas reales tienen lazos dentro de lazos, puntos de suma encadenados y múltiples perturbaciones. Aquí aprendes a simplificar bloques sin alterar su matemática y a resolver cualquier grafo de una sola pasada con la fórmula de ganancia de Mason.

> **De dónde venimos:** En el [Módulo 5: Sistemas de control](/curso/control-1/5) cerraste *Práctica verificable de Sistemas de control*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Reducción de diagramas de bloques y regla de Mason**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Reglas para mover bloques en un diagrama · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aplicar la fórmula del lazo cerrado con retroalimentación negativa y positiva;
- mover un punto de suma o un punto de bifurcación delante o detrás de un bloque sin alterar las señales equivalentes;
- reducir lazos anidados de adentro hacia afuera.

**Conceptos clave:** `álgebra de bloques`, `lazo cerrado`, `punto de suma`, `punto de bifurcación`

> **Problema real:** Un diagrama tiene dos lazos cruzados que se superponen sobre un bloque \(G_2\). Intentar aplicar la fórmula \(\frac{G}{1+GH}\) sin separar primero los lazos da un resultado completamente equivocado.

> **Modelo mental:** Mover un punto de suma o bifurcación en un diagrama de bloques es como mover un peaje antes o después de un multiplicador de tarifa: si la señal que entra por el ramal se saltaba el bloque \(G\), al mover el nodo debes compensar multiplicando o dividiendo por \(G\) en ese ramal.

#### Glosario del tema

**lazo cerrado estándar**
- **Definición técnica:** Interconexión de bloque directo \(G(s)\) con retroalimentación negativa \(H(s)\), cuya función de transferencia equivalente es \(T(s) = \frac{G(s)}{1 + G(s)H(s)}\).
- **En palabras sencillas:** La fórmula fundamental para colapsar un bucle de control completo en un solo bloque equivalente.
- **Dónde se rompe la comparación:** Si la retroalimentación entra con signo **positivo** (\(+\)) al punto de suma, el denominador cambia a \(1 - G(s)H(s)\).
- **Ejemplo:** Con \(G_2\) y \(H\) en lazo interno negativo, su equivalente es \(\frac{G_2}{1 + G_2 H}\).
- **Error típico:** Poner siempre \(1 + GH\) en el denominador sin mirar el signo \(+\) o \(-\) en el punto de suma.

#### CÓMO FUNCIONA

```mermaid
flowchart LR
  R["R(s)"] --> S((+ / -))
  S --> G["G(s)"]
  G --> B(( ))
  B --> Y["Y(s)"]
  B --> H["H(s)"]
  H -->|"(-)"| S
```

Reglas de oro de equivalencia:
- Al mover un **punto de bifurcación** después de un bloque \(G\), el ramal desviado debe multiplicarse por \(1/G\).
- Al mover un **punto de suma** antes de \(G\), el ramal que se suma debe multiplicarse por \(1/G\).

> **Trampa común:** Antes de reducir nada, marca claramente con \(+\) y \(-\) todos los signos de los sumadores para no confundir retroalimentación positiva con negativa.

#### Checkpoint 1.1
Si un diagrama tiene un lazo interno \(G_2\) con retroalimentación negativa \(H\), y todo queda en cascada con \(G_1\) bajo retroalimentación unitaria negativa, ¿qué obtienes?

Respuesta: \(T = \frac{G_1 G_2}{1 + G_2 H + G_1 G_2}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, simplify

G1, G2, H = symbols("G1 G2 H")
interno = G1 * G2 / (1 + G2 * H)
T = simplify(interno / (1 + interno))
print("T:", T)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Intermedio. En un lazo cerrado simple con rama directa \(G\) y realimentación **positiva** \(H\), ¿qué signo aparece en el denominador \(1 \pm GH\)?

<details>
<summary>Ver solución comentada</summary>

Con realimentación positiva, \(Y = G(R + HY) \implies Y(1 - GH) = GR \implies T = \frac{G}{1 - GH}\), luego el signo es **menos** (`-`).

</details>

**Respuesta esperada:** menos

</details>

### Tema 2: Grafos de flujo de señal · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- convertir cualquier diagrama de bloques en un grafo de nodos (señales) y aristas dirigidas (ganancias);
- identificar trayectorias directas (*forward paths*) y lazos cerrados (*loops*) sin repetir nodos;
- comprobar el sistema de ecuaciones lineales entre nodos.

**Conceptos clave:** `grafo de flujo de señal`, `nodo`, `rama`, `trayectoria directa`

> **Problema real:** Un diagrama industrial tiene 5 sumadores cruzados; mover bloques a mano toma media hoja y cualquier error de álgebra arruina el resultado.

> **Modelo mental:** En un diagrama de bloques las cajas son las operaciones y las flechas son señales; en un grafo de flujo le das la vuelta: cada punto (nodo) es una variable señal y cada flecha lleva impresa su ganancia.

#### CÓMO FUNCIONA

Cada nodo suma todas las señales que entran hacia él ponderadas por la ganancia de cada flecha entrante:
- \(x_2 = 3x_1 - x_3\)
- \(x_3 = 2x_2 \implies x_2 = 3x_1 - 2x_2 \implies \frac{x_2}{x_1} = 1\).

> **Trampa común:** Un sumador con entrada negativa pasa al grafo como una rama con ganancia multiplicada por `-1` (por ejemplo `-H`).

#### Checkpoint 2.1
En un grafo de flujo, ¿qué representa un nodo frente a una flecha?

Respuesta: Un nodo representa una señal (variable), y una flecha dirigida representa la ganancia que multiplica al nodo origen para sumarse en el nodo destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, Eq, solve

x1, x2, x3 = symbols("x1 x2 x3")
sol = solve([Eq(x2, 3 * x1 - x3), Eq(x3, 2 * x2)], [x2, x3])
print("x2/x1:", sol[x2] / x1)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Intermedio. Si \(x_2 = 3x_1 - x_3\) y \(x_3 = 2x_2\), ¿qué valor numérico tiene la ganancia \(\frac{x_2}{x_1}\)?

<details>
<summary>Ver solución comentada</summary>

Sustituyendo \(x_3 = 2x_2\) queda \(x_2 = 3x_1 - 2x_2 \implies 3x_2 = 3x_1 \implies \frac{x_2}{x_1} = 1\).

</details>

**Respuesta esperada:** 1

</details>

### Tema 3: Regla de Mason · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- listar todas las trayectorias directas \(P_k\) entre entrada y salida;
- enumerar lazos individuales \(L_i\), pares de lazos que **no se tocan** (\(L_i L_j\)) y triples sin nodos en común;
- calcular \(\Delta\), cada cofactor \(\Delta_k\) y obtener \(T = \frac{\sum P_k \Delta_k}{\Delta}\) sin mover ni un solo bloque.

**Conceptos clave:** `regla de Mason`, `determinante Δ`, `lazos que no se tocan`, `cofactor Δₖ`

> **Problema real:** Tienes un sistema con dos lazos separados por bloques sin compartir nodos, y además un camino paralelo *feedforward*. Reducirlo moviendo bloques es muy propenso a errores.

> **Modelo mental:** La regla de Mason es la regla de Cramer visual: \(\Delta\) cuenta 1 menos la suma de todos los bucles, más los productos de bucles que no comparten ningún nodo, y cada \(\Delta_k\) repite esa cuenta ignorando los bucles que tocan la ruta \(P_k\).

#### CÓMO FUNCIONA

\[T(s) = \frac{1}{\Delta} \sum_{k} P_k \Delta_k \qquad \Delta = 1 - \sum_i L_i + \sum_{i,j \text{ no tocan}} L_i L_j - \cdots\]

Dos lazos **se tocan** si comparten al menos **un nodo**. Si \(L_1 = -G_1 H_1\) y \(L_2 = -G_2 H_2\) no comparten nodos:
\[\Delta = 1 - (L_1 + L_2) + L_1 L_2 = (1 + G_1 H_1)(1 + G_2 H_2)\]

> **Trampa común:** Olvidar el signo \(+\) en la suma de productos de pares de lazos disjuntos (\(+ \sum L_i L_j\)), o incluir un producto de dos lazos que sí comparten algún nodo.

#### Checkpoint 3.1
¿Qué condición debe cumplirse para que \(L_1 L_2\) aparezca en el cálculo de \(\Delta\) en la regla de Mason?

Respuesta: Que los lazos \(L_1\) y \(L_2\) no compartan ningún nodo en común.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, simplify

G1, G2, H1, H2 = symbols("G1 G2 H1 H2")
P1 = G1 * G2
L1, L2 = -G1 * H1, -G2 * H2
delta = 1 - (L1 + L2) + L1 * L2
T = simplify(P1 / delta)
print("T:", T)
print("coincide_con_factorizado:", simplify((1 + G1 * H1) * (1 + G2 * H2) - delta) == 0)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 3
Intermedio. En la regla de Mason, si una trayectoria directa \(P_1\) toca todos los lazos del grafo, ¿cuánto vale su cofactor \(\Delta_1\)?

<details>
<summary>Ver solución comentada</summary>

Si todos los lazos tocan a \(P_1\), todas las sumas de lazos en \(\Delta_1\) se anulan y queda simplemente \(\Delta_1 = 1\).

</details>

**Respuesta esperada:** 1

</details>

### Tema 4: Referencia y perturbación juntas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aplicar el principio de superposición en sistemas lineales con dos entradas (\(R(s)\) y \(D(s)\));
- calcular por separado \(Y(s)/R(s)\) anulando la perturbación y \(Y(s)/D(s)\) anulando la referencia;
- evaluar cuánto rechaza el lazo a una perturbación constante en estado estacionario.

**Conceptos clave:** `superposición`, `perturbación`, `rechazo a perturbaciones`

> **Problema real:** Un control de crucero mantiene \(80\text{ km/h}\) en autopista plana (\(R(s)\)), pero al subir una pendiente (\(D(s)\)) el coche pierde velocidad porque no analizaste la sensibilidad frente a perturbaciones de carga.

> **Modelo mental:** Como el sistema es lineal, la salida total es la suma exacta de dos efectos independientes: qué hace el volante ante tu orden \(R(s)\) (con viento cero) más qué desvía la ráfaga de viento \(D(s)\) (con volante fijo en cero).

#### CÓMO FUNCIONA

\[Y(s) = \left.\frac{Y(s)}{R(s)}\right|_{D=0} R(s) + \left.\frac{Y(s)}{D(s)}\right|_{R=0} D(s)\]
Al aumentar la ganancia \(K\) delante del punto donde entra la perturbación, el denominador \(s + 1 + K\) reduce el error causado por \(D(s)\).

> **Trampa común:** Al anular \(R(s) = 0\) en un sumador con signo negativo \((-)\), ¡conserva el signo menos en el lazo de realimentación! No conviertas el sumador en un cable directo sin signo.

#### Checkpoint 4.1
En \(Y(s)/D(s) = \frac{1}{s + 1 + K}\) con \(K = 9\), ¿cuál es el valor en estado estacionario ante un escalón unitario \(D(s) = 1/s\)?

Respuesta: \(\lim_{s\to 0} s \cdot \frac{1}{s(s+10)} = 0.1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, limit

s, K = symbols("s K")
YoD = 1 / (s + 1 + K)
print("y_D_infinito:", limit(YoD, s, 0).subs(K, 9))
```

```bash
python3 verificacion.py
```

#### Resumen
- Reduce diagramas simples moviendo nodos de bifurcación/suma de adentro hacia afuera.
- Usa Mason para grafos complejos identificando \(P_k\), lazos \(L_i\) y pares disjuntos.
- Separa referencia \(R(s)\) y perturbación \(D(s)\) por superposición.

#### Ejercicio verificable 4
Intermedio. Para hallar la función de transferencia exclusiva respecto a una perturbación \(D(s)\) en un sistema lineal, ¿a qué valor igualas la entrada de referencia \(R(s)\)?

<details>
<summary>Ver solución comentada</summary>

Por el principio de superposición, fijas \(R(s) = 0\) (conservando el signo del sumador) y calculas \(Y(s)/D(s)\).

</details>

**Respuesta esperada:** 0

</details>

> **Hacia dónde vamos:** En el [Módulo 7: Circuitos y op-amps](/curso/control-1/7) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Circuitos y amplificadores operacionales**.
