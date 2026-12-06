# Módulo 20: Respuesta en frecuencia y diagramas de Bode

Otra forma de ver un sistema: qué le hace a una entrada senoidal de cada frecuencia. Con ella se miden los márgenes de estabilidad. Es la unidad 5 del programa de Control I y sigue con el criterio de Nyquist (módulo 23) y la compensación en frecuencia (módulo 24).

**Al terminar podrás:**

- Explicar qué es \(G(j\omega)\) y por qué describe la salida senoidal.
- Trazar Bode asintótico de polos, ceros e integradores.
- Calcular el margen de fase y relacionarlo con \(\zeta\).

> **De dónde venimos:** En el [Módulo 19: Compensadores](/curso/control-1/19) cerraste *Práctica verificable de Compensadores*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Respuesta en frecuencia y diagramas de Bode**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Qué es la respuesta en frecuencia · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Evaluar la función de respuesta en frecuencia \(G(j\omega)\) sustituyendo \(s = j\omega\) en \(G(s)\).
- Calcular la magnitud \(|G(j\omega)|\) y el desfase \(\angle G(j\omega)\) para predecir la salida estacionaria senoidal \(y_{ss}(t)\).
- Explicar por qué los sistemas lineales invariantes en el tiempo (LTI) conservan la frecuencia de una entrada senoidal y solo alteran su amplitud y fase.

> **Problema real:** Un filtro de vibraciones o un amplificador de audio recibe señales oscilatorias a múltiples frecuencias. En lugar de resolver una ecuación diferencial distinta para cada frecuencia, evaluar \(G(j\omega)\) te dice de inmediato cuánto se atenúa y cuánto se retrasa cada onda senoidal.

> **Modelo mental:** Para un sistema LTI estable, una onda senoidal es una "señal propia": si metes \(\sin(\omega t)\), en estado estacionario sale la misma frecuencia \(\omega\), multiplicada en amplitud por \(|G(j\omega)|\) y corrida en el tiempo por el ángulo \(\angle G(j\omega)\).

#### CÓMO FUNCIONA
Si un sistema estable \(G(s)\) recibe la entrada senoidal \(u(t) = A\sin(\omega t)\), una vez extinguido el transitorio su salida estacionaria es exactamente:
\[
y_{ss}(t) = A\,|G(j\omega)|\,\sin\bigl(\omega t + \angle G(j\omega)\bigr)
\]
donde \(G(j\omega)\) es un número complejo para cada frecuencia angular \(\omega\) (en \(\text{rad/s}\)):
- **Magnitud (ganancia):** \(|G(j\omega)| = \sqrt{\operatorname{Re}^2 + \operatorname{Im}^2}\)
- **Fase (desfase):** \(\angle G(j\omega) = \arg\bigl(G(j\omega)\bigr)\)

Por ejemplo, para \(G(s) = \frac{10}{s + 10}\) evaluada en su frecuencia de corte \(\omega = 10\ \text{rad/s}\):
\[
G(j10) = \frac{10}{10 + j10} = \frac{1}{1 + j} \;\Longrightarrow\; |G(j10)| = \frac{1}{\sqrt{2}} \approx 0.7071, \quad \angle G(j10) = -45^\circ
\]

#### Glosario del tema
- **Respuesta en frecuencia (\(G(j\omega)\)):**
  - **Definición técnica:** Evaluación de la función de transferencia \(G(s)\) a lo largo del eje imaginario \(s = j\omega\) para \(\omega \ge 0\), que describe la ganancia y el desfase estacionarios ante entradas senoidales.
  - **En palabras sencillas:** La huella que te dice qué frecuencias deja pasar el sistema, cuáles bloquea y cuánto las retrasa.
  - **Ejemplo:** En \(G(s) = \frac{10}{s + 10}\), a \(\omega = 10\ \text{rad/s}\) la magnitud cae a \(0.7071\) y la fase es \(-45^\circ\).
  - **Error típico:** Aplicar la fórmula de salida senoidal estacionaria a un sistema inestable; si hay polos en el semiplano derecho, el transitorio diverge y nunca existe régimen estacionario senoidal.
- **Frecuencia de corte (\(\omega_c\) o \(\omega_b\)):**
  - **Definición técnica:** Frecuencia a la cual la magnitud \(|G(j\omega)|\) cae a \(1/\sqrt{2} \approx 0.7071\) de su valor en baja frecuencia (\(-3\ \text{dB}\), mitad de potencia).
  - **En palabras sencillas:** La frontera práctica entre las frecuencias que el sistema deja pasar y las que empieza a atenuar.
  - **Ejemplo:** Para un polo real \(G(s) = \frac{a}{s + a}\), la frecuencia de corte es \(\omega = a\).
  - **Error típico:** Creer que en la frecuencia de corte la señal cae al \(50\%\) de su amplitud; cae al \(70.7\%\) de la amplitud (\(50\%\) de la potencia).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import I, Abs, arg, deg, N

s = 10 * I
G = 10 / (s + 10)
print("mag:", N(Abs(G), 4))
print("fase_grados:", N(deg(arg(G)), 4))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar el signo negativo al calcular la fase de un denominador complejo. Para \(G(j\omega) = \frac{1}{a + j\omega}\), el ángulo es \(-\arctan(\omega/a)\), nunca \(+\arctan(\omega/a)\); un polo siempre introduce **retraso** de fase.

#### Ejercicio verificable 1
Un sistema estable tiene \(G(s) = \frac{4}{s + 2}\) y recibe la entrada \(u(t) = 3\sin(2t)\). Calcula \(|G(j2)|\), \(\angle G(j2)\) (en grados) y escribe la salida estacionaria \(y_{ss}(t)\).

<details>
<summary>Ver solución comentada</summary>

1. Evaluamos en \(s = j2\):
\[
G(j2) = \frac{4}{2 + j2} = \frac{2}{1 + j}
\]
2. Calculamos magnitud y fase:
   - \(|G(j2)| = \frac{2}{\sqrt{1^2 + 1^2}} = \frac{2}{\sqrt{2}} = \sqrt{2} \approx 1.414\)
   - \(\angle G(j2) = -\arctan(1) = -45^\circ\)
3. Multiplicando la amplitud de entrada \(A = 3\) por \(|G(j2)|\):
\[
y_{ss}(t) = 3\sqrt{2}\sin(2t - 45^\circ) \approx 4.243\sin(2t - 45^\circ)
\]

</details>

**Respuesta esperada:** \(|G(j2)| = \sqrt{2} \approx 1.414\), \(\angle G(j2) = -45^\circ\), \(y_{ss}(t) = 3\sqrt{2}\sin(2t - 45^\circ)\).

</details>

### Tema 2: Decibeles y la escala logarítmica · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Convertir ganancias de amplitud entre escala lineal \(|G|\) y decibeles \(|G|_{\text{dB}} = 20\log_{10}|G|\) en ambos sentidos.
- Explicar por qué usar decibeles y frecuencia logarítmica (décadas) transforma productos de funciones de transferencia en sumas gráficas de rectas.
- Memorizar las equivalencias rápidas clave (\(0\ \text{dB}\), \(\pm 3\ \text{dB}\), \(\pm 6\ \text{dB}\), \(\pm 20\ \text{dB}\)) para lectura inmediata de diagramas de Bode.

> **Problema real:** Un sistema de control puede operar desde \(0.01\ \text{rad/s}\) hasta \(10\,000\ \text{rad/s}\) y variar su ganancia en seis órdenes de magnitud. En escala lineal esa gráfica sería ilegible y multiplicar tres bloques sería laborioso; en decibeles y décadas todo cabe en una sola hoja y los bloques simplemente se suman.

> **Modelo mental:** Los logaritmos son el "truco maestro" del Bode: convierten la multiplicación de bloques en serie \(|G_1 G_2|\) en la **suma vertical** \(|G_1|_{\text{dB}} + |G_2|_{\text{dB}}\), y cada vez que multiplicas la frecuencia por \(10\) avanzas exactamente una misma distancia horizontal (una década).

#### CÓMO FUNCIONA
La magnitud en decibeles de una función de transferencia de amplitud (voltaje, velocidad, posición) se define como:
\[
M_{\text{dB}} = 20\log_{10}|G(j\omega)| \;\Longleftrightarrow\; |G(j\omega)| = 10^{M_{\text{dB}}/20}
\]
Equivalencias de referencia imprescindibles:
- \(|G| = 1 \;\leftrightarrow\; 0\ \text{dB}\) (ni amplifica ni atenúa)
- \(|G| = 10 \;\leftrightarrow\; +20\ \text{dB}\) y \(|G| = 0.1 \;\leftrightarrow\; -20\ \text{dB}\)
- \(|G| = 2 \;\leftrightarrow\; +6.02\ \text{dB}\) y \(|G| = 0.5 \;\leftrightarrow\; -6.02\ \text{dB}\)
- \(|G| = 1/\sqrt{2} \approx 0.707 \;\leftrightarrow\; -3.01\ \text{dB}\)

Una **década** es un factor de \(10\) en frecuencia (de \(1\) a \(10\), de \(10\) a \(100\)), y una **octava** es un factor de \(2\).

#### Glosario del tema
- **Decibel de amplitud (\(\text{dB}\)):**
  - **Definición técnica:** Unidad logarítmica adimensional definida como \(20\log_{10}|G(j\omega)|\) para razones de señales de campo o amplitud.
  - **En palabras sencillas:** Una regla logarítmica donde multiplicar por \(10\) suma \(20\ \text{dB}\) y dividir por \(10\) resta \(20\ \text{dB}\).
  - **Ejemplo:** \(20\log_{10}(10) = 20\ \text{dB}\); \(-6\ \text{dB}\) equivale a \(10^{-6/20} \approx 0.5012\).
  - **Error típico:** Usar \(10\log_{10}|G|\) (fórmula de potencia) en lugar de \(20\log_{10}|G|\) para funciones de transferencia de control.
- **Década:**
  - **Definición técnica:** Intervalo de frecuencias cuya razón es \(10:1\) (\(\omega_2 / \omega_1 = 10\)), que ocupa un ancho constante en el eje horizontal logarítmico del diagrama de Bode.
  - **En palabras sencillas:** Un salto de "por diez" en frecuencia.
  - **Ejemplo:** De \(0.5\ \text{rad/s}\) a \(50\ \text{rad/s}\) hay exactamente \(2\) décadas (\(\log_{10}(50/0.5) = 2\)).
  - **Error típico:** Trazar una pendiente de \(-20\ \text{dB/década}\) bajando \(20\ \text{dB}\) cada vez que la frecuencia suma \(10\ \text{rad/s}\) en lugar de multiplicarse por \(10\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import log, N

dB = N(20 * log(10, 10), 4)
print("dB:", dB)

magnitud = N(10 ** (-6 / 20), 4)
print("magnitud:", magnitud)
```

```bash
python3 verificacion.py
```

> **Trampa común:** Confundir \(0\ \text{dB}\) con ganancia cero (\(|G| = 0\)). En decibeles, \(0\ \text{dB}\) significa ganancia **unitaria** (\(|G| = 1\)), mientras que \(|G| = 0\) corresponde a \(-\infty\ \text{dB}\).

#### Ejercicio verificable 2
Convierte las siguientes magnitudes:
1. Una ganancia lineal \(|G| = 0.05\) a decibeles.
2. Una ganancia de \(+26\ \text{dB}\) a magnitud lineal \(|G|\).

<details>
<summary>Ver solución comentada</summary>

1. De lineal a dB:
\[
20\log_{10}(0.05) = 20\log_{10}\!\left(\frac{1}{20}\right) = -20(\log_{10} 2 + 1) \approx -26.02\ \text{dB}
\]
2. De dB a lineal:
\[
|G| = 10^{26/20} = 10^{1.3} \approx 19.95 \approx 20
\]
(Coherente con \(20\ \text{dB} + 6\ \text{dB} \leftrightarrow 10 \times 2 = 20\).)

</details>

**Respuesta esperada:** 1) \(-26.02\ \text{dB}\); 2) \(|G| \approx 19.95\) (prácticamente \(20\)).

</details>

### Tema 3: Los bloques básicos del diagrama de Bode · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Factorizar cualquier función de transferencia en **forma de Bode** (constante de tiempo) extrayendo ganancia \(K\), integradores/derivadores \(s^{\pm 1}\), polos reales \((1 + s/\omega_p)^{-1}\) y ceros reales \((1 + s/\omega_z)\).
- Trazar las asíntotas de magnitud (\(\text{dB/década}\)) y fase (\(^\circ/\text{década}\)) de cada factor elemental.
- Sumar las contribuciones asintóticas de todos los factores para bosquejar el diagrama de Bode completo a mano.

> **Problema real:** Antes de simular o al interpretar una medición en un analizador de espectro, un ingeniero de control debe leer en segundos dónde están los polos, ceros e integradores de una planta simplemente mirando los quiebres de pendiente (\(\pm 20\ \text{dB/déc}\)) de su Bode.

> **Modelo mental:** Todo diagrama de Bode es un Lego de cuatro piezas: una **ganancia \(K\)** (sube o baja toda la curva en horizontal), un **integrador \(1/s\)** (recta con pendiente \(-20\ \text{dB/déc}\) y fase fija \(-90^\circ\(), un **polo real** (dobla hacia abajo \(-20\ \text{dB/déc}\) en \(\omega_p\)) y un **cero real** (dobla hacia arriba \(+20\ \text{dB/déc}\) en \(\omega_z\)).

#### CÓMO FUNCIONA
El primer paso indispensable es escribir \(G(s)\) en **forma de Bode**, donde cada factor de primer orden tiene término independiente igual a \(1\):
\[
G(s) = K\,\frac{(1 + s/\omega_z)}{s^N (1 + s/\omega_p)}
\]
Las contribuciones asintóticas de cada bloque elemental son:
- **Ganancia \(K > 0\):** magnitud constante \(20\log_{10} K\ \text{dB}\); fase \(0^\circ\).
- **Integrador \(1/s\):** magnitud cruza \(0\ \text{dB}\) en \(\omega = 1\ \text{rad/s}\) con pendiente \(-20\ \text{dB/déc}\); fase constante \(-90^\circ\).
- **Polo real \(\frac{1}{1 + j\omega/\omega_p}\):** magnitud \(0\ \text{dB}\) para \(\omega < \omega_p\) y pendiente \(-20\ \text{dB/déc}\) para \(\omega > \omega_p\) (error máximo \(-3\ \text{dB}\) justo en \(\omega_p\)); fase cae de \(0^\circ\) a \(-90^\circ\) entre \(0.1\omega_p\) y \(10\omega_p\) pasando por \(-45^\circ\) en \(\omega_p\).
- **Cero real \((1 + j\omega/\omega_z)\):** exactamente el espejo positivo (\(+20\ \text{dB/déc}\) y fase de \(0^\circ\) a \(+90^\circ\)).

#### Glosario del tema
- **Forma de Bode (forma de constante de tiempo):**
  - **Definición técnica:** Factorización de \(G(s)\) en factores normalizados \((1 + \tau s)\) de modo que cada factor aporte \(0\ \text{dB}\) en baja frecuencia (\(\omega \ll 1/\tau\)) y toda la ganancia de baja frecuencia quede concentrada en \(K\).
  - **En palabras sencillas:** Sacar factor común a los números de cada paréntesis \((s + a) = a(1 + s/a)\) para que el Bode arranque en \(20\log_{10} K\).
  - **Ejemplo:** \(G(s) = \frac{100}{s + 5}\) en forma de Bode es \(\frac{20}{1 + s/5}\), así que \(K = 20\) (\(26\ \text{dB}\)) y \(\omega_p = 5\ \text{rad/s}\).
  - **Error típico:** Leer \(K = 100\) (\(40\ \text{dB}\)) directamente del numerador sin haber sacado el factor \(5\) del denominador.
- **Frecuencia de quiebre (esquina):**
  - **Definición técnica:** Frecuencia \(\omega_p\) o \(\omega_z\) donde se intersectan la asíntota de baja frecuencia (\(0\ \text{dB}\)) y la asíntota de alta frecuencia (\(\pm 20\ \text{dB/déc}\)).
  - **En palabras sencillas:** La "rodilla" donde la recta del Bode cambia de pendiente.
  - **Ejemplo:** En \(\frac{20}{1 + s/5}\), la frecuencia de quiebre es \(\omega_p = 5\ \text{rad/s}\).
  - **Error típico:** Colocar la fase en \(-90^\circ\) justo en \(\omega_p\); en la frecuencia de quiebre de un polo simple la fase apenas va a mitad de camino (\(-45^\circ\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import log, N

K = 20
print("dB:", N(20 * log(K, 10), 3))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Olvidar normalizar a la forma de Bode antes de calcular \(20\log_{10} K\). Para \(G(s) = \frac{200}{s(s + 10)}\), la forma de Bode es \(\frac{20}{s(1 + s/10)}\), así que la ganancia de Bode es \(K = 20\) (\(+26\ \text{dB}\)) y **no** \(200\) (\(+46\ \text{dB}\)).

#### Ejercicio verificable 3
Escribe la función de transferencia \(G(s) = \frac{40(s + 2)}{s(s + 20)}\) en forma de Bode, determina el valor de \(K\) (y \(20\log_{10} K\)) y enumera todas las frecuencias de quiebre junto con la pendiente asintótica en cada tramo de frecuencia.

<details>
<summary>Ver solución comentada</summary>

1. Normalizamos cada factor \((s + a) = a(1 + s/a)\):
\[
G(s) = \frac{40 \cdot 2 (1 + s/2)}{s \cdot 20 (1 + s/20)} = \frac{4\,(1 + s/2)}{s\,(1 + s/20)}
\]
2. Ganancia de Bode: \(K = 4 \;\Rightarrow\; 20\log_{10}(4) \approx +12.04\ \text{dB}\).
3. Frecuencias de quiebre y pendientes:
   - Para \(\omega < 2\ \text{rad/s}\): domina el integrador \(1/s\), pendiente \(-20\ \text{dB/déc}\).
   - En \(\omega_z = 2\ \text{rad/s}\): el cero suma \(+20\ \text{dB/déc}\), la pendiente pasa a \(0\ \text{dB/déc}\) en el tramo \(2 < \omega < 20\).
   - En \(\omega_p = 20\ \text{rad/s}\): el polo suma \(-20\ \text{dB/déc}\), la pendiente vuelve a \(-20\ \text{dB/déc}\) para \(\omega > 20\).

</details>

**Respuesta esperada:** \(G(s) = \frac{4(1+s/2)}{s(1+s/20)}\); \(K = 4\) (\(+12.04\ \text{dB}\)); pendientes: \(-20\ \text{dB/déc}\) (\(\omega < 2\)), \(0\ \text{dB/déc}\) (\(2 < \omega < 20\)), \(-20\ \text{dB/déc}\) (\(\omega > 20\)).

</details>

### Tema 4: Márgenes de estabilidad · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular la frecuencia de cruce de ganancia \(\omega_{cg}\) (donde \(|L(j\omega_{cg})| = 1\) o \(0\ \text{dB}\)) y el margen de fase \(MF = 180^\circ + \angle L(j\omega_{cg})\).
- Definir el margen de ganancia \(MG\) en la frecuencia de cruce de fase \(\omega_{cf}\) (donde \(\angle L(j\omega_{cf}) = -180^\circ\)).
- Estimar el amortiguamiento en lazo cerrado \(\zeta\) a partir del margen de fase mediante la aproximación \(\zeta \approx MF / 100^\circ\).

> **Problema real:** Un sistema en lazo cerrado puede ser teóricamente estable según su modelo nominal, pero volverse inestable en la realidad si cambia ligeramente la carga o aparece un pequeño retardo de cómputo. Los márgenes de fase y de ganancia miden exactamente cuánto "colchón de seguridad" tienes antes de que el lazo oscile sin control.

> **Modelo mental:** La inestabilidad en realimentación negativa ocurre cuando la señal da la vuelta al lazo con la misma amplitud (\(0\ \text{dB}\)) y totalmente invertida (\(-180^\circ\)), convirtiendo la realimentación negativa en positiva. El **margen de fase** mide cuántos grados te faltan para llegar a \(-180^\circ\) cuando cruzas \(0\ \text{dB}\); el **margen de ganancia** mide cuántos dB puedes subir la ganancia cuando la fase ya llegó a \(-180^\circ\).

#### CÓMO FUNCIONA
![Bode de magnitud](content/figures/control-1/bode-magnitud.svg)

Para una función de lazo abierto de fase mínima \(L(s) = C(s)G(s)\):
1. **Frecuencia de cruce de ganancia (\(\omega_{cg}\)):** frecuencia donde \(|L(j\omega_{cg})| = 1\) (\(0\ \text{dB}\)).
2. **Margen de fase (\(MF\)):**
\[
MF = 180^\circ + \angle L(j\omega_{cg})
\]
3. **Frecuencia de cruce de fase (\(\omega_{cf}\)):** frecuencia donde \(\angle L(j\omega_{cf}) = -180^\circ\).
4. **Margen de ganancia (\(MG\)):**
\[
MG_{\text{dB}} = -20\log_{10}|L(j\omega_{cf})|
\]
Para un lazo robusto y bien amortiguado suelen exigirse \(MF \in [45^\circ,\;60^\circ]\) y \(MG \ge 6\ \text{dB}\). Además, para sistemas dominados por dos polos, existe la regla práctica \(\zeta \approx \frac{MF}{100^\circ}\) (válida aproximadamente para \(MF < 70^\circ\)).

#### Glosario del tema
- **Margen de fase (\(MF\)):**
  - **Definición técnica:** Cantidad de retraso de fase adicional (en grados) que soporta el lazo abierto en \(\omega_{cg}\) antes de alcanzar \(-180^\circ\) y volverse marginalmente estable.
  - **En palabras sencillas:** El colchón en grados que te separa de la oscilación inestable; también indica qué tan amortiguado será el transitorio.
  - **Ejemplo:** Para \(L(s) = \frac{100}{s(s+10)}\), \(\omega_{cg} \approx 7.86\ \text{rad/s}\), \(\angle L(j\omega_{cg}) \approx -128.2^\circ\) y \(MF \approx 51.8^\circ\) (\(\zeta \approx 0.52\)).
  - **Error típico:** Restar \(180^\circ - \angle L\) cuando \(\angle L\) ya es negativo (ej. \(180 - (-128) = 308^\circ\)); la fórmula correcta es \(180^\circ + \angle L(j\omega_{cg})\).
- **Margen de ganancia (\(MG\)):**
  - **Definición técnica:** Factor (o valor en dB) por el cual puede multiplicarse la ganancia de lazo abierto antes de alcanzar el punto crítico \(-1\) en \(\omega_{cf}\).
  - **En palabras sencillas:** Cuánto puedes subir la perilla de ganancia antes de que el sistema empiece a oscilar indefinidamente.
  - **Ejemplo:** Si \(L(s) = \frac{100}{s(s+10)}\), la fase nunca llega a \(-180^\circ\) (su asíntota es \(-180^\circ\) en \(\omega \to \infty\)), por lo que \(MG = \infty\).
  - **Error típico:** Pensar que tener \(MG = \infty\) garantiza poco sobreimpulso; un sistema de segundo orden siempre tiene \(MG = \infty\) pero puede tener un \(MF\) pequeñísimo (por ejemplo \(5^\circ\)) y oscilar violentamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import I, Abs, log, N

def mag_dB(omega):
    s = omega * I
    G = 10 / (s + 10)
    return N(20 * log(Abs(G), 10), 3)

print("omega=1:", mag_dB(1))
print("omega=10:", mag_dB(10))
print("omega=100:", mag_dB(100))
```

```bash
python3 verificacion.py
```

```python
# verificacion.py
from sympy import symbols, solve, sqrt, atan, deg

x = symbols("x", real=True)
raiz_positiva = next(r for r in solve(x**2 + 100*x - 10000, x) if r > 0)
omega_c = sqrt(raiz_positiva)
fase = -90 - deg(atan(omega_c / 10))
margen = 180 + fase
print("cruce:", round(float(omega_c), 2))
print("fase:", round(float(fase), 1))
print("margen:", round(float(margen), 1))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Evaluar los márgenes de estabilidad sobre la función en **lazo cerrado** \(T(s)\) en lugar de la función de **lazo abierto** \(L(s) = C(s)G(s)\). Los criterios de Bode (\(0\ \text{dB}\) y \(-180^\circ\)) se aplican exclusivamente sobre \(L(j\omega)\).

#### Ejercicio verificable 4
Para la función de transferencia de lazo abierto \(L(s) = \frac{K}{s(s + 4)}\), encuentra el valor de ganancia \(K\) tal que la frecuencia de cruce de ganancia sea exactamente \(\omega_{cg} = 4\ \text{rad/s}\), y calcula el margen de fase \(MF\) y el amortiguamiento aproximado \(\zeta\) resultantes.

<details>
<summary>Ver solución comentada</summary>

1. Imponemos \(|L(j4)| = 1\):
\[
|L(j4)| = \frac{K}{4\sqrt{4^2 + 4^2}} = \frac{K}{4 \cdot 4\sqrt{2}} = \frac{K}{16\sqrt{2}} = 1 \;\Longrightarrow\; K = 16\sqrt{2} \approx 22.63
\]
2. Calculamos la fase en \(\omega_{cg} = 4\ \text{rad/s}\):
\[
\angle L(j4) = -90^\circ - \arctan\!\left(\frac{4}{4}\right) = -90^\circ - 45^\circ = -135^\circ
\]
3. Margen de fase y estimación de \(\zeta\):
\[
MF = 180^\circ + (-135^\circ) = 45^\circ, \qquad \zeta \approx \frac{45^\circ}{100^\circ} = 0.45
\]

</details>

**Respuesta esperada:** \(K = 16\sqrt{2} \approx 22.63\), \(MF = 45^\circ\), \(\zeta \approx 0.45\).

</details>

> **Hacia dónde vamos:** En el [Módulo 21: Parciales resueltos](/curso/control-1/21) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Parciales resueltos**.
