# Módulo 3: Aplicaciones de la derivada: máximos, mínimos, optimización y Taylor

> Encuentra extremos locales y globales mediante puntos críticos y criterios de derivada, formula problemas de optimización con restricciones y aproxima funciones complejas mediante polinomios de Taylor.

## Aprende construyendo

### Tema 1: Puntos críticos, crecimiento y criterio de la segunda derivada · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- localizar candidatos a máximo o mínimo igualando \(f'(x) = 0\) o buscando donde \(f'(x)\) no existe;
- clasificar cada punto crítico observando el cambio de signo de \(f'(x)\) o el signo de \(f''(x)\);
- determinar concavidad y puntos de inflexión donde \(f''(x)\) cambia de signo.

> **Problema real:** analizas una curva de costo promedio por unidad fabricada para elegir el tamaño óptimo de lote; sin distinguir mínimos locales de máximos ni comprobar extremos del intervalo permitido, podrías estar eligiendo justo el tamaño de lote más caro.

> **Modelo mental:** piensa en caminar por una colina en la niebla: donde el suelo queda completamente horizontal (\(f'(x) = 0\)) estás en una cima, un fondo de valle o un descanso plano (*punto silla*). La segunda derivada \(f''(x)\) mide la curvatura del suelo: si curva hacia arriba (\(f'' > 0\)), es un cuenco (mínimo); si curva hacia abajo (\(f'' < 0\)), es un domo (máximo).

#### Cómo funciona

```mermaid
flowchart LR
  Crit["Punto crítico: f'(c) = 0"] --> Sign{"¿Signo de f''(c)?"}
  Sign -->|"f''(c) > 0"| Min["Mínimo local (cóncava hacia arriba)"]
  Sign -->|"f''(c) < 0"| Max["Máximo local (cóncava hacia abajo)"]
  Sign -->|"f''(c) = 0"| Incon["No concluyente: revisar cambio de signo de f'"]
```

Hallar un candidato \(c\) donde la pendiente se anula (\(f'(c) = 0\)) todavía no distingue un valle de una cima ni de un descanso plano. Evaluar la segunda derivada \(f''(c)\) clasifica la curvatura local al instante: si \(f''(c) > 0\) la curva abre hacia arriba y garantiza un **mínimo local**, mientras que \(f''(c) < 0\) indica concavidad hacia abajo y confirma un **máximo local**. Cuando \(f''(c) = 0\) la prueba no decide y exige comprobar si \(f'(x)\) cambia de signo alrededor de \(c\), evitando elegir el lote más caro antes de verificar los extremos de \([a, b]\).

#### Glosario del tema
- **Punto crítico:** valor \(c\) en el dominio donde \(f'(c) = 0\) o \(f'(c)\) no está definida.
- **Punto de inflexión:** punto donde la función cambia su concavidad (de cóncava hacia arriba a cóncava hacia abajo o viceversa).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Halla y clasifica todos los puntos críticos de un polinomio cúbico usando SymPy:

```python
import sympy as sp

x = sp.Symbol('x')
f = x**3 - 6*x**2 + 9*x + 2
df = sp.diff(f, x)
d2f = sp.diff(df, x)

criticos = sp.solve(df, x)
for c in criticos:
    segunda = d2f.subs(x, c)
    tipo = "mínimo" if segunda > 0 else "máximo"
    print(f"x = {c}, f(x) = {f.subs(x, c)}, f'' = {segunda} -> {tipo} local")
```

> **Trampa común:** olvidar revisar los extremos del dominio cerrado \([a, b]\) al buscar un máximo o mínimo **global**. Un extremo absoluto en un intervalo acotado ocurre muchas veces justo en los bordes \(f(a)\) o \(f(b)\), donde \(f' \neq 0\).

#### Ejercicio verificable 1
Para \(f(x) = x^2 - 4x + 7\), ¿en qué coordenada \(x\) alcanza su mínimo global?

**Respuesta esperada:** 2
</details>

### Tema 2: Optimización aplicada con restricciones · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- traducir un enunciado geométrico o de ingeniería en función objetivo y ecuación de restricción;
- reducir una función de dos variables a una sola variable usando la restricción;
- validar sentido físico del resultado (longitudes positivas, dominio cerrado) frente a raíces algebraicas espurias.

> **Problema real:** dispones de exactamente \(100\,\text{m}\) de malla para cercar un área rectangular aprovechando una pared existente en uno de los cuatro lados; quieres maximizar la superficie útil dentro del presupuesto fijo de material.

> **Modelo mental:** todo problema de optimización tiene dos piezas: qué quieres maximizar/minimizar (**objetivo**: \(A = x \cdot y\)) y qué te limita (**restricción**: \(2x + y = 100\)). Despejas una letra en la restricción, la sustituyes en el objetivo y aplicas derivada igualada a cero.

#### Cómo funciona

Con restricción \(y = 100 - 2x\):

\[A(x) = x(100 - 2x) = 100x - 2x^2 \implies A'(x) = 100 - 4x = 0 \implies x = 25,\; y = 50\]

```mermaid
flowchart LR
  Obj["Objetivo: max A(x, y)"] --> Rest["Sustituir restricción y(x)"]
  Rest --> OneVar["Función de 1 variable A(x) en [0, 50]"]
  OneVar --> Diff["A'(x) = 0 + comprobar A''(x) < 0"]
```

#### Glosario del tema
- **Función objetivo:** magnitud escalar que se busca maximizar (ganancia, área, throughput) o minimizar (costo, material, latencia).
- **Ecuación de ligadura / restricción:** relación fija impuesta por los recursos disponibles que reduce los grados de libertad del problema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Resuelve con SymPy la caja sin tapa o cilindro de volumen fijo minimizando área superficial de latón:

```python
import sympy as sp

r = sp.Symbol('r', positive=True)
V = 1000 # cm^3 fijos; V = pi * r^2 * h => h = V / (pi * r^2)
h = V / (sp.pi * r**2)

# Área total de lata cerrada: 2 tapas + pared lateral
area = 2 * sp.pi * r**2 + 2 * sp.pi * r * h
dA = sp.diff(area, r)
r_opt = sp.solve(dA, r)[0]
h_opt = sp.simplify(h.subs(r, r_opt))

print("Radio óptimo:", sp.N(r_opt, 4), "Altura óptima:", sp.N(h_opt, 4))
print("Relación h/r =", sp.simplify(h_opt / r_opt)) # exactamente 2 (h = diámetro)
```

> **Trampa común:** aceptar automáticamente todas las soluciones que arroja `solve(dA, r)` sin verificar que pertenezcan al dominio real positivo o sin comprobar `d2A > 0` para confirmar mínimo en vez de máximo.

#### Ejercicio verificable 2
Con \(100\,\text{m}\) de malla y usando una pared en un lado del rectángulo (\(2x + y = 100\)), ¿cuál es el área máxima posible en metros cuadrados?

**Respuesta esperada:** 1250
</details>

### Tema 3: Aproximación lineal y polinomios de Taylor · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir la aproximación lineal \(L(x) = f(a) + f'(a)(x - a)\) alrededor de un punto \(a\);
- extenderla a polinomios de Taylor de orden \(n\) añadiendo curvatura con derivadas superiores;
- estimar funciones trascendentes como \(e^x\) o \(\sin(x)\) cerca de cero y medir su error frente al valor real.

> **Problema real:** en sistemas embebidos o simulaciones físicas en tiempo real, calcular \(\sin(\theta)\) en ángulos muy pequeños consume ciclos innecesarios o no es lineal en un modelo de control; necesitas justificar por qué \(\sin(\theta) \approx \theta\) funciona bien cerca de cero y cuándo empieza a fallar.

> **Modelo mental:** la recta tangente copia posición y pendiente de \(f\) en el punto \(a\); la parábola de Taylor de orden 2 añade también la curvatura exacta; cada nuevo término \(\frac{f^{(k)}(a)}{k!}(x - a)^k\) hace que el polinomio imite mejor la forma de la curva original cerca de \(a\).

#### Cómo funciona

\[P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k\]

```mermaid
flowchart LR
  P1["Orden 1: f(a) + f'(a)(x-a) (tangente)"] --> P2["Orden 2: + f''(a)/2! (x-a)^2 (curvatura)"]
  P2 --> Pn["Orden n: converge cerca de x=a"]
```

#### Glosario del tema
- **Aproximación lineal:** polinomio de Taylor de grado 1 equivalente a evaluar la recta tangente en un entorno cercano a \(a\).
- **Serie / Polinomio de Taylor:** suma finita o infinita de potencias de \((x - a)\) calibradas mediante las derivadas de orden \(k\) en \(a\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Genera el polinomio de Taylor alrededor de \(x = 0\) con `sp.series` y compara el error numérico:

```python
import sympy as sp

x = sp.Symbol('x')
f = sp.cos(x)

taylor_cos = sp.series(f, x, 0, n=5).removeO()
print("Taylor grado 4:", taylor_cos) # 1 - x^2/2 + x^4/24

val_real = float(sp.cos(0.2).evalf())
val_aprox = float(taylor_cos.subs(x, 0.2).evalf())
print(f"Real: {val_real:.8f}, Aprox: {val_aprox:.8f}, Error: {abs(val_real - val_aprox):.2e}")
```

> **Trampa común:** usar una expansión de Taylor centrada en \(a = 0\) para aproximar un valor muy alejado (por ejemplo \(x = 10\)) esperando alta precisión con pocos términos. La aproximación local degrada rápido fuera de la vecindad de \(a\).

#### Ejercicio verificable 3
¿Cuál es la aproximación lineal (Taylor de orden 1) de \(f(x) = e^x\) evaluada en \(x = 0.1\) centrada alrededor de \(a = 0\)?

**Respuesta esperada:** 1.1
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Resuelve y verifica en Python/SymPy:
- Encuentra extremos locales y globales de \(f(x) = 2x^3 - 3x^2 - 12x + 1\) en el intervalo \([-2, 3]\) revisando tanto puntos críticos como extremos;
- Resuelve un problema de optimización con restricción y verifica que la segunda derivada tiene el signo correcto;
- Calcula el polinomio de Taylor de orden 3 de \(\ln(1 + x)\) en \(a = 0\) con `sp.series` y mide el error en \(x = 0.1\).
