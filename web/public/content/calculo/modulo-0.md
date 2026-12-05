# Módulo 0: Funciones, tasas de cambio e intuición gráfica desde cero

> **Tu punto de partida real:** Empiezas el cálculo desde cero absoluto, conectando el álgebra básica de colegio con el código Python. Antes de hablar de límites o derivadas, consolidamos qué es una **función**, cómo leer el cambio promedio sobre una gráfica y cómo usar **SymPy + NumPy** como verificadores infalibles de cada ejercicio manual.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Laboratorio interactivo de cálculo y optimización**. Crea tu espacio de trabajo con `mkdir -p ~/labs/calculo/m0 && cd ~/labs/calculo/m0` (herramientas base: Python 3, SymPy, NumPy); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Qué es una función, dominio, rango y lectura visual de gráficas en el plano · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir una **función** como una regla determinista que asigna a cada entrada válida una única salida;
- identificar el **dominio** (entradas válidas) y el **rango o imagen** (salidas posibles) evitando divisiones por cero o raíces pares negativas;
- interpretar crecimiento, decrecimiento y cortes en una gráfica cartesiana.

> **Antes de seguir:** En cálculo trabajamos casi siempre con funciones reales: metes un número real \(x\) y obtienes un único número real \(y = f(x)\).

> **Problema real:** Programas una fórmula de costo por usuario \(C(u) = \frac{1000}{u - 5}\) y tu servicio cae con `ZeroDivisionError` cuando entran exactamente \(u = 5\) usuarios porque nadie revisó el dominio de la función antes de desplegar.

> **Modelo mental:** Una **función** es una máquina expendedora determinista: pulsas un código de entrada \(x\) y la máquina entrega exactamente **un** producto \(f(x)\) (nunca dos resultados distintos para la misma tecla). El **dominio** es el conjunto de teclas permitidas que no atascan la máquina (por ejemplo, en \(g(x) = \sqrt{x}\), solo aceptamos \(x \ge 0\)), y el **rango** es la lista de productos reales que la máquina puede llegar a entregar.

#### Cómo funciona

```mermaid
flowchart LR
  In["Entrada x en Dominio"] -->|"Regla f(x)"| Proc["Evaluación única y determinista"]
  Proc --> Out["Salida y = f(x) en Rango"]
  Bad["x fuera de dominio (ej. 1/0)"] -.->|"Exclusión"| Rest["No pertenece al dominio"]
```

1. **Unicidad de salida:** Cada \(x\) del dominio produce un solo \(f(x)\). Gráficamente, cualquier línea vertical corta a la curva como máximo una vez.
2. **Restricciones naturales de dominio:** En fracciones reales exige denominador distinto de cero; en raíces cuadradas exige radicando mayor o igual a cero; en logaritmos reales exige argumento estrictamente positivo (\(x > 0\)).
3. **Notación de función:** Escribir \(f(3) = 9\) significa sustituir cada aparición de \(x\) por `3` en la expresión de \(f(x)\).

#### Glosario del tema
- **Función (\(f\)):** Regla de correspondencia que asigna a cada elemento \(x\) de un conjunto de entrada (dominio) exactamente un elemento \(y = f(x)\) de salida.
- **Dominio y Rango:** El dominio es el conjunto de valores válidos de entrada \(x\); el rango es el conjunto de todos los valores de salida \(f(x)\) efectivamente alcanzados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m0` · Archivo/entorno terminal en `~/labs/calculo/m0` · Estado previo: arrancas limpio en `~/labs/calculo/m0` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Verifica en Python con SymPy el dominio continuo real de expresiones algebraicas comunes y evalúa valores concretos sin errores de redondeo:

```bash
python3 - << 'EOF'
import sympy as sp
from sympy.calculus.util import continuous_domain

x = sp.Symbol('x', real=True)
f = 1 / (x - 5)
g = sp.sqrt(x - 2)

print("Dominio de 1/(x-5):", continuous_domain(f, x, sp.S.Reals))
print("Dominio de sqrt(x-2):", continuous_domain(g, x, sp.S.Reals))
print("g(11) exacto:", g.subs(x, 11))
EOF
```

> **Salida esperada:** Muestra `Union(Interval.open(-oo, 5), Interval.open(5, oo))` (todos los reales salvo \(x = 5\)), `Interval(2, oo)` (\(x \ge 2\)) y `g(11) exacto: 3`.

> **Trampa común:** Asumir que \(\sqrt{x^2} = x\) para todo \(x\) real; en realidad \(\sqrt{(-3)^2} = \sqrt{9} = +3\), por lo que \(\sqrt{x^2} = |x|\).

> **Si algo falla:**
> - **`ModuleNotFoundError: No module named 'sympy'`:** Crea un entorno virtual (`python3 -m venv .venv && source .venv/bin/activate`) e instala las librerías del curso con `pip install sympy numpy`.

> **Dudas frecuentes:**
> - *¿Por qué \(f(x) = x^2\) sí es función aunque \(f(-2) = 4\) y \(f(2) = 4\)?* Porque la regla prohíbe que una misma entrada \(x\) tenga dos salidas distintas, pero dos entradas diferentes sí pueden compartir la misma salida.

#### Ejercicio verificable 1
¿Cuál es el dominio real de la función \(h(x) = \frac{1}{\sqrt{x - 4}}\)?

**Respuesta esperada:** x > 4|(4, infinito)|Intervalo abierto (4, oo)
</details>

### Tema 2: Pendiente como tasa de cambio promedio en funciones lineales y no lineales · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular la **pendiente** de una recta entre dos puntos \((x_1, y_1)\) y \((x_2, y_2)\);
- interpretar la **tasa de cambio promedio** en curvas reales (velocidad media, crecimiento de usuarios, tasa de error);
- explicar cómo se comporta la tasa promedio al encoger el intervalo \(\Delta x\).

> **Antes de seguir:** Todo el cálculo diferencial nace de una sola fórmula de álgebra escolar: dividir cuánto cambió la altura \(\Delta y\) entre cuánto avanzó la base \(\Delta x\).

> **Problema real:** Un servidor pasa de atender `100` peticiones en el minuto `0` a `460` peticiones en el minuto `3`. El equipo dice que el tráfico «sube a 120 req/min», pero entre el minuto `2` y el `3` en realidad saltó de `220` a `460`: la tasa promedio global esconde aceleraciones bruscas.

> **Modelo mental:** La **tasa de cambio promedio** es la velocidad media de un viaje en coche: si recorres `120 km` en `2 horas`, tu velocidad media fue `60 km/h`, aunque en autopista fueras a `100 km/h` y en un atasco a `10 km/h`. Matemáticamente equivale a trazar una recta (**recta secante**) uniendo el punto inicial y el punto final sobre la gráfica:

\[
m_{\text{prom}} = \frac{\Delta y}{\Delta x} = \frac{f(b) - f(a)}{b - a}
\]

#### Cómo funciona

```mermaid
flowchart LR
  P1["Punto A: (a, f(a))"] --> Sec["Recta Secante entre A y B"]
  P2["Punto B: (b, f(b))"] --> Sec
  Sec --> Slope["Pendiente m = (f(b) - f(a)) / (b - a)"]
```

1. **En una recta \(f(x) = mx + n\):** La razón \(\frac{\Delta y}{\Delta x}\) es idéntica igual a \(m\) sin importar qué par de puntos escojas.
2. **En una curva (ej. \(f(x) = x^2\)):** La tasa promedio depende del intervalo \([a, b]\) elegido; cuanto más crece \(x\), más empinada se vuelve la secante.
3. **Puente hacia la derivada:** Si fijamos \(a\) y acercamos \(b = a + h\) haciendo \(h\) cada vez más pequeño, la recta secante comienza a girar hasta volverse tangente en \(a\).

#### Glosario del tema
- **Tasa de cambio promedio:** Cociente entre la variación neta de salida \(\Delta y = f(b) - f(a)\) y la variación de entrada \(\Delta x = b - a\) sobre un intervalo \([a, b]\).
- **Recta secante:** Línea recta que corta a una curva en dos puntos distintos \((a, f(a))\) y \((b, f(b))\), cuya pendiente representa la tasa de cambio promedio en ese tramo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m0` · Archivo/entorno terminal en `~/labs/calculo/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m0` · Ejecución: `python3 - << 'EOF'`.

Calcula en Python la tasa de cambio promedio de \(f(x) = x^2\) desde \(x = 2\) en intervalos decrecientes \(h \in \{1, 0.1, 0.01, 0.001\}\) y observa hacia qué número exacto converge:

```bash
python3 - << 'EOF'
def f(x):
    return x ** 2

a = 2.0
for h in [1.0, 0.1, 0.01, 0.001]:
    tasa = (f(a + h) - f(a)) / h
    print(f"Intervalo [2, {2+h:.3f}] (h={h:5}): tasa promedio = {tasa:.4f}")
EOF
```

> **Salida esperada:** Imprime tasas `5.0000`, `4.1000`, `4.0100` y `4.0010`, acercándose visiblemente al valor instantáneo `4` en \(x = 2\).

> **Trampa común:** Invertir el cociente calculando \(\frac{\Delta x}{\Delta y}\) en lugar de \(\frac{\Delta y}{\Delta x}\), o restar en órdenes cruzados \(\frac{f(b) - f(a)}{a - b}\) obteniendo el signo cambiado.

> **Si algo falla:**
> - **División por cero cuando \(h = 0\):** Nunca evalúes directamente \(h = 0\) en el cociente \(\frac{f(a+h)-f(a)}{h}\); la tasa instantánea se obtiene tomando el **límite** cuando \(h \to 0\) (Módulo 1 y 2).

> **Dudas frecuentes:**
> - *¿Una tasa promedio negativa significa que la función vale menos que cero?* No; significa que el valor de \(f(x)\) **disminuyó** entre \(a\) y \(b\) (por ejemplo bajó de `100` a `80`), aunque siga siendo positivo.

#### Ejercicio verificable 2
Para la función \(f(x) = 3x^2\), ¿cuál es la tasa de cambio promedio en el intervalo \([1, 3]\)?

**Respuesta esperada:** 12
</details>

### Tema 3: Entorno de verificación matemática en Python con SymPy y NumPy · Básico · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir el **cálculo simbólico exacto** (**SymPy**) del **cálculo numérico en coma flotante** (**NumPy**);
- evitar errores de precisión flotante al comprobar identidades algebraicas;
- aplicar el método de estudio del curso: **resolver primero en papel y verificar inmediatamente con Python**.

> **Antes de seguir:** Python sirve en este curso como un tutor disponible 24 horas: no reemplaza tu lápiz y papel (siempre resuelves a mano primero), pero valida cada paso para que nunca arrastres un error de signo.

> **Problema real:** Evalúas una fórmula en coma flotante y comparas `0.1 + 0.2 == 0.3` obteniendo `False`, o aproximas una derivada restando con `h = 1e-16` y obtienes `0.0` por cancelación numérica (*floating-point underflow*).

> **Modelo mental:** **SymPy** trabaja con símbolos exactos en papel: sabe que \(\sqrt{2} \cdot \sqrt{2} = 2\) y que la derivada de \(x^3\) es `3*x**2` sin perder un decimal. **NumPy** trabaja con arreglos rápidos de números en coma flotante (`float64`): ideal para evaluar millones de puntos, graficar curvas y ejecutar algoritmos iterativos como *Gradient Descent*.

#### Cómo funciona

```mermaid
flowchart LR
  Papel["1. Resuelves en papel"] -->|"Expresión algebraica"| Sym["2. SymPy (exacto: Symbol, diff, limit)"]
  Papel -->|"Evaluación masiva / vectores"| Num["3. NumPy (rápido: float64, arrays)"]
  Sym --> Check["4. Comparar equivalencia con sp.simplify(a - b) == 0"]
```

1. **Declaración de símbolos:** En SymPy toda incógnita matemática se declara con `x = sp.Symbol('x')` (o `sp.symbols('x y')`); sin ello Python intenta usar variables comunes no definidas.
2. **Verificar equivalencia algebraica:** Si tu resultado en papel es `(x + 1)**2` y SymPy imprime `x**2 + 2*x + 1`, comprueba `sp.simplify(tu_expr - sympy_expr) == 0`.
3. **Pasar de símbolo a vector rápido:** `sp.lambdify(x, expr, 'numpy')` convierte automáticamente una fórmula simbólica de SymPy en una función vectorizada de NumPy.

#### Glosario del tema
- **Cálculo simbólico (SymPy):** Manipulación exacta de expresiones matemáticas conservando símbolos, fracciones y radicales sin redondear a decimales.
- **Cálculo numérico (NumPy):** Evaluación aproximada pero ultrarrápida de operaciones matemáticas sobre vectores y matrices de números en coma flotante (`float64`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m0` · Archivo/entorno terminal en `~/labs/calculo/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m0` · Ejecución: `python3 - << 'EOF'`.

Comprueba tu entorno Python ejecutando SymPy y NumPy juntos: simplifica una expresión exacta, comprueba equivalencia y evalúala vectorialmente con `lambdify`:

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

x = sp.Symbol('x')
mi_respuesta = (x + 2)**2 - 4
respuesta_expandida = x**2 + 4*x

print("SymPy version:", sp.__version__, "| NumPy version:", np.__version__)
print("¿Son algebraicamente equivalentes?:", sp.simplify(mi_respuesta - respuesta_expandida) == 0)

f_num = sp.lambdify(x, respuesta_expandida, 'numpy')
xs = np.array([0.0, 1.0, 2.0, 3.0])
print("Evaluación vectorizada en NumPy:", f_num(xs))
EOF
```

> **Salida esperada:** Imprime versiones instaladas de SymPy y NumPy, `¿Son algebraicamente equivalentes?: True` y `Evaluación vectorizada en NumPy: [ 0.  5. 12. 21.]`.

> **Trampa común:** Escribir `2x` en Python olvidando el operador `*` (`2*x`), o escribir `x^2` (en Python `^` es XOR binario, **potencia siempre es `x**2`**).

> **Si algo falla:**
> - **`TypeError: unsupported operand type(s) for ^` o resultados raros con `^`:** Reemplaza cualquier `^` de notación matemática por `**` en tu código Python.

> **Dudas frecuentes:**
> - *¿Puedo usar expresiones de ángulo en grados dentro de SymPy/NumPy?* En cálculo toda función trigonométrica (`sp.sin`, `np.sin`) asume **radianes** (`sp.pi` equivale a \(180^\circ\)).

#### Ejercicio verificable 3
En Python + SymPy, ¿qué expresión comprueba de forma exacta si `expr_a` y `expr_b` son algebraicamente iguales aunque estén escritas de distinta forma?

**Respuesta esperada:** sp.simplify(expr_a - expr_b) == 0|simplify(a - b) == 0
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el módulo inicial comprobando estos tres puntos en papel y Python:
1. Halla el dominio real de \(f(x) = \frac{\sqrt{x+3}}{x-1}\) en papel y confírmalo con `continuous_domain` en SymPy.
2. Calcula la tasa de cambio promedio de \(g(x) = x^2 + 1\) en \([1, 4]\) y verifica en Python qué ocurre cuando el ancho \(h\) decrece desde `1` hasta `0.001`.
3. Comprueba que tienes `sympy` y `numpy` funcionando en tu entorno virtual listos para el Módulo 1.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Script verificador de funciones, tasas promedio y entorno Python + SymPy/NumPy listo* en `~/labs/calculo/m0`. En el [Módulo 1: Límites y continuidad](/curso/calculo/1) tomarás exactamente esta base para construir **Límites, formas indeterminadas y continuidad**.
