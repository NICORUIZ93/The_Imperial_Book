# Módulo 12: Sistemas de segundo orden

Es el tema más preguntado de los dos parciales. Un RLC, una masa con resorte o un motor con su control se comportan así.

**Al terminar podrás:**

- Leer \(K\), \(\omega_n\) y \(\zeta\) de cualquier \(G(s)\) de segundo orden.
- Clasificar el sistema (sub, crítica o sobreamortiguado) y predecir su forma.
- Calcular \(M_p\), \(t_p\), \(t_s\) y \(t_r\), y escribir \(y(t)\).
- Hacer el camino inverso: de una gráfica o de unas especificaciones a \(G(s)\).

> **De dónde venimos:** En el [Módulo 11: Primer orden](/curso/control-1/11) cerraste *Práctica verificable de Primer orden*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Sistemas de segundo orden**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Forma estándar de segundo orden: K, ωn y ζ · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reescribir cualquier función de transferencia de segundo orden sin ceros en su forma canónica \(G(s) = \frac{K\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}\).
- Extraer directamente la ganancia estática \(K\), la frecuencia natural no amortiguada \(\omega_n\) y el factor de amortiguamiento \(\zeta\).
- Interpretar geométricamente el significado de \(K\), \(\omega_n\) y \(\zeta\) en el plano complejo \(s\).

> **Problema real:** Un servomotor controlado en posición, un filtro RLC y un brazo mecánico comparten la misma forma polinómica de segundo orden. Normalizar el denominador para que el coeficiente de \(s^2\) sea \(1\) es el primer paso obligatorio para diagnosticar su rapidez y tendencia a oscilar.

> **Modelo mental:** Tres números resumen toda la personalidad de un sistema de segundo orden: \(K\) dice **adónde llega** (valor final ante escalón unitario), \(\omega_n\) dice **qué tan rápido** intenta moverse sin fricción, y \(\zeta\) dice **qué tan frenado** está para evitar rebotes.

#### CÓMO FUNCIONA
La forma canónica de un sistema de segundo orden sin ceros es:
\[
G(s) = \frac{K\,\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}
\]
Si la función viene dada como \(G(s) = \frac{N}{a s^2 + b s + c}\), primero divides numerador y denominador por \(a\) para hacer mónico el denominador (\(s^2 + \frac{b}{a}s + \frac{c}{a}\)), y luego identificas:
\[
\omega_n = \sqrt{\frac{c}{a}}, \qquad \zeta = \frac{b/a}{2\omega_n}, \qquad K = \frac{N}{c} = G(0)
\]
Los polos del sistema son \(s_{1,2} = -\zeta\omega_n \pm \omega_n\sqrt{\zeta^2 - 1}\). Su distancia al origen en el plano \(s\) (cuando \(\zeta \le 1\)) es exactamente \(\omega_n\).

#### Glosario del tema
- **Frecuencia natural no amortiguada (\(\omega_n\)):**
  - **Definición técnica:** Raíz cuadrada del término independiente del polinomio característico mónico (\(\text{rad/s}\)); corresponde a la frecuencia a la que oscilaría el sistema si \(\zeta = 0\).
  - **En palabras sencillas:** La velocidad intrínseca de respuesta del sistema cuando no hay fricción ni amortiguamiento.
  - **Ejemplo:** En \(G(s) = \frac{370}{s^2 + 2s + 37}\), \(\omega_n = \sqrt{37} \approx 6.083\ \text{rad/s}\).
  - **Error típico:** Tomar \(\omega_n = c\) en lugar de \(\sqrt{c}\), o olvidar dividir antes por el coeficiente \(a\) de \(s^2\).
- **Factor de amortiguamiento (\(\zeta\)):**
  - **Definición técnica:** Parámetro adimensional definido por \(2\zeta\omega_n = b/a\) que determina el régimen transitorio y el ángulo \(\theta = \arccos(\zeta)\) de los polos complejos respecto al semieje real negativo.
  - **En palabras sencillas:** El grado de freno del sistema: cercano a \(0\) oscila mucho, cercano a \(1\) se detiene sin rebotar.
  - **Ejemplo:** En \(G(s) = \frac{370}{s^2 + 2s + 37}\), \(\zeta = \frac{2}{2\sqrt{37}} \approx 0.1644\) (muy subamortiguado).
  - **Error típico:** Confundir \(2\zeta\omega_n\) con \(\zeta\) al leer el coeficiente lineal del denominador.
- **Ganancia estática (\(K\)):**
  - **Definición técnica:** Valor de la función de transferencia en continua, \(K = G(0) = \lim_{s\to 0} G(s)\), igual a la razón entre la salida estacionaria y la amplitud de un escalón de entrada.
  - **En palabras sencillas:** El factor por el que se multiplica la entrada cuando ya pasó todo el transitorio.
  - **Ejemplo:** En \(G(s) = \frac{370}{s^2 + 2s + 37}\), \(K = 370/37 = 10\).
  - **Error típico:** Pensar que \(K\) es el numerador completo (\(370\)) en vez de \(N/\omega_n^2\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, Rational, N

num, b, c = 370, 2, 37
wn = sqrt(c)
zeta = Rational(b, 1) / (2 * wn)
K = Rational(num, c)
print("wn:", N(wn, 4))
print("zeta:", N(zeta, 4))
print("K:", K)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Extraer \(\omega_n\) y \(\zeta\) directamente de un denominador no mónico como \(2s^2 + 8s + 50\). Si no divides primero por \(2\) para obtener \(s^2 + 4s + 25\), calcularás erróneamente \(\omega_n = \sqrt{50}\) en vez de \(\omega_n = 5\ \text{rad/s}\).

#### Ejercicio verificable 1
Dada la función de transferencia \(G(s) = \frac{75}{3s^2 + 12s + 75}\), determina la forma canónica mónica y calcula \(K\), \(\omega_n\) y \(\zeta\).

<details>
<summary>Ver solución comentada</summary>

1. Dividimos numerador y denominador por \(a = 3\):
\[
G(s) = \frac{25}{s^2 + 4s + 25}
\]
2. Identificamos \(\omega_n^2 = 25 \;\Rightarrow\; \omega_n = 5\ \text{rad/s}\).
3. De \(2\zeta\omega_n = 4\) obtenemos \(\zeta = \frac{4}{2 \cdot 5} = 0.4\).
4. La ganancia estática es \(K = G(0) = \frac{25}{25} = 1\).

</details>

**Respuesta esperada:** \(G(s) = \frac{25}{s^2 + 4s + 25}\); \(K = 1\), \(\omega_n = 5\ \text{rad/s}\), \(\zeta = 0.4\).

</details>

### Tema 2: Simulador: mueve ζ y ωn · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Visualizar en tiempo real cómo los cambios en \(\zeta\) y \(\omega_n\) deforman la respuesta al escalón \(y(t)\) y mueven los polos en el plano \(s\).
- Comprobar el compromiso fundamental entre rapidez (\(t_s\), \(t_p\)) y sobreimpulso (\(M_p\%\)) al ajustar \(\zeta\) y \(\omega_n\).
- Contrastar la lectura gráfica del simulador con el cálculo numérico en Python.

> **Problema real:** Al sintonizar un lazo de posición industrial, aumentar demasiado la ganancia reduce el tiempo de subida pero dispara el sobreimpulso y puede hacer chocar un cabezal mecánico contra su tope físico. Explorar el espacio \((\zeta, \omega_n)\) da intuición inmediata para equilibrar rapidez y suavidad.

> **Modelo mental:** Mover \(\omega_n\) con \(\zeta\) fijo equivale a **estirar o encoger el eje del tiempo** sin cambiar la forma de la curva ni el porcentaje de sobreimpulso \(M_p\%\). Mover \(\zeta\) con \(\omega_n\) fijo cambia el **ángulo de los polos**, alterando directamente el sobreimpulso.

#### CÓMO FUNCIONA
En la respuesta al escalón de un sistema subamortiguado (\(0 < \zeta < 1\)), la envolvente exponencial decae como \(e^{-\sigma t}\) con \(\sigma = \zeta\omega_n\), mientras la señal oscila a la frecuencia amortiguada \(\omega_d = \omega_n\sqrt{1 - \zeta^2}\):
- Si duplicas \(\omega_n\) manteniendo \(\zeta\) constante, \(M_p\%\) permanece **exactamente igual**, pero \(t_p\) y \(t_s\) se reducen a la mitad.
- Si reduces \(\zeta\) hacia \(0\) manteniendo \(\omega_n\) constante, los polos se acercan al eje imaginario: \(M_p\%\) crece rápidamente hacia \(100\%\) y \(t_s \approx \frac{4}{\zeta\omega_n}\) se dispara.
- En el rango práctico \(\zeta \in [0.5,\;0.8]\), el sistema logra un buen compromiso entre respuesta ágil y sobreimpulso moderado (\(< 16\%\)).

#### Glosario del tema
- **Envolvente exponencial (\(e^{-\zeta\omega_n t}\)):**
  - **Definición técnica:** Curva límite superior e inferior que acota la amplitud de las oscilaciones transitorias y cuya tasa de decaimiento es \(\sigma = \zeta\omega_n\).
  - **En palabras sencillas:** El "embudo" exponencial que apaga poco a poco el rebote hasta dejar la salida quieta.
  - **Ejemplo:** Con \(\zeta = 0.1\) y \(\omega_n = 2\ \text{rad/s}\), \(\sigma = 0.2\ \text{s}^{-1}\) y el asentamiento al \(2\%\) tarda \(t_s = 4/0.2 = 20\ \text{s}\).
  - **Error típico:** Creer que aumentar \(\omega_n\) hace que el sistema oscile con mayor porcentaje de sobreimpulso; \(M_p\%\) depende únicamente de \(\zeta\).
- **Frecuencia natural amortiguada (\(\omega_d\)):**
  - **Definición técnica:** Parte imaginaria de los polos complejos conjugados, \(\omega_d = \omega_n\sqrt{1 - \zeta^2}\), que fija la frecuencia real de oscilación observable en la gráfica temporal.
  - **En palabras sencillas:** El ritmo real al que sube y baja la curva en la pantalla.
  - **Ejemplo:** Para \(\omega_n = 2\) y \(\zeta = 0.1\), \(\omega_d \approx 1.99\ \text{rad/s}\) y el primer pico ocurre en \(t_p = \pi/\omega_d \approx 1.58\ \text{s}\).
  - **Error típico:** Calcular el tiempo pico como \(\pi/\omega_n\) en lugar de \(\pi/\omega_d\); el error se vuelve grande cuando \(\zeta > 0.4\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```anatomy
control-1-segundo-orden
```

```python
# verificacion.py
from sympy import exp, pi, sqrt, N

zeta, wn = 0.1, 2
Mp = N(exp(-zeta * pi / sqrt(1 - zeta ** 2)) * 100, 3)
ts = N(4 / (zeta * wn), 3)
wd = wn * sqrt(1 - zeta ** 2)
tp = N(pi / wd, 3)
print("Mp%:", Mp)
print("ts:", ts)
print("tp:", tp)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Interpretar que un sistema con \(\zeta = 0.1\) y \(\omega_n = 10\) se asienta "igual de mal" que uno con \(\zeta = 0.1\) y \(\omega_n = 2\). Ambos tienen el mismo sobreimpulso (\(M_p\% \approx 72.9\%\)), pero el de \(\omega_n = 10\) se asienta \(5\) veces más rápido (\(t_s = 4\ \text{s}\) frente a \(20\ \text{s}\)).

#### Ejercicio verificable 2
Un sistema de segundo orden tiene \(\zeta = 0.5\) y \(\omega_n = 4\ \text{rad/s}\). Si el diseñador duplica la frecuencia natural a \(\omega_n = 8\ \text{rad/s}\) manteniendo \(\zeta = 0.5\), ¿cómo cambian \(M_p\%\), \(t_p\) y \(t_s\) (criterio del \(2\%\))?

<details>
<summary>Ver solución comentada</summary>

1. **Sobreimpulso \(M_p\%\):** depende solo de \(\zeta = 0.5\), así que **no cambia**:
\[
M_p\% = e^{-0.5\pi/\sqrt{1 - 0.25}} \times 100\% \approx 16.3\%
\]
2. **Tiempo pico \(t_p = \frac{\pi}{\omega_n\sqrt{1-\zeta^2}}\):** al duplicar \(\omega_n\), \(t_p\) **se reduce a la mitad**: pasa de \(\frac{\pi}{4\sqrt{0.75}} \approx 0.907\ \text{s}\) a \(0.453\ \text{s}\).
3. **Tiempo de asentamiento \(t_s \approx \frac{4}{\zeta\omega_n}\):** también **se reduce a la mitad**: pasa de \(\frac{4}{0.5 \cdot 4} = 2\ \text{s}\) a \(1\ \text{s}\).

</details>

**Respuesta esperada:** \(M_p\% \approx 16.3\%\) no cambia; \(t_p\) se reduce de \(0.907\ \text{s}\) a \(0.453\ \text{s}\) y \(t_s\) de \(2\ \text{s}\) a \(1\ \text{s}\).

</details>

### Tema 3: Los cuatro casos según ζ · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Clasificar cualquier sistema de segundo orden en **no amortiguado** (\(\zeta = 0\)), **subamortiguado** (\(0 < \zeta < 1\)), **críticamente amortiguado** (\(\zeta = 1\)) o **sobreamortiguado** (\(\zeta > 1\)).
- Relacionar cada régimen con la ubicación exacta de sus polos en el plano complejo \(s\).
- Predecir la presencia o ausencia de sobreimpulso y oscilaciones antes de resolver la transformada inversa de Laplace.

> **Problema real:** Una puerta automática hidráulica debe cerrar rápido sin golpear el marco (amortiguamiento crítico, \(\zeta = 1\)), mientras que un oscilador electrónico busca sostener una onda senoidal (\(\zeta = 0\)) y una suspensión deportiva admite un leve sobreimpulso rápido (\(0 < \zeta < 1\)). Elegir el régimen equivocado arruina el comportamiento del producto.

> **Modelo mental:** El discriminante de la ecuación cuadrática \(s^2 + 2\zeta\omega_n s + \omega_n^2 = 0\) es proporcional a \(\zeta^2 - 1\). Por eso \(\zeta = 1\) es la frontera exacta entre dos polos reales distintos (respuesta monótona sin rebote) y un par de polos complejos conjugados (oscilación amortiguada).

#### CÓMO FUNCIONA
![Efecto de ζ en la respuesta al escalón](content/figures/control-1/segundo-orden-zetas.svg)

Según el valor de \(\zeta \ge 0\), los polos \(s_{1,2} = -\zeta\omega_n \pm \omega_n\sqrt{\zeta^2 - 1}\) definen cuatro regímenes clásicos:
1. **No amortiguado (\(\zeta = 0\)):** polos puramente imaginarios \(s = \pm j\omega_n\). La respuesta al escalón oscila permanentemente con amplitud constante sin asentarse jamás.
2. **Subamortiguado (\(0 < \zeta < 1\)):** polos complejos conjugados en el semiplano izquierdo \(s = -\sigma \pm j\omega_d\). Presenta sobreimpulso y oscilación decreciente.
3. **Críticamente amortiguado (\(\zeta = 1\)):** polo real doble \(s_{1,2} = -\omega_n\). Es la respuesta **más rápida posible sin sobreimpulso**.
4. **Sobreamortiguado (\(\zeta > 1\)):** dos polos reales distintos y negativos. No hay sobreimpulso, pero el polo más cercano al origen domina y vuelve más lenta la respuesta.

(Nota: si \(\zeta < 0\), los polos caen en el semiplano derecho y el sistema es **inestable**.)

#### Glosario del tema
- **Amortiguamiento crítico (\(\zeta = 1\)):**
  - **Definición técnica:** Régimen límite en el que el polinomio característico tiene una raíz real doble \(s = -\omega_n\), produciendo una respuesta al escalón de la forma \(K\bigl(1 - e^{-\omega_n t}(1 + \omega_n t)\bigr)\).
  - **En palabras sencillas:** El punto justo de freno que te lleva a la meta lo más rápido posible sin pasarte nunca.
  - **Ejemplo:** \(G(s) = \frac{9}{s^2 + 6s + 9}\) tiene \(\omega_n = 3\) y \(\zeta = 1\).
  - **Error típico:** Pensar que aumentar \(\zeta\) por encima de \(1\) hace que el sistema llegue aún más rápido; en realidad lo vuelve sobreamortiguado y más lento.
- **Polo dominante (en caso sobreamortiguado):**
  - **Definición técnica:** El polo real más cercano al eje imaginario (menor magnitud \(|p_1|\)), cuya exponencial \(e^{p_1 t}\) decae más lentamente y gobierna el tiempo de asentamiento.
  - **En palabras sencillas:** El cuello de botella que marca cuánto tarda en estabilizarse un sistema sobreamortiguado.
  - **Ejemplo:** En \(G(s) = \frac{10}{(s+1)(s+10)}\), el polo en \(s = -1\) domina frente al polo rápido en \(s = -10\).
  - **Error típico:** Aplicar las fórmulas subamortiguadas de \(M_p\) o \(t_p\) cuando \(\zeta \ge 1\), donde \(\sqrt{1 - \zeta^2}\) ni siquiera es real.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, Rational, N

num, b, c = 9, 2, 9
wn = sqrt(c)
zeta = Rational(b, 1) / (2 * wn)
print("wn:", wn)
print("zeta:", N(zeta, 3))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Asumir que un sistema con \(\zeta = 0\) es "asintóticamente estable" solo porque sus polos no están en el semiplano derecho. Al tener polos sobre el eje imaginario (\(s = \pm j\omega_n\)), es **marginalmente estable**: no diverge ante un escalón, pero nunca converge a un valor constante y resuena ilimitadamente ante una entrada senoidal de frecuencia \(\omega_n\).

#### Ejercicio verificable 3
Clasifica los siguientes tres sistemas según su valor de \(\zeta\) y calcula la ubicación exacta de sus polos:
a) \(G_a(s) = \frac{16}{s^2 + 8s + 16}\), b) \(G_b(s) = \frac{16}{s^2 + 10s + 16}\), c) \(G_c(s) = \frac{16}{s^2 + 4s + 16}\).

<details>
<summary>Ver solución comentada</summary>

En los tres casos \(\omega_n = \sqrt{16} = 4\ \text{rad/s}\):
- **a)** \(\zeta = \frac{8}{2\cdot 4} = 1\): **críticamente amortiguado**, polo doble en \(s_{1,2} = -4\).
- **b)** \(\zeta = \frac{10}{2\cdot 4} = 1.25 > 1\): **sobreamortiguado**, polos reales en \(s_1 = -2\) y \(s_2 = -8\) (desde \((s+2)(s+8)=0\)).
- **c)** \(\zeta = \frac{4}{2\cdot 4} = 0.5\): **subamortiguado**, polos complejos conjugados en \(s_{1,2} = -2 \pm j2\sqrt{3} \approx -2 \pm j3.464\).

</details>

**Respuesta esperada:** a) \(\zeta = 1\) (crítico, \(s = -4, -4\)); b) \(\zeta = 1.25\) (sobreamortiguado, \(s = -2, -8\)); c) \(\zeta = 0.5\) (subamortiguado, \(s = -2 \pm j3.464\)).

</details>

### Tema 4: Fórmulas del caso subamortiguado · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el sobreimpulso porcentual \(M_p\%\), el tiempo pico \(t_p\), el tiempo de asentamiento \(t_s\) (criterios del \(2\%\) y \(5\%\)) y el tiempo de subida \(t_r\) a partir de \(\zeta\) y \(\omega_n\).
- Escribir la expresión temporal completa \(y(t)\) de la respuesta al escalón unitario para \(0 < \zeta < 1\).
- Relacionar cada métrica temporal con las coordenadas \((\sigma, \omega_d)\) de los polos complejos conjugados.

> **Problema real:** Las especificaciones de un contrato de ingeniería de control no se redactan en términos de polinomios, sino de desempeño temporal: "el robot debe alcanzar la posición en menos de \(1.5\ \text{s}\) con un sobreimpulso inferior al \(10\%\)". Estas fórmulas son el puente directo entre el plano \(s\) y las curvas de osciloscopio.

> **Modelo mental:** Cada métrica mira una coordenada distinta del polo \(s = -\sigma \pm j\omega_d\): la parte horizontal \(\sigma = \zeta\omega_n\) manda en el tiempo de asentamiento \(t_s \approx 4/\sigma\), la parte vertical \(\omega_d\) manda en el tiempo pico \(t_p = \pi/\omega_d\), y el ángulo respecto al eje real manda en el sobreimpulso \(M_p\%\).

#### CÓMO FUNCIONA
Para un sistema subamortiguado (\(0 < \zeta < 1\)) con polos \(s = -\sigma \pm j\omega_d\), donde \(\sigma = \zeta\omega_n\) y \(\omega_d = \omega_n\sqrt{1 - \zeta^2}\), la respuesta al escalón unitario es:
\[
y(t) = K\left[1 - \frac{e^{-\sigma t}}{\sqrt{1-\zeta^2}}\sin(\omega_d t + \phi)\right], \qquad \phi = \arccos(\zeta)
\]
Derivando e igualando a cero se obtienen las métricas exactas y aproximadas:
- **Tiempo pico:** \(t_p = \frac{\pi}{\omega_d}\)
- **Sobreimpulso máximo:** \(M_p = \exp\!\left(-\frac{\zeta\pi}{\sqrt{1-\zeta^2}}\right) = \exp\!\left(-\frac{\sigma\pi}{\omega_d}\right)\) (en porcentaje: \(M_p\% = 100\,M_p\))
- **Tiempo de asentamiento:** \(t_s(2\%) \approx \frac{4}{\sigma} = \frac{4}{\zeta\omega_n}\) y \(t_s(5\%) \approx \frac{3}{\sigma} = \frac{3}{\zeta\omega_n}\)
- **Tiempo de subida (0 a 100%):** \(t_r = \frac{\pi - \phi}{\omega_d}\) (con \(\phi\) en radianes)

#### Glosario del tema
- **Sobreimpulso porcentual (\(M_p\%\)):**
  - **Definición técnica:** Exceso máximo de la respuesta sobre su valor final estacionario, normalizado por dicho valor final: \(M_p\% = \frac{y_{\max} - y_{\infty}}{y_{\infty}} \times 100\%\).
  - **En palabras sencillas:** Qué porcentaje se pasa la curva por encima de la meta en su primer rebote.
  - **Ejemplo:** Con \(\zeta = 0.6\), \(M_p\% = e^{-0.6\pi/0.8}\times 100\% \approx 9.48\%\).
  - **Error típico:** Olvidar normalizar respecto a \(y_{\infty} = K\) cuando \(K \ne 1\); si \(y_{\infty} = 10\) y \(y_{\max} = 12\), el sobreimpulso es \(20\%\), no \(200\%\).
- **Tiempo de asentamiento (\(t_s\)):**
  - **Definición técnica:** Tiempo que tarda la respuesta en entrar y permanecer definitivamente dentro de una banda de tolerancia (\(\pm 2\%\) o \(\pm 5\%\)) alrededor de su valor final.
  - **En palabras sencillas:** Cuánto tarda el sistema en quedarse suficientemente quieto cerca de la referencia.
  - **Ejemplo:** Para \(\omega_n = 5\) y \(\zeta = 0.6\), \(\sigma = 3\ \text{s}^{-1}\) y \(t_s(2\%) \approx 4/3 \approx 1.33\ \text{s}\).
  - **Error típico:** Usar \(\frac{4}{\omega_n}\) en lugar de \(\frac{4}{\zeta\omega_n}\), ignorando el factor \(\zeta\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import sqrt, exp, pi, N

wn, zeta = 5, 0.6
sigma = zeta * wn
wd = wn * sqrt(1 - zeta ** 2)
Mp = N(exp(-sigma * pi / wd) * 100, 3)
tp = N(pi / wd, 3)
ts = N(4 / sigma, 3)
print("sigma:", sigma, "wd:", float(wd))
print("Mp%:", Mp, "tp:", tp, "ts:", ts)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Usar grados en lugar de radianes al calcular \(\phi = \arccos(\zeta)\) en la fórmula del tiempo de subida \(t_r = \frac{\pi - \phi}{\omega_d}\). Toda operación con \(\pi\) exige \(\phi\) en radianes.

#### Ejercicio verificable 4
Un sistema de segundo orden tiene \(G(s) = \frac{100}{s^2 + 12s + 100}\). Calcula \(\sigma\), \(\omega_d\), \(M_p\%\), \(t_p\) y \(t_s\) (criterio del \(2\%\)) ante un escalón unitario.

<details>
<summary>Ver solución comentada</summary>

1. De \(s^2 + 12s + 100\), tenemos \(\omega_n = 10\ \text{rad/s}\) y \(2\zeta\omega_n = 12 \;\Rightarrow\; \zeta = 0.6\).
2. Coordenadas de los polos:
   - \(\sigma = \zeta\omega_n = 6\ \text{s}^{-1}\)
   - \(\omega_d = \omega_n\sqrt{1 - 0.6^2} = 10 \times 0.8 = 8\ \text{rad/s}\)
3. Métricas temporales:
   - \(M_p\% = e^{-6\pi/8} \times 100\% = e^{-0.75\pi} \times 100\% \approx 9.48\%\)
   - \(t_p = \frac{\pi}{8} \approx 0.393\ \text{s}\)
   - \(t_s(2\%) \approx \frac{4}{6} \approx 0.667\ \text{s}\)

</details>

**Respuesta esperada:** \(\sigma = 6\ \text{s}^{-1}\), \(\omega_d = 8\ \text{rad/s}\), \(M_p\% \approx 9.48\%\), \(t_p \approx 0.393\ \text{s}\), \(t_s \approx 0.667\ \text{s}\).

</details>

### Tema 5: De las especificaciones a la función de transferencia · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Invertir la fórmula de sobreimpulso para calcular \(\zeta = \frac{-\ln(M_p)}{\sqrt{\pi^2 + \ln^2(M_p)}}\) a partir de una especificación de \(M_p\).
- Determinar \(\omega_n\) y el polinomio característico deseado a partir de \(t_s\) o \(t_p\).
- Reconstruir \(G(s)\) completa (incluyendo la ganancia \(K\)) a partir de requisitos de diseño o de una gráfica experimental al escalón.

> **Problema real:** En diseño de controladores y en identificación experimental, casi nunca empiezas con \(G(s)\): empiezas midiendo una curva en el laboratorio (o leyendo un pliego de especificaciones con \(M_p\% \le 10\%\) y \(t_s \le 2\ \text{s}\)) y debes hallar los polos deseados y la función de transferencia que los cumple.

> **Modelo mental:** Es el camino inverso exacto del Tema 4: el sobreimpulso \(M_p\) despeja primero \(\zeta\) (en solitario), luego \(t_s\) o \(t_p\) despeja \(\omega_n\), y el valor final \(y_{\infty}\) fija la ganancia \(K\).

#### CÓMO FUNCIONA
Para diseñar o identificar \(G(s) = \frac{K\omega_n^2}{s^2 + 2\zeta\omega_n s + \omega_n^2}\) en orden secuencial:
1. **Desde el sobreimpulso \(M_p\) (en forma decimal, ej. \(10\% \to 0.10\)):**
\[
\zeta = \frac{-\ln(M_p)}{\sqrt{\pi^2 + \ln^2(M_p)}}
\]
2. **Desde el tiempo de asentamiento \(t_s\) (criterio del \(2\%\)) o tiempo pico \(t_p\):**
\[
\sigma = \frac{4}{t_s} \;\Longrightarrow\; \omega_n = \frac{\sigma}{\zeta} \qquad \text{o bien} \qquad \omega_d = \frac{\pi}{t_p} \;\Longrightarrow\; \omega_n = \frac{\omega_d}{\sqrt{1-\zeta^2}}
\]
3. **Desde el valor estacionario \(y_{\infty}\) para un escalón de amplitud \(A\):**
\[
K = \frac{y_{\infty}}{A}
\]
Sustituyendo \(K\), \(\omega_n\) y \(\zeta\) en la forma canónica queda completamente determinada \(G(s)\).

#### Glosario del tema
- **Problema inverso de especificaciones:**
  - **Definición técnica:** Procedimiento de síntesis que mapea restricciones temporales \((M_p, t_s, t_p)\) en una región admisible de polos dominantes en el plano \(s\).
  - **En palabras sencillas:** Traducir "quiero que sea rápido y casi no rebote" a números concretos de \(\zeta\), \(\omega_n\) y \(G(s)\).
  - **Ejemplo:** \(M_p = 10\%\) y \(t_s = 2\ \text{s}\) conducen a \(\zeta \approx 0.5912\), \(\sigma = 2\) y \(\omega_n \approx 3.383\ \text{rad/s}\).
  - **Error típico:** Sustituir \(M_p = 10\) (en porcentaje) en vez de \(M_p = 0.10\) (decimal) dentro de \(\ln(M_p)\), obteniendo un \(\zeta\) negativo sin sentido físico.
- **Identificación gráfica al escalón:**
  - **Definición técnica:** Estimación de \(K\), \(\zeta\) y \(\omega_n\) leyendo directamente \(y_{\infty}\), \(y_{\max}\) y \(t_p\) sobre una respuesta experimental al escalón.
  - **En palabras sencillas:** Sacar la ecuación matemática de una planta midiendo tres puntos de su gráfica.
  - **Ejemplo:** Si un escalón de \(2\ \text{V}\) produce \(y_{\infty} = 6\ \text{V}\) y \(y_{\max} = 7.2\ \text{V}\), entonces \(K = 3\) y \(M_p = (7.2-6)/6 = 0.20\).
  - **Error típico:** Calcular \(K = y_{\infty}\) olvidando dividir por la amplitud \(A\) del escalón de entrada cuando \(A \ne 1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import log, sqrt, pi, N

Mp, ts = 0.10, 2
zeta = N(-log(Mp) / sqrt(pi ** 2 + log(Mp) ** 2), 4)
sigma = 4 / ts
wn = N(sigma / zeta, 4)
print("zeta:", zeta)
print("wn:", wn)
print("wn^2:", N(wn ** 2, 5))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Usar logaritmo en base \(10\) (`log10`) en lugar de logaritmo natural (`ln`) en la fórmula de \(\zeta\). En `sympy`, `log(x)` es logaritmo natural, pero en calculadoras de bolsillo `log` suele ser base \(10\) y produce un \(\zeta\) completamente incorrecto.

#### Ejercicio verificable 5
Diseña la función de transferencia canónica de segundo orden \(G(s)\) con ganancia unitaria (\(K = 1\)) que cumpla exactamente \(M_p\% = 16.3\%\) (equivalente a \(\zeta = 0.5\)) y tiempo de asentamiento al \(2\%\) de \(t_s = 1\ \text{s}\).

<details>
<summary>Ver solución comentada</summary>

1. Ya conocemos \(\zeta = 0.5\) (verificable con \(-\ln(0.163)/\sqrt{\pi^2+\ln^2(0.163)} \approx 0.500\)).
2. De \(t_s = \frac{4}{\sigma} = 1\ \text{s}\) obtenemos \(\sigma = 4\ \text{s}^{-1}\).
3. Despejamos \(\omega_n = \frac{\sigma}{\zeta} = \frac{4}{0.5} = 8\ \text{rad/s}\), por lo que \(\omega_n^2 = 64\) y \(2\zeta\omega_n = 2\sigma = 8\).
4. Con \(K = 1\), la función de transferencia es:
\[
G(s) = \frac{64}{s^2 + 8s + 64}
\]

</details>

**Respuesta esperada:** \(\zeta = 0.5\), \(\omega_n = 8\ \text{rad/s}\), \(G(s) = \frac{64}{s^2 + 8s + 64}\).

</details>

> **Hacia dónde vamos:** En el [Módulo 13: Polos dominantes](/curso/control-1/13) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Polos dominantes, polos adicionales y ceros**.
