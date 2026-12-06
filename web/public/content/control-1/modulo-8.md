# Módulo 8: Modelado de sistemas físicos

Sistemas mecánicos, motores, hornos y tanques se describen con las mismas ecuaciones que un circuito. Aprende a obtener su función de transferencia a partir de las leyes físicas.

**Al terminar podrás:**

- Modelar masa-resorte-amortiguador y sistemas rotacionales.
- Obtener la función de transferencia de un motor DC.
- Modelar sistemas térmicos e hidráulicos de primer orden.
- Usar las analogías entre dominios.

> **De dónde venimos:** En el [Módulo 7: Circuitos y op-amps](/curso/control-1/7) cerraste *Práctica verificable de Circuitos y op-amps*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Modelado de sistemas físicos**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Mecánico de traslación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Plantear la ecuación diferencial de un sistema masa-resorte-amortiguador aplicando la segunda ley de Newton (\(\sum F = m\ddot x\)).
- Obtener su función de transferencia \(G(s) = X(s)/F(s) = \frac{1}{ms^2 + bs + k}\) con condiciones iniciales nulas.
- Calcular la frecuencia natural \(\omega_n = \sqrt{k/m}\), el factor de amortiguamiento \(\zeta = \frac{b}{2\sqrt{km}}\) y el desplazamiento estacionario ante un escalón de fuerza.

> **Problema real:** La suspensión de un automóvil o una mesa antivibratoria de laboratorio debe absorber impactos del terreno sin rebotar indefinidamente. Modelar la masa, la rigidez del resorte y la fricción del amortiguador permite predecir las oscilaciones antes de fabricar el prototipo.

> **Modelo mental:** Toda masa \(m\) desplazándose linealmente obedece la segunda ley de Newton: la suma de fuerzas (aplicada, amortiguamiento \(b\dot x\) y resorte \(kx\)) iguala a \(m\ddot x\), produciendo exactamente la misma ecuación de segundo orden que un circuito RLC serie.

#### CÓMO FUNCIONA
Sobre una masa \(m\) que se desplaza una distancia \(x(t)\) bajo una fuerza externa \(f(t)\), las fuerzas restauradora y disipativa se oponen al movimiento:
\[
m\ddot x(t) + b\dot x(t) + kx(t) = f(t)
\]
Aplicando la transformada de Laplace con condiciones iniciales nulas:
\[
(ms^2 + bs + k)X(s) = F(s) \;\Longrightarrow\; G(s) = \frac{X(s)}{F(s)} = \frac{1}{ms^2 + bs + k}
\]
En estado estacionario (\(s \to 0\)), la masa queda quieta (\(\dot x = \ddot x = 0\)) y solo el resorte soporta la fuerza constante \(F_0\), por lo que \(x_{\infty} = F_0/k\).

#### Glosario del tema
- **Amortiguamiento viscoso (\(b\)):**
  - **Definición técnica:** Coeficiente de proporcionalidad entre la fuerza disipativa y la velocidad lineal (\(F_b = b\dot x\)), medido en \(\text{N}\cdot\text{s/m}\).
  - **En palabras sencillas:** El freno suave que absorbe energía mecánica y la convierte en calor para que el sistema deje de rebotar.
  - **Ejemplo:** Un pistón con aceite en el amortiguador de una suspensión con \(b = 4\ \text{N}\cdot\text{s/m}\).
  - **Error típico:** Confundir \(b\) con el factor de amortiguamiento adimensional \(\zeta\); en realidad \(\zeta = \frac{b}{2\sqrt{km}}\).
- **Constante elástica (\(k\)):**
  - **Definición técnica:** Rigidez del resorte que relaciona fuerza restauradora con desplazamiento (\(F_k = kx\)), medida en \(\text{N/m}\).
  - **En palabras sencillas:** Qué tan duro es el resorte para estirarse o comprimirse un metro.
  - **Ejemplo:** Con \(k = 20\ \text{N/m}\), una fuerza constante de \(10\ \text{N}\) produce un desplazamiento final de \(0.5\ \text{m}\).
  - **Error típico:** Olvidar que la ganancia estática de \(X(s)/F(s)\) es \(1/k\) y no \(1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, Rational, N

m, b, k = 1, 4, 20
wn = sqrt(Rational(k, m))
zeta = Rational(b, 1) / (2 * sqrt(k * m))
final = 10 * Rational(1, k)
print("wn:", N(wn, 3))
print("zeta:", N(zeta, 3))
print("final:", final)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Escribir los signos de las fuerzas del resorte y del amortiguador sumando en el mismo lado que \(f(t)\) sin respetar la dirección opuesta al desplazamiento. Si \(m\ddot x - b\dot x - kx = f(t)\), los polos pasan al semiplano derecho y el modelo resulta artificialmente inestable.

#### Ejercicio verificable 1
Un sistema masa-resorte-amortiguador tiene \(m = 2\ \text{kg}\), \(b = 6\ \text{N}\cdot\text{s/m}\) y \(k = 18\ \text{N/m}\). Escribe \(G(s) = X(s)/F(s)\), calcula \(\omega_n\) y \(\zeta\), y halla la posición final si se aplica un escalón de fuerza de \(9\ \text{N}\).

<details>
<summary>Ver solución comentada</summary>

1. La función de transferencia es:
\[
G(s) = \frac{1}{2s^2 + 6s + 18} = \frac{0.5}{s^2 + 3s + 9}
\]
2. Frecuencia natural y amortiguamiento:
\[
\omega_n = \sqrt{\frac{k}{m}} = \sqrt{\frac{18}{2}} = 3\ \text{rad/s}, \qquad \zeta = \frac{b}{2\sqrt{km}} = \frac{6}{2\sqrt{36}} = 0.5
\]
3. Posición final por el teorema del valor final:
\[
x_{\infty} = \frac{F_0}{k} = \frac{9}{18} = 0.5\ \text{m}
\]

</details>

**Respuesta esperada:** \(G(s) = \frac{1}{2s^2 + 6s + 18}\), \(\omega_n = 3\ \text{rad/s}\), \(\zeta = 0.5\), \(x_{\infty} = 0.5\ \text{m}\).

</details>

### Tema 2: Mecánico de rotación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Formular la ecuación de movimiento rotacional \(J\ddot\theta + B\dot\theta + K\theta = \tau(t)\) para ejes, volantes y brazos robóticos.
- Obtener las funciones de transferencia de posición angular \(\Theta(s)/T(s)\) y de velocidad angular \(\Omega(s)/T(s) = s\,\Theta(s)/T(s)\).
- Calcular la frecuencia natural torsional \(\omega_n = \sqrt{K/J}\) y el amortiguamiento \(\zeta = \frac{B}{2\sqrt{KJ}}\).

> **Problema real:** Un brazo robótico articulado o una antena parabólica gira impulsado por un par motor contra su propia inercia y la flexibilidad del eje. Conocer su frecuencia natural torsional evita que el controlador excite resonancias mecánicas destructivas.

> **Modelo mental:** En rotación sustituyes fuerza por par (\(\tau\)), masa por momento de inercia (\(J\)), desplazamiento lineal por ángulo (\(\theta\)), amortiguador por fricción viscosa (\(B\dot\theta\)) y resorte por rigidez torsional (\(K\theta\)).

#### CÓMO FUNCIONA
La segunda ley de Newton para rotación establece que la suma de pares iguala al producto del momento de inercia \(J\) por la aceleración angular \(\ddot\theta\):
\[
J\ddot\theta(t) + B\dot\theta(t) + K\theta(t) = \tau(t)
\]
En el dominio de Laplace con condiciones iniciales nulas:
\[
\frac{\Theta(s)}{T(s)} = \frac{1}{Js^2 + Bs + K}
\]
Si la variable controlada es la **velocidad angular** \(\omega(t) = \dot\theta(t)\) (por ejemplo, en un eje sin resorte torsional, \(K = 0\)), entonces \(\Omega(s) = s\Theta(s)\) y el modelo se reduce a primer orden:
\[
\frac{\Omega(s)}{T(s)} = \frac{1}{Js + B}
\]

#### Glosario del tema
- **Momento de inercia (\(J\)):**
  - **Definición técnica:** Medida de la distribución de masa respecto al eje de giro que cuantifica la oposición al cambio de velocidad angular (\(\text{kg}\cdot\text{m}^2\)).
  - **En palabras sencillas:** Qué tan "pesado" resulta poner a girar o frenar un cuerpo alrededor de su eje.
  - **Ejemplo:** Un volante de acero con \(J = 0.5\ \text{kg}\cdot\text{m}^2\) y rigidez torsional \(K = 10\ \text{N}\cdot\text{m/rad}\) tiene \(\omega_n = \sqrt{20} \approx 4.472\ \text{rad/s}\).
  - **Error típico:** Usar la masa total \(m\) directamente en lugar de \(J\), ignorando el radio al cuadrado (\(J = \frac{1}{2}mr^2\) para un disco sólido).
- **Rigidez torsional (\(K\)):**
  - **Definición técnica:** Par restaurador por radián de torsión (\(\tau_K = K\theta\)), medido en \(\text{N}\cdot\text{m/rad}\).
  - **En palabras sencillas:** La resistencia elástica de un eje o resorte espiral a dejarse retorcer.
  - **Ejemplo:** Un eje largo de transmisión que actúa como resorte torsional entre el motor y la carga.
  - **Error típico:** Expresar \(\theta\) en grados mientras \(K\) está en \(\text{N}\cdot\text{m/rad}\), rompiendo la consistencia dimensional de \(\omega_n\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, Rational, N

J, B, K = Rational(1, 2), 2, 10
wn = sqrt(K / J)
print("wn:", N(wn, 4))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar el factor \(s\) al pasar de velocidad angular \(\Omega(s)\) a posición angular \(\Theta(s)\). Si un eje sin resorte tiene \(\frac{\Omega(s)}{T(s)} = \frac{1}{Js + B}\), entonces su función de transferencia de posición incluye un integrador puro: \(\frac{\Theta(s)}{T(s)} = \frac{1}{s(Js + B)}\).

#### Ejercicio verificable 2
Un disco giratorio sin resorte torsional (\(K = 0\)) tiene momento de inercia \(J = 0.2\ \text{kg}\cdot\text{m}^2\) y fricción viscosa \(B = 0.8\ \text{N}\cdot\text{m}\cdot\text{s/rad}\). Halla \(\frac{\Omega(s)}{T(s)}\), su constante de tiempo mecánica \(\tau_m\) y la velocidad angular estacionaria ante un par constante de \(4\ \text{N}\cdot\text{m}\).

<details>
<summary>Ver solución comentada</summary>

1. Con \(K = 0\), la transferencia de velocidad angular es:
\[
\frac{\Omega(s)}{T(s)} = \frac{1}{0.2s + 0.8} = \frac{1.25}{0.25s + 1}
\]
2. La constante de tiempo mecánica es \(\tau_m = \frac{J}{B} = \frac{0.2}{0.8} = 0.25\ \text{s}\).
3. Ante un par escalón \(T_0 = 4\ \text{N}\cdot\text{m}\), la velocidad estacionaria es:
\[
\omega_{\infty} = \frac{T_0}{B} = \frac{4}{0.8} = 5\ \text{rad/s}
\]

</details>

**Respuesta esperada:** \(\frac{\Omega(s)}{T(s)} = \frac{1}{0.2s + 0.8}\), \(\tau_m = 0.25\ \text{s}\), \(\omega_{\infty} = 5\ \text{rad/s}\).

</details>

### Tema 3: Motor DC (electromecánico) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Acoplar la ecuación eléctrica de armadura y la ecuación mecánica del rotor para obtener \(\frac{\Omega(s)}{V_a(s)}\) de un motor DC controlado por armadura.
- Interpretar el papel del término de realimentación interna \(K_t K_b\) en el amortiguamiento y los polos del motor.
- Identificar cuándo es válida la aproximación de primer orden despreciando la inductancia de armadura \(L \approx 0\).

> **Problema real:** Los motores de corriente continua mueven articulaciones robóticas, cintas transportadoras y válvulas motorizadas. Para diseñar su lazo de velocidad o posición necesitas un modelo que relacione directamente el voltaje aplicado \(V_a(s)\) con la velocidad \(\Omega(s)\) o el ángulo \(\Theta(s)\).

> **Modelo mental:** Un motor DC acopla dos mundos: la malla eléctrica de armadura (\(R, L\), fuerza contraelectromotriz \(e_b = K_b\omega\)) genera un par electromagnético (\(T_m = K_t i_a\)) que acelera el eje mecánico (\(J, B\)).

#### CÓMO FUNCIONA
Las cuatro ecuaciones que describen un motor DC controlado por armadura (flujo constante) en Laplace son:
\[
V_a(s) - E_b(s) = (Ls + R)I_a(s), \qquad E_b(s) = K_b\,\Omega(s)
\]
\[
T_m(s) = K_t\,I_a(s), \qquad T_m(s) = (Js + B)\Omega(s)
\]
Eliminando \(I_a(s)\), \(T_m(s)\) y \(E_b(s)\) se obtiene la función de transferencia de velocidad angular:
\[
\frac{\Omega(s)}{V_a(s)} = \frac{K_t}{(Ls + R)(Js + B) + K_t K_b}
\]
Y la de posición angular añade un integrador puro: \(\frac{\Theta(s)}{V_a(s)} = \frac{1}{s}\frac{\Omega(s)}{V_a(s)}\). El término \(K_t K_b\) actúa como una realimentación negativa interna natural que frena eléctricamente al rotor.

#### Glosario del tema
- **Fuerza contraelectromotriz (\(e_b = K_b\omega\)):**
  - **Definición técnica:** Tensión inducida en la armadura proporcional a la velocidad angular del rotor que se opone al voltaje de alimentación \(V_a\).
  - **En palabras sencillas:** El voltaje de "generador" que produce el propio motor al girar y que limita su corriente a alta velocidad.
  - **Ejemplo:** Al arrancar (\(\omega = 0\)), \(e_b = 0\) y la corriente es máxima; al acelerar, \(e_b\) crece y reduce la corriente hasta el equilibrio.
  - **Error típico:** Omitir \(e_b\) en la malla eléctrica, lo que elimina el término \(K_t K_b\) del denominador y predice una velocidad final errónea.
- **Constante de par (\(K_t\)):**
  - **Definición técnica:** Relación entre el par electromagnético desarrollado y la corriente de armadura (\(K_t = T_m / i_a\), en \(\text{N}\cdot\text{m/A}\)).
  - **En palabras sencillas:** Cuánta fuerza de giro entrega el motor por cada amperio que circula por sus bobinas.
  - **Ejemplo:** En unidades del Sistema Internacional, en un motor ideal sin pérdidas magnéticas se cumple numéricamente \(K_t = K_b\).
  - **Error típico:** Mezclar \(K_b\) dado en \(\text{V/rpm}\) con \(K_t\) en \(\text{N}\cdot\text{m/A}\) sin convertir \(\text{rpm}\) a \(\text{rad/s}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, solve, N

s = symbols("s")
R, L, J, B, Kt, Kb = 1, 0.5, 0.01, 0.1, 0.01, 0.01
den = (L * s + R) * (J * s + B) + Kt * Kb
polos = solve(den, s)
print("polos:", sorted(N(p, 3) for p in polos))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Suponer que los polos del motor son simplemente \(-R/L\) y \(-B/J\). Eso solo ocurre si \(K_t K_b = 0\); el acoplamiento electromecánico \(+K_t K_b\) desplaza ambos polos y puede incluso volverlos complejos conjugados si \(K_t K_b\) es grande.

#### Ejercicio verificable 3
Un motor DC tiene inductancia despreciable (\(L \approx 0\)), \(R = 2\ \Omega\), \(J = 0.02\ \text{kg}\cdot\text{m}^2\), \(B = 0.01\ \text{N}\cdot\text{m}\cdot\text{s/rad}\) y \(K_t = K_b = 0.2\) (en unidades SI). Obtén \(\frac{\Omega(s)}{V_a(s)}\) y calcula la velocidad estacionaria cuando \(V_a = 12\ \text{V}\).

<details>
<summary>Ver solución comentada</summary>

1. Con \(L = 0\), la fórmula se simplifica a:
\[
\frac{\Omega(s)}{V_a(s)} = \frac{K_t}{R(Js + B) + K_t K_b} = \frac{0.2}{2(0.02s + 0.01) + 0.04} = \frac{0.2}{0.04s + 0.06} = \frac{5}{s + 1.5}
\]
2. Evaluamos la ganancia estática en \(s = 0\): \(\frac{5}{1.5} = \frac{10}{3}\ \text{rad/(s}\cdot\text{V)}\).
3. Para \(V_a = 12\ \text{V}\):
\[
\omega_{\infty} = 12 \times \frac{10}{3} = 40\ \text{rad/s}
\]

</details>

**Respuesta esperada:** \(\frac{\Omega(s)}{V_a(s)} = \frac{5}{s + 1.5}\) y \(\omega_{\infty} = 40\ \text{rad/s}\).

</details>

### Tema 4: Sistemas térmicos e hidráulicos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Deducir la función de transferencia de primer orden \(G(s) = \frac{R}{\tau s + 1}\) para un tanque hidráulico linealizado y un recinto térmico.
- Relacionar los parámetros físicos (\(A, R\) en hidráulica; \(C_t, R_t\) en térmica) con la constante de tiempo \(\tau\) y la ganancia estática.
- Explicar el significado físico de la acumulación de masa o energía frente a la resistencia al flujo de salida.

> **Problema real:** En plantas químicas, biorreactores y hornos industriales, las variables de nivel y temperatura cambian lentamente con constantes de tiempo de segundos a minutos. Modelar correctamente \(A\), \(R\), \(C_t\) y \(R_t\) evita sobrecalentamientos o desbordamientos al sintonizar el controlador.

> **Modelo mental:** Tanques hidráulicos y hornos térmicos almacenan energía/masa en una capacitancia (\(A\) o \(C_t\)) y pierden flujo a través de una resistencia (\(R\) o \(R_t\)), dando lugar a sistemas de primer orden con constante de tiempo \(\tau = RC\).

#### CÓMO FUNCIONA
En un **tanque hidráulico** de área transversal \(A\) con caudal de entrada \(q_i(t)\) y válvula de salida linealizada de resistencia hidráulica \(R\) (tal que \(q_o = h/R\)), el balance de volumen es:
\[
A\frac{dh(t)}{dt} = q_i(t) - \frac{h(t)}{R} \;\Longrightarrow\; \frac{H(s)}{Q_i(s)} = \frac{R}{ARs + 1}
\]
De forma análoga, en un **sistema térmico** de capacitancia térmica \(C_t = m c_p\) y resistencia térmica de aislamiento \(R_t\), el balance de calor ante un flujo térmico \(q_{\text{in}}(t)\) respecto a la temperatura ambiente (\(\Delta T = T - T_{\text{amb}}\)) produce:
\[
C_t\frac{d(\Delta T)}{dt} = q_{\text{in}}(t) - \frac{\Delta T}{R_t} \;\Longrightarrow\; \frac{\Delta T(s)}{Q_{\text{in}}(s)} = \frac{R_t}{R_t C_t s + 1}
\]
En ambos casos, el sistema no oscila por sí solo: responde exponencialmente con constante de tiempo \(\tau = AR\) (o \(\tau = R_t C_t\)).

#### Glosario del tema
- **Resistencia hidráulica (\(R\)):**
  - **Definición técnica:** Cociente incremental entre la diferencia de altura de líquido y el caudal de salida (\(R = \Delta h / \Delta q_o\), en \(\text{s/m}^2\)).
  - **En palabras sencillas:** Qué tan cerrada está la válvula de drenaje del tanque.
  - **Ejemplo:** Si \(A = 2\ \text{m}^2\) y \(R = 5\ \text{s/m}^2\), la constante de tiempo es \(\tau = AR = 10\ \text{s}\) y \(G(s) = \frac{5}{10s + 1}\).
  - **Error típico:** Asumir que un tanque con descarga por gravedad es exactamente lineal en todo su rango; en realidad \(q_o = c\sqrt{h}\) y el modelo con \(R\) constante es válido alrededor de un punto de operación.
- **Capacitancia térmica (\(C_t\)):**
  - **Definición técnica:** Cantidad de energía térmica necesaria para elevar \(1\ \text{K}\) (o \(1\ ^\circ\text{C}\)) la temperatura de un cuerpo (\(C_t = m c_p\), en \(\text{J/K}\)).
  - **En palabras sencillas:** La "inercia térmica" del horno o líquido: cuánta energía hay que meter para que suba su temperatura.
  - **Ejemplo:** Un tanque con mayor volumen de agua tiene mayor \(C_t\) y tarda más tiempo en calentarse.
  - **Error típico:** Confundir el calor específico \(c_p\) (\(\text{J/(kg}\cdot\text{K)}\)) con la capacitancia térmica total \(C_t = m c_p\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols

s = symbols("s")
A, R = 2, 5
G = R / (A * R * s + 1)
print("G(s):", G)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar que el numerador de \(H(s)/Q_i(s)\) es \(R\) (la ganancia estática) y escribir \(\frac{1}{ARs + 1}\). Si cierras parcialmente la válvula de salida (aumentas \(R\)), no solo haces el tanque más lento (\(\tau = AR\) crece), sino que también sube la altura final alcanzada para un mismo caudal de entrada.

#### Ejercicio verificable 4
Un horno eléctrico tiene capacitancia térmica \(C_t = 400\ \text{J/K}\) y resistencia térmica hacia el ambiente \(R_t = 0.5\ \text{K/W}\). Halla la función de transferencia \(\frac{\Delta T(s)}{Q_{\text{in}}(s)}\), la constante de tiempo \(\tau\) y el aumento de temperatura estacionario cuando la resistencia entrega \(300\ \text{W}\) constantes.

<details>
<summary>Ver solución comentada</summary>

1. Calculamos \(\tau = R_t C_t = 0.5 \times 400 = 200\ \text{s}\).
2. La función de transferencia es:
\[
\frac{\Delta T(s)}{Q_{\text{in}}(s)} = \frac{R_t}{R_t C_t s + 1} = \frac{0.5}{200s + 1}
\]
3. En estado estacionario (\(s = 0\)) con \(Q_{\text{in}} = 300\ \text{W}\):
\[
\Delta T_{\infty} = R_t \cdot Q_{\text{in}} = 0.5 \times 300 = 150\ ^\circ\text{C}
\]

</details>

**Respuesta esperada:** \(\frac{\Delta T(s)}{Q_{\text{in}}(s)} = \frac{0.5}{200s + 1}\), \(\tau = 200\ \text{s}\), \(\Delta T_{\infty} = 150\ ^\circ\text{C}\).

</details>

### Tema 5: Analogías entre sistemas eléctricos, mecánicos y térmicos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Traducir parámetros de un sistema mecánico \((m, b, k)\) a su circuito eléctrico análogo fuerza-tensión \((L, R, 1/C)\) y viceversa.
- Identificar variables de esfuerzo (tensión, fuerza, par, temperatura, presión) y de flujo (corriente, velocidad, caudal, flujo de calor) entre dominios físicos.
- Reutilizar la forma canónica de segundo orden (\(\omega_n\), \(\zeta\)) para analizar dinámicas equivalentes sin importar el dominio físico.

> **Problema real:** Un equipo multidisciplinario diseña un sistema mecatrónico que combina circuitos, actuadores mecánicos y disipación térmica. Usar analogías dinámicas permite simular sistemas mecánicos o térmicos con herramientas de circuitos (SPICE) y transferir intuiciones de filtrado y resonancia entre disciplinas.

> **Modelo mental:** Independientemente de si el sistema almacena energía cinética (\(m, J\)), magnética (\(L\)) o potencial/eléctrica (\(k, C\)), las ecuaciones dinámicas y criterios de \(\omega_n\) y \(\zeta\) son idénticos: dominar la forma canónica resuelve todos los dominios a la vez.

#### CÓMO FUNCIONA
En la **analogía fuerza-tensión** (comparando un circuito RLC serie \(L\ddot q + R\dot q + \frac{1}{C}q = v(t)\) con un sistema masa-resorte-amortiguador \(m\ddot x + b\dot x + kx = f(t)\)), la correspondencia exacta es:
- Fuerza \(f(t)\) \(\leftrightarrow\) Tensión \(v(t)\)
- Desplazamiento \(x(t)\) \(\leftrightarrow\) Carga \(q(t)\) (y velocidad \(\dot x \leftrightarrow\) corriente \(i\))
- Masa \(m\) \(\leftrightarrow\) Inductancia \(L\)
- Amortiguamiento \(b\) \(\leftrightarrow\) Resistencia \(R\)
- Rigidez \(k\) \(\leftrightarrow\) Elastancia \(1/C\)

Así, en un RLC serie, \(\omega_n = \sqrt{\frac{1/C}{L}} = \frac{1}{\sqrt{LC}}\) y \(\zeta = \frac{R}{2}\sqrt{\frac{C}{L}}\), exactamente la misma estructura que \(\omega_n = \sqrt{k/m}\) y \(\zeta = \frac{b}{2\sqrt{km}}\).

#### Glosario del tema
- **Analogía fuerza-tensión:**
  - **Definición técnica:** Correspondencia matemática que asigna fuerza a voltaje, velocidad a corriente, masa a inductancia, amortiguamiento a resistencia y rigidez a \(1/C\).
  - **En palabras sencillas:** Traducir una ecuación mecánica a un circuito en serie que tiene exactamente la misma forma matemática.
  - **Ejemplo:** Un circuito RLC serie con \(L=1\ \text{H}\), \(R=4\ \Omega\) y \(C=0.05\ \text{F}\) es matemáticamente idéntico a \(m=1\ \text{kg}\), \(b=4\ \text{N}\cdot\text{s/m}\) y \(k=20\ \text{N/m}\).
  - **Error típico:** Igualar \(k\) directamente a \(C\) en lugar de \(1/C\); un resorte muy rígido (\(k\) grande) equivale a un condensador pequeño (\(C\) chico).
- **Variable de esfuerzo vs. variable de flujo:**
  - **Definición técnica:** Par de variables conjugadas cuyo producto representa potencia instantánea en un dominio físico (por ejemplo, \(v \cdot i\), \(F \cdot \dot x\), \(\tau \cdot \omega\)).
  - **En palabras sencillas:** Lo que "empuja" (esfuerzo) y lo que "circula o se mueve" (flujo).
  - **Ejemplo:** Tensión y corriente en electricidad; presión y caudal volumétrico en hidráulica.
  - **Error típico:** Mezclar la analogía fuerza-tensión con la analogía fuerza-corriente dentro de un mismo circuito equivalente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, Rational, N

R, L, C = 4, 1, Rational(1, 20)
M, B, K = L, R, 1 / C
wn = sqrt(K / M)
zeta = B / (2 * sqrt(K * M))
print("wn:", N(wn, 3))
print("zeta:", N(zeta, 3))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Confundir la analogía **fuerza-tensión** (elementos mecánicos en serie pasan a circuito serie) con la analogía **fuerza-corriente** (donde la masa es un condensador \(C\) y el resorte es \(1/L\)). Elige una sola convención y manténla en todo el problema.

#### Ejercicio verificable 5
Usando la analogía fuerza-tensión, encuentra los valores de \(L\), \(R\) y \(C\) de un circuito RLC serie cuya ecuación diferencial de carga \(q(t)\) sea idéntica a un sistema mecánico con \(m = 2\ \text{kg}\), \(b = 8\ \text{N}\cdot\text{s/m}\) y \(k = 50\ \text{N/m}\), y calcula \(\omega_n\) y \(\zeta\).

<details>
<summary>Ver solución comentada</summary>

1. Aplicamos la correspondencia directa:
   - \(L = m = 2\ \text{H}\)
   - \(R = b = 8\ \Omega\)
   - \(C = 1/k = 1/50 = 0.02\ \text{F}\)
2. Calculamos los parámetros canónicos:
\[
\omega_n = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{2 \times 0.02}} = \frac{1}{\sqrt{0.04}} = 5\ \text{rad/s}
\]
\[
\zeta = \frac{R}{2}\sqrt{\frac{C}{L}} = \frac{8}{2}\sqrt{\frac{0.02}{2}} = 4 \times 0.1 = 0.4
\]

</details>

**Respuesta esperada:** \(L = 2\ \text{H}\), \(R = 8\ \Omega\), \(C = 0.02\ \text{F}\); \(\omega_n = 5\ \text{rad/s}\), \(\zeta = 0.4\).

</details>

### Tema 6: Ejercicio resuelto: circuito RLC con dos fuentes · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar la ley de corrientes de Kirchhoff (LCK) en el dominio de Laplace a un circuito RLC excitado simultáneamente por dos fuentes independientes \(V_1(s)\) y \(V_2(s)\).
- Aplicar el principio de superposición para separar las funciones de transferencia \(G_1(s) = V_R(s)/V_1(s)\) y \(G_2(s) = V_R(s)/V_2(s)\) y representarlas en un diagrama de bloques.
- Interpretar el carácter pasa-bajos de \(G_1(s)\) y pasa-altos de \(G_2(s)\) a partir de sus ceros y del denominador común.

> **Problema real:** Muchas plantas reales (como una etapa de alimentación con una fuente principal y ruido acoplado capacitivamente desde otra línea) reciben dos entradas simultáneas: una referencia y una perturbación. El principio de superposición permite modelar ambas rutas con el mismo denominador dinámico pero distinta respuesta en frecuencia.

> **Modelo mental:** En un sistema lineal con dos entradas, el nodo central suma el efecto independiente de cada fuente. Los polos (el denominador) pertenecen a la estructura física del circuito y son idénticos para ambas entradas; lo que cambia entre una entrada y otra son los ceros del numerador.

#### CÓMO FUNCIONA
**Enunciado:** En el circuito, una fuente \(v_1\) alimenta una bobina \(L\) que llega a un nodo central. Del nodo central sale una resistencia \(R\) a tierra y un condensador \(C\) hacia una segunda fuente \(v_2\). Halla el modelo matemático y el diagrama de bloques.

**Planteamiento:** Llama \(v_R\) a la tensión del nodo central y aplica:
- la **ley de corrientes de Kirchhoff (LCK)** en ese nodo;
- la ecuación de cada elemento.

\[ i_L = \frac{v_R}{R} + i_C, \qquad L\frac{di_L}{dt} = v_1 - v_R, \qquad i_C = C\,\frac{d(v_R - v_2)}{dt} \]

En Laplace, con condiciones iniciales nulas, cada elemento es una impedancia (Módulo 7): \(sL\), \(R\) y \(1/(sC)\). La LCK queda:

\[ \frac{V_1 - V_R}{sL} = \frac{V_R}{R} + sC\,(V_R - V_2) \]

Despejando \(V_R\):

\[ V_R(s) = \frac{R\,V_1(s) + RLCs^2\,V_2(s)}{RLCs^2 + Ls + R} \]

El sistema tiene dos entradas, así que hay una función de transferencia por cada una (superposición):

\[ G_1(s) = \frac{V_R}{V_1} = \frac{R}{RLCs^2 + Ls + R}, \qquad G_2(s) = \frac{V_R}{V_2} = \frac{RLCs^2}{RLCs^2 + Ls + R} \]

```mermaid
flowchart LR
  V1["V1(s)"] --> G1["G1(s) = R / (RLCs² + Ls + R)"]
  V2["V2(s)"] --> G2["G2(s) = RLCs² / (RLCs² + Ls + R)"]
  G1 --> S(("+"))
  G2 --> S
  S --> VR["V_R(s)"]
```

**Interpretación:**
- **Polos:** las dos funciones tienen el mismo denominador, de segundo orden. Dividiéndolo por \(RLC\) queda \(s^2 + \frac{1}{RC}s + \frac{1}{LC}\), así que \(\omega_n = 1/\sqrt{LC}\) y \(2\zeta\omega_n = 1/(RC)\). Es la misma forma del Módulo 12.
- **Desde \(v_1\) el circuito es un pasa-bajos:** en continua (\(s=0\)) \(G_1 = 1\), y la bobina deja pasar \(v_1\) entera.
- **Desde \(v_2\) es un pasa-altos:** el condensador bloquea la continua (\(G_2(0)=0\)).

#### Glosario del tema
- **Principio de superposición (sistemas LTI):**
  - **Definición técnica:** Propiedad de los sistemas lineales por la cual la salida ante múltiples entradas simultáneas es la suma de las salidas obtenidas activando cada entrada por separado (anulando las demás).
  - **En palabras sencillas:** Resolver el problema para una fuente a la vez (poniendo la otra en cortocircuito) y sumar los resultados al final.
  - **Ejemplo:** \(V_R(s) = G_1(s)V_1(s) + G_2(s)V_2(s)\).
  - **Error típico:** Dejar en circuito abierto una fuente de tensión al anularla; anular una fuente de tensión significa sustituirla por un cortocircuito (\(v = 0\)).
- **Denominador común (polinomio característico):**
  - **Definición técnica:** Polinomio \(RLCs^2 + Ls + R\) compartido por todas las funciones de transferencia del circuito, cuyas raíces fijan los modos naturales de respuesta.
  - **En palabras sencillas:** El ADN dinámico del circuito: no depende de por dónde entra la señal, sino de cómo están conectados \(R\), \(L\) y \(C\).
  - **Ejemplo:** Tanto \(G_1(s)\) como \(G_2(s)\) tienen \(\omega_n = 1/\sqrt{LC}\) y \(\zeta = \frac{1}{2R}\sqrt{\frac{L}{C}}\).
  - **Error típico:** Pensar que cambiar la fuente activa cambia los polos de estabilidad del circuito.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

**Archivo:** `rlc_dos_fuentes.py`

```python
# rlc_dos_fuentes.py — nodo central de un circuito L-R-C con dos fuentes
from sympy import symbols, solve, simplify, factor

s, R, L, C = symbols("s R L C", positive=True)
V1, V2, VR = symbols("V1 V2 V_R")

# LCK en el nodo central: corriente de la bobina = corriente en R + corriente en C
ecuacion = (V1 - VR) / (s * L) - (VR / R + (VR - V2) * s * C)
VR_s = solve(ecuacion, VR)[0]

G1 = simplify(VR_s.diff(V1))   # V_R / V1
G2 = simplify(VR_s.diff(V2))   # V_R / V2
print("V_R/V1 =", factor(G1))
print("V_R/V2 =", factor(G2))
```

```text
$ python3 rlc_dos_fuentes.py
V_R/V1 = R/(C*L*R*s**2 + L*s + R)
V_R/V2 = C*L*R*s**2/(C*L*R*s**2 + L*s + R)
```

> **Trampa común:** Invertir el signo de la diferencia de potencial en el condensador al escribir la LCK (\(sC(V_2 - V_R)\) sumando al mismo lado que \(V_R/R\)). Comprueba siempre el sentido de referencia de todas las corrientes que entran y salen del nodo central antes de despejar \(V_R\).

#### Ejercicio verificable 6
1. Con \(R = 1\ \text{k}\Omega\), \(L = 0{,}1\ \text{H}\) y \(C = 1\ \mu\text{F}\), calcula \(\omega_n\) y \(\zeta\) para determinar si el circuito es subamortiguado o sobreamortiguado.
2. Si \(v_2 = 0\) (cortocircuito), ¿qué circuito conocido del Módulo 7 queda?

<details>
<summary>Ver solución comentada</summary>

1. Sustituimos \(R = 1000\ \Omega\), \(L = 0.1\ \text{H}\), \(C = 10^{-6}\ \text{F}\):
\[
\omega_n = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{10^{-7}}} \approx 3162{,}3\ \text{rad/s}
\]
\[
2\zeta\omega_n = \frac{1}{RC} = \frac{1}{1000 \times 10^{-6}} = 1000\ \text{s}^{-1} \;\Longrightarrow\; \zeta = \frac{1000}{2 \times 3162{,}3} \approx 0{,}158
\]
Como \(0 < \zeta < 1\), el sistema es **subamortiguado**.
2. Si \(v_2 = 0\), el condensador queda conectado a tierra en paralelo con \(R\), formando un **filtro RLC pasa-bajos** con la bobina \(L\) en serie y la combinación \(R \parallel C\) a la salida.

</details>

**Respuesta esperada:** 1) \(\omega_n \approx 3162{,}3\ \text{rad/s}\), \(\zeta \approx 0{,}158\) (subamortiguado); 2) un filtro RLC pasa-bajos con \(L\) en serie y \(R \parallel C\) a la salida.

</details>

> **Hacia dónde vamos:** En el [Módulo 9: Linealización](/curso/control-1/9) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Linealización**.
