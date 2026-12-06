# Módulo 11: Sistemas de primer orden y retardo

> El modelo dinámico más simple de la naturaleza: un tanque que se llena, un circuito RC o un horno que se calienta. Aprende a leer \(K\) y \(\tau\) de cualquier ecuación o gráfica experimental y a manejar sistemas con tiempo muerto \(e^{-Ts}\).

> **De dónde venimos:** En el [Módulo 10: Espacio de estados](/curso/control-1/10) cerraste *Práctica verificable de Espacio de estados*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Sistemas de primer orden y retardo**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Forma estándar de primer orden: K y τ · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- normalizar cualquier función de primer orden a la forma estándar \(G(s) = \frac{K}{\tau s + 1}\);
- interpretar físicamente la ganancia estática \(K\) y la constante de tiempo \(\tau\);
- predecir de inmediato qué tan rápido responde y dónde estabiliza el sistema.

**Conceptos clave:** `ganancia estática K`, `constante de tiempo τ`, `forma estándar`

> **Problema real:** Ves \(G(s) = \frac{10}{2s + 5}\) y alguien te pregunta «¿a cuánto llega con un escalón unitario y cuánto tarda en estabilizarse?». Responder \(10\) es un fallo típico porque el denominador no estaba normalizado a `+ 1`.

> **Modelo mental:** \(K\) dice **adónde llega** el horno por cada grado/voltio de entrada (altura final), y \(\tau\) dice **qué tan lento** es en llegar: a menor \(\tau\), más rápido reacciona.

#### Glosario del tema

**constante de tiempo (\(\tau\))**
- **Definición técnica:** Parámetro en segundos que acompaña a \(s\) en la forma normalizada \(G(s) = \frac{K}{\tau s + 1}\), inverso de la magnitud del polo (\(\tau = 1/|p|\)).
- **En palabras sencillas:** El reloj natural del sistema: en \(1\tau\) alcanza el 63.2% del cambio total, y en \(4\tau\) llega casi al final (~98.2%).
- **Dónde se rompe la comparación:** Solo puedes leer \(\tau\) como el coeficiente de \(s\) después de hacer que el término independiente del denominador valga exactamente `1`.
- **Ejemplo:** En \(G(s) = \frac{10}{2s + 5}\), divides todo por 5: \(\frac{2}{0.4s + 1} \implies K = 2, \tau = 0.4\text{ s}\).
- **Error típico:** Leer \(K = 10\) y \(\tau = 2\) sin dividir entre el término constante \(5\).

#### CÓMO FUNCIONA

\[G(s) = \frac{b}{as + c} = \frac{b/c}{(a/c)s + 1} \implies K = \frac{b}{c}, \quad \tau = \frac{a}{c}\]

> **Trampa común:** Verifica siempre primero que el término constante del denominador sea `+1` antes de extraer \(K\) y \(\tau\).

#### Checkpoint 1.1
Normaliza \(G(s) = \frac{12}{6s + 3}\) e indica \(K\) y \(\tau\).

Respuesta: Dividiendo entre 3 queda \(\frac{4}{2s + 1}\), luego \(K = 4\) y \(\tau = 2\text{ s}\).


[Simulador Interactivo de Control (Ogata): Plano s, 2.º Orden, PID y Lugar de las Raíces](/visuals/temas/ingenieria/control-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, Rational

s = symbols("s")
num, den = 5, 2 * s + 1
tau = den.coeff(s, 1)
K = Rational(num, den.coeff(s, 0))
print("K:", K)
print("tau:", tau)
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 1
Intermedio. Dada \(G(s) = \frac{12}{6s + 3}\), ¿cuánto vale su ganancia estática \(K\)?

<details>
<summary>Ver solución comentada</summary>

\(K = G(0) = \frac{12}{3} = 4\).

</details>

**Respuesta esperada:** 4

</details>

### Tema 2: Respuestas de primer orden al escalón, la rampa y el impulso · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- deducir la respuesta temporal al escalón \(y(t) = KA(1 - e^{-t/\tau})u(t)\);
- distinguir el comportamiento inicial (pendiente \(KA/\tau\) en \(t=0^+\)) del estacionario;
- analizar el error constante al seguir una entrada rampa \(r(t) = t\).

**Conceptos clave:** `escalón`, `impulso`, `rampa`, `tiempo de asentamiento`

#### CÓMO FUNCIONA

![Respuesta al escalón de un sistema de primer orden](content/figures/control-1/primer-orden-escalon.svg)

Para una entrada escalón de amplitud \(A\) (\(U(s) = A/s\)):
\[Y(s) = \frac{KA}{s(\tau s + 1)} \implies y(t) = KA\left(1 - e^{-t/\tau}\right)\]
- En \(t = \tau\): \(y(\tau) \approx 0.632\,KA\).
- En \(t = 4\tau\): \(y(4\tau) \approx 0.982\,KA\) (criterio de asentamiento del 2%).
- Un sistema de primer orden estable **nunca sobreoscila** (no tiene polos complejos).

> **Trampa común:** Confundir el tiempo de establecimiento del 2% (\(4\tau\)) con la constante de tiempo \(\tau\).

#### Checkpoint 2.1
Si un sistema de primer orden tiene \(\tau = 0.5\text{ s}\), ¿en qué tiempo \(t_s\) (criterio 2%) alcanza el 98.2% de su valor final?

Respuesta: \(t_s \approx 4\tau = 4 \times 0.5 = 2\text{ s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, Rational, inverse_laplace_transform

t, s = symbols("t s", positive=True)
K, tau = 3, Rational(1, 2)
Y = K / (s * (tau * s + 1))
print("y(t):", inverse_laplace_transform(Y, s, t))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 2
Intermedio. ¿Qué porcentaje aproximado del valor final alcanza la respuesta al escalón de un primer orden exactamente en \(t = \tau\)?

<details>
<summary>Ver solución comentada</summary>

\(1 - e^{-1} \approx 1 - 0.3679 = 0.6321\), es decir, **63.2%**.

</details>

**Respuesta esperada:** 63.2%

</details>

### Tema 3: Retardo o tiempo muerto · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- representar un retardo puro de \(T\) segundos en Laplace mediante \(e^{-Ts}\);
- trazar la salida retardada aplicando el desplazamiento temporal \(y_0(t - T) u(t - T)\);
- entender por qué el retardo empeora el margen de fase y dificulta el control real.

**Conceptos clave:** `tiempo muerto`, `retardo puro`, `e^(-Ts)`

> **Problema real:** Abres la llave de agua caliente de la ducha y durante 4 segundos sigue saliendo agua fría antes de cambiar de golpe, haciendo que te pases de rosca moviendo el grifo.

> **Modelo mental:** Un retardo puro \(e^{-Ts}\) es una cinta transportadora de \(T\) segundos: lo que entra hoy llega exactamente con la misma forma \(T\) segundos después, sin deformarse ni atenuarse, pero demasiado tarde para reaccionar rápido.

#### CÓMO FUNCIONA

Por la propiedad de traslación en el tiempo de Laplace:
\[\mathcal{L}\{f(t - T)u(t - T)\} = e^{-Ts}F(s)\]
Por lo tanto, si \(G(s) = \frac{K e^{-Ts}}{\tau s + 1}\), la salida al escalón es cero para \(t < T\), y para \(t \ge T\) sigue exactamente \(K(1 - e^{-(t-T)/\tau})\).

> **Trampa común:** Escribir \(y_0(t - T)\) sin el escalón \(u(t - T)\): para \(t < T\) la salida DEBE ser cero físico, no evaluada hacia atrás con valores negativos.

#### Checkpoint 3.1
Si un horno con \(K = 2, \tau = 4\text{ s}\) tiene un retardo de \(1.5\text{ s}\), ¿cuánto vale \(y(t)\) en \(t = 1.0\text{ s}\)?

Respuesta: \(y(1.0) = 0\), porque todavía no ha transcurrido el tiempo muerto \(T = 1.5\text{ s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import symbols, Rational, inverse_laplace_transform

t, s = symbols("t s", positive=True)
K, tau = 2, 4
Y0 = K / (s * (tau * s + 1))
y0 = inverse_laplace_transform(Y0, s, t)
print("y0(t):", y0)
print("y(t) con retardo 1.5 s:", y0.subs(t, t - Rational(3, 2)))
```

```bash
python3 verificacion.py
```

#### Ejercicio verificable 3
Intermedio. ¿Qué factor en el dominio \(s\) multiplica a \(G(s)\) para modelar un retardo de transporte puro de \(T\) segundos?

<details>
<summary>Ver solución comentada</summary>

\(e^{-Ts}\) (exponencial negativa en \(s\)) modela un desplazamiento exacto de \(T\) segundos sin cambiar la ganancia de magnitud.

</details>

**Respuesta esperada:** e^(-Ts)

</details>

### Tema 4: Identificación desde una gráfica · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- extraer \(K\) como \(y(\infty) / A\) desde un ensayo experimental al escalón;
- determinar \(\tau\) por el criterio del 63.2% o por pendiente inicial en el origen;
- detectar si hay un retardo \(T\) observando cuándo despega la curva respecto al instante del escalón.

**Conceptos clave:** `identificación experimental`, `curva de reacción`, `pendiente inicial`

#### CÓMO FUNCIONA

Ante un escalón de amplitud \(A\):
1. Mide el cambio total de salida \(\Delta y = y(\infty) - y(0)\); entonces \(K = \Delta y / A\).
2. Si la curva despega en \(t = T > 0\), anota el retardo \(T\).
3. Busca el tiempo transcurrido desde \(T\) hasta alcanzar el 63.2% de \(\Delta y\): ese intervalo es \(\tau\).

> **Trampa común:** Dividir \(y(\infty)\) sin considerar la amplitud \(A\) del escalón aplicado (si aplicaste \(A = 5\text{ V}\) y la salida subió \(10\text{ unidades}\), \(K = 10/5 = 2\), no \(10\)).

#### Checkpoint 4.1
Un escalón de amplitud \(A = 2\) produce \(y(\infty) = 12\) y alcanza \(7.58\) a los \(3\text{ s}\) sin retardo. ¿Cuáles son \(K\) y \(\tau\)?

Respuesta: \(K = 12/2 = 6\), y como \(7.58/12 \approx 0.632\), \(\tau \approx 3\text{ s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Código y verificación
```python
# verificacion.py
from sympy import log, Rational

y_inf, A, t_obs, y_obs = 10, 1, 4, Rational(632, 100)
K = y_inf / A
tau = -t_obs / log(1 - y_obs / y_inf)
print("K:", K)
print("tau:", float(tau))
```

```bash
python3 verificacion.py
```

#### Resumen
- Normaliza siempre a \(\frac{K}{\tau s + 1}\) para leer \(K\) y \(\tau\).
- El tiempo de establecimiento (2%) vale \(4\tau\) y el retardo \(e^{-Ts}\) desplaza la salida \(T\) segundos.
- Desde ensayo al escalón: \(K = \Delta y / A\) y \(\tau\) es el instante del 63.2%.

#### Ejercicio verificable 4
Intermedio. Si aplicas un escalón de amplitud \(A = 2\) y la salida estabiliza en \(y(\infty) = 10\) (partiendo de 0), ¿cuánto vale la ganancia estática \(K\)?

<details>
<summary>Ver solución comentada</summary>

\(K = \frac{\Delta y}{A} = \frac{10}{2} = 5\).

</details>

**Respuesta esperada:** 5

</details>

> **Hacia dónde vamos:** En el [Módulo 12: Segundo orden](/curso/control-1/12) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Sistemas de segundo orden**.
