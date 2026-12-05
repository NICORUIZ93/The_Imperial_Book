# Módulo 1: Límites, formas indeterminadas y continuidad

> **Tu punto de partida real:** Ya dominas funciones y tasas promedio sobre intervalos \([a, b]\). Ahora das el paso decisivo que separa el álgebra del cálculo: analizar qué ocurre cuando te acercas arbitrariamente a un punto \(x = a\) sin tocarlo (**límite**), resolver el famoso bloqueo \(\frac{0}{0}\) y verificar la **continuidad** con SymPy.

> **De dónde venimos:** En el [Módulo 0: Funciones y tasas](/curso/calculo/0) cerraste *Script verificador de funciones, tasas promedio y entorno Python + SymPy/NumPy listo*. Ahora abres `~/labs/calculo/m1` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **Límites, formas indeterminadas y continuidad**.

## Aprende construyendo

### Tema 1: El concepto de límite: acercarse arbitrariamente sin exigir evaluar en el punto · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir entre **el valor en el punto \(f(a)\)** y **el destino al acercarse \(\lim_{x \to a} f(x)\)**;
- evaluar numéricamente la tendencia de una función alrededor de \(a\) por ambos lados;
- explicar cuándo un límite finito **no existe** (divergencia a infinito u oscilación).

> **Antes de seguir:** Un límite no pregunta qué vale \(f(x)\) *exactamente encima* de \(x = a\); pregunta hacia qué altura apunta la gráfica cuando miras en una vecindad cada vez más estrecha alrededor de \(a\).

> **Problema real:** Al medir la relación \(\frac{\sin(x)}{x}\) cerca de \(x = 0\) en procesamiento de señales (*función sinc*), sustituir `x = 0` produce `0 / 0`, pero toda la gráfica alrededor apunta suavemente hacia `1`.

> **Modelo mental:** Imagina que caminas sobre una carretera recta hacia el kilómetro `3`, donde han puesto un pequeño agujero de alcantarilla de ancho cero justo sobre la marca `3.000...`. Aunque no puedes pisar exactamente el punto `3` (porque \(f(3)\) está indefinido), cualquier persona que observe tus pasos en `2.9`, `2.99`, `2.999` y `3.001` sabe con absoluta certeza hacia qué altura vas: ese destino único es el **límite** \(\lim_{x \to 3} f(x) = L\).

#### Cómo funciona

```mermaid
flowchart LR
  Izq["x = 2.99 -> f(x) = 5.99"] --> Dest["Límite cuando x -> 3 es L = 6"]
  Der["x = 3.01 -> f(x) = 6.01"] --> Dest
  Hueco["Aunque f(3) sea indefinido o distinto"] -.->|"No impide existencia del límite"| Dest
```

1. **Vecindad excluida (\(x \neq a\)):** El límite analiza valores cercanos por izquierda y derecha ignorando lo que pase justo en \(x = a\).
2. **Condición de existencia:** Debe estabilizarse hacia un **único número real finito** \(L\).
3. **Causas de no existencia:** El límite no existe si por la izquierda va a un número y por la derecha a otro (salto), si crece sin cota hacia \(\pm\infty\) o si oscila infinitamente rápido como \(\sin(1/x)\) cerca de `0`.

#### Glosario del tema
- **Límite (\(\lim_{x \to a} f(x) = L\)):** Valor único \(L\) al cual se aproxima \(f(x)\) tanto como queramos tomando \(x\) suficientemente cercano a \(a\) con \(x \neq a\).
- **Vecindad perforada:** Intervalo abierto alrededor de \(a\) excluyendo al propio punto \(a\), donde se observa la tendencia de la función.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m1` · Archivo/entorno terminal en `~/labs/calculo/m1` · Estado previo: arrancas limpio en `~/labs/calculo/m1` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Comprueba en Python con NumPy la aproximación bilateral hacia \(x = 0\) de \(\frac{\sin(x)}{x}\) y confróntala contra el valor exacto en SymPy:

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

xs = np.array([-0.1, -0.01, -0.001, 0.001, 0.01, 0.1])
vals = np.sin(xs) / xs
for x_val, y_val in zip(xs, vals):
    print(f"x = {x_val:7.3f} -> sin(x)/x = {y_val:.8f}")

x = sp.Symbol('x')
print("Límite simbólico exacto:", sp.limit(sp.sin(x) / x, x, 0))
EOF
```

> **Salida esperada:** Muestra los valores simétricos acercándose a `0.99999983` por izquierda y derecha, y `sp.limit` confirma el valor exacto `1`.

> **Trampa común:** Asumir que si \(f(a)\) está indefinido entonces \(\lim_{x \to a} f(x)\) no existe: de hecho, ¡los límites más útiles del cálculo (incluyendo todas las derivadas) tienen la forma \(0/0\) al sustituir directamente!

> **Si algo falla:**
> - **En NumPy aparece `RuntimeWarning: invalid value encountered in divide` si incluyes `0.0` en `xs`:** Nunca incluyas exactamente el punto problemático `a` dentro del vector de prueba numérica; acércate por ambos lados.

> **Dudas frecuentes:**
> - *¿Y si la función tiene un «punto saltado» donde \(f(3) = 99\) pero el límite es `6`?* El límite sigue siendo `6`; lo que falla en ese caso es la **continuidad**, no el límite.

#### Ejercicio verificable 1
¿Cuál es el valor de \(\lim_{x \to 0} \frac{\sin(x)}{x}\) (con \(x\) en radianes), aunque en \(x = 0\) aparezca \(\frac{0}{0}\)?

**Respuesta esperada:** 1
</details>

### Tema 2: Límites laterales, asíntotas y resolución algebraica de la forma indeterminada `0/0` · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- evaluar **límites laterales** por la izquierda (\(x \to a^-\)) y por la derecha (\(x \to a^+\)) para detectar saltos;
- resolver la indeterminación **\(\frac{0}{0}\)** en papel mediante **factorización** o **racionalización con el conjugado**;
- identificar **asíntotas verticales** (cuando \(k/0\) con \(k \neq 0\)) y **horizontales** (\(x \to \pm\infty\)).

> **Antes de seguir:** Cuando sustituyes \(x = a\) y obtienes \(\frac{5}{0}\), ya sabes que el módulo diverge (asíntota vertical); pero cuando obtienes **\(\frac{0}{0}\)**, numerador y denominador compiten por llegar a cero y el álgebra decide quién gana.

> **Problema real:** Necesitas calcular \(\lim_{x \to 3} \frac{x^2 - 9}{x - 3}\). Al evaluar `x = 3` obtienes `0 / 0`. Sin simplificar algebraicamente el factor que anula ambos lados, no puedes saber si el límite vale `0`, `1` o `6`.

> **Modelo mental:** En una indeterminación \(\frac{0}{0}\), el factor culpable \((x - a)\) está oculto arriba y abajo como un candado compartido: si **factorizas** (\(x^2 - 9 = (x - 3)(x + 3)\)) o multiplicas por el **conjugado** cuando hay raíces, cancelas el factor \((x - 3)\) (válido porque en un límite \(x \neq 3\)) y queda una expresión limpia donde ya puedes sustituir directo:

\[
\lim_{x \to 3} \frac{x^2 - 9}{x - 3} = \lim_{x \to 3} \frac{(x - 3)(x + 3)}{x - 3} = \lim_{x \to 3} (x + 3) = 6
\]

#### Cómo funciona

```mermaid
flowchart LR
  Eval["Sustituir x = a en P(x)/Q(x)"] -->|"Número / Número != 0"| Direct["Resultado directo"]
  Eval -->|"k / 0 (k != 0)"| Asym["Asíntota vertical (revisar laterales +/- oo)"]
  Eval -->|"0 / 0 (Indeterminado)"| Alg["Factorizar o multiplicar por conjugado -> Cancelar (x - a)"]
  Alg --> Direct
```

1. **Existencia bilateral:** \(\lim_{x \to a} f(x) = L\) existe si y solo si \(\lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L\). En funciones como \(\frac{|x|}{x}\), por la izquierda tiende a `-1` y por la derecha a `+1`, así que el límite bilateral **no existe**.
2. **Factorización:** Para polinomios que dan `0` en \(x = a\), sabes por el teorema del resto que \((x - a)\) es factor común tanto arriba como abajo.
3. **Conjugado para raíces:** Si aparece \(\frac{\sqrt{x} - 2}{x - 4}\), multiplica arriba y abajo por \((\sqrt{x} + 2)\) para aprovechar \((u - v)(u + v) = u^2 - v^2\).

#### Glosario del tema
- **Límites laterales (\(x \to a^-\), \(x \to a^+\)):** Límites evaluados restringiendo \(x\) exclusivamente a valores menores que \(a\) (izquierda) o mayores que \(a\) (derecha).
- **Forma indeterminada \(0/0\):** Cociente donde numerador y denominador tienden simultáneamente a cero, requiriendo simplificación algebraica o análisis adicional para hallar su límite real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m1` · Archivo/entorno terminal en `~/labs/calculo/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m1` · Ejecución: `python3 - << 'EOF'`.

Verifica en SymPy la cancelación algebraica con `sp.factor` y `sp.cancel`, los límites laterales en una discontinuidad de salto y una asíntota horizontal al infinito:

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x')
expr_pol = (x**2 - 9) / (x - 3)
expr_raiz = (sp.sqrt(x) - 2) / (x - 4)
salto = sp.Abs(x) / x

print("Simplificado polinomial:", sp.cancel(expr_pol), "| Límite x->3:", sp.limit(expr_pol, x, 3))
print("Límite con raíz x->4:   ", sp.limit(expr_raiz, x, 4))
print("Lateral izq |x|/x en 0: ", sp.limit(salto, x, 0, '-'))
print("Lateral der |x|/x en 0: ", sp.limit(salto, x, 0, '+'))
print("Asíntota x->oo (2x+1)/(x-3):", sp.limit((2*x + 1)/(x - 3), x, sp.oo))
EOF
```

> **Salida esperada:** Imprime `x + 3` y límite `6`, límite con raíz `1/4`, laterales `-1` y `+1` (confirmando que el bilateral no existe) y límite al infinito `2`.

> **Trampa común:** Olvidar el signo de los laterales en `sp.limit(expr, x, a, dir='-')`: en Python, `sp.limit(1/x, x, 0)` sin indicar dirección suele asumir `+` (`oo`), ocultando que por la izquierda tiende a `-oo`! Revisa siempre ambos lados cuando sospeches discontinuidad o asíntota.

> **Si algo falla:**
> - **Al multiplicar por el conjugado olvidas multiplicar también el denominador (o numerador) opuesto:** Multiplica siempre por \(\frac{\text{conjugado}}{\text{conjugado}} = 1\) para no alterar el valor de la expresión.

> **Dudas frecuentes:**
> - *¿Cómo calculo límites cuando \(x \to \infty\) en cocientes de polinomios?* Divide numerador y denominador entre la mayor potencia de \(x\) del denominador: todos los términos \(c / x^k \to 0\) y queda inmediatamente la razón de coeficientes dominantes.

#### Ejercicio verificable 2
Calcula manualmente simplificando el conjugado y verifica con SymPy el valor de \(\lim_{x \to 4} \frac{\sqrt{x} - 2}{x - 4}\).

**Respuesta esperada:** 1/4|0.25
</details>

### Tema 3: Continuidad en un punto e intervalo, y verificación exacta con `sympy.limit` · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- verificar las **tres condiciones formales de continuidad** en un punto \(x = a\);
- clasificar discontinuidades **evitables (removibles)**, **de salto** e **infinitas**;
- analizar la continuidad de funciones clave en ingeniería y ML (sigmoide, escalón de Heaviside, ReLU).

> **Antes de seguir:** En optimización e ingeniería, las funciones continuas se comportan de manera predecible: pequeños cambios en la entrada provocan pequeños cambios en la salida, sin saltos bruscos que rompan los algoritmos de búsqueda.

> **Problema real:** Un controlador o red neuronal usa la función escalón de Heaviside (\(0\) si \(x < 0\), \(1\) si \(x \ge 0\)). Justo en \(x = 0\) da un salto repentino: no es continua y su derivada falla, motivo por el cual ML moderno usa funciones continuas suaves como Sigmoide o continuas en todo punto como **ReLU** (\(\max(0, x)\)).

> **Modelo mental:** Una gráfica es **continua** en un intervalo si puedes dibujarla de un solo trazo sin levantar el lápiz del papel. Para no levantar el lápiz justo al pasar por \(x = a\) hacen falta exactamente tres cosas:
> 1. Que exista el punto donde apoyar el lápiz (\(f(a)\) está definido).
> 2. Que los dos caminos se junten en el mismo sitio (\(\lim_{x \to a} f(x)\) existe).
> 3. Que el punto pintado caiga justo encima de donde se juntan los caminos (\(\lim_{x \to a} f(x) = f(a)\)).

#### Cómo funciona

```mermaid
flowchart LR
  C1["1. ¿f(a) está definido?"] -->|"Sí"| C2["2. ¿Límite izq == Límite der = L?"]
  C2 -->|"Sí"| C3["3. ¿L == f(a)?"]
  C3 -->|"Sí"| Cont["Continua en x = a"]
  C3 -->|"No"| Disc["Discontinuidad (evitable si falla 1 o 3; salto si falla 2)"]
```

1. **Discontinuidad evitable:** El límite \(L\) existe finito, pero hay un hueco o un punto desplazado en \(a\); se repara redefiniendo \(f(a) = L\).
2. **Discontinuidad de salto:** Los límites laterales son finitos pero distintos (`lim- != lim+`), como en una función escalón o tarifas por tramos.
3. **Teorema del Valor Intermedio (TVI):** Si \(f\) es continua en \([a, b]\) y \(f(a)\) tiene distinto signo que \(f(b)\), seguro existe al menos una raíz \(c \in (a, b)\) con \(f(c) = 0\) (base del método de bisección para encontrar raíces en código).

#### Glosario del tema
- **Continuidad en \(a\):** Propiedad que se cumple cuando \(f(a)\) existe, \(\lim_{x \to a} f(x)\) existe y ambos coinciden exactamente: \(\lim_{x \to a} f(x) = f(a)\).
- **Teorema del Valor Intermedio:** Garantiza que toda función continua en un intervalo cerrado \([a, b]\) toma todos los valores intermedios entre \(f(a)\) y \(f(b)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m1` · Archivo/entorno terminal en `~/labs/calculo/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m1` · Ejecución: `python3 - << 'EOF'`.

Escribe una función verificadora de continuidad en Python + SymPy y úsala para evaluar una función a trozos en `x = 0` (ReLU continua frente a escalón discontinuo):

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x')
relu = sp.Piecewise((0, x < 0), (x, x >= 0))
escalon = sp.Piecewise((0, x < 0), (1, x >= 0))

def es_continua_en(expr, var, a):
    izq = sp.limit(expr, var, a, '-')
    der = sp.limit(expr, var, a, '+')
    val = expr.subs(var, a)
    return (izq == der) and (izq == val) and izq.is_finite

print("¿ReLU continua en x=0?:", es_continua_en(relu, x, 0))
print("¿Escalón continuo en x=0?:", es_continua_en(escalon, x, 0))
EOF
```

> **Salida esperada:** Imprime `¿ReLU continua en x=0?: True` y `¿Escalón continuo en x=0?: False` (porque por izquierda tiende a `0` y por derecha vale `1`).

> **Trampa común:** Comprobar únicamente `izq == der` olvidando comparar contra `f(a)`: si una función vale `0` por ambos lados pero está definida como `99` exactamente en `a`, tiene una discontinuidad evitable aunque los laterales coincidan.

> **Si algo falla:**
> - **SymPy devuelve un objeto `Limit(...)` sin evaluar:** Ocurre cuando la expresión tiene variables simbólicas adicionales sin suposiciones (como \(a\) genérico) o formas oscilatorias complejas; asigna valores numéricos o añade suposiciones como `sp.Symbol('k', positive=True)`.

> **Dudas frecuentes:**
> - *¿Si una función es continua en un punto, siempre tiene derivada allí?* ¡No! Como vimos con `ReLU` (o \(|x|\)) en \(x = 0\), es perfectamente continua sin levantarse el lápiz, pero tiene una **esquina picuda** donde no existe una única recta tangente.

#### Ejercicio verificable 3
Dada la función a trozos \(f(x) = \begin{cases} 2x + 1 & x < 2 \\ k & x = 2 \\ x^2 + 1 & x > 2 \end{cases}\), ¿qué valor debe tener \(k\) para que \(f\) sea continua en \(x = 2\)?

**Respuesta esperada:** 5
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 1 verificando manualmente y en SymPy:
1. Evalúa \(\lim_{x \to 2} \frac{x^3 - 8}{x - 2}\) factorizando diferencia de cubos y confírmalo con `sp.limit`.
2. Comprueba los dos límites laterales de \(f(x) = \frac{1}{x - 3}\) alrededor de \(x = 3\).
3. Verifica la continuidad de \(g(x) = \text{Piecewise}((x^2, x \le 1), (2 - x, x > 1))\) en \(x = 1\) con `es_continua_en`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Cuaderno de límites resueltos analíticamente y validados con sympy.limit* en `~/labs/calculo/m1`. En el [Módulo 2: Derivadas y reglas](/curso/calculo/2) tomarás exactamente esta base para construir **La derivada: de la recta secante a la tasa de cambio instantánea**.
