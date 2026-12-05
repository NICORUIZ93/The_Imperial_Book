# Módulo 2: La derivada como razón de cambio y reglas de derivación

> Comprende qué mide realmente una derivada a partir del límite del cociente incremental, domina las reglas de derivación (producto, cociente y cadena) y verifica cada resultado de forma simbólica con Python y SymPy.

## Aprende construyendo

### Tema 1: Cociente incremental, recta tangente y definición de derivada · Fundamentos · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar geométricamente la derivada \(f'(x)\) como pendiente de la recta tangente;
- calcular derivadas básicas a partir de la definición por límite;
- comprobar numérica y simbólicamente con SymPy el paso de recta secante a tangente.

> **Problema real:** tienes la curva de latencia acumulada de una cola frente al tiempo y necesitas saber la velocidad instantánea a la que crecen los trabajos pendientes exactamente en \(t = 4\,\text{s}\), no solo el promedio entre el segundo 0 y el 10.

> **Modelo mental:** el promedio entre dos puntos te da la pendiente de una **recta secante**. Cuando acercas el segundo punto \(x + h\) hacia \(x\) haciendo \(h \to 0\), la secante gira suavemente hasta convertirse en la **recta tangente** en ese instante exacto: eso es la derivada.

#### Cómo funciona

La derivada de \(f\) en \(x\) se define como el límite del cociente de diferencias:

\[f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}\]

```mermaid
flowchart LR
  Sec["Recta secante: pasa por (x, f(x)) y (x+h, f(x+h))"] -->|"h -> 0"| Lim["Límite del cociente incremental"]
  Lim --> Tan["Recta tangente: pendiente f'(x)"]
```

Para \(f(x) = x^2\), el cociente es \(\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h\), que cuando \(h \to 0\) vale \(2x\).

#### Glosario del tema
- **Cociente incremental:** razón de cambio promedio \(\frac{f(x+h) - f(x)}{h}\) sobre un intervalo de ancho \(h\).
- **Diferenciable:** propiedad de una función cuya derivada existe en un punto (requiere ser continua y no tener "picos" bruscos ni tangente vertical ahí).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Verifica en Python la definición formal mediante límite y compárala directamente con `sp.diff`:

```python
import sympy as sp

x, h = sp.symbols('x h')
f = x**3 - 2*x

cociente = (f.subs(x, x + h) - f) / h
derivada_por_limite = sp.limit(cociente, h, 0)
derivada_directa = sp.diff(f, x)

print("Por límite:", sp.simplify(derivada_por_limite))
print("Por diff:  ", derivada_directa)
assert sp.simplify(derivada_por_limite - derivada_directa) == 0
```

> **Trampa común:** asumir que toda función continua es derivable. La función \(f(x) = |x|\) es continua en \(x = 0\), pero su límite por la izquierda vale \(-1\) y por la derecha vale \(+1\), así que no tiene derivada en ese vértice.

#### Ejercicio verificable 1
Usando la definición \(f'(x) = \lim_{h \to 0} \frac{f(x+h)-f(x)}{h}\), ¿cuál es el valor numérico de \(f'(3)\) para \(f(x) = x^2\)?

**Respuesta esperada:** 6
</details>

### Tema 2: Reglas algebraicas: potencia, producto y cociente · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- derivar polinomios y exponentes racionales o negativos con la regla de la potencia \(\frac{d}{dx}(x^n) = n x^{n-1}\);
- aplicar la regla del producto sin cometer el error de multiplicar derivadas por separado;
- aplicar la regla del cociente y reescribir expresiones como potencias negativas cuando convenga.

> **Problema real:** necesitas derivar el ingreso total \(I(p) = p \cdot D(p)\) (precio multiplicado por demanda) para hallar el precio óptimo; si derivas ambos factores y los multiplicas directo \(I'(p) = p' \cdot D'(p)\), obtienes un signo totalmente erróneo y recomiendas bajar precios cuando deberías subirlos.

> **Modelo mental:** en el producto \(u \cdot v\), ambos factores cambian a la vez formando un rectángulo cuyas dos orillas crecen: una aporta \(u' \cdot v\) y la otra \(u \cdot v'\). Nunca es \(u' \cdot v'\).

#### Cómo funciona

Reglas fundamentales:
- Producto: \((u \cdot v)' = u' v + u v'\)
- Cociente: \(\left(\frac{u}{v}\right)' = \frac{u' v - u v'}{v^2}\)

```mermaid
flowchart LR
  Expr["Forma de f(x)"] -->|"u(x) * v(x)"| Prod["u'v + uv'"]
  Expr -->|"u(x) / v(x)"| Coc["(u'v - uv') / v^2"]
  Expr -->|"x^n"| Pot["n * x^(n-1)"]
```

#### Glosario del tema
- **Regla de linealidad:** la derivada de una suma o múltiplo constante cumple \((a f + b g)' = a f' + b g'\).
- **Regla del producto (Leibniz):** fórmula para derivar el producto de dos funciones derivables conservando la suma de contribuciones cruzadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Compara cálculo manual con SymPy factorizando el resultado:

```python
import sympy as sp

x = sp.Symbol('x')
u = x**2 + 1
v = sp.exp(x)

deriv_prod = sp.diff(u * v, x)
deriv_coc = sp.diff(u / (x - 1), x)

print("Producto:", sp.factor(deriv_prod))
print("Cociente:", sp.simplify(deriv_coc))
```

> **Trampa común:** invertir el orden de la resta en el numerador de la regla del cociente poniendo \(u v' - u' v\) en vez de \(u' v - u v'\). Ese error cambia todo el signo de la derivada.

#### Ejercicio verificable 2
Calcula a mano y confirma con SymPy la derivada de \(f(x) = x^3 \cdot \ln(x)\) evaluada en \(x = 1\).

**Respuesta esperada:** 1
</details>

### Tema 3: Regla de la cadena y derivación implícita · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- descomponer funciones compuestas \(f(g(x))\) en capa externa e interna;
- aplicar la regla de la cadena \(\frac{df}{dx} = f'(g(x)) \cdot g'(x)\) en cualquier profundidad (base fundamental del *backpropagation* en redes neuronales);
- hallar \(\frac{dy}{dx}\) sin despejar explícitamente \(y\) usando derivación implícita.

> **Problema real:** entrenas un modelo donde la pérdida \(L\) depende de la predicción \(\hat{y}\), que depende de \(z = w \cdot x + b\). Para ajustar el peso \(w\), necesitas \(\frac{\partial L}{\partial w}\), y la única forma de encadenar ese impacto a través de las capas es la regla de la cadena.

> **Modelo mental:** la regla de la cadena funciona como engranajes acoplados: si el engranaje A gira 3 veces por cada vuelta de B, y B gira 2 veces por cada vuelta de C, entonces A gira \(3 \times 2 = 6\) veces por cada vuelta de C. Derivas desde fuera hacia dentro multiplicando tasas locales.

#### Cómo funciona

\[\frac{d}{dx}\big[f(g(x))\big] = f'(g(x)) \cdot g'(x)\]

```mermaid
flowchart LR
  X["x"] -->|"dx -> dg = g'(x)"| G["u = g(x)"]
  G -->|"du -> df = f'(u)"| F["y = f(u)"]
  F -.->|"Multiplicar tasas"| Total["dy/dx = f'(g(x)) * g'(x)"]
```

#### Glosario del tema
- **Función compuesta:** evaluación anidada \(f(g(x))\) donde la salida de \(g\) alimenta la entrada de \(f\).
- **Derivación implícita:** técnica para derivar ecuaciones como \(x^2 + y^2 = 25\) tratando a \(y\) como función \(y(x)\) y multiplicando por \(\frac{dy}{dx}\) al derivar términos con \(y\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Verifica tanto la regla de la cadena como derivación implícita con `sp.idiff` en SymPy:

```python
import sympy as sp

x, y = sp.symbols('x y')

# 1. Regla de la cadena: sin(x^2 + 3x)
cadena = sp.diff(sp.sin(x**2 + 3*x), x)
print("Cadena:", cadena) # (2*x + 3)*cos(x^2 + 3*x)

# 2. Derivación implícita en el círculo x^2 + y^2 - 25 = 0
dy_dx = sp.idiff(x**2 + y**2 - 25, y, x)
print("Pendiente en (3, 4):", dy_dx.subs({x: 3, y: 4})) # -3/4
```

> **Trampa común:** derivar la función exterior \(\sin(u) \to \cos(u)\) y olvidar multiplicar al final por la derivada del interior \(u' = 2x + 3\), o sustituir \(u'\) dentro de \(\cos(\dots)\). El interior dentro de \(\cos\) permanece intacto: es \(\cos(g(x)) \cdot g'(x)\).

#### Ejercicio verificable 3
Usando la regla de la cadena, ¿cuál es el valor numérico de \(f'(0)\) para \(f(x) = e^{5x}\)?

**Respuesta esperada:** 5
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Resuelve en cuaderno y verifica con un script `derivadas_check.py`:
- Deriva \(g(x) = (3x^2 - 1)^4\) usando la regla de la cadena y evalúa \(g'(1)\);
- Halla la recta tangente a \(f(x) = x \cdot e^x\) en \(x = 0\);
- Confirma ambos resultados comparando tu fórmula a mano contra `sp.diff` de SymPy con aserción `sp.simplify(manual - simb) == 0`.
