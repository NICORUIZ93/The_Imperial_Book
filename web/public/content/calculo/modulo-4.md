# Módulo 4: Integrales, Teorema Fundamental y cálculo multivariable básico

> Conecta la acumulación de magnitudes mediante sumas de Riemann y el Teorema Fundamental del Cálculo, domina técnicas básicas de integración y da el salto a derivadas parciales y gradiente como base directa del machine learning y la optimización.

## Aprende construyendo

### Tema 1: Integral definida, sumas de Riemann y Teorema Fundamental · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- interpretar la integral definida \(\int_a^b f(x)\,dx\) como área neta acumulada bajo una curva;
- aproximar áreas con sumas finitas de rectángulos (Riemann);
- aplicar el Teorema Fundamental del Cálculo conectando antiderivadas con acumulación neta.

> **Problema real:** tu sistema registra la tasa instantánea de peticiones por segundo \(r(t)\) cada instante del día; sabes la velocidad en cada punto, pero necesitas el total acumulado de peticiones entre las 08:00 y las 12:00.

> **Modelo mental:** si derivar mide la *velocidad instantánea* a partir de la cantidad acumulada, integrar hace exactamente el viaje inverso: suma infinitas rebanadas delgadas de altura \(f(x)\) y ancho infinitesimal \(dx\) para reconstruir el cambio acumulado total \(F(b) - F(a)\).

#### Cómo funciona

\[\int_a^b f(x)\,dx = F(b) - F(a), \quad \text{donde } F'(x) = f(x)\]

```mermaid
flowchart LR
  Rate["Tasa instantánea f(x)"] -->|"Sumas de Riemann (ancho Δx -> 0)"| Int["Integral definida ∫ f(x) dx"]
  Int -->|"Teorema Fundamental"| Diff["F(b) - F(a) usando antiderivada F"]
```

#### Glosario del tema
- **Antiderivada (primitiva):** función \(F(x)\) cuya derivada recupera la función original \(F'(x) = f(x)\).
- **Área neta con signo:** valor de \(\int_a^b f(x)\,dx\), donde regiones por debajo del eje \(x\) restan al total acumulado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Compara una aproximación numérica por rectángulos con la integral simbólica exacta en SymPy:

```python
import sympy as sp

x = sp.Symbol('x')
f = x**2 + 1

# Integral simbólica exacta en [0, 3]
exacta = sp.integrate(f, (x, 0, 3))

# Aproximación Riemann por punto medio con n = 30 rectángulos
n = 30
dx = 3 / n
riemann = sum(float(f.subs(x, (i + 0.5) * dx)) * dx for i in range(n))

print("Exacta:", exacta, "=", float(exacta))
print("Riemann (n=30):", round(riemann, 5))
```

> **Trampa común:** olvidar la constante arbitraria \(+C\) en integrales indefinidas o pensar que \(\int_a^b f(x)\,dx\) siempre equivale a área geométrica positiva aunque la función cruce por debajo del eje \(x\).

#### Ejercicio verificable 1
Calcula a mano y verifica con SymPy la integral definida \(\int_0^2 3x^2\,dx\).

**Respuesta esperada:** 8
</details>

### Tema 2: Cambio de variable (sustitución) y valor promedio · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- revertir la regla de la cadena integrando por sustitución \(u = g(x)\), \(du = g'(x)\,dx\);
- actualizar correctamente los límites de integración al cambiar de variable \(x \to u\);
- calcular el valor medio de una función continua sobre un intervalo \([a, b]\).

> **Problema real:** necesitas integrar \(\int 2x e^{x^2}\,dx\) para normalizar una distribución de densidad de probabilidad; intentar integrarla término a término falla, hasta que notas que \(2x\) es justo la derivada de \(x^2\).

> **Modelo mental:** la sustitución busca dentro de la integral la huella exacta de la regla de la cadena: una composición multiplicada por la derivada de lo que está adentro. Reemplazas el interior por \(u\) y la derivada por \(du\), dejando una integral elemental.

#### Cómo funciona

\[\bar{f} = \frac{1}{b - a} \int_a^b f(x)\,dx\]

```mermaid
flowchart LR
  Int["∫ f(g(x)) g'(x) dx"] -->|"u = g(x), du = g'(x) dx"| Simple["∫ f(u) du (elemental)"]
  Simple -->|"Cambiar límites a g(a) y g(b)"| Eval["F(g(b)) - F(g(a))"]
```

#### Glosario del tema
- **Cambio de variable (sustitución):** técnica equivalente inversa a la regla de la cadena para simplificar integrandos compuestos.
- **Valor promedio integral:** altura constante \(\bar{f}\) de un rectángulo sobre \([a, b]\) que encierra exactamente la misma área neta que \(f(x)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Verifica en SymPy una integración por sustitución y el promedio de una señal sobre un intervalo:

```python
import sympy as sp

x = sp.Symbol('x')
integrando = 2 * x * sp.exp(x**2)

primitiva = sp.integrate(integrando, x)
valor_medio = sp.integrate(sp.sin(x), (x, 0, sp.pi)) / sp.pi

print("Primitiva:", primitiva, "+ C")
print("Valor promedio de sin(x) en [0, pi]:", valor_medio) # 2/pi
```

> **Trampa común:** cambiar el integrando a la variable \(u\) pero mantener los límites de integración viejos en \(x\) sin transformarlos con \(u(a)\) y \(u(b)\). Si cambias la variable de integración definida, actualiza también los extremos o regresa primero a \(x\).

#### Ejercicio verificable 2
Calcula el valor exacto de \(\int_0^1 2x\,e^{x^2}\,dx\) expresado en términos de \(e\) (o redondeado a 4 decimales si evalúas numéricamente, formato `e - 1`).

**Respuesta esperada:** e - 1|1.7183
</details>

### Tema 3: Derivadas parciales y vector gradiente para optimización · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular derivadas parciales \(\frac{\partial f}{\partial x}\) y \(\frac{\partial f}{\partial y}\) tratando las demás variables como constantes;
- construir el vector gradiente \(\nabla f\) y explicar su significado geométrico como dirección de máximo ascenso;
- ejecutar un paso de descenso de gradiente para minimizar funciones de pérdida de múltiples variables.

> **Problema real:** una función de costo depende tanto del parámetro de ancho de banda \(w_1\) como del tamaño de caché \(w_2\); necesitas ajustar ambos a la vez en la dirección que reduzca el error total más rápido.

> **Modelo mental:** una derivada parcial corta una montaña tridimensional con un plano recto paralelo a un solo eje (por ejemplo congelas \(y\) y miras solo la pendiente en dirección \(x\)). El **gradiente** \(\nabla f\) reúne todas las derivadas parciales en un vector que apunta cuesta arriba; caminar en dirección \(-\nabla f\) baja directo hacia el mínimo.

#### Cómo funciona

\[\nabla f(x, y) = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}, \qquad \mathbf{w}_{t+1} = \mathbf{w}_t - \eta \nabla f(\mathbf{w}_t)\]

```mermaid
flowchart LR
  Cost["Superficie f(x, y)"] -->|"∂f/∂x (y fijo)"| Px["Pendiente eje X"]
  Cost -->|"∂f/∂y (x fijo)"| Py["Pendiente eje Y"]
  Px --> Grad["Gradiente ∇f = (∂f/∂x, ∂f/∂y)"]
  Py --> Grad
  Grad -->|"Paso -η ∇f"| Desc["Descenso hacia el mínimo"]
```

#### Glosario del tema
- **Derivada parcial (\(\partial f / \partial x\)):** razón de cambio de una función multivariable respecto a una sola variable manteniendo las demás constantes.
- **Gradiente (\(\nabla f\)):** vector de todas las derivadas parciales de primer orden que señala la dirección de mayor crecimiento local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Calcula el gradiente simbólico con SymPy y realiza iteraciones de descenso de gradiente:

```python
import sympy as sp

x, y = sp.symbols('x y')
L = (x - 3)**2 + 2*(y + 1)**2

grad = [sp.diff(L, x), sp.diff(L, y)]
print("Gradiente:", grad) # [2*x - 6, 4*y + 4]

punto = [0.0, 0.0]
lr = 0.2
for paso in range(5):
    gx, gy = float(grad[0].subs({x: punto[0], y: punto[1]})), float(grad[1].subs({x: punto[0], y: punto[1]}))
    punto = [punto[0] - lr * gx, punto[1] - lr * gy]
    print(f"Paso {paso + 1}: x={punto[0]:.3f}, y={punto[1]:.3f}")
```

> **Trampa común:** elegir una tasa de aprendizaje \(\eta\) demasiado grande sin validar la curvatura del problema. Si das pasos gigantes en dirección opuesta al gradiente, el algoritmo salta de un lado al otro del valle y diverge hacia infinito.

#### Ejercicio verificable 3
Para \(f(x, y) = x^2 + 3xy + y^2\), ¿cuánto vale la derivada parcial \(\frac{\partial f}{\partial x}\) evaluada en \((x, y) = (2, 1)\)?

**Respuesta esperada:** 7
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Completa y verifica en Python/SymPy (`integrales_gradiente.py`):
- Aproxima \(\int_0^2 x^3\,dx\) con 40 rectángulos de Riemann y compáralo con `sp.integrate`;
- Calcula por sustitución \(\int_0^{\pi/2} \cos(x)\sin(x)\,dx\) a mano y confírmalo simbólicamente;
- Ejecuta 15 pasos de descenso de gradiente sobre \(f(x, y) = (x - 4)^2 + (y + 2)^2\) partiendo de \((0, 0)\) y verifica la convergencia hacia \((4, -2)\).
