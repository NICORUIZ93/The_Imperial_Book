# Módulo 5: La integral: acumulación, sumas de Riemann y Teorema Fundamental

> **Tu punto de partida real:** Hasta aquí has preguntado «a qué ritmo cambia algo ahora mismo» (**derivada**). Ahora das la vuelta a la pregunta: si conoces el ritmo instantáneo en cada segundo (velocidad, tráfico por minuto, densidad), **¿cuánto se acumuló en total?** Aquí conectas las **sumas de Riemann** con las **antiderivadas** mediante el puente maestro del cálculo: el **Teorema Fundamental del Cálculo**.

> **De dónde venimos:** En el [Módulo 4: Optimización 1D](/curso/calculo/4) cerraste *Resolución analítica y numérica de problemas de optimización con verificación de extremos*. Ahora abres `~/labs/calculo/m5` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **La integral: acumulación, sumas de Riemann y Teorema Fundamental**.

## Aprende construyendo

### Tema 1: Área bajo la curva y sumas de Riemann: sumar rectángulos cada vez más finos · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar la **integral definida** \(\int_a^b f(x)\,dx\) como **acumulación neta / área con signo** bajo una curva;
- construir **sumas de Riemann** aproximando el área con \(n\) rectángulos de ancho \(\Delta x = \frac{b-a}{n}\);
- explicar el paso al límite \(n \to \infty\) donde la aproximación se vuelve exacta.

> **Antes de seguir:** Si viajas a velocidad constante de `60 km/h` durante `3 horas`, la distancia es simplemente un rectángulo `60 * 3 = 180 km`. Cuando la velocidad varía en cada segundo, necesitas partir el tiempo en rodajas diminutas y sumarlas todas.

> **Problema real:** Tienes las mediciones por segundo de tráfico de red \(r(t)\) (MB/s) durante una hora y necesitas saber cuántos megabytes totales se transfirieron, o calcular cuánta energía consumió un servidor cuya potencia \(P(t)\) sube y baja continuamente.

> **Modelo mental:** Imagina medir el área debajo de una colina curva rellenándola con barras rectangulares verticales de ancho \(\Delta x\): con `4` barras gruesas los escalones dejan huecos visibles; con `1.000` barras finísimas los escalones casi desaparecen pegándose a la curva. La **integral definida** \(\int_a^b f(x)\,dx\) es la suma exacta cuando el ancho de cada barra tiende a cero (\(dx\)) y el número de barras \(n\) tiende a infinito:

\[
\int_a^b f(x)\,dx = \lim_{n \to \infty} \sum_{i=1}^{n} f(x_i^*)\,\Delta x, \qquad \Delta x = \frac{b - a}{n}
\]

#### Cómo funciona

```mermaid
flowchart LR
  Curva["Curva f(x) en [a, b]"] --> Part["Dividir en n franjas de ancho dx = (b-a)/n"]
  Part --> Rect["Sumar rectángulos f(x_i) * dx (Riemann)"]
  Rect -->|"Límite n -> oo"| Exact["Integral definida (Acumulación neta exacta)"]
```

1. **Área neta con signo:** Cuando \(f(x) \ge 0\), la integral suma área positiva; cuando \(f(x) < 0\) debajo del eje \(x\), la integral resta área negativa (por ejemplo retroceder o descargar una batería).
2. **Suma por izquierda, derecha y punto medio:** Evaluar la altura en el extremo izquierdo, derecho o en el **punto medio** de cada subintervalo produce aproximaciones ligeramente distintas para \(n\) finito, pero todas convergen al mismo número cuando \(n \to \infty\).
3. **Linealidad de la integral:** Puedes sacar constantes multiplicativas afuera y partir intervalos: \(\int_a^c f = \int_a^b f + \int_b^c f\).

#### Glosario del tema
- **Suma de Riemann:** Aproximación del área bajo una curva dividiendo el intervalo \([a, b]\) en \(n\) subintervalos y sumando las áreas de los rectángulos construidos sobre cada uno.
- **Integral definida (\(\int_a^b f(x)\,dx\)):** Límite de las sumas de Riemann cuando la anchura máxima de los subintervalos tiende a cero; representa la acumulación neta de \(f\) entre \(a\) y \(b\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m5` · Archivo/entorno terminal en `~/labs/calculo/m5` · Estado previo: arrancas limpio en `~/labs/calculo/m5` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Implementa sumas de Riemann por punto medio en NumPy para \(\int_0^2 x^2\,dx\) (cuyo valor exacto es \(8/3 \approx 2.666667\)) y observa la convergencia al crecer \(n\) de `4` a `1000`:

```bash
python3 - << 'EOF'
import numpy as np

def riemann_punto_medio(f, a, b, n):
    dx = (b - a) / n
    centros = np.linspace(a + dx / 2, b - dx / 2, n)
    return float(np.sum(f(centros) * dx))

exacto = 8.0 / 3.0
for n in [4, 20, 100, 1000]:
    aprox = riemann_punto_medio(lambda x: x**2, 0.0, 2.0, n)
    print(f"n = {n:4d} -> Riemann = {aprox:.6f} | error = {abs(aprox - exacto):.6f}")
EOF
```

> **Salida esperada:** Converge rápidamente de `2.625000` (`n=4`) a `2.666666` (`n=1000`) reduciendo el error por debajo de `10^-6`.

> **Trampa común:** Confundir el área geométrica total (siempre positiva) con la integral definida neta cuando la curva cruza por debajo del eje \(x\): por ejemplo \(\int_0^{2\pi} \sin(x)\,dx = 0\) porque la mitad positiva y la mitad negativa se cancelan entre sí!

> **Si algo falla:**
> - **En NumPy `centros` incluye un extremo extra si usas mal `linspace`:** Para \(n\) subintervalos de ancho `dx = (b-a)/n`, el primer centro está en `a + dx/2` y el último en `b - dx/2` con exactamente `n` puntos.

> **Dudas frecuentes:**
> - *¿Por qué aparece `dx` al final de toda integral \(\int f(x)\,dx\)?* Recuerda que cada rectángulo tiene altura \(f(x)\) por base infinitesimal \(dx\), e indica explícitamente respecto a qué variable estás integrando (clave cuando hay parámetros como \(\int a x\,dx\)).

#### Ejercicio verificable 1
¿Cuánto vale la integral definida neta \(\int_{-2}^{2} x^3\,dx\) sin hacer cálculos largos, aprovechando su simetría impar alrededor de \(x = 0\)?

**Respuesta esperada:** 0
</details>

### Tema 2: Antiderivadas e integral definida mediante el Teorema Fundamental del Cálculo · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- encontrar la **antiderivada (integral indefinida)** \(F(x) + C\) tal que \(F'(x) = f(x)\);
- evaluar cualquier integral definida en dos líneas gracias a la **regla de Barrow / Teorema Fundamental del Cálculo (TFC)**;
- explicar qué une la tasa instantánea (derivada) con el cambio total acumulado (integral).

> **Antes de seguir:** Calcular límites de sumas de Riemann a mano para cada curva sería agotador; el Teorema Fundamental del Cálculo reveló el atajo más asombroso de la matemática: **integrar es exactamente lo inverso de derivar**.

> **Problema real:** Conoces la velocidad de llenado \(v(t) = 3t^2 + 2\) litros/s de un depósito y necesitas saber exactamente cuántos litros entraron entre \(t = 1\text{ s}\) y \(t = 4\text{ s}\) sin aproximar rectángulos.

> **Modelo mental:** Imagina que subes una escalera peldaño a peldaño: la **altura acumulada \(F(x)\)** en cada segundo es la **antiderivada**, y el tamaño de cada paso instantáneo es la **derivada \(f(x) = F'(x)\)**. Si sumas todos los peldaños pequeños recorridos entre el escalón \(a\) y el escalón \(b\) (\(\int_a^b f(x)\,dx\)), el total acumulado es simplemente la diferencia entre tu altura al llegar arriba y tu altura inicial al salir (**Regla de Barrow**):

\[
\int_a^b f(x)\,dx = F(b) - F(a), \quad \text{donde } F'(x) = f(x)
\]

#### Cómo funciona

```mermaid
flowchart LR
  f["Función tasa f(x)"] -->|"Buscar F(x) tal que F'(x) = f(x)"| F["Antiderivada F(x) + C"]
  F -->|"Evaluar F(b) - F(a) (la +C se cancela)"| Val["Valor exacto de la integral definida"]
  IntF["Función acumulada A(x) = int_a^x f(t) dt"] -->|"TFC Parte 1: d/dx A(x)"| f
```

1. **TFC Parte 1 (Derivada de una acumulación):** Si defines la función acumulada \(A(x) = \int_a^x f(t)\,dt\), entonces su derivada es la función original: \(A'(x) = f(x)\).
2. **TFC Parte 2 (Evaluación exacta):** Para hallar \(\int_a^b f(x)\,dx\), encuentra cualquier antiderivada \(F(x)\) y resta \(F(b) - F(a)\). La constante \(+C\) desaparece en integrales definidas porque \((F(b)+C)-(F(a)+C) = F(b)-F(a)\).
3. **Antiderivada de potencias (\(n \neq -1\)):** \(\int x^n\,dx = \frac{x^{n+1}}{n+1} + C\); y para \(n = -1\) (\(1/x\)), la antiderivada es \(\ln|x| + C\).

#### Glosario del tema
- **Antiderivada (Primitiva \(F\)):** Toda función derivable cuya derivada coincide con \(f(x)\) (\(F'(x) = f(x)\)); difieren entre sí únicamente por una constante aditiva \(+C\).
- **Teorema Fundamental del Cálculo:** Teorema que establece que derivación e integración definida son operaciones inversas y permite evaluar \(\int_a^b f(x)\,dx = F(b) - F(a)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m5` · Archivo/entorno terminal en `~/labs/calculo/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m5` · Ejecución: `python3 - << 'EOF'`.

Comprueba en Python con SymPy tanto la integral indefinida (recordando la constante `+ C`) como la evaluación exacta por Teorema Fundamental del Cálculo frente a la regla de potencia:

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x')
f = 3*x**2 + 2

F = sp.integrate(f, x)
print("Antiderivada principal F(x):", F, "(en papel añadir + C)")
print("¿F'(x) == f(x)?:", sp.simplify(sp.diff(F, x) - f) == 0)

# Integral definida en [1, 4] usando TFC y directamente
tfc = F.subs(x, 4) - F.subs(x, 1)
directo = sp.integrate(f, (x, 1, 4))
print(f"F(4) - F(1) = {tfc} | sp.integrate(f, (x,1,4)) = {directo}")
EOF
```

> **Salida esperada:** Imprime `x**3 + 2*x`, confirma `¿F'(x) == f(x)?: True` y evalúa `F(4) - F(1) = 72 - 3 = 69`, coincidiendo exactamente con `sp.integrate(f, (x, 1, 4))`.

> **Trampa común:** Olvidar añadir `+ C` en integrales indefinidas (donde importa hallar una familia de soluciones o ajustar una condición inicial \(F(0) = y_0\)) o creer que `sp.integrate(f, x)` imprime el `+ C` por defecto (SymPy lo omite).

> **Si algo falla:**
> - **SymPy devuelve `Integral(...)` sin resolver cuando integras expresiones como `exp(-x**2)`:** No es un bug tuyo; muchas funciones elementales (como la campana gaussiana \(e^{-x^2}\)) **no tienen antiderivada elemental en términos de funciones básicas** (requieren funciones especiales como `erf` o integración numérica).

> **Dudas frecuentes:**
> - *¿Por qué \(\int x^{-1}\,dx\) no sigue la regla \(\frac{x^0}{0}\)?* Porque dividir entre cero es ilegal; precisamente el hueco \(n = -1\) corresponde a \(\ln|x| + C\), cuya derivada vale \(\frac{1}{x}\).

#### Ejercicio verificable 2
Calcula a mano mediante el Teorema Fundamental del Cálculo el valor exacto de \(\int_1^3 (2x + 1)\,dx\).

**Respuesta esperada:** 10
</details>

### Tema 3: Integración numérica (trapecio/Simpson en NumPy) frente a integración simbólica en SymPy · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cuándo **no existe** antiderivada simbólica elemental o cuando solo tienes **datos tabulados** de sensores;
- aplicar la **regla del trapecio** y **Simpson** comparando su precisión frente a rectángulos de Riemann;
- implementar integración numérica limpia en Python/NumPy para datos experimentales o funciones sin primitiva elemental.

> **Antes de seguir:** En el mundo real raramente te dan una fórmula limpia; la mayoría de veces recibes un array de mediciones cada 10 ms o una función como la distribución normal \(e^{-x^2/2}\) que no se puede integrar con lápiz en funciones elementales.

> **Problema real:** Necesitas calcular la probabilidad acumulada \(\frac{1}{\sqrt{2\pi}} \int_0^1 e^{-x^2/2}\,dx\) o la energía consumida a partir de una tabla discreta de vatios medida por un sensor cada segundo.

> **Modelo mental:** Si las sumas de Riemann usan techos planos horizontales (**rectángulos**, error proporcional a \(1/n\)), la **regla del trapecio** une los puntos consecutivos con segmentos inclinados (**trapecios**, reduciendo drásticamente el error a \(1/n^2\)), y la **regla de Simpson** ajusta pequeñas parábolas por cada trío de puntos (error minúsculo proporcional a \(1/n^4\))!

#### Cómo funciona

```mermaid
flowchart LR
  Caso{"¿Tengo fórmula con primitiva elemental?"} -->|"Sí"| Sym["Integración simbólica (sp.integrate)"]
  Caso -->|"No (datos de sensor o exp(-x^2))"| Num["Integración numérica"]
  Num --> Trap["Trapecio (np.trapezoid): error O(h^2)"]
  Num --> Simp["Simpson: ajusta parábolas, error O(h^4)"]
```

1. **Regla del trapecio compuesta:** Suma áreas de trapecios de base \(h = \frac{b-a}{n}\): \(\frac{h}{2}\left[f(x_0) + 2f(x_1) + \dots + 2f(x_{n-1}) + f(x_n)\right]\).
2. **Regla de Simpson (con \(n\) par):** Pondera con pesos `1, 4, 2, 4, ..., 4, 1` multiplicado por \(\frac{h}{3}\); es exacta hasta para polinomios cúbicos con un solo par de intervalos!
3. **Datos muestreados reales:** Cuando integras muestras de sensores (`velocidad[i]` cada `dt`), la regla del trapecio (`np.trapezoid` / `np.trapz`) funciona directamente sobre arrays sin necesitar fórmula algebraica.

#### Glosario del tema
- **Regla del trapecio:** Método de cuadratura numérica que aproxima una integral definida conectando puntos consecutivos de la función mediante segmentos lineales.
- **Regla de Simpson:** Método de integración numérica de orden superior que aproxima pares de subintervalos mediante arcos parabólicos cuadráticos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m5` · Archivo/entorno terminal en `~/labs/calculo/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m5` · Ejecución: `python3 - << 'EOF'`.

Compara en Python la precisión de **Trapecio** frente a **Simpson** con solo `n = 10` intervalos al integrar la campana gaussiana \(e^{-x^2}\) en \([0, 1]\) frente al valor de referencia exacto de SymPy:

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

# Valor de referencia simbólico/numérico de alta precisión
x = sp.Symbol('x')
ref = float(sp.integrate(sp.exp(-x**2), (x, 0, 1)).evalf())

a, b, n = 0.0, 1.0, 10
xs = np.linspace(a, b, n + 1)
ys = np.exp(-xs**2)
h = (b - a) / n

# 1. Regla del trapecio manual
trap = (h / 2.0) * (ys[0] + 2.0 * np.sum(ys[1:-1]) + ys[-1])
# 2. Regla de Simpson compuesta (n par)
simp = (h / 3.0) * (ys[0] + 4.0 * np.sum(ys[1:-1:2]) + 2.0 * np.sum(ys[2:-2:2]) + ys[-1])

print(f"Referencia: {ref:.10f}")
print(f"Trapecio (n=10): {trap:.10f} | error = {abs(trap - ref):.2e}")
print(f"Simpson  (n=10): {simp:.10f} | error = {abs(simp - ref):.2e}")
EOF
```

> **Salida esperada:** Con apenas `n = 10` subintervalos, el trapecio tiene error cercano a `6e-4`, mientras Simpson logra precisión extraordinaria cercana a `3e-7` (más de 1.000 veces más exacto).

> **Trampa común:** Aplicar la regla de Simpson compuesta con un número **impar** de subintervalos `n` (un array de longitud par de puntos), lo que rompe la fórmula de pesos `1, 4, 2, ..., 4, 1` en el último tramo.

> **Si algo falla:**
> - **En versiones recientes de NumPy (`>= 2.0`), `np.trapz` fue renombrado a `np.trapezoid`:** Si usas funciones propias como `(h / 2) * ...` o manejas `getattr(np, 'trapezoid', getattr(np, 'trapz', None))`, tu script funciona en cualquier versión de NumPy.

> **Dudas frecuentes:**
> - *¿Si los puntos del sensor no están espaciados uniformemente en el tiempo, puedo usar trapecio?* Sí: calcula cada sub-área individualmente como \(\sum \frac{y_i + y_{i+1}}{2} (t_{i+1} - t_i)\) (o pasa `x=tiempos` a `np.trapezoid(ys, xs)`).

#### Ejercicio verificable 3
Si integras el polinomio cúbico \(f(x) = x^3\) usando la regla de Simpson con \(n = 2\) subintervalos, ¿qué magnitud aproximada tendrá el error respecto al valor exacto?

**Respuesta esperada:** 0|cero (Simpson es exacto para polinomios hasta grado 3)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 5 verificando en papel y Python:
1. Calcula manualmente \(\int_0^3 (x^2 + 1)\,dx\) mediante el Teorema Fundamental del Cálculo y confirma con `sp.integrate`.
2. Comprueba cómo convergen las sumas de Riemann por punto medio de esa misma integral para \(n = 10, 100, 1000\).
3. Compara el error entre Trapecio y Simpson para \(\int_0^{\pi} \sin(x)\,dx\) con \(n = 8\).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Comparador de sumas de Riemann, regla del trapecio en NumPy e integral simbólica SymPy* en `~/labs/calculo/m5`. En el [Módulo 6: Integración y probabilidad](/curso/calculo/6) tomarás exactamente esta base para construir **Técnicas de integración, valor esperado e integrales impropias**.
