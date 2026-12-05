# Módulo 3: Regla de la cadena, diferenciación implícita y aproximación lineal

> **Tu punto de partida real:** Ya derivas funciones básicas, productos y cocientes. En el mundo real casi ninguna función viene aislada: vienen anidadas unas dentro de otras como muñecas rusas (`sin(3x^2 + 1)` o capas de una red neuronal). Aquí dominas la **regla de la cadena**, resuelves relaciones acopladas mediante **derivación implícita** y construyes aproximaciones con **polinomios de Taylor**.

> **De dónde venimos:** En el [Módulo 2: Derivadas y reglas](/curso/calculo/2) cerraste *Script verificador de cociente incremental, reglas básicas y derivadas elementales*. Ahora abres `~/labs/calculo/m3` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **Regla de la cadena, diferenciación implícita y aproximación lineal**.

## Aprende construyendo

### Tema 1: Regla de la cadena paso a paso para funciones compuestas (base de `backpropagation`) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- descomponer cualquier función anidada \(f(g(x))\) en capa externa y capa interna;
- aplicar la **regla de la cadena** \((f(g(x)))' = f'(g(x)) \cdot g'(x)\) en dos o más eslabones;
- conectar esta regla directamente con el **grafo computacional y `backpropagation`** en IA.

> **Antes de seguir:** Si dominas la regla de la cadena, entiendes matemáticamente el 90 % del funcionamiento interno de PyTorch, TensorFlow o JAX al entrenar modelos.

> **Problema real:** Necesitas derivar \(y = (3x^2 + 1)^5\) o calcular cómo afecta cambiar un peso inicial \(w\) de una red neuronal a la pérdida final \(L = (w \cdot x - y_{\text{real}})^2\). Expandir una potencia 50 a mano es inviable, pero encadenar derivadas locales es inmediato.

> **Modelo mental:** Imagina tres engranajes conectados: si el engranaje \(x\) gira y mueve al engranaje \(u = g(x)\) al triple de velocidad (\(\frac{du}{dx} = 3\)), y \(u\) mueve a la salida \(y = f(u)\) al doble de velocidad (\(\frac{dy}{du} = 2\)), entonces la salida \(y\) gira respecto a \(x\) al producto de ambas velocidades: \(2 \cdot 3 = 6\):

\[
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx} = f'(g(x)) \cdot g'(x)
\]

#### Cómo funciona

```mermaid
flowchart LR
  X["Entrada x"] -->|"g(x) -> u (derivada local g'(x))"| U["Intermedio u"]
  U -->|"f(u) -> y (derivada local f'(u))"| Y["Salida y"]
  Y -.->|"Backprop multiplica derivadas hacia atrás: f'(u) * g'(x)"| X
```

1. **Derivada externa evaluada en la interna:** Deriva primero la envoltura exterior dejando el interior **intacto**, y luego multiplica por la derivada del interior.
2. **Múltiples capas:** Para tres funciones anidadas \(f(g(h(x)))\), multiplicas en cadena \(f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)\) desde afuera hacia adentro.
3. **Motor de *Autograd*:** Cada operación elemental (suma, producto, exponencial) solo necesita saber su derivada local respecto a sus entradas inmediatas y multiplicarla por el gradiente que viene de arriba.

#### Glosario del tema
- **Regla de la cadena:** Fórmula para derivar funciones compuestas multiplicando la derivada de la función exterior (evaluada en la interior) por la derivada de la función interior.
- **Backpropagation:** Aplicación algorítmica sistemática de la regla de la cadena hacia atrás sobre un grafo de cómputo para obtener derivadas respecto a miles de parámetros.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m3` · Archivo/entorno terminal en `~/labs/calculo/m3` · Estado previo: arrancas limpio en `~/labs/calculo/m3` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Implementa un mini grafo de regla de la cadena en Python para \(L(w) = (\sin(w^2 + 1))^2\), compara paso a paso las derivadas locales frente a `sp.diff` y verifica en `w = 1.0`:

```bash
python3 - << 'EOF'
import sympy as sp

w = sp.Symbol('w')
u = w**2 + 1
v = sp.sin(u)
L = v**2

# Regla de la cadena manual paso a paso: dL/dw = (dL/dv) * (dv/du) * (du/dw)
dL_dv = 2 * v
dv_du = sp.cos(u)
du_dw = 2 * w
cadena_manual = dL_dv * dv_du * du_dw

print("Regla de cadena manual:", cadena_manual)
print("¿Coincide con sp.diff(L, w)?:", sp.simplify(cadena_manual - sp.diff(L, w)) == 0)
print("Valor numérico en w=1.0:", float(cadena_manual.subs(w, 1.0)))
EOF
```

> **Salida esperada:** Imprime `4*w*sin(w**2 + 1)*cos(w**2 + 1)`, confirma `¿Coincide con sp.diff(L, w)?: True` y evalúa aproximadamente `~ -1.5136` en `w = 1.0`.

> **Trampa común:** Derivar lo de afuera y sustituir a la vez la derivada adentro, escribiendo por ejemplo que \(\frac{d}{dx}\sin(x^2) = \cos(2x)\) (¡grave error!). El argumento interno **no se deriva dentro**; es \(\cos(x^2) \cdot 2x\).

> **Si algo falla:**
> - **Te pierdes con expresiones de 4 capas anidadas:** Nombra variables intermedias en papel (\(u = \dots\), \(v = \dots\)), calcula cada derivada sencilla aparte y multiplícalas al final sustituyendo \(u\) y \(v\).

> **Dudas frecuentes:**
> - *¿Cómo derivo \(e^{3x^2}\) con esta regla?* La capa externa es \(e^u\) (cuya derivada sigue siendo \(e^u\)) multiplicada por la derivada del exponente \(6x\): resultado \(6x e^{3x^2}\).

#### Ejercicio verificable 1
Aplica la regla de la cadena para calcular la derivada de \(f(x) = \ln(x^2 + 1)\).

**Respuesta esperada:** 2x / (x^2 + 1)|2*x/(x**2 + 1)
</details>

### Tema 2: Derivación implícita y tasas relacionadas para magnitudes acopladas en el tiempo · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- derivar ecuaciones donde \(y\) no está despejada explícitamente (\(x^2 + y^2 = 25\)) usando **derivación implícita**;
- recordar añadir \(\frac{dy}{dx}\) cada vez que aplicas la regla de la cadena sobre un término con \(y\);
- resolver problemas clásicos de **tasas relacionadas** derivando respecto al tiempo \(t\).

> **Antes de seguir:** Muchas curvas geométricas y restricciones físicas (círculos, elipses, volúmenes de tanques) vinculan \(x\) e \(y\) en una ecuación cerrada donde despejar \(y\) es incómodo o imposible.

> **Problema real:** Una escalera de `5 m` apoyada en la pared resbala: su base se aleja a `0.6 m/s`. Cuando la base está a `3 m` de la pared, ¿a qué velocidad cae la parte superior? No necesitas despejar raíces cuadradas feas ni simular fotogramas; basta derivar \(x(t)^2 + y(t)^2 = 25\) respecto al tiempo.

> **Modelo mental:** En **derivación implícita**, imaginas silenciosamente que \(y\) es una función oculta \(y(x)\) (una muñeca rusa dentro de \(x\)). Cada vez que derivas un término con \(x\) (ej. \(x^2 \to 2x\)) es directo; pero cada vez que derivas un término con \(y\) (ej. \(y^2\)), aplicas la regla de la cadena y multiplicas por \(\frac{dy}{dx}\) (`2*y * dy/dx`). Luego simplemente despejas \(\frac{dy}{dx}\) como en álgebra elemental.

#### Cómo funciona

```mermaid
flowchart LR
  Eq["Ecuación acoplada: x^2 + y^2 = 25"] -->|"Derivar ambos lados respecto a x"| Diff["2x + 2y*(dy/dx) = 0"]
  Diff -->|"Despejar dy/dx"| Sol["dy/dx = -x / y"]
```

1. **Derivar miembro a miembro:** Aplica el operador derivada a ambos lados de la igualdad (la derivada de la constante `25` siempre es `0`).
2. **Aplicar regla de la cadena a \(y\):** Todo término mixto como \(x \cdot y\) requiere regla del producto: \(1 \cdot y + x \cdot \frac{dy}{dx}\).
3. **Tasas relacionadas respecto a \(t\):** Si todas las variables cambian con el tiempo \(t\), derivas todo respecto a \(t\) obteniendo \(\frac{dx}{dt}\) y \(\frac{dy}{dt}\), y sustituyes los valores del instante dado al final (nunca antes de derivar!).

#### Glosario del tema
- **Derivación implícita:** Técnica que calcula \(\frac{dy}{dx}\) directamente sobre una ecuación \(F(x, y) = 0\) aplicando la regla de la cadena sobre \(y(x)\) sin despejar \(y\).
- **Tasas relacionadas:** Problemas donde dos o más magnitudes ligadas por una ecuación varían respecto al tiempo \(t\) y se deduce la velocidad de cambio de una a partir de la otra.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m3` · Archivo/entorno terminal en `~/labs/calculo/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m3` · Ejecución: `python3 - << 'EOF'`.

Verifica en SymPy tanto la pendiente implícita de la circunferencia \(x^2 + y^2 = 25\) en \((3, 4)\) usando `sp.idiff` como el problema temporal de la escalera que resbala:

```bash
python3 - << 'EOF'
import sympy as sp

x, y = sp.symbols('x y')
pendiente = sp.idiff(x**2 + y**2 - 25, y, x)
print("dy/dx implícita en x^2 + y^2 = 25:", pendiente)
print("Pendiente en punto (3, 4):", pendiente.subs({x: 3, y: 4}))

# Tasas relacionadas: x(t)^2 + y(t)^2 = 25 con dx/dt = 0.6 en x=3, y=4
t = sp.Symbol('t')
xt = sp.Function('x')(t)
yt = sp.Function('y')(t)
eq_t = sp.diff(xt**2 + yt**2 - 25, t)
dy_dt = sp.solve(eq_t, sp.Derivative(yt, t))[0]
print("Fórmula dy/dt:", dy_dt)
print("Velocidad caída en x=3, y=4, dx/dt=0.6:", float(dy_dt.subs({xt: 3, yt: 4, sp.Derivative(xt, t): 0.6})), "m/s")
EOF
```

> **Salida esperada:** Imprime `-x/y`, pendiente `-3/4` en `(3, 4)`, fórmula `-x(t)*Derivative(x(t), t)/y(t)` y velocidad de caída `-0.45 m/s` (negativa porque la altura disminuye).

> **Trampa común:** Sustituir el dato numérico del instante (ej. `x = 3`) **antes** de derivar la ecuación: si metes `3^2 + y^2 = 25`, al derivar `9` da `0` y desaparece el movimiento de `x`! Siempre deriva primero con letras y sustituye números al final.

> **Si algo falla:**
> - **`sp.idiff` devuelve error porque pasaste una ecuación `Eq(lhs, rhs)`:** `sp.idiff` espera una expresión igualada implícitamente a cero (`lhs - rhs`), no un objeto `Eq`.

> **Dudas frecuentes:**
> - *¿Para qué sirve `sp.idiff` si ya existe `sp.diff`?* `sp.diff` deriva funciones explícitas de una variable; `sp.idiff(F, y, x)` resuelve automáticamente la derivación implícita de curvas \(F(x, y) = 0\).

#### Ejercicio verificable 2
Dada la curva implícita \(x^2 + y^2 = 25\), ¿cuánto vale la pendiente \(\frac{dy}{dx}\) en el punto \((3, 4)\)?

**Respuesta esperada:** -3/4|-0.75
</details>

### Tema 3: Aproximación lineal por tangente y polinomios de Taylor (`sympy.series`) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aproximar funciones complicadas cerca de un punto \(a\) usando su **recta tangente** (orden 1);
- construir **polinomios de Taylor** de orden superior ajustando también curvatura (\(f''\)) y derivadas sucesivas;
- medir en Python el **error de aproximación** conforme te alejas del centro \(a\).

> **Antes de seguir:** Las computadoras no tienen una tabla infinita mágica para calcular `sin(0.1)` o `exp(0.2)`; internamente aproximan funciones trascendentes mediante polinomios (sumas y multiplicaciones rápidas).

> **Problema real:** En sistemas embebidos en tiempo real o física de motores gráficos, evaluar funciones no lineales complejas cuesta demasiados ciclos, o analizas un modelo no lineal alrededor de su punto de operación \(x_0\) linealizándolo para diseñarle un controlador estable.

> **Modelo mental:** Si haces zoom extremo sobre cualquier curva suave alrededor de un punto \(a\), la curva parece una **recta** (la recta tangente: orden 1 de Taylor). Si alejas un poco la vista y quieres que tu copia siga pegada a la curva real, añades un término cuadrático con la misma curvatura (\(f''(a)/2!\)), luego cúbico (\(f'''(a)/3!\)) y así sucesivamente: cada término del **polinomio de Taylor** copia una derivada más de la función original en el punto \(a\):

\[
P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k = f(a) + f'(a)(x-a) + \frac{f''(a)}{2!}(x-a)^2 + \cdots
\]

#### Cómo funciona

```mermaid
flowchart LR
  Orig["Función suave f(x) cerca de x = a"] --> Ord1["Orden 1: Recta tangente f(a) + f'(a)(x-a)"]
  Ord1 --> Ord2["Orden 2: Añade curvatura + f''(a)/2 * (x-a)^2"]
  Ord2 --> OrdN["Orden N (Taylor): Precisión alta cerca de a"]
```

1. **Linealización local (Orden 1):** \(L(x) = f(a) + f'(a)(x - a)\). Por ejemplo cerca de \(0\), \(\sin(x) \approx x\) y \(e^x \approx 1 + x\) (aproximación clásica en física e ingeniería).
2. **Ajuste de orden \(n\):** Dividir entre \(k!\) garantiza que al derivar \(k\) veces \(P_n(x)\) en \(x = a\) recuperemos exactamente \(f^{(k)}(a)\).
3. **Dependencia de la distancia:** Un polinomio de Taylor centrado en \(a = 0\) es excelente en \(x = 0.1\), decente en \(x = 0.5\) y suele perder precisión rápidamente si evalúas muy lejos del centro (salvo series enteras de grado muy alto).

#### Glosario del tema
- **Aproximación lineal:** Reemplazo local de una función derivable por su recta tangente en \(a\), válido para desplazamientos pequeños \(\Delta x\).
- **Polinomio de Taylor:** Polinomio de grado \(n\) centrado en \(a\) cuyas primeras \(n\) derivadas en \(a\) coinciden exactamente con las de la función original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m3` · Archivo/entorno terminal en `~/labs/calculo/m3` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m3` · Ejecución: `python3 - << 'EOF'`.

Genera con `sp.series` el polinomio de Taylor de \(\cos(x)\) centrado en \(0\) hasta orden 4 y mide el error numérico en \(x = 0.2\) frente a \(x = 1.5\):

```bash
python3 - << 'EOF'
import math
import sympy as sp

x = sp.Symbol('x')
serie_cos = sp.series(sp.cos(x), x, 0, 5)
pol_cos = serie_cos.removeO()
print("Taylor orden 4 de cos(x) en 0:", pol_cos)

for val in [0.2, 1.5]:
    exacto = math.cos(val)
    aprox = float(pol_cos.subs(x, val))
    print(f"x={val}: exacto={exacto:.6f} | Taylor4={aprox:.6f} | error={abs(exacto - aprox):.6f}")
EOF
```

> **Salida esperada:** Imprime `x**4/24 - x**2/2 + 1`; en `x = 0.2` el error es minúsculo (`0.000000` hasta 6 decimales), mientras en `x = 1.5` lejos del centro sube a ~`0.015`.

> **Trampa común:** En SymPy `sp.series(expr, x, 0, 5)` incluye al final el término de resto `O(x**5)` que impide evaluarlo como número si no llamas antes a `.removeO()`.

> **Si algo falla:**
> - **Intentas construir un polinomio de Taylor alrededor de \(a = 0\) para \(\ln(x)\) o \(\sqrt{x}\):** Ambas funciones no son derivables (ni existen por izquierda) en \(0\); céntralas en \(a = 1\) (`sp.series(sp.log(x), x, 1, 4)`).

> **Dudas frecuentes:**
> - *¿Qué es una serie de Maclaurin?* Simplemente el caso particular del polinomio o serie de Taylor centrado en \(a = 0\).

#### Ejercicio verificable 3
Usando la aproximación lineal (Taylor de orden 1) centrada en \(a = 0\) para \(f(x) = e^x\), ¿cuánto vale la aproximación lineal de \(e^{0.05}\)?

**Respuesta esperada:** 1.05
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 3 validando en papel y Python:
1. Deriva \(f(x) = \sqrt{3x^2 + 4}\) usando regla de la cadena y verifica con `sp.diff`.
2. Encuentra \(\frac{dy}{dx}\) de \(x^3 + y^3 = 6xy\) usando `sp.idiff` y compruébalo en el punto \((3, 3)\).
3. Construye con `sp.series` el polinomio de Taylor de orden 3 de \(e^x\) centrado en `0` y mide su error en \(x = 0.1\).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Laboratorio de regla de la cadena, tasas implícitas y aproximación polinómica de Taylor* en `~/labs/calculo/m3`. En el [Módulo 4: Optimización 1D](/curso/calculo/4) tomarás exactamente esta base para construir **Extremos, concavidad y optimización en una variable**.
