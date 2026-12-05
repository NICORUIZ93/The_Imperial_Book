# Módulo 26: Observadores de estado

En el módulo 25 ubicaste los polos con \(u = -Kx\), suponiendo que mides todo el estado. En la práctica solo mides \(y\). Un observador reconstruye \(\hat x\) a partir de \(y\) y \(u\), y el controlador usa \(u = -K\hat x\). Cierra la unidad 6 del programa de Control I.

**Al terminar podrás:**

- Diseñar la ganancia \(L\) de un observador de orden completo por coeficientes y por dualidad.
- Simular la convergencia del observador y elegir su velocidad sabiendo qué cuesta.
- Unir controlador y observador, comprobar el principio de separación y obtener el compensador equivalente \(C(s)\).

**Prerrequisitos:** módulo 25. **Lee en la bibliografía:** Ogata, cap. 10; Nise, cap. 12; Dorf y Bishop, cap. 11; Golnaraghi y Kuo, cap. 8.

**Laboratorio.** Trabajas en `academia-labs/control-1` con `python-control` (verificado con `control 0.10.2`). Sigues con la planta del módulo 25:

\[A = \begin{bmatrix} 0 & 1 \\ -2 & -3 \end{bmatrix}, \quad B = \begin{bmatrix} 0 \\ 1 \end{bmatrix}, \quad C = \begin{bmatrix} 1 & 0 \end{bmatrix}, \quad K = \begin{bmatrix} 23 & 3 \end{bmatrix}\]

> **De dónde venimos:** En el [Módulo 25: Controlabilidad y polos](/curso/control-1/25) cerraste *Controlador u = N̄r − Kx diseñado y verificado por simulación*. Ahora abres `~/labs/control-1/m26` dentro del proyecto **Control del nivel de un tanque** para dar el siguiente paso lógico: **Observadores de estado**.

## Aprende construyendo

### Tema 1: El observador de orden completo · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Escribir la ecuación del observador de Luenberger \(\dot{\hat{x}} = A\hat{x} + Bu + L(y - C\hat{x})\) y deducir la dinámica del error de estimación \(\dot{e} = (A - LC)e\).
- Calcular el vector de ganancia \(L\) por igualación de coeficientes de \(\det(sI - A + LC)\) y por dualidad con `ct.acker(A.T, C.T, polos)` o `ct.place`.
- Explicar por qué una copia en lazo abierto de la planta (\(L = 0\)) no sirve para estimar estados cuando existe incertidumbre inicial o planta inestable.

> **Problema real:** En un brazo robótico con un solo encoder de posición por articulación, calcular la velocidad derivando numéricamente la posición amplifica el ruido de cuantización. Un observador de orden completo (Luenberger) estima tanto la posición filtrada como la velocidad usando el modelo dinámico del motor corregido continuamente con el error de medición \(y - \hat{y}\).

> **Modelo mental:** Un observador es un «gemelo digital» de la planta corriendo en tiempo real dentro del microcontrolador, pero con un timón de corrección \(L(y - C\hat{x})\). Si solo simulas la copia de la planta sin corrección (\(L = 0\)), el error inicial \(e = x - \hat{x}\) evoluciona a la velocidad propia de \(A\) (y diverge si la planta es inestable). Al inyectar el residuo \(y - C\hat{x}\) multiplicado por \(L\), cambias la dinámica del error a \(\dot{e} = (A - LC)e\), cuyos polos puedes colocar en cualquier lugar del semiplano izquierdo siempre que \((A, C)\) sea observable.

#### CÓMO FUNCIONA
Restando la ecuación del observador \(\dot{\hat{x}} = A\hat{x} + Bu + L(y - C\hat{x})\) de la ecuación de la planta \(\dot{x} = Ax + Bu\) con \(y = Cx\), los términos \(Bu\) se cancelan exactamente y queda \(\dot{e} = (A - LC)e\). Como los autovalores de \(A - LC\) coinciden con los de \((A - LC)^T = A^T - C^T L^T\), hallar \(L\) equivale exactamente a un problema de ubicación de polos de realimentación de estados para el sistema dual \((A^T, C^T)\), tomando después \(L = K_{\text{dual}}^T\).

#### Glosario del tema
- **Observador de Luenberger (orden completo)**
  - **Definición técnica:** Sistema dinámico auxiliar de orden \(n\) descrito por \(\dot{\hat{x}} = (A - LC)\hat{x} + Bu + Ly\) que estima el vector completo de estados \(x(t)\) a partir de las señales medibles \(u(t)\) e \(y(t)\).
  - **En palabras sencillas:** Un simulador interno que corre en paralelo a la planta real y se corrige a cada instante comparando su salida predicha \(\hat{y}\) con la medida del sensor \(y\).
  - **Ejemplo:** Para la planta del módulo con polos del observador en \(-10, -10\), la ganancia es \(L = [17,\; 47]^T\), llevando el error inicial a casi cero en menos de \(1\text{ s}\).
  - **Error típico:** Omitir el término \(Bu\) dentro del observador; sin conocer la entrada aplicada a la planta, el observador persigue una señal fantasma y acumula sesgo permanente.
- **Innovación o residuo de salida (\(y - C\hat{x}\))**
  - **Definición técnica:** Diferencia instantánea entre la salida real medida \(y(t)\) y la salida estimada por el observador \(\hat{y}(t) = C\hat{x}(t)\), igual a \(Ce(t)\).
  - **En palabras sencillas:** La «sorpresa» que mide cuánto se equivocó el modelo del observador en ese instante y que guía la corrección hacia el estado verdadero.
  - **Ejemplo:** Cuando \(\hat{x}\) alcanza a \(x\), el residuo \(y - C\hat{x}\) se anula y el observador continúa siguiendo a la planta impulsado por \(A\hat{x} + Bu\).
  - **Error típico:** Escribir la corrección con signo invertido \(-L(y - C\hat{x})\), lo que genera \(\dot{e} = (A + LC)e\) e inestabiliza la estimación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m26` · Archivo/entorno `observador.py` · Estado previo: arrancas limpio en `~/labs/control-1/m26` tras completar la preparación inicial del capítulo · Ejecución: `python3 observador.py`.

```python
# observador.py
import numpy as np
import control as ct

A = np.array([[0.0, 1], [-2, -3]])
B = np.array([[0.0], [1]])
C = np.array([[1.0, 0]])
t = np.linspace(0, 3, 3001)

# copia sin corrección: el error evoluciona con e' = A e, desde e(0) = [1, 0]
copia = ct.initial_response(ct.ss(A, B, np.eye(2), 0), T=t, X0=[1, 0])
for tt in (1, 2, 3):
    print(f"copia t={tt}: |e| =", round(float(np.linalg.norm(copia.states[:, tt * 1000])), 3))
```

```python
# observador_l.py
import sympy as sp

s, l1, l2 = sp.symbols("s l1 l2")
A = sp.Matrix([[0, 1], [-2, -3]])
C = sp.Matrix([[1, 0]])
L = sp.Matrix([l1, l2])
caracteristico = sp.expand((s * sp.eye(2) - (A - L * C)).det())
print("det(sI - A + LC) =", sp.collect(caracteristico, s))
deseado = sp.expand((s + 10) ** 2)
print("L =", sp.solve(sp.Poly(caracteristico - deseado, s).all_coeffs(), [l1, l2]))
```

```python
L = np.reshape(ct.acker(A.T, C.T, [-10, -10]), (2, 1))
print("L =", L.ravel().tolist())
print("polos del error:", np.linalg.eigvals(A - L @ C).real.round(6).tolist())
print("L con place en -10 y -12:", ct.place(A.T, C.T, [-10, -12]).T.ravel().round(6).tolist())
```

> **Trampa común:** Intentar usar `ct.place(A.T, C.T, [-10, -10])` con polos repetidos en un sistema de una sola salida (SISO). `ct.place` rechaza polos con multiplicidad mayor que el número de salidas; para polos repetidos en SISO se usa `ct.acker(A.T, C.T, [-10, -10])` o se separan ligeramente (por ejemplo `[-10, -10.1]`).

#### Ejercicio verificable 1
Para la planta \(A = \begin{bmatrix} 0 & 1 \\ -2 & -3 \end{bmatrix}\) y \(C = \begin{bmatrix} 1 & 0 \end{bmatrix}\), calcula analíticamente el vector de ganancia \(L = \begin{bmatrix} l_1 \\ l_2 \end{bmatrix}\) que coloca los polos del error de estimación en \(s = -6\) y \(s = -8\).

<details>
<summary>Ver solución comentada</summary>

1. Polinomio característico deseado del observador: \(\phi_o(s) = (s + 6)(s + 8) = s^2 + 14s + 48\).
2. Matriz del error: \(A - LC = \begin{bmatrix} -l_1 & 1 \\ -2 - l_2 & -3 \end{bmatrix}\).
3. Calculamos \(\det(sI - A + LC) = \det\begin{bmatrix} s + l_1 & -1 \\ 2 + l_2 & s + 3 \end{bmatrix} = (s + l_1)(s + 3) + (2 + l_2) = s^2 + (l_1 + 3)s + (3l_1 + l_2 + 2)\).
4. Igualando coeficientes: \(l_1 + 3 = 14 \implies l_1 = 11\); \(3(11) + l_2 + 2 = 48 \implies 35 + l_2 = 48 \implies l_2 = 13\).

**Respuesta esperada:** \(L = \begin{bmatrix} 11 \\ 13 \end{bmatrix}\).

</details>

</details>

### Tema 2: Elige la velocidad del observador · Avanzado · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar la regla práctica de ubicar los polos del observador entre \(2\) y \(5\) veces más rápidos que los polos dominantes del controlador.
- Cuantificar el compromiso fundamental entre velocidad de convergencia del error inicial y amplificación del ruido de medición \(v(t)\) hacia \(\hat{x}\).
- Contrastar la ganancia en alta frecuencia de un observador de estado frente a un derivador puro \(G_d(s) = s\).

> **Problema real:** Si un ingeniero diseña un observador «ultra rápido» con polos en \(-100\) para que el error inicial desaparezca en milisegundos, las ganancias \(L\) se disparan a miles y cada milivoltio de ruido electrónico del sensor se multiplica hasta saturar el actuador y calentar el motor. Elegir la velocidad del observador es un compromiso cuantitativo entre rapidez y ruido.

> **Modelo mental:** El observador es un filtro pasa-bajos inteligente que fusiona el modelo (confiable en alta frecuencia) con el sensor (confiable en baja frecuencia). Mover los polos del observador muy lejos hacia la izquierda sube \(L\), lo que equivale a decirle al estimador «cree ciegamente al sensor, incluso en frecuencias altas»: el error inicial muere rápido, pero el ruido del sensor entra de lleno en \(\hat{x}\). Al contrario, polos demasiado lentos filtran muy bien el ruido pero dejan al controlador ciego durante el transitorio.

#### CÓMO FUNCIONA
Cuando la salida medida incluye ruido \(y_m = Cx + v\), la ecuación del error pasa a ser \(\dot{e} = (A - LC)e - Lv\). La función de transferencia del ruido \(v\) al error \(e\) es \(-(sI - A + LC)^{-1}L\), cuya ganancia en alta frecuencia cae como \(1/\omega\) (a diferencia de un derivador puro cuya ganancia crece linealmente como \(\omega\)), pero es directamente proporcional a las entradas de \(L\). Por eso, en el ejemplo del módulo, pasar los polos del observador de \(-1\) a \(-10\) reduce \(|e(1\text{ s})|\) de \(1.839\) a \(0.002\), a costa de incrementar notablemente la transmisión del ruido en \(\omega = 100\text{ rad/s}\).

![Estado x1 y su estimación con un observador rápido y uno lento](content/figures/control-1/observador-error.svg)

#### Glosario del tema
- **Compromiso convergencia-ruido (observer bandwidth tradeoff)**
  - **Definición técnica:** Relación inversa entre la tasa de decaimiento del error de estimación (determinada por \(|\text{Re}(\lambda_i(A-LC))|\)) y la atenuación del ruido de sensor \(v(t)\) en la transferencia \(-(sI - A + LC)^{-1}L\).
  - **En palabras sencillas:** Cuanto más rápido obligas al observador a alcanzar el estado real, más nervioso se vuelve ante el ruido del sensor.
  - **Ejemplo:** Con polos en \(-10, -10\), \(L = [17,\; 47]^T\) converge en \(< 1\text{ s}\) pero deja pasar mucha más energía de ruido a \(\omega = 100\text{ rad/s}\) que el observador lento con polos en \(-1, -1\).
  - **Error típico:** Colocar los polos del observador \(20\) o \(50\) veces más rápidos que el controlador «para estar seguros», convirtiendo el estimador en un amplificador de ruido.
- **Derivador puro vs. observador de estado**
  - **Definición técnica:** Mientras un derivador ideal \(H(s) = s\) tiene ganancia no acotada \(|H(j\omega)| = \omega \to \infty\), un observador de Luenberger es estrictamente propio, de modo que su ganancia de ruido tiende a \(0\) cuando \(\omega \to \infty\).
  - **En palabras sencillas:** El observador estima la velocidad con mucho menos ruido que restar muestras consecutivas porque apoya su cálculo en la inercia física del modelo.
  - **Ejemplo:** A \(\omega = 100\text{ rad/s}\), el derivador amplifica el ruido por \(100\), mientras que el observador rápido del código lo atenúa por debajo de \(0.5\).
  - **Error típico:** Reemplazar un observador por una derivada numérica `(y[k] - y[k-1]) / dt` en un lazo real con ruido de ADC.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m26` · Archivo/entorno `convergencia.py` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/control-1/m26` · Ejecución: `python3 convergencia.py`.

```python
# convergencia.py
import numpy as np
import control as ct

A = np.array([[0.0, 1], [-2, -3]])
C = np.array([[1.0, 0]])
t = np.linspace(0, 2, 2001)

def error_estimacion(polos):
    L = np.reshape(ct.acker(A.T, C.T, polos), (2, 1))
    # estados [x; x_hat] sin entrada: x' = A x, x_hat' = L C x + (A - L C) x_hat
    A_aug = np.block([[A, np.zeros((2, 2))], [L @ C, A - L @ C]])
    r = ct.initial_response(ct.ss(A_aug, np.zeros((4, 1)), np.eye(4), 0), T=t, X0=[1, 0, 0, 0])
    e = r.states[0:2] - r.states[2:4]
    return L, np.linalg.norm(e, axis=0)

for nombre, polos in (("rapido", [-10, -10]), ("lento", [-1, -1])):
    L, norma = error_estimacion(polos)
    print(nombre, "L =", L.ravel().tolist(), "|e| en t=0.5:", round(float(norma[500]), 3), "en t=1:", round(float(norma[1000]), 3))
```

```text
rapido L = [17.0, 47.0] |e| en t=0.5: 0.166 en t=1: 0.002
lento L = [-1.0, 2.0] |e| en t=0.5: 1.716 en t=1: 1.839
```

```python
for nombre, polos in (("rapido", [-10, -10]), ("lento", [-1, -1])):
    L, _ = error_estimacion(polos)
    ruido_a_error = ct.ss(A - L @ C, -L, np.array([[1.0, 0]]), 0)
    print(nombre, "ganancia del ruido en w=100:", round(abs(ruido_a_error(100j)), 4))
```

```python
derivador = ct.tf([1, 0], [1])
L, _ = error_estimacion([-10, -10])
ruido_a_x2 = ct.ss(A - L @ C, -L, np.array([[0.0, 1]]), 0)
print("derivador en w=100:", abs(derivador(100j)))
print("observador (estado x2) en w=100:", round(abs(ruido_a_x2(100j)), 3))
```

> **Trampa común:** Elegir polos del observador igual de lentos o más lentos que los polos del controlador (por ejemplo \(-1\) cuando el controlador está en \(-3 \pm j4\)). Aunque la estabilidad asintótica sigue garantizada, la respuesta ante errores iniciales o perturbaciones queda dominada por el polo lento del observador, arruinando el tiempo de asentamiento diseñado.

#### Ejercicio verificable 2
Si el controlador de realimentación de estados tiene polos dominantes en \(s = -3 \pm j4\), ¿en qué rango de partes reales conviene ubicar los polos de un observador de Luenberger? Justifica cuantitativamente qué pasa si los colocas en \(-1\) o en \(-100\).

<details>
<summary>Ver solución comentada</summary>

1. La parte real de los polos dominantes del controlador es \(\sigma_c = -3\). Siguiendo la regla práctica de \(2\) a \(5\) veces más rápidos, los polos del observador deben ubicarse con parte real entre \(-6\) y \(-15\) (por ejemplo \(-10, -10\)).
2. Si se ubican en \(-1\) (más lentos que \(-3\)), el error de estimación tarda \(\approx 4/1 = 4\text{ s}\) en extinguirse, mucho más que el tiempo de asentamiento del controlador (\(\approx 1.3\text{ s}\)), degradando el transitorio.
3. Si se ubican en \(-100\) (\(> 33\) veces más rápidos), la matriz \(L\) crece del orden de \(10^4\) y amplifica drásticamente el ruido de medición de alta frecuencia hacia el actuador.

**Respuesta esperada:** Rango recomendado entre \(-6\) y \(-15\); en \(-1\) el observador domina y ralentiza el transitorio, mientras que en \(-100\) amplifica excesivamente el ruido del sensor.

</details>

</details>

### Tema 3: Controlador con observador · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Demostrar y verificar numéricamente el principio de separación: los \(2n\) polos del sistema acoplado son la unión exacta de los autovalores de \(A - BK\) y de \(A - LC\).
- Obtener la función de transferencia del compensador dinámico equivalente \(C(s) = K(sI - A + BK + LC)^{-1}L\) y evaluar sus márgenes de estabilidad en Bode.
- Analizar cómo los errores de modelado (incertidumbre en \(A\)) rompen la separación perfecta y afectan tanto los polos como la ganancia estática con \(\bar{N}\).

> **Problema real:** Un controlador diseñado con realimentación de estados completa (\(u = -Kx\)) tiene garantías teóricas excelentes de robustez (como \(MG \ge 2\) y \(MF \ge 60^\circ\) en LQR), pero al sustituir \(x\) por \(\hat{x}\) mediante un observador esas garantías pueden desaparecer. Evaluar el compensador equivalente \(C(s)\) y simular desajustes paramétricos de la planta real es indispensable antes de desplegar en hardware.

> **Modelo mental:** En el papel, el principio de separación es una noticia fantástica: puedes diseñar \(K\) como si midieras todos los estados y \(L\) por aparte, y al conectarlos con \(u = -K\hat{x} + \bar{N}r\) ninguno perturba los polos del otro. Además, visto desde afuera (entre \(y\) y \(u\)), la pareja «observador + ganancia \(K\)» no es más que un compensador dinámico clásico \(C(s)\) de orden \(n\). Sin embargo, si el modelo \(A\) que pusiste dentro del observador difiere de la planta real \(A_{\text{real}}\), el bloque triangular de separación deja de ser cero y los polos se desplazan.

#### CÓMO FUNCIONA
Cambiando de coordenadas desde \([x;\; \hat{x}]\) a \([x;\; e]\) con \(e = x - \hat{x}\), el sistema en lazo cerrado adopta forma triangular por bloques:
\[\begin{bmatrix} \dot{x} \\ \dot{e} \end{bmatrix} = \begin{bmatrix} A - BK & BK \\ 0 & A - LC \end{bmatrix} \begin{bmatrix} x \\ e \end{bmatrix} + \begin{bmatrix} B\bar{N} \\ 0 \end{bmatrix} r\]
El bloque inferior izquierdo nulo demuestra que \(\det(sI - A_{\text{cl}}) = \det(sI - A + BK)\det(sI - A + LC)\), y que la entrada \(r\) no excita el error \(e\) (cuando \(e(0) = 0\), la respuesta al escalón es idéntica a la del estado medido). Además, con \(r = 0\), el bloque controlador-observador equivale a \(U(s) = -C(s)Y(s)\) con \(C(s) = K(sI - A + BK + LC)^{-1}L\), lo que permite aplicar todo el arsenal frecuencial (Bode, Nyquist, \(M_s\)) al lazo \(C(s)G(s)\).

#### Glosario del tema
- **Principio de separación**
  - **Definición técnica:** Propiedad de sistemas lineales invariantes en el tiempo por la cual los polos del lazo cerrado con realimentación de estado estimado son la unión disjunta de los autovalores de \(A - BK\) y \(A - LC\), permitiendo diseñar \(K\) y \(L\) de forma independiente.
  - **En palabras sencillas:** Puedes diseñar primero el controlador ideal y luego el observador por separado sin que se estropeen mutuamente los polos (siempre que tu modelo sea exacto).
  - **Ejemplo:** Con \(K = [23,\; 3]\) y \(L = [17,\; 47]^T\), el sistema de orden \(4\) tiene exactamente los polos \(-3 \pm j4\) y \(-10, -10\).
  - **Error típico:** Creer que el principio de separación también preserva los márgenes de ganancia y fase del controlador de estado completo; añadir un observador puede reducir severamente el margen de fase de \(C(s)G(s)\).
- **Compensador equivalente basado en observador (\(C(s)\))**
  - **Definición técnica:** Realización en espacio de estados \((A - BK - LC,\; L,\; K,\; 0)\) cuya función de transferencia \(C(s) = K(sI - A + BK + LC)^{-1}L\) describe la relación de realimentación desde la salida \(y\) hasta el control \(-u\).
  - **En palabras sencillas:** La «caja negra» en dominio de Laplace que equivale a meter juntos el observador y la ganancia \(K\) dentro del lazo clásico.
  - **Ejemplo:** `ct.tf(ct.ss(A - B @ K - L @ C, L, K, 0))` genera el compensador de segundo orden cuyo lazo \(C(s)G(s)\) permite calcular \(MG\) y \(MF\) con `ct.margin`.
  - **Error típico:** Asumir que \(C(s)\) siempre es estable en lazo abierto; un compensador basado en observador puede tener polos inestables (controlador fuerte) aunque el lazo cerrado sea estable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque** · Carpeta `~/labs/control-1/m26` · Archivo/entorno `separacion.py` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/control-1/m26` · Ejecución: `python3 separacion.py`.

```python
# separacion.py
import numpy as np
import control as ct

A = np.array([[0.0, 1], [-2, -3]])
B = np.array([[0.0], [1]])
C = np.array([[1.0, 0]])
K = np.array([[23.0, 3]])
L = np.array([[17.0], [47]])
N_bar = 25.0

# estados [x; x_hat], u = -K x_hat + N_bar r
A_cl = np.block([[A, -B @ K], [L @ C, A - B @ K - L @ C]])
B_cl = np.vstack([B * N_bar, B * N_bar])
C_cl = np.hstack([C, np.zeros((1, 2))])
polos = np.sort_complex(np.linalg.eigvals(A_cl))
print("partes reales:", (np.round(polos.real, 4) + 0.0).tolist())
print("partes imaginarias:", (np.round(polos.imag, 4) + 0.0).tolist())
T = ct.ss(A_cl, B_cl, C_cl, 0)
info = ct.step_info(T)
print("Mp =", round(info["Overshoot"], 1), "% ts =", round(info["SettlingTime"], 1), "s")
```

```python
compensador = ct.tf(ct.ss(A - B @ K - L @ C, L, K, 0))
print(compensador)
G = ct.tf(ct.ss(A, B, C, 0))
gm, pm, _, wc = ct.margin(compensador * G)
print("MF =", round(pm, 1), "MG =", round(20 * np.log10(gm), 1), "dB en wc =", round(wc, 2))
```

```python
A_real = np.array([[0.0, 1], [-2.5, -3]])  # rigidez 25 % mayor
A_cl_real = np.block([[A_real, -B @ K], [L @ C, A - B @ K - L @ C]])
T_real = ct.ss(A_cl_real, B_cl, C_cl, 0)
print("polos con error de modelo:", np.round(np.sort_complex(np.linalg.eigvals(A_cl_real)), 3).tolist())
print("ganancia estatica:", round(float(ct.dcgain(T_real)), 4))
```

> **Trampa común:** Validar únicamente la respuesta nominal con `X0 = 0` y asumir que el diseño es robusto. Con \(e(0) = 0\) y modelo exacto, los polos del observador quedan completamente ocultos (cancelados) en la transferencia \(Y(s)/R(s)\); las fragilidades solo aparecen cuando simulas errores iniciales \(e(0) \ne 0\), revisas los márgenes de \(C(s)G(s)\) o perturbas las matrices de la planta real (`A_real`).

#### Ejercicio verificable 3
Un sistema de orden \(n = 3\) se controla con realimentación de estados estimados usando un observador de orden completo. Si los autovalores de \(A - BK\) son \(\{-2 \pm j2,\; -8\}\) y los de \(A - LC\) son \(\{-10,\; -12,\; -15\}\), ¿cuál es el orden total del sistema en lazo cerrado, cuáles son sus polos nominales y de qué orden es el compensador equivalente \(C(s)\)?

<details>
<summary>Ver solución comentada</summary>

1. El vector de estado aumentado es \([x;\; \hat{x}]\) de dimensión \(2n = 6\), por lo que el sistema en lazo cerrado es de orden \(6\).
2. Por el principio de separación, los \(6\) polos nominales del lazo cerrado son exactamente \(\{-2 + j2,\; -2 - j2,\; -8,\; -10,\; -12,\; -15\}\).
3. El compensador equivalente \(C(s) = K(sI - A + BK + LC)^{-1}L\) tiene la dimensión del estado del observador \(\hat{x}\), es decir, orden \(n = 3\).

**Respuesta esperada:** Orden del lazo cerrado \(6\), polos nominales \(\{-2 \pm j2,\; -8,\; -10,\; -12,\; -15\}\), y compensador equivalente \(C(s)\) de orden \(3\).

</details>

</details>

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Controlador con observador y su compensador equivalente verificados* en `~/labs/control-1/m26`. En el [Módulo 27: Método algebraico](/curso/control-1/27) tomarás exactamente esta base para construir **Método algebraico de diseño**.
