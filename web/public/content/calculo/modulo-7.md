# Módulo 7: Gradientes, Jacobianos, optimización (gradient descent) y ecuaciones diferenciales básicas

> **Tu punto de partida real:** Llegas al puente directo hacia Machine Learning, gráficos 3D, robótica y física computacional. Hasta ahora optimizaste funciones de una sola variable \(x\). En sistemas reales hay decenas o millones de parámetros \((w_1, w_2, \dots, w_n)\): aquí dominas **derivadas parciales**, el **vector gradiente**, la **matriz Jacobiana**, implementas **Gradient Descent** en NumPy y resuelves **ecuaciones diferenciales básicas**.

> **De dónde venimos:** En el [Módulo 6: Integración y probabilidad](/curso/calculo/6) cerraste *Cuaderno de técnicas de integración, integrales impropias y esperanza continua verificada*. Ahora abres `~/labs/calculo/m7` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **Gradientes, Jacobianos, optimización (gradient descent) y ecuaciones diferenciales básicas**.

## Aprende construyendo

### Tema 1: Derivadas parciales, vector gradiente ∇f y dirección de máximo ascenso · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- calcular **derivadas parciales** \(\frac{\partial f}{\partial x}\) y \(\frac{\partial f}{\partial y}\) congelando el resto de variables como constantes;
- ensamblar el **vector gradiente \(\nabla f\)** y evaluar la **derivada direccional** en cualquier dirección unitaria;
- explicar geométricamente por qué \(\nabla f\) apunta siempre hacia la pendiente de **máximo crecimiento**.

> **Antes de seguir:** Derivar funciones de diez variables no requiere inventar reglas nuevas: simplemente derivas respecto a una variable a la vez tratando temporalmente a las otras nueve como números constantes fijos.

> **Problema real:** Tu función de error \(L(w_1, w_2) = (w_1 - 3)^2 + 4(w_2 + 1)^2\) depende de dos pesos simultáneos. Necesitas saber en qué dirección del plano \((w_1, w_2)\) crece o decrece más rápido el error para ajustar ambos pesos a la vez.

> **Modelo mental:** Estás de pie en la ladera de una montaña cuya altura es \(f(x, y)\). La derivada parcial \(\frac{\partial f}{\partial x}\) mide cuánto sube el suelo si das un paso solo hacia el Este (manteniendo fijo el Norte); \(\frac{\partial f}{\partial y}\) mide cuánto sube si vas solo hacia el Norte. Al juntar ambas inclinaciones en una sola brújula vector obtenemos el **gradiente**:

\[
\nabla f(x, y) = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}
\]

Esa flecha \(\nabla f\) apunta **siempre directo cuesta arriba** por el camino más empinado, y su longitud \(\|\nabla f\|\) indica qué tan inclinada está la pendiente (y vale cero en cimas, valles o puntos de silla).

#### Cómo funciona

```mermaid
flowchart LR
  Func["Superficie f(x, y)"] -->|"Derivar en x (y fija)"| Px["df/dx"]
  Func -->|"Derivar en y (x fija)"| Py["df/dy"]
  Px --> Grad["Vector Gradiente grad_f = [df/dx, df/dy]"]
  Py --> Grad
  Grad -->|"Apunta cuesta arriba"| Asc["+grad_f: máximo ascenso | -grad_f: máximo descenso"]
```

1. **Regla práctica de parciales:** En \(\frac{\partial}{\partial x}(x^2 y + 5y^3)\), \(y\) actúa como un número fijo (como `7`): la derivada de \(x^2 \cdot y\) es \(2x \cdot y\), y la de \(5y^3\) (constante respecto a \(x\)) es `0`!
2. **Derivada direccional:** Si caminas en una dirección unitaria \(\hat{u}\) (\(\|\hat{u}\| = 1\)), la pendiente en esa dirección es el producto punto \(D_{\hat{u}} f = \nabla f \cdot \hat{u} = \|\nabla f\| \cos\theta\).
3. **Máximo ascenso y descenso:** Como \(\cos\theta\) es máximo (`+1`) cuando \(\hat{u}\) apunta igual que \(\nabla f\) y mínimo (`-1`) en \(-\nabla f\), bajar lo más rápido posible significa moverse en dirección **\(-\nabla f\)**.

#### Glosario del tema
- **Derivada parcial (\(\frac{\partial f}{\partial x_i}\)):** Tasa de cambio de una función multivariable respecto a una sola variable \(x_i\) manteniendo todas las demás constantes.
- **Gradiente (\(\nabla f\)):** Vector columna formado por todas las derivadas parciales de una función escalar; señala la dirección de máximo crecimiento local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m7` · Archivo/entorno terminal en `~/labs/calculo/m7` · Estado previo: arrancas limpio en `~/labs/calculo/m7` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Calcula en SymPy el vector gradiente simbólico de \(f(x, y) = x^2 y + e^{y}\), evalúalo en \((2, 0)\) y verifica la derivada direccional máxima frente a cualquier otra dirección:

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

x, y = sp.symbols('x y')
f = x**2 * y + sp.exp(y)
grad = [sp.diff(f, v) for v in (x, y)]
print("Gradiente simbólico:", grad)

g_val = np.array([float(g.subs({x: 2, y: 0})) for g in grad])
print("Gradiente en (2, 0):", g_val)

u_max = g_val / np.linalg.norm(g_val)
u_otro = np.array([1.0, 0.0])
print("Tasa en dirección del gradiente:", round(float(np.dot(g_val, u_max)), 4))
print("Tasa yendo solo en eje X:      ", round(float(np.dot(g_val, u_otro)), 4))
EOF
```

> **Salida esperada:** Imprime el gradiente `[2*x*y, x**2 + exp(y)]`, en `(2, 0)` vale `[0.0, 5.0]` y muestra cómo caminar en dirección del gradiente da la pendiente máxima `5.0` frente a `0.0` caminando en el eje X.

> **Trampa común:** Olvidar normalizar el vector dirección \(\hat{u}\) (dividir entre \(\|\hat{u}\|\)) antes de calcular la derivada direccional \(\nabla f \cdot \hat{u}\), multiplicando falsamente la pendiente por la longitud del vector.

> **Si algo falla:**
> - **Aparece un punto donde \(\nabla f = (0, 0)\) pero no es ni mínimo ni máximo:** Es un **punto silla** (como \(f(x, y) = x^2 - y^2\) en `(0, 0)`: sube en \(x\) y baja en \(y\)). En dimensiones altas, los puntos silla son muchísimo más frecuentes que los mínimos locales.

> **Dudas frecuentes:**
> - *¿El gradiente es un número o un vector?* Para una función de \(\mathbb{R}^n \to \mathbb{R}\), el gradiente en un punto siempre es un **vector** de \(n\) componentes con la misma dimensión que la entrada.

#### Ejercicio verificable 1
Para \(f(x, y) = 3x^2 y + 4y\), ¿cuánto vale la derivada parcial \(\frac{\partial f}{\partial x}\) en el punto \((2, 5)\)?

**Respuesta esperada:** 60
</details>

### Tema 2: Matriz Jacobiana, regla de la cadena multivariable y algoritmo de `Gradient Descent` en NumPy · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- construir la **matriz Jacobiana \(J\)** de una transformación vectorial \(\mathbf{F}: \mathbb{R}^n \to \mathbb{R}^m\);
- aplicar la **regla de la cadena multivariable** multiplicando Jacobianos;
- programar desde cero el algoritmo **Gradient Descent** en NumPy ajustando el *learning rate* \(\eta\) para converger al mínimo sin oscilar ni divergir.

> **Antes de seguir:** Cuando tienes una salida escalar, sus parciales forman un vector (Gradiente); cuando una capa neuronal o robot tiene \(m\) salidas dependiendo de \(n\) entradas, todas esas parciales se ordenan limpiamente en una tabla rectangular llamada **Jacobiano**.

> **Problema real:** Implementas *Gradient Descent* para entrenar un modelo y el error en vez de bajar explota a `NaN` tras 10 iteraciones, o avanza tan lento que no termina en horas porque nadie eligió ni diagnosticó el tamaño de paso (*learning rate* \(\eta\)).

> **Modelo mental:**
> - **Jacobiano:** Si tienes \(m\) funciones de salida \(f_1, \dots, f_m\) dependiendo de \(n\) entradas \(x_1, \dots, x_n\), la fila \(i\) del **Jacobiano** es simplemente el gradiente de la salida \(f_i\). Es la mejor aproximación lineal local en varias dimensiones.
> - **Gradient Descent:** Estás bajando una montaña a ciegas con niebla densa. En cada paso miras la inclinación bajo tus pies (\(\nabla L(\mathbf{w})\)) y das un paso en dirección opuesta proporcional a tu zancada \(\eta\):

\[
\mathbf{w}_{k+1} = \mathbf{w}_k - \eta \nabla L(\mathbf{w}_k)
\]

Si \(\eta\) es demasiado grande, saltas al otro lado del valle cada vez más alto y **diverges**; si es minúsculo, avanzas milímetros por hora.

#### Cómo funciona

```mermaid
flowchart LR
  Init["Pesos iniciales w_0 + learning rate eta"] --> Grad["Calcular gradiente g = grad L(w_k)"]
  Grad --> Step["Actualizar: w_{k+1} = w_k - eta * g"]
  Step --> Check{"¿||g|| < tolerancia o max_iter?"}
  Check -->|"No"| Grad
  Check -->|"Sí"| Done["Mínimo alcanzado"]
```

1. **Matriz Jacobiana en SymPy:** `sp.Matrix([f1, f2]).jacobian([x1, x2])` calcula automáticamente todas las derivadas parciales \(J_{ij} = \frac{\partial f_i}{\partial x_j}\).
2. **Regla de la cadena multivariable:** Para composiciones \(\mathbf{h}(\mathbf{x}) = \mathbf{g}(\mathbf{f}(\mathbf{x}))\), el Jacobiano compuesto es el producto matricial \(J_{\mathbf{h}} = J_{\mathbf{g}} \cdot J_{\mathbf{f}}\).
3. **Diagnóstico de *Gradient Descent*:** Registra el historial de pérdida `loss[k]` en cada paso; si `loss` crece exponencialmente, reduce \(\eta\) (por ejemplo divide entre `10`); si baja suavemente y se estabiliza cerca de `||grad|| ~ 0`, convergiste.

#### Glosario del tema
- **Matriz Jacobiana:** Matriz de \(m \times n\) que agrupa todas las derivadas parciales de primer orden de una función vectorial de \(n\) variables hacia \(m\) componentes.
- **Gradient Descent (Descenso de Gradiente):** Algoritmo iterativo de optimización de primer orden que actualiza parámetros en sentido opuesto al gradiente (\(-\eta \nabla L\)) para minimizar una función de costo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m7` · Archivo/entorno terminal en `~/labs/calculo/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m7` · Ejecución: `python3 - << 'EOF'`.

Calcula una matriz Jacobiana en SymPy y programa desde cero **Gradient Descent** en NumPy para minimizar \(L(w_1, w_2) = (w_1 - 3)^2 + 4(w_2 + 1)^2\) desde \((0, 0)\):

```bash
python3 - << 'EOF'
import numpy as np
import sympy as sp

# 1. Jacobiano en SymPy
x, y = sp.symbols('x y')
F = sp.Matrix([x**2 * y, 5*x + sp.sin(y)])
J = F.jacobian([x, y])
print("Jacobiano:\n", J)

# 2. Gradient Descent en NumPy para L(w1, w2) = (w1 - 3)^2 + 4*(w2 + 1)^2
def grad_L(w):
    return np.array([2.0 * (w[0] - 3.0), 8.0 * (w[1] + 1.0)])

w = np.array([0.0, 0.0])
eta = 0.1  # Prueba 0.3 para observar divergencia por ser > 2/L_max (2/8 = 0.25)
for paso in range(40):
    w = w - eta * grad_L(w)
loss = (w[0] - 3.0)**2 + 4.0 * (w[1] + 1.0)**2
print(f"Tras 40 pasos (eta={eta}): w = {np.round(w, 6)} | L(w) = {loss:.2e}")
EOF
```

> **Salida esperada:** Imprime la matriz Jacobiana `[[2*x*y, x**2], [5, cos(y)]]` y muestra a Gradient Descent convergiendo con precisión hacia el mínimo real `[3.0, -1.0]` con pérdida cercana a `0`.

> **Trampa común:** Usar un learning rate mayor al límite de estabilidad (`eta >= 2 / curvatura_max`, aquí `2 / 8 = 0.25`): con `eta = 0.3`, el segundo parámetro rebota cada vez más lejos del mínimo hasta desbordar a infinito.

> **Si algo falla:**
> - **Una coordenada converge rapidísimo y la otra avanza lentísimo (valle estrecho):** Es mal condicionamiento (ej. factor `4` vs `1`, o `1000` vs `1` en ML). Normalizar las características de entrada (*feature scaling*) o usar optimizadores adaptativos (Momentum / Adam) corrige esa asimetría.

> **Dudas frecuentes:**
> - *¿Qué diferencia hay entre Jacobiano y Hessiano?* El **Jacobiano** contiene primeras derivadas (de funciones vectoriales); el **Hessiano** contiene las segundas derivadas parciales de una función escalar (\(H_{ij} = \frac{\partial^2 f}{\partial x_i \partial x_j}\)), describiendo la curvatura en cada dirección.

#### Ejercicio verificable 2
En la actualización de Gradient Descent \(w_{k+1} = w_k - \eta \nabla L(w_k)\) para minimizar \(L(w_1, w_2) = (w_1 - 3)^2 + 4(w_2 + 1)^2\), si estás actualmente en \((3, -1)\), ¿qué valor tiene el vector gradiente \(\nabla L(3, -1)\)?

**Respuesta esperada:** [0, 0]|(0, 0)
</details>

### Tema 3: Ecuaciones diferenciales ordinarias básicas (EDOs separables y crecimiento/decaimiento exponencial) · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar qué es una **Ecuación Diferencial Ordinaria (EDO)**: una ecuación cuya incógnita es una **función** completa \(y(t)\), no un número aislado;
- resolver analíticamente **EDOs separables** simples y la ley universal de **crecimiento / decaimiento exponencial** (\(y' = k y\));
- verificar soluciones simbólicas con `sp.dsolve` y simular paso a paso con el **método numérico de Euler**.

> **Antes de seguir:** En ingeniería, física y epidemiología no solemos conocer directamente la fórmula de la población o carga de un condensador en el tiempo \(t\); lo que conocemos por leyes físicas es **cómo cambia en relación con su estado actual** (\(\frac{dy}{dt}\)).

> **Problema real:** La temperatura de un procesador se enfría hacia la temperatura ambiente \(T_{\text{amb}}\) proporcionalmente a la diferencia actual (\(\frac{dT}{dt} = -k(T - T_{\text{amb}})\)), o el tamaño de una caché/cola crece proporcionalmente al volumen actual. Necesitas predecir \(T(t)\) en el minuto 5.

> **Modelo mental:** Una ecuación algebraica pregunta «¿qué número \(x\) cumple \(x + 2 = 5\)?». Una **EDO** pregunta «¿qué curva \(y(t)\) tiene en todo instante una pendiente proporcional a su propia altura: \(\frac{dy}{dt} = k y(t)\)?». La única función cuya derivada reproduce a sí misma multiplicada por \(k\) es la exponencial \(y(t) = y_0 e^{kt}\): si \(k > 0\) crece exponencialmente; si \(k < 0\) decae suavemente hacia cero (vida media, descarga RC, enfriamiento).

#### Cómo funciona

```mermaid
flowchart LR
  EDO["EDO separable: dy/dt = g(t) * h(y)"] -->|"1. Separar variables"| Sep["(1/h(y)) dy = g(t) dt"]
  Sep -->|"2. Integrar ambos lados + C"| Gen["Solución general con constante C"]
  Gen -->|"3. Aplicar condición inicial y(0) = y0"| Part["Solución particular única y(t)"]
```

1. **Separación de variables:** Mueve todo lo que tenga \(y\) (con \(dy\)) al lado izquierdo y todo lo que tenga \(t\) (con \(dt\)) al lado derecho, integra ambos lados por separado y despeja \(y(t)\).
2. **Condición inicial para fijar \(C\):** Toda EDO de primer orden tiene infinitas curvas paralelas diferenciadas por \(C\); dar un punto inicial \(y(0) = y_0\) fija una trayectoria única.
3. **Método de Euler cuando no hay solución cerrada:** Aproxima paso a paso usando la recta tangente en intervalos pequeños \(\Delta t\): \(y_{k+1} = y_k + \Delta t \cdot f(t_k, y_k)\).

#### Glosario del tema
- **Ecuación Diferencial Ordinaria (EDO):** Ecuación que relaciona una función desconocida de una sola variable independiente con una o más de sus derivadas.
- **Método de Euler:** Algoritmo numérico básico para aproximar soluciones de EDOs avanzando en pasos discretos \(\Delta t\) a lo largo de la pendiente local \(y'(t)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m7` · Archivo/entorno terminal en `~/labs/calculo/m7` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m7` · Ejecución: `python3 - << 'EOF'`.

Resuelve simbólicamente con `sp.dsolve` la EDO de decaimiento exponencial \(y'(t) = -0.3\,y(t)\) con \(y(0) = 100\) y compárala contra la simulación discreta por el método de Euler en Python:

```bash
python3 - << 'EOF'
import math
import sympy as sp

# 1. Solución simbólica exacta con condición inicial (ICS)
t = sp.Symbol('t')
y = sp.Function('y')
edo = sp.Eq(sp.diff(y(t), t), -sp.Rational(3, 10) * y(t))
sol = sp.dsolve(edo, y(t), ics={y(0): 100})
print("Solución simbólica exacta:", sol)

# 2. Comparación en t = 5s: exacto vs método de Euler (dt = 0.05)
exacto_t5 = float(sol.rhs.subs(t, 5))
y_euler, dt = 100.0, 0.05
for _ in range(int(5.0 / dt)):
    y_euler += dt * (-0.3 * y_euler)

print(f"En t=5s -> Exacto: {exacto_t5:.4f} | Euler (dt=0.05): {y_euler:.4f}")
EOF
```

> **Salida esperada:** `sp.dsolve` obtiene `Eq(y(t), 100*exp(-3*t/10))` y en `t = 5 s` el resultado exacto vale `22.3130` frente a `22.1452` del método de Euler con paso `dt = 0.05`.

> **Trampa común:** Usar un paso \(\Delta t\) demasiado grande en el método de Euler para una EDO de decaimiento rápido: si \(1 + \Delta t \cdot (-k) < 0\) (aquí \(\Delta t > 1/0.3 \approx 3.33\)), la simulación oscila con valores negativos absurdos e inestables!

> **Si algo falla:**
> - **`sp.dsolve` ignora tu condición inicial o lanza error en `ics`:** Pasa la clave del diccionario exactamente como `y(0): valor` usando la función declarada `y = sp.Function('y')`, nunca el símbolo `y` suelto.

> **Dudas frecuentes:**
> - *¿Por qué en ingeniería real se usa Runge-Kutta (RK4) o `scipy.integrate.solve_ivp` en lugar de Euler básico?* Porque Euler acumula error proporcional a \(\Delta t\) en simulaciones largas, mientras RK4 logra precisión de cuarto orden (\(\Delta t^4\)) evaluando pendientes intermedias con mínimo costo adicional.

#### Ejercicio verificable 3
Si una población o carga inicial \(y(0) = 80\) sigue la ecuación diferencial \(y'(t) = -0.5\,y(t)\), ¿cuál es su expresión analítica exacta \(y(t)\)?

**Respuesta esperada:** 80*exp(-0.5*t)|80 e^{-0.5t}
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la ruta completa de Cálculo verificando en papel y Python:
1. Calcula el gradiente \(\nabla f(x, y, z)\) de \(f(x, y, z) = x^2 y + y z^3\) y confirma con SymPy.
2. Ejecuta tu optimizador *Gradient Descent* en NumPy sobre \(g(x, y) = (x + 2)^2 + 2(y - 5)^2\) observando qué ocurre al subir el *learning rate* \(\eta\).
3. Resuelve con `sp.dsolve` la EDO de enfriamiento \(T'(t) = -0.2(T(t) - 20)\) con \(T(0) = 90\) y verifica hacia qué temperatura tiende cuando \(t \to \infty\).

> **Hacia dónde vamos:** ¡Ruta completada de cero a experto! Con *Optimizador Gradient Descent en NumPy, Jacobiano multivariable y modelo EDO verificado* cierras el proyecto integral **Laboratorio interactivo de cálculo y optimización** en `~/labs/calculo`, listo para demostrarlo con pruebas reproducibles y portafolio profesional.
