# Módulo 4: Extremos, concavidad y optimización en una variable

> **Tu punto de partida real:** Ya sabes calcular derivadas exactas de cualquier expresión. Ahora usas esa capacidad para resolver una de las preguntas más valiosas en ingeniería, economía y aprendizaje automático: **dónde alcanza una función su mínimo costo o su máximo rendimiento** dentro de un dominio acotado.

> **De dónde venimos:** En el [Módulo 3: Cadena, implícita y Taylor](/curso/calculo/3) cerraste *Laboratorio de regla de la cadena, tasas implícitas y aproximación polinómica de Taylor*. Ahora abres `~/labs/calculo/m4` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **Extremos, concavidad y optimización en una variable**.

## Aprende construyendo

### Tema 1: Puntos críticos y criterio de la primera derivada para localizar máximos y mínimos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- hallar todos los **puntos críticos** donde \(f'(x) = 0\) o donde \(f'(x)\) no existe;
- aplicar el **criterio de la primera derivada** observando el cambio de signo de \(f'(x)\) alrededor del punto;
- distinguir entre un máximo local, un mínimo local y una meseta plana (**punto silla / inflexión horizontal**).

> **Antes de seguir:** Que la derivada valga cero en un punto significa que la recta tangente es horizontal, pero eso por sí solo no garantiza que haya un pico o un valle.

> **Problema real:** Buscas el mínimo de la función de pérdida \(L(x) = x^3\) resolviendo \(L'(x) = 3x^2 = 0 \implies x = 0\). Si asumes ciegamente que \(x = 0\) es un mínimo porque la derivada dio cero, caes en una meseta horizontal donde la función sigue bajando hacia \(-\infty\) por la izquierda.

> **Modelo mental:** Caminas por una montaña siguiendo la inclinación del terreno (\(f'(x)\)):
> - Si subías (\(f' > 0\)) y después de cruzar la marca \(c\) bajas (\(f' < 0\)), acabas de coronar un **máximo local**.
> - Si bajabas (\(f' < 0\)) y después de cruzar \(c\) subes (\(f' > 0\)), acabas de tocar el fondo de un **mínimo local**.
> - Si subías antes y sigues subiendo después (como en \(x^3\) alrededor de `0`), solo descansaste en un rellano horizontal sin máximo ni mínimo.

#### Cómo funciona

```mermaid
flowchart LR
  Crit["Resolver f'(x) = 0 (y revisar puntos sin derivada)"] --> Sign["Evaluar signo de f'(x) a izquierda y derecha"]
  Sign -->|"- a +"| Min["Mínimo local"]
  Sign -->|"+ a -"| Max["Máximo local"]
  Sign -->|"Mismo signo (+ a + o - a -)"| Flat["Ni máximo ni mínimo (meseta)"]
```

1. **Candidatos completos:** Un extremo interior puede ocurrir únicamente donde \(f'(c) = 0\) o donde \(f'(c)\) no existe (por ejemplo un pico como \(|x|\) en \(0\)).
2. **Prueba de signos:** Elige un valor de prueba ligeramente a la izquierda y otro a la derecha del punto crítico (sin cruzar otro punto crítico) y mira únicamente el signo de \(f'\).
3. **Verificación simbólica:** `sp.solve(sp.diff(f, x), x)` entrega todas las raíces exactas donde la tangente es horizontal.

#### Glosario del tema
- **Punto crítico:** Valor \(c\) dentro del dominio de \(f\) donde \(f'(c) = 0\) o bien la derivada \(f'(c)\) no existe.
- **Criterio de la primera derivada:** Método que clasifica un punto crítico observando si \(f'(x)\) cambia de signo al cruzar de izquierda a derecha por \(c\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m4` · Archivo/entorno terminal en `~/labs/calculo/m4` · Estado previo: arrancas limpio en `~/labs/calculo/m4` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Encuentra y clasifica automáticamente los puntos críticos de \(f(x) = x^3 - 3x^2 - 9x + 5\) y \(g(x) = x^3\) en Python con SymPy:

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x', real=True)

def clasificar_criticos(expr):
    df = sp.diff(expr, x)
    criticos = sp.solve(df, x)
    for c in criticos:
        izq = df.subs(x, c - 0.1)
        der = df.subs(x, c + 0.1)
        if izq < 0 and der > 0: tipo = "Mínimo local"
        elif izq > 0 and der < 0: tipo = "Máximo local"
        else: tipo = "Meseta (ni máx ni mín)"
        print(f"  x = {c} -> f(x) = {expr.subs(x, c)} ({tipo})")

print("f(x) = x^3 - 3x^2 - 9x + 5:")
clasificar_criticos(x**3 - 3*x**2 - 9*x + 5)
print("g(x) = x^3:")
clasificar_criticos(x**3)
EOF
```

> **Salida esperada:** Para \(f(x)\) clasifica `x = -1` como `Máximo local` (`f = 10`) y `x = 3` como `Mínimo local` (`f = -22`); para \(g(x) = x^3\) clasifica `x = 0` como `Meseta (ni máx ni mín)`.

> **Trampa común:** Elegir puntos de prueba izquierda/derecha demasiado alejados que cruzan otro punto crítico vecino (por ejemplo probar `c + 5` cuando había otro crítico en `c + 2`), invirtiendo el signo real alrededor de \(c\).

> **Si algo falla:**
> - **`sp.solve` devuelve raíces complejas con `I`:** Declara el símbolo como `sp.Symbol('x', real=True)` para restringir soluciones al eje real, o usa `sp.solveset(df, x, sp.S.Reals)`.

> **Dudas frecuentes:**
> - *¿Por qué \(|x|\) tiene mínimo en \(x = 0\) si \(f'(0)\) no existe?* Porque la definición de punto crítico incluye tanto \(f'(c) = 0\) como puntos del dominio donde \(f'\) **no existe**; alrededor de `0`, la derivada pasa de `-1` a `+1`, confirmando un mínimo local en pico.

#### Ejercicio verificable 1
Para \(f(x) = x^2 - 6x + 10\), ¿en qué valor de \(x\) está su punto crítico y qué tipo de extremo es?

**Respuesta esperada:** x = 3, mínimo local|3, mínimo
</details>

### Tema 2: Segunda derivada, concavidad, puntos de inflexión y extremos en intervalos cerrados · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar el signo de la **segunda derivada \(f''(x)\)** como **concavidad** (cuenco hacia arriba vs hacia abajo);
- clasificar extremos rápidos mediante el **criterio de la segunda derivada** e identificar **puntos de inflexión**;
- encontrar con certeza el **máximo y mínimo globales** en un intervalo cerrado \([a, b]\) comparando críticos y fronteras.

> **Antes de seguir:** En optimización práctica casi siempre tienes restricciones (`0 <= x <= 100` o presupuesto limitado); muchas veces el mejor valor no está en una cima interior sino pegado contra el borde del intervalo.

> **Problema real:** Ajustas una función de ganancia \(G(x)\) en el intervalo permitido \([0, 10]\). Encuentras un mínimo interior en \(x = 4\) y lo reportas como óptimo global, olvidando que en la frontera \(x = 10\) la función toma un valor mucho mayor (o menor).

> **Modelo mental:** La **segunda derivada \(f''(x)\)** mide hacia dónde se curva el camino:
> - Si \(f''(c) > 0\), la curva forma una sonrisa / cuenco hacia arriba (**convexa / cóncava hacia arriba**): si además \(f'(c) = 0\), estás seguro en el fondo de un **mínimo local**.
> - Si \(f''(c) < 0\), forma una cúpula hacia abajo: si además \(f'(c) = 0\), estás en un **máximo local**.
> - Si \(f''(c) = 0\) y cambia de signo al cruzar \(c\), estás en un **punto de inflexión** donde la curvatura cambia de signo.
> Y en un intervalo cerrado \([a, b]\), los extremos absolutos siempre ganan un torneo entre **todos los puntos críticos interiores** y **los dos bordes \(f(a)\) y \(f(b)\)**.

#### Cómo funciona

```mermaid
flowchart LR
  Int["Intervalo cerrado [a, b]"] --> Cand["Candidatos: críticos interiores + bordes a y b"]
  Cand --> Eval["Evaluar f(x) en todos los candidatos"]
  Eval --> Glb["Mayor valor = Máximo global | Menor valor = Mínimo global"]
  Crit2["Criterio f''(c) cuando f'(c)=0"] -->|"> 0"| Convex["Cuenco arriba -> Mínimo"]
  Crit2 -->|"< 0"| Conc["Cúpula abajo -> Máximo"]
```

1. **Criterio rápido de segunda derivada:** Si \(f'(c) = 0\) y \(f''(c) > 0 \implies\) mínimo local; si \(f''(c) < 0 \implies\) máximo local; si \(f''(c) = 0\), el criterio no decide (vuelve al criterio de la primera derivada).
2. **Convexidad y ML:** Si \(f''(x) > 0\) en todo el dominio (función **estrictamente convexa**, como el error cuadrático medio en regresión lineal), **todo mínimo local es automáticamente el mínimo global único**.
3. **Teorema de Weierstrass en \([a, b]\):** Toda función continua en un intervalo cerrado y acotado \([a, b]\) alcanza con certeza un máximo y un mínimo absolutos.

#### Glosario del tema
- **Concavidad / Convexidad:** Dirección de curvatura de la gráfica; cuando \(f''(x) > 0\) la función es convexa (las pendientes crecen y toda secante queda por encima de la curva).
- **Punto de inflexión:** Punto del dominio continuo donde la función cambia el sentido de su curvatura (\(f''\) cambia de signo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m4` · Archivo/entorno terminal en `~/labs/calculo/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m4` · Ejecución: `python3 - << 'EOF'`.

Implementa un buscador exacto de **extremos globales en intervalo cerrado \([a, b]\)** con SymPy evaluando puntos críticos interiores y fronteras para \(f(x) = x^3 - 6x^2 + 9x + 1\) en \([0, 5]\):

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x', real=True)
f = x**3 - 6*x**2 + 9*x + 1
a, b = 0, 5

df = sp.diff(f, x)
d2f = sp.diff(df, x)
criticos = [c for c in sp.solve(df, x) if a < c < b]
candidatos = [a, b] + criticos

for c in criticos:
    print(f"Crítico x={c}: f''(x)={d2f.subs(x, c)}")

evaluaciones = [(c, f.subs(x, c)) for c in candidatos]
print("Candidatos [x, f(x)]:", evaluaciones)
print("Máximo global:", max(evaluaciones, key=lambda p: p[1]))
print("Mínimo global:", min(evaluaciones, key=lambda p: p[1]))
EOF
```

> **Salida esperada:** En \(x = 1\) obtiene \(f''(1) = -6 < 0\) (máximo local con \(f = 5\)), en \(x = 3\) obtiene \(f''(3) = +6 > 0\) (mínimo local con \(f = 1\)), pero al comparar contra la frontera \(x = 5\) (`f(5) = 21`), el **máximo global real está en el borde `(5, 21)`**!

> **Trampa común:** Olvidar filtrar los puntos críticos que caen fuera de \([a, b]\), u olvidar incluir \(f(a)\) y \(f(b)\) en la tabla final de comparación.

> **Si algo falla:**
> - **El criterio de segunda derivada da \(f''(c) = 0\):** Por ejemplo en \(f(x) = x^4\) en \(x = 0\) (\(f''(0) = 0\), pero sí es mínimo) vs \(f(x) = x^3\) (\(f''(0) = 0\), no es extremo). Usa siempre el cambio de signo de \(f'\) cuando \(f''(c) = 0\).

> **Dudas frecuentes:**
> - *¿Qué significa en física que \(f''(t)\) sea positiva o negativa?* Si \(f(t)\) es posición, \(f'(t)\) es velocidad y \(f''(t)\) es la **aceleración**.

#### Ejercicio verificable 2
Para \(f(x) = x^2 - 4x + 7\) en el intervalo cerrado \([0, 5]\), ¿cuáles son respectivamente el mínimo global y el máximo global (valores de \(f(x)\))?

**Respuesta esperada:** Mínimo 3 y máximo 12|3 y 12
</details>

### Tema 3: Problemas reales de optimización en ingeniería y ajuste de parámetros con Python · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- traducir un enunciado con restricciones reales en una **función objetivo de una sola variable**;
- derivar e igualar a cero para hallar la solución analítica óptima verificando sentido físico del dominio;
- resolver el ajuste de un parámetro (regresión 1D por mínimos cuadrados) minimizando el error cuadrático con derivadas.

> **Antes de seguir:** En ingeniería, maximizar un rendimiento o minimizar el error de un modelo predictivo es exactamente el mismo procedimiento matemático: definir una función objetivo escalar, derivar, igualar a cero y verificar concavidad.

> **Problema real:** Quieres ajustar la mejor constante o pendiente \(w\) que prediga el tiempo de respuesta \(y_i \approx w \cdot x_i\) a partir de mediciones reales \((x_i, y_i)\) minimizando la suma de errores al cuadrado \(E(w) = \sum (w x_i - y_i)^2\).

> **Modelo mental:** Todo problema aplicado de optimización sigue una receta universal de 4 pasos:
> 1. **Variables y objetivo:** Escribe qué cantidad quieres maximizar o minimizar (área, costo, error cuadrático).
> 2. **Eliminar variables sobrantes con la restricción:** Usa la ligadura (ej. presupuesto o perímetro fijo \(2x + y = 100\)) para dejar el objetivo dependiendo de una sola variable \(x\).
> 3. **Acotar el dominio físico:** Ninguna longitud, tiempo ni cantidad de servidores puede ser negativa.
> 4. **Derivar y verificar:** Resuelve \(f'(x) = 0\) y confirma con \(f''(x)\) y bordes.

#### Cómo funciona

```mermaid
flowchart LR
  Prob["Enunciado + Restricción"] --> Obj["Función objetivo en 1 variable f(x) + Dominio [a, b]"]
  Obj --> Solve["Resolver f'(x) = 0 y evaluar fronteras"]
  Solve --> Check["Confirmar con f''(x) y unidades físicas"]
```

1. **Optimización geométrica / costos:** Con perímetro fijo o volumen fijo, expresar el área o costo en función de una sola dimensión produce un polinomio o racional derivable al instante.
2. **Mínimos cuadrados en 1D:** \(E(w) = \sum_{i=1}^{n} (w x_i - y_i)^2\) es una parábola convexa hacia arriba en \(w\); su derivada es lineal en \(w\), entregando la fórmula cerrada exacta del parámetro óptimo sin iteraciones!
3. **Comprobación numérica en NumPy:** Evaluar `E(w)` en una malla fina alrededor del óptimo hallado confirma visual/numéricamente que no hay valores menores.

#### Glosario del tema
- **Función objetivo:** Expresión matemática escalar que cuantifica el criterio a maximizar (beneficio, eficiencia) o minimizar (costo, error) sujeto a restricciones del problema.
- **Mínimos cuadrados:** Método de optimización que encuentra los parámetros de un modelo minimizando la suma de las diferencias al cuadrado entre predicciones y mediciones reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m4` · Archivo/entorno terminal en `~/labs/calculo/m4` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m4` · Ejecución: `python3 - << 'EOF'`.

Resuelve analíticamente con SymPy y verifica numéricamente con NumPy la pendiente óptima \(w^*\) que minimiza el error cuadrático \(E(w) = \sum (w x_i - y_i)^2\) sobre datos reales de latencia:

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

xs = np.array([1.0, 2.0, 3.0, 4.0])
ys = np.array([2.1, 3.9, 6.2, 7.8])

w = sp.Symbol('w', real=True)
E = sum((w * float(xi) - float(yi))**2 for xi, yi in zip(xs, ys))
w_opt = sp.solve(sp.diff(E, w), w)[0]
d2E = sp.diff(E, w, 2)

print("Función de error E(w):", sp.expand(E))
print("Óptimo analítico w*:", float(w_opt), "| E''(w*) =", float(d2E), "(>0 => mínimo global)")

# Verificación numérica en NumPy
grid = np.linspace(1.5, 2.5, 1001)
errs = np.array([np.sum((g * xs - ys)**2) for g in grid])
print("Óptimo por malla NumPy:", round(float(grid[np.argmin(errs)]), 4))
EOF
```

> **Salida esperada:** Obtiene \(w^* = 1.98\) con \(E''(w^*) = 60 > 0\) (mínimo global estricto), coincidiendo con la búsqueda por malla en NumPy (`1.98`).

> **Trampa común:** En problemas con restricciones reales (por ejemplo optimizar el tamaño de una caja), olvidar comprobar que el valor óptimo obtenido respeta las cotas físicas (\(x > 0\) y que ninguna otra dimensión calculada quede negativa).

> **Si algo falla:**
> - **La derivada de una función con divisiones \(c/x\) da solución negativa y positiva:** Conserva únicamente las raíces dentro del dominio físico válido (\(x > 0\)).

> **Dudas frecuentes:**
> - *¿Por qué elevamos los errores al cuadrado \((w x_i - y_i)^2\) en vez de usar el valor absoluto \(|w x_i - y_i|\)?* Porque el cuadrado es suave y derivable en todas partes (incluido el mínimo `0`), mientras el valor absoluto tiene un pico no derivable en cero y no penaliza tan claramente errores grandes.

#### Ejercicio verificable 3
Si tienes un presupuesto de `100 m` de cerca para encerrar un terreno rectangular pegado a un muro (solo cercas 3 lados: dos anchos \(x\) y un largo \(y = 100 - 2x\)), ¿qué valor de \(x\) maximiza el área \(A(x) = x(100 - 2x)\)?

**Respuesta esperada:** 25|25 m
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 4 validando en papel y Python:
1. Encuentra y clasifica todos los extremos locales de \(f(x) = x^4 - 4x^3\) comprobando por qué \(x = 0\) falla el criterio de segunda derivada y requiere signo de \(f'\).
2. Halla el máximo y mínimo global de \(g(x) = 2x^3 - 3x^2 - 12x\) en el intervalo cerrado \([-2, 3]\).
3. Formula una función de costo \(C(x) = 4x + \frac{100}{x}\) para \(x > 0\), minimízala a mano y confirma con `sp.diff`.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Resolución analítica y numérica de problemas de optimización con verificación de extremos* en `~/labs/calculo/m4`. En el [Módulo 5: Integrales y Riemann](/curso/calculo/5) tomarás exactamente esta base para construir **La integral: acumulación, sumas de Riemann y Teorema Fundamental**.
