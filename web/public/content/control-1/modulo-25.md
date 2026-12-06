# Módulo 25: Controlabilidad, observabilidad y ubicación de polos

En el módulo 10 escribiste sistemas en espacio de estados y obtuviste \(G(s)\) desde las matrices. Aquí das el paso de análisis a diseño: compruebas si la entrada puede mover todos los estados (controlabilidad), si la salida deja ver todos los estados (observabilidad) y, cuando se puede, colocas los polos del lazo cerrado donde quieras con \(u = -Kx\). Es la unidad 6 del programa de Control I.

**Al terminar podrás:**

- Construir las matrices de controlabilidad y de observabilidad y decidir con su rango.
- Relacionar la pérdida de controlabilidad u observabilidad con una cancelación polo-cero.
- Calcular la ganancia \(K\) por igualación de coeficientes y por Ackermann, y la ganancia de referencia \(\bar N\).

## Aprende construyendo

### Tema 1: Controlabilidad · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Construir la matriz de controlabilidad \(\mathcal{C} = [B \;\; AB \;\; \dots \;\; A^{n-1}B]\) y decidir si un sistema de orden \(n\) es completamente controlable mediante su rango.
- Identificar modos no controlables en sistemas diagonales y explicar su relación directa con una cancelación polo-cero en \(G(s)\).
- Verificar la controlabilidad numéricamente en Python con `ct.ctrb` y `np.linalg.matrix_rank`.

**Problema real:** Antes de gastar semanas sintonizando un controlador para un satélite con ruedas de reacción o un puente grúa con carga suspendida, el ingeniero debe comprobar si los actuadores disponibles realmente pueden excitar todos los modos dinámicos internos. Si un modo inestable es no controlable, ningún algoritmo de control podrá estabilizar el sistema sin añadir o reubicar actuadores.

**Modelo mental:** Un sistema es completamente controlable si la entrada \(u(t)\) puede llevar el vector de estados \(x\) desde cualquier punto inicial a cualquier objetivo en tiempo finito; ocurre si y solo si la matriz \(\mathcal{C} = [B \;\; AB \;\; \dots \;\; A^{n-1}B]\) tiene rango pleno \(n\). Piensa en \(B\) como la dirección en que empuja el actuador y en \(AB, A^2B, \dots\) como las nuevas direcciones que la propia dinámica del sistema va girando; si todas esas direcciones abarcan el espacio completo \(\mathbb{R}^n\), puedes conducir el estado a donde quieras.

#### CÓMO FUNCIONA
Por el teorema de Cayley-Hamilton, cualquier potencia \(A^k\) con \(k \ge n\) es combinación lineal de \(I, A, \dots, A^{n-1}\), por lo que el subespacio alcanzable queda completamente generado por las columnas de \(\mathcal{C} = [B \;\; AB \;\; \dots \;\; A^{n-1}B]\). Cuando \(\text{rango}(\mathcal{C}) < n\), existe al menos un modo propio que no recibe energía de \(u(t)\): en la función de transferencia \(G(s) = C(sI - A)^{-1}B\), ese modo desaparece por una cancelación exacta polo-cero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# controlabilidad.py
import numpy as np
import control as ct

A = np.array([[0, 1], [-2, -3]])
B = np.array([[0], [1]])
Wc = ct.ctrb(A, B)
print("C =", Wc.tolist())
print("rango =", np.linalg.matrix_rank(Wc), "de", A.shape[0])
print("det =", round(np.linalg.det(Wc), 3))
```

```python
A2 = np.diag([-1, -2])
B2 = np.array([[1], [0]])
Wc2 = ct.ctrb(A2, B2)
print("C2 =", Wc2.tolist(), "rango =", np.linalg.matrix_rank(Wc2))
```

```python
# G(s) = (s+1)/((s+1)(s+2)) en forma canónica observable
Ao = A.T
Bo = np.array([[1], [1]])
Co = np.array([[0, 1]])
print("rango C =", np.linalg.matrix_rank(ct.ctrb(Ao, Bo)))
print(ct.ss2tf(ct.ss(Ao, Bo, Co, 0)))
```

> **Trampa común:** Usar `np.linalg.det(Wc) != 0` como única prueba de controlabilidad en sistemas de orden alto (\(n \ge 4\)) o mal escalados. El determinante puede ser muy pequeño (\(\sim 10^{-12}\)) o sufrir errores de redondeo; en práctica numérica conviene revisar los valores singulares (`np.linalg.svd(Wc)`) y el número de condición, y recordar que si hay múltiples entradas (\(m > 1\)), \(\mathcal{C}\) no es cuadrada y no tiene determinante.

#### Ejercicio verificable 1
Dado el sistema \(\dot{x} = \begin{bmatrix} -1 & 0 \\ 0 & -4 \end{bmatrix} x + \begin{bmatrix} 1 \\ b \end{bmatrix} u\), construye la matriz de controlabilidad \(\mathcal{C}\), calcula su determinante en función de \(b\) e indica para qué valor de \(b\) se pierde la controlabilidad.

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(AB = \begin{bmatrix} -1 & 0 \\ 0 & -4 \end{bmatrix} \begin{bmatrix} 1 \\ b \end{bmatrix} = \begin{bmatrix} -1 \\ -4b \end{bmatrix}\).
2. Formamos \(\mathcal{C} = [B \;\; AB] = \begin{bmatrix} 1 & -1 \\ b & -4b \end{bmatrix}\).
3. El determinante es \(\det(\mathcal{C}) = 1(-4b) - (-1)(b) = -3b\).
4. El rango cae por debajo de \(2\) si y solo si \(-3b = 0 \implies b = 0\) (en ese caso la entrada no actúa sobre \(x_2\)).

**Respuesta esperada:** \(\mathcal{C} = \begin{bmatrix} 1 & -1 \\ b & -4b \end{bmatrix}\), \(\det(\mathcal{C}) = -3b\); se pierde la controlabilidad únicamente cuando \(b = 0\).

</details>

</details>

### Tema 2: Observabilidad · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Construir la matriz de observabilidad \(\mathcal{O} = \begin{bmatrix} C \\ CA \\ \vdots \\ CA^{n-1} \end{bmatrix}\) y determinar su rango para evaluar si el estado interno es reconstruible desde \(y(t)\).
- Aplicar el principio de dualidad entre el par \((A, C)\) y el par controlable \((A^T, C^T)\).
- Relacionar la falta de observabilidad con una cancelación polo-cero en la salida del sistema.

**Problema real:** En un motor síncrono de imanes permanentes o en un reactor químico, medir todas las variables internas (flujo magnético, concentraciones intermedias, velocidad angular) resulta caro o físicamente imposible. La observabilidad indica si un único sensor de salida \(y(t)\) contiene suficiente información dinámica para reconstruir el estado completo mediante un observador de software.

**Modelo mental:** Un sistema es observable cuando midiendo únicamente la salida \(y(t)\) puedes reconstruir todo el estado interno \(x(t)\), verificado cuando la matriz \(\mathcal{O}\) tiene rango \(n\) (dual de la controlabilidad cambiando \((A, B)\) por \((A^T, C^T)\)). Físicamente, si conoces \(y(t) = Cx(t)\) y sus derivadas sucesivas \(\dot{y} = CAx, \ddot{y} = CA^2x, \dots\) (sin entrada), resuelves un sistema lineal para despejar \(x(0)\); ese sistema tiene solución única si y solo si las filas de \(\mathcal{O}\) son linealmente independientes.

#### CÓMO FUNCIONA
La dualidad establece que \((A, C)\) es observable si y solo si \((A^T, C^T)\) es controlable, ya que \(\mathcal{O}(A, C)^T = [C^T \;\; A^T C^T \;\; \dots \;\; (A^T)^{n-1} C^T] = \mathcal{C}(A^T, C^T)\). Esta equivalencia no es solo una curiosidad algebraica: permite reutilizar exactamente las mismas rutinas de diseño de ubicación de polos (`ct.place`, `ct.acker`) para diseñar ganancias de observadores en el módulo siguiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# observabilidad.py
import numpy as np
import control as ct

A = np.array([[0, 1], [-2, -3]])
C = np.array([[1, 0]])
Wo = ct.obsv(A, C)
print("O =", Wo.tolist(), "rango =", np.linalg.matrix_rank(Wo))
```

```python
A2 = np.diag([-1, -2])
C2 = np.array([[0, 1]])
print("O2 =", ct.obsv(A2, C2).tolist(), "rango =", np.linalg.matrix_rank(ct.obsv(A2, C2)))
```

```python
B = np.array([[0], [1]])
Cz = np.array([[1, 1]])                  # numerador s + 1
print("rango O =", np.linalg.matrix_rank(ct.obsv(A, Cz)))
print("rango C de la dual =", np.linalg.matrix_rank(ct.ctrb(A.T, Cz.T)))
```

> **Trampa común:** Confundir «no observable» con «inestable». Un modo no observable puede ser perfectamente estable (como el polo en \(s = -1\) del tercer bloque), pero si el modo no observable fuera inestable, el controlador no lo vería en la salida \(y(t)\) y el estado divergiría silenciosamente hasta dañar la planta.

#### Ejercicio verificable 2
Para un doble integrador \(\dot{x} = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix} x + \begin{bmatrix} 0 \\ 1 \end{bmatrix} u\), comprueba la observabilidad en dos escenarios: (a) sensor de posición \(C_1 = \begin{bmatrix} 1 & 0 \end{bmatrix}\) y (b) sensor de velocidad \(C_2 = \begin{bmatrix} 0 & 1 \end{bmatrix}\). Explica físicamente la diferencia.

<details>
<summary>Ver solución comentada</summary>

1. Escenario (a): \(C_1 A = \begin{bmatrix} 0 & 1 \end{bmatrix}\), luego \(\mathcal{O}_1 = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}\), \(\text{rango}(\mathcal{O}_1) = 2\) (observable). Derivando la posición se conoce la velocidad.
2. Escenario (b): \(C_2 A = \begin{bmatrix} 0 & 0 \end{bmatrix}\), luego \(\mathcal{O}_2 = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}\), \(\text{rango}(\mathcal{O}_2) = 1 < 2\) (no observable). Integrando la velocidad se conoce el desplazamiento relativo, pero jamás la posición inicial \(x_1(0)\) sin una referencia absoluta.

**Respuesta esperada:** Con \(C_1\) el rango es \(2\) (observable); con \(C_2\) el rango es \(1\) (no observable, porque la posición inicial no se refleja en la velocidad).

</details>

</details>

### Tema 3: Ubicación de polos por realimentación de estados · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el vector de ganancias \(K\) de la ley \(u = -Kx + \bar{N}r\) para asignar arbitrariamente los polos de \(A - BK\) mediante igualación de coeficientes y la fórmula de Ackermann.
- Calcular la preganancia de referencia \(\bar{N} = -\bigl(C(A - BK)^{-1}B\bigr)^{-1}\) para lograr error estacionario nulo al escalón.
- Verificar los polos asignados y la respuesta transitoria (\(M_p\), \(t_s\)) usando SymPy y `python-control`.

**Problema real:** Un controlador PID clásico en un sistema de orden \(n \ge 3\) no tiene suficientes grados de libertad para ubicar todos los polos del lazo cerrado de forma independiente. Cuando dispones de la medición (o estimación) del vector de estados, la realimentación \(u = -Kx\) otorga exactamente \(n\) parámetros independientes para moldear la dinámica completa según especificaciones de \(M_p\) y \(t_s\).

**Modelo mental:** Si la planta es controlable, aplicar la ley lineal \(u = -Kx + \bar{N}r\) transforma la matriz de dinámica a \((A - BK)\), permitiéndote mover libremente los polos de lazo cerrado mediante igualación polinomial o fórmula de Ackermann y ajustar \(\bar{N}\) para ganancia unitaria en continua. Al realimentar todo el estado, no añades ceros nuevos ni dinámicas parásitas: simplemente reescribes los coeficientes del polinomio característico de la planta.

#### CÓMO FUNCIONA
Dado el polinomio deseado \(\phi(s) = s^n + \alpha_1 s^{n-1} + \dots + \alpha_n\) (por ejemplo \(s^2 + 6s + 25\) para polos en \(-3 \pm j4\)), el método directo expande \(\det(sI - A + BK)\) e iguala potencia a potencia con \(\phi(s)\). Como alternativa sistemática válida para cualquier representación controlable de una entrada, la fórmula de Ackermann obtiene \(K = \begin{bmatrix} 0 & \cdots & 0 & 1 \end{bmatrix} \mathcal{C}^{-1} \phi(A)\). Finalmente, como \(u = -Kx + r\) no incluye integrador, la ganancia DC cambia a \(-C(A-BK)^{-1}B\); escalar la referencia por \(\bar{N} = -1 / (C(A-BK)^{-1}B)\) restituye ganancia estática unitaria.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
# ubicacion.py
import numpy as np
import sympy as sp

s, k1, k2 = sp.symbols("s k1 k2")
A = sp.Matrix([[0, 1], [-2, -3]])
B = sp.Matrix([0, 1])
K = sp.Matrix([[k1, k2]])
caracteristico = sp.expand((s * sp.eye(2) - (A - B * K)).det())
print("det(sI - A + BK) =", caracteristico)
deseado = sp.expand(s**2 + 6 * s + 25)
solucion = sp.solve(sp.Poly(caracteristico - deseado, s).all_coeffs(), [k1, k2])
print("K =", solucion)
```

```python
import control as ct

An = np.array([[0.0, 1], [-2, -3]])
Bn = np.array([[0.0], [1]])
phi = An @ An + 6 * An + 25 * np.eye(2)
K_ack = np.array([[0, 1]]) @ np.linalg.inv(ct.ctrb(An, Bn)) @ phi
print("Ackermann a mano:", K_ack.round(6).tolist())
print("ct.place:", ct.place(An, Bn, [-3 + 4j, -3 - 4j]).round(6).tolist())
print("polos:", np.linalg.eigvals(An - Bn @ K_ack))
```

```python
Cn = np.array([[1.0, 0]])
Acl = An - Bn @ K_ack
N_bar = -1 / (Cn @ np.linalg.inv(Acl) @ Bn)
T = ct.ss(Acl, Bn * N_bar, Cn, 0)
info = ct.step_info(T)
print("N_bar =", N_bar.round(6).tolist())
print("ganancia estatica =", round(float(ct.dcgain(T)), 6))
print("Mp =", round(info["Overshoot"], 2), "% ts =", round(info["SettlingTime"], 2), "s")
```

**Trampa común:** Invertir el signo de la realimentación y simular \(A + BK\) en lugar de \(A - BK\) cuando se usa \(u = -Kx\). Ese error desplaza los polos hacia el semiplano derecho en vez de hacia los polos deseados.

#### Ejercicio verificable 3
Para la misma planta \(A = \begin{bmatrix} 0 & 1 \\ -2 & -3 \end{bmatrix}\), \(B = \begin{bmatrix} 0 \\ 1 \end{bmatrix}\), \(C = \begin{bmatrix} 1 & 0 \end{bmatrix}\), calcula analíticamente el vector de ganancias \(K = [k_1,\; k_2]\) y la preganancia \(\bar{N}\) que ubican los polos del lazo cerrado en \(s = -4 \pm j4\).

<details>
<summary>Ver solución comentada</summary>

1. Polinomio característico deseado: \(\phi(s) = (s + 4 - j4)(s + 4 + j4) = (s + 4)^2 + 16 = s^2 + 8s + 32\).
2. Matriz en lazo cerrado: \(A - BK = \begin{bmatrix} 0 & 1 \\ -(2 + k_1) & -(3 + k_2) \end{bmatrix}\), cuyo polinomio característico es \(s^2 + (3 + k_2)s + (2 + k_1)\).
3. Igualando coeficientes: \(3 + k_2 = 8 \implies k_2 = 5\); \(2 + k_1 = 32 \implies k_1 = 30\). Así, \(K = [30,\; 5]\).
4. En estado estacionario, \(0 = A_{cl} x_{ss} + B \bar{N} r \implies -(32)x_{1,ss} + \bar{N}r = 0\), de modo que \(y_{ss}/r = \bar{N}/32 = 1 \implies \bar{N} = 32\).

**Respuesta esperada:** \(K = [30,\; 5]\) y \(\bar{N} = 32\).

</details>

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Controlabilidad, observabilidad y ubicación de polos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Controlabilidad, observabilidad y ubicación de polos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Controlabilidad, observabilidad y ubicación de polos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
