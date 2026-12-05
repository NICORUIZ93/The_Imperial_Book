# Módulo 6: Técnicas de integración, valor esperado e integrales impropias

> **Tu punto de partida real:** Ya integras funciones elementales y métodos numéricos. Ahora amplías tu caja de herramientas para funciones compuestas y productos mediante **sustitución** e **integración por partes**, dominas **integrales impropias** sobre dominios infinitos y conectas directamente el cálculo integral con la **densidad de probabilidad y el valor esperado en Machine Learning**.

> **De dónde venimos:** En el [Módulo 5: Integrales y Riemann](/curso/calculo/5) cerraste *Comparador de sumas de Riemann, regla del trapecio en NumPy e integral simbólica SymPy*. Ahora abres `~/labs/calculo/m6` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **Técnicas de integración, valor esperado e integrales impropias**.

## Aprende construyendo

### Tema 1: Cambio de variable (sustitución) e integración por partes paso a paso · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- reconocer cuándo una integral es la inversa de la regla de la cadena y resolverla mediante **cambio de variable (\(u\)-sustitución)**;
- actualizar correctamente los **límites de integración** al sustituir en integrales definidas;
- resolver integrales de productos como \(\int x e^{-x}\,dx\) o \(\int \ln(x)\,dx\) aplicando **integración por partes**.

> **Antes de seguir:** Así como la derivada tiene dos reglas estrella para funciones compuestas y productos (regla de la cadena y regla del producto), la integración tiene sus dos espejos exactos: **sustitución** e **integración por partes**.

> **Problema real:** Necesitas calcular la esperanza matemática de un tiempo de fallo \(\int_0^\infty t \lambda e^{-\lambda t}\,dt\) o integrar una función logística \(\int \frac{2x}{1 + x^2}\,dx\). Ninguna sale por potencia directa; sin sustitución ni partes te quedas atascado.

> **Modelo mental:**
> - **Sustitución (\(u = g(x)\)):** Es rebobinar la regla de la cadena. Si ves dentro de la integral una expresión \(g(x)\) acompañada por su derivada \(g'(x)\,dx\), cambias el idioma de la integral sustituyendo `g(x) -> u` y `g'(x) dx -> du`, convirtiéndola en una integral elemental inmediata.
> - **Integración por partes:** Es despejar la regla del producto \((u \cdot v)' = u'v + uv'\): cuando un factor se simplifica al derivarse (`u = x -> du = dx`) y el otro es fácil de integrar (`dv = e^{-x} dx`), intercambias una integral difícil por otra sencilla:

\[
\int u\,dv = u v - \int v\,du
\]

#### Cómo funciona

```mermaid
flowchart LR
  Int["Integral difícil"] -->|"¿Aparece g(x) y casi su derivada g'(x)?"| Sub["Sustitución u = g(x), du = g'(x) dx (y actualizar límites!)"]
  Int -->|"¿Producto de tipos distintos (x * e^x, x * ln x)?"| Parts["Por partes: elegir u (fácil de derivar) y dv (fácil de integrar)"]
```

1. **Actualizar límites en sustitución definida:** Si \(x\) va de `0` a `2` y eliges \(u = x^2 + 1\), entonces \(u\) va desde \(0^2 + 1 = 1\) hasta \(2^2 + 1 = 5\); así jamás tienes que deshacer la sustitución al final.
2. **Elegir `u` en partes (regla LIATE):** Prioriza para `u` en orden: **L**ogarítmicas, **I**nversas trigonométricas, **A**lgebraicas (`x`, `x^2`), **T**rigonométricas, **E**xponenciales. Por eso en \(\int \ln(x)\,dx\) eliges \(u = \ln(x)\) y \(dv = 1\,dx\)!
3. **Verificación instantánea:** Deriva siempre tu respuesta obtenida para comprobar al 100 % si regresas al integrando original.

#### Glosario del tema
- **Integración por sustitución:** Método inverso a la regla de la cadena que introduce una nueva variable \(u = g(x)\) para simplificar el integrando y los diferenciales.
- **Integración por partes:** Técnica derivada de la regla del producto que transforma \(\int u\,dv\) en \(uv - \int v\,du\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m6` · Archivo/entorno terminal en `~/labs/calculo/m6` · Estado previo: arrancas limpio en `~/labs/calculo/m6` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Comprueba en SymPy una sustitución definida cambiando límites y una integración por partes \(\int x e^{-x}\,dx\), validando la antiderivada derivando de vuelta:

```bash
python3 - << 'EOF'
import sympy as sp

x, u = sp.symbols('x u')

# 1. Sustitución definida: int_0^2 2*x / (x^2 + 1) dx -> u = x^2 + 1 (límites 1 a 5)
orig = sp.integrate(2*x / (x**2 + 1), (x, 0, 2))
sust = sp.integrate(1 / u, (u, 1, 5))
print("Original:", orig, "| Sustitución límites [1,5]:", sust, "| Iguales:", orig == sust)

# 2. Integración por partes: int x * exp(-x) dx
# u = x (du = dx), dv = exp(-x) dx (v = -exp(-x)) -> uv - int v du = -x*e^-x - e^-x
por_partes_manual = -x * sp.exp(-x) - sp.exp(-x)
sympy_res = sp.integrate(x * sp.exp(-x), x)
print("Por partes manual:", por_partes_manual)
print("¿Derivada recupera x*exp(-x)?:", sp.simplify(sp.diff(por_partes_manual, x) - x*sp.exp(-x)) == 0)
assert sp.simplify(por_partes_manual - sympy_res) == 0
EOF
```

> **Salida esperada:** Confirma `Original: log(5) | Sustitución límites [1,5]: log(5) | Iguales: True`, imprime `-x*exp(-x) - exp(-x)` y valida que su derivada recupera exactamente `x*exp(-x)`.

> **Trampa común:** En una integral definida por sustitución, cambiar la variable a \(u\) pero olvidar cambiar también los límites de \(x\) a \(u\), evaluando `F(u)` en los viejos números de \(x\).

> **Si algo falla:**
> - **En sustitución te falta una constante multiplicativa (ej. aparece `x dx` en vez de `2x dx`):** Despeja `x dx = du / 2` y saca la constante `1/2` fuera de la integral; lo que **nunca** puedes sacar fuera de la integral es una variable `x`.

> **Dudas frecuentes:**
> - *¿A veces hay que aplicar integración por partes dos veces seguidas?* Sí, por ejemplo en \(\int x^2 e^x\,dx\) bajas el grado de `x^2 -> 2x -> 2` en dos pasos consecutivos manteniendo la misma elección de `u` polinómica.

#### Ejercicio verificable 1
Al integrar por sustitución \(\int_0^3 x \sqrt{x^2 + 16}\,dx\) eligiendo \(u = x^2 + 16\), ¿cuáles son los nuevos límites inferior y superior de la variable \(u\)?

**Respuesta esperada:** 16 y 25|de 16 a 25
</details>

### Tema 2: Integrales impropias y convergencia hacia el infinito en colas y probabilidades · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- expresar una **integral impropia** con límite infinito (\(\int_a^\infty\)) o asíntota vertical usando límites formales;
- distinguir cuándo un área de longitud infinita **converge** a un número finito y cuándo **diverge** a infinito;
- aplicar el criterio de referencia \(\int_1^\infty \frac{1}{x^p}\,dx\) (\(p > 1\) converge, \(p \le 1\) diverge).

> **Antes de seguir:** Que una región se extienda infinitamente hacia la derecha **no** significa necesariamente que su área sea infinita: si la curva cae suficientemente rápido hacia cero, la suma infinita se estabiliza en un número finito exacto.

> **Problema real:** En teoría de colas, fiabilidad de servidores y probabilidad continua, los tiempos de espera \(t \in [0, \infty)\) no tienen tope fijo. Necesitas saber si la probabilidad acumulada hasta infinito suma exactamente `1` o si la cola pesada (*heavy-tailed*) hace que la media diverja a infinito!

> **Modelo mental:** Imagina que te pagan `1` dólar hoy, `1/2` mañana, `1/4` pasado, `1/8` después... Aunque el proceso dure infinitos días, el total jamás pasa de `2` dólares (**converge**). En cálculo continuo, evaluamos hasta un tope finito \(b\) y luego tomamos el límite cuando \(b \to \infty\):

\[
\int_a^\infty f(x)\,dx = \lim_{b \to \infty} \int_a^b f(x)\,dx
\]

#### Cómo funciona

```mermaid
flowchart LR
  Imp["Integral impropia int_a^oo f(x) dx"] --> Lim["Reescribir como lim_{b->oo} int_a^b f(x) dx"]
  Lim --> Res{"¿El límite es finito?"}
  Res -->|"Sí (ej. 1/x^2, e^-x)"| Conv["Converge (área total finita)"]
  Res -->|"No (+oo, ej. 1/x)"| Div["Diverge (cola demasiado pesada)"]
```

1. **Nunca evalúes «en \(\infty\)» como si fuera un número:** Reemplaza siempre \(\infty\) por una letra \(b\), integra en \([a, b]\) y toma \(\lim_{b \to \infty}\).
2. **La frontera crítica \(p = 1\):** \(\int_1^\infty \frac{1}{x^2}\,dx = 1\) (converge), mientras \(\int_1^\infty \frac{1}{x}\,dx = \lim_{b\to\infty}\ln(b) = \infty\) (**diverge**): \(1/x\) cae demasiado lento para encerrar área finita.
3. **Integrales impropias en asíntotas:** Si \(f(x)\) explota en un borde (ej. \(\int_0^1 \frac{1}{\sqrt{x}}\,dx\)), también es impropia: reemplaza `0` por `t -> 0+` y evalúa el límite.

#### Glosario del tema
- **Integral impropia:** Integral definida donde al menos uno de los límites es infinito (\(\pm\infty\)) o el integrando tiene una discontinuidad infinita en el intervalo.
- **Convergencia de integral:** Propiedad de una integral impropia cuyo límite asociado existe como número real finito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m6` · Archivo/entorno terminal en `~/labs/calculo/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m6` · Ejecución: `python3 - << 'EOF'`.

Comprueba en SymPy la diferencia radical entre \(\int_1^\infty \frac{1}{x^2}\,dx\) (converge a `1`), \(\int_1^\infty \frac{1}{x}\,dx\) (diverge a `oo`) y la normalización exponencial \(\int_0^\infty 2 e^{-2t}\,dt\):

```bash
python3 - << 'EOF'
import sympy as sp

x, t, b = sp.symbols('x t b', positive=True)

# 1. Paso formal mediante límite b -> oo
area_b = sp.integrate(1 / x**2, (x, 1, b))
print("Área hasta b de 1/x^2:", area_b, "| Límite b->oo:", sp.limit(area_b, b, sp.oo))

print("Directo int_1^oo 1/x^2:", sp.integrate(1 / x**2, (x, 1, sp.oo)))
print("Directo int_1^oo 1/x:  ", sp.integrate(1 / x, (x, 1, sp.oo)))
print("Densidad exp int_0^oo 2*e^(-2t):", sp.integrate(2 * sp.exp(-2*t), (t, 0, sp.oo)))
EOF
```

> **Salida esperada:** Muestra `1 - 1/b` convergiendo a `1` para \(1/x^2\), `oo` (diverge) para \(1/x\) y `1` exacto para la densidad exponencial \(2e^{-2t}\).

> **Trampa común:** Aplicar el Teorema Fundamental ciegamente en \(\int_{-1}^{1} \frac{1}{x^2}\,dx\) evaluando `-1/x` en `1` y `-1` dando `-2` (¡área negativa para una función siempre positiva!). En `x = 0` hay una asíntota infinita dentro del intervalo: al partir en `0`, la integral diverge a \(+\infty\).

> **Si algo falla:**
> - **SymPy no simplifica un límite hacia infinito con parámetros desconocidos (`sp.exp(-lam * b)`):** Declara los parámetros positivos explícitamente (`lam = sp.Symbol('lam', positive=True)`) para que SymPy sepa que \(e^{-\lambda b} \to 0\).

> **Dudas frecuentes:**
> - *¿En una distribución de Pareto (ley de potencias con cola pesada) \(f(x) \propto x^{-2}\), el promedio puede ser infinito aunque el área total valga `1`?* ¡Sí! El área usa \(x^{-2}\) (converge), pero la esperanza multiplica por \(x\): \(\int x \cdot x^{-2}\,dx = \int x^{-1}\,dx\) (diverge!). Por eso los eventos extremos dominan sistemas de cola pesada.

#### Ejercicio verificable 2
¿Para qué valores de \(p\) converge a un número finito la integral impropia \(\int_1^\infty \frac{1}{x^p}\,dx\)?

**Respuesta esperada:** p > 1
</details>

### Tema 3: Valor promedio, área entre curvas y conexión con densidad de probabilidad en ML · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular el **valor promedio continuo** de una función en \([a, b]\) y el **área entre dos curvas**;
- definir las dos propiedades obligatorias de toda **función de densidad de probabilidad (PDF)** continua;
- calcular **probabilidades por intervalo**, **esperanza matemática \(\mathbb{E}[X]\)** y **varianza** integrando densidades usadas en Machine Learning.

> **Antes de seguir:** En probabilidad continua (tiempos de respuesta, pesos de una red neuronal, errores gaussianos), la probabilidad de acertar un número exacto infinito-decimal como `t = 3.00000...` es **cero**; solo tienen sentido las probabilidades sobre intervalos \(\mathbb{P}(a \le X \le b)\), que son exactamente integrales!

> **Problema real:** Quieres saber qué porcentaje de peticiones de tu servidor tardará más de `500 ms` bajo un modelo exponencial de tiempos de respuesta, o cuál es el tiempo medio esperado de vida de un componente antes de fallar.

> **Modelo mental:** La **Función de Densidad (PDF)** \(f(x)\) no es una probabilidad directa (puede valer más de 1 en un tramo estrecho), sino la **densidad de masa** por unidad de ancho. Para obtener probabilidad real, integras sobre un rango:
> 1. \(f(x) \ge 0\) en todas partes.
> 2. La masa total sobre todo el universo suma `1`: \(\int_{-\infty}^{\infty} f(x)\,dx = 1\).
> Y el **valor esperado \(\mathbb{E}[X]\)** es simplemente el centro de gravedad de esa masa: \(\int_{-\infty}^{\infty} x f(x)\,dx\).

#### Cómo funciona

```mermaid
flowchart LR
  PDF["Densidad f(x) >= 0 con integral total = 1"] --> Prob["Probabilidad P(a <= X <= b) = int_a^b f(x) dx"]
  PDF --> Esp["Esperanza E[X] = int x * f(x) dx (Centro de masa)"]
  Curvas["Área entre f(x) y g(x)"] --> Diff["int_a^b |f(x) - g(x)| dx"]
```

1. **Valor promedio continuo:** \(\bar{f} = \frac{1}{b - a} \int_a^b f(x)\,dx\) (la altura de un rectángulo de base \(b-a\) que encierra exactamente la misma área que la curva).
2. **Área entre dos curvas:** Integra `(techo - piso)` en todo el tramo; si se cruzan dentro de \([a, b]\), parte el intervalo en el punto de intersección para integrar siempre en positivo (`|f(x) - g(x)|`).
3. **Esperanza y Varianza continua:** \(\mu = \mathbb{E}[X] = \int x f(x)\,dx\), y \(\text{Var}(X) = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 = \int x^2 f(x)\,dx - \mu^2\).

#### Glosario del tema
- **Función de densidad (PDF):** Función no negativa \(f(x)\) cuya integral sobre todo el dominio vale `1` y cuya integral sobre \([a, b]\) entrega la probabilidad \(\mathbb{P}(a \le X \le b)\).
- **Esperanza matemática (\(\mathbb{E}[X]\)):** Valor medio teórico de una variable aleatoria continua obtenido integrando \(x f(x)\) sobre todo su soporte.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m6` · Archivo/entorno terminal en `~/labs/calculo/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m6` · Ejecución: `python3 - << 'EOF'`.

Verifica en Python con SymPy + NumPy una distribución exponencial continua \(f(t) = \lambda e^{-\lambda t}\) para \(\lambda = 0.5\text{ s}^{-1}\): normalización, \(\mathbb{P}(T > 4\text{ s})\) y esperanza \(\mathbb{E}[T]\):

```bash
python3 - << 'EOF'
import sympy as sp

t = sp.Symbol('t', nonnegative=True)
lam = sp.Rational(1, 2)  # lambda = 0.5
pdf = lam * sp.exp(-lam * t)

area_total = sp.integrate(pdf, (t, 0, sp.oo))
prob_mayor_4 = sp.integrate(pdf, (t, 4, sp.oo))
esperanza = sp.integrate(t * pdf, (t, 0, sp.oo))
segundo_momento = sp.integrate(t**2 * pdf, (t, 0, sp.oo))
varianza = segundo_momento - esperanza**2

print("Normalización (integral total):", area_total)
print("P(T > 4s):                    ", prob_mayor_4, f"(~{float(prob_mayor_4)*100:.2f}%)")
print("Esperanza E[T] = 1/lambda:    ", esperanza, "s")
print("Varianza Var(T) = 1/lambda^2: ", varianza, "s^2")
EOF
```

> **Salida esperada:** Imprime normalización `1`, probabilidad `exp(-2)` (`~13.53%` de superar 4s), esperanza `2` segundos (`1/0.5`) y varianza `4` (`1/0.5^2`).

> **Trampa común:** Olvidar el factor de normalización o evaluar una PDF directamente como probabilidad (por ejemplo decir «como \(f(0.1) = 1.8\), hay 180 % de probabilidad»). Una densidad sí puede superar `1` localmente siempre que su **integral** total valga `1`.

> **Si algo falla:**
> - **Al calcular área entre dos curvas obtienes un área neta menor o negativa:** No identificaste el punto donde `f(x) == g(x)` dentro de \([a, b]\). Resuelve `sp.solve(f - g, x)` primero para saber en qué tramos va una encima de la otra.

> **Dudas frecuentes:**
> - *¿Qué relación hay entre la PDF \(f(x)\) y la función de distribución acumulada CDF \(F(x)\)?* Exactamente el Teorema Fundamental del Cálculo: \(F(x) = \int_{-\infty}^x f(t)\,dt\), y recíprocamente \(f(x) = F'(x)\)!

#### Ejercicio verificable 3
Si \(f(x) = k \cdot x^2\) es una función de densidad de probabilidad definida únicamente en el intervalo \([0, 3]\) (y `0` fuera), ¿qué valor debe tener la constante de normalización \(k\) para que el área total valga `1`?

**Respuesta esperada:** 1/9
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 6 verificando en papel y Python:
1. Resuelve \(\int x \cos(x)\,dx\) por partes eligiendo `u = x`, y comprueba derivando el resultado.
2. Verifica si \(\int_2^\infty \frac{1}{\sqrt{x}}\,dx\) converge o diverge aplicando el límite \(b \to \infty\).
3. Calcula el valor promedio continuo de \(f(x) = x^2\) en el intervalo \([0, 3]\) y compáralo con SymPy.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Cuaderno de técnicas de integración, integrales impropias y esperanza continua verificada* en `~/labs/calculo/m6`. En el [Módulo 7: Gradientes, Descent y EDOs](/curso/calculo/7) tomarás exactamente esta base para construir **Gradientes, Jacobianos, optimización (gradient descent) y ecuaciones diferenciales básicas**.
