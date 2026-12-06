# Módulo 29: Electrónica, sensores y control para software e IoT

Capítulo de introducción aplicada a la electrónica, los sensores y el control industrial. Las explicaciones y programas siguientes son originales; las referencias técnicas sostienen el modelo y sus límites.

Este capítulo conecta programación con mediciones físicas. Empieza por unidades, circuitos y lógica antes de integrar sensores. Los ejemplos se ejecutan con la biblioteca estándar de Python; simulan fenómenos y decisiones, no sustituyen montaje, datasheets ni práctica de laboratorio.

**Preparación:** instala Python 3. Cada práctica parte de una carpeta vacía y tú escribes manualmente el archivo indicado; no necesitas clonar ningún proyecto. En Windows reemplaza `python3` por `py`. No requiere compra de componentes ni conexión de cargas eléctricas.

## Aprende construyendo

### Tema 1: Matemáticas aplicadas: derivada, integral y modelos · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Integrar numéricamente muestras discretas de corriente \(i(t_k)\) mediante la regla del trapecio para estimar la carga eléctrica acumulada \(Q = \int i(t)\,dt\).
- Contrastar una aproximación discreta con la solución analítica exacta y cuantificar el error según la curvatura de la señal y el paso \(\Delta t\).
- Relacionar derivadas e integrales con magnitudes físicas de sensores, consumo de baterías y dinámicas de control.

**Problema real:** Un nodo IoT alimentado por batería muestrea la corriente consumida cada segundo para estimar cuánta carga (en culombios o mAh) ha gastado durante un ciclo de transmisión. Como el microcontrolador no tiene la función continua \(i(t)\) sino una lista de muestras, necesita integrar numéricamente sin perder precisión ni unidades.

**Modelo mental:** La derivada mide la velocidad instantánea de cambio (pendiente) y la integral acumula ese cambio en el tiempo (área bajo la curva). Cuando solo dispones de muestras discretas espaciadas \(\Delta t\), la regla del trapecio conecta puntos consecutivos con rectas y suma el área de cada trapecio: para funciones lineales es exacta, y para funciones curvas su error decrece proporcionalmente a \(\Delta t^2\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
tiempos = [0, 1, 2, 3]
corrientes = [2 * t for t in tiempos]
# Trapecios: aproximan el área entre dos muestras.
carga = sum((corrientes[i] + corrientes[i+1]) / 2 *
            (tiempos[i+1] - tiempos[i]) for i in range(3))
print(f"Carga: {carga:.1f} C")
```

```bash
python3 matematicas.py
```

```text
Carga: 9.0 C
```

> **Trampa común:** Asumir que la regla del trapecio es siempre exacta solo porque coincidió con la integral analítica de \(i(t) = 2t\). Si la corriente tiene un pico estrecho de transmisión radio entre dos muestras (por ejemplo un pulso de \(50\text{ ms}\) muestreado cada \(1\text{ s}\)), el muestreo lento se lo salta por completo y subestima drásticamente la carga consumida.

#### Ejercicio verificable 1
Supón que una corriente crece cuadráticamente como \(i(t) = t^2\text{ A}\) entre \(t = 0\text{ s}\) y \(t = 2\text{ s}\), muestreada en \(t = [0, 1, 2]\text{ s}\). Calcula la carga estimada por la regla del trapecio, compárala con la integral analítica exacta \(\int_0^2 t^2\,dt\) y calcula el error absoluto.

<details>
<summary>Ver solución comentada</summary>

1. Muestras: \(i(0) = 0\text{ A}\), \(i(1) = 1\text{ A}\), \(i(2) = 4\text{ A}\), con \(\Delta t = 1\text{ s}\).
2. Regla del trapecio: \(Q_{\text{trap}} = \dfrac{0 + 1}{2}(1) + \dfrac{1 + 4}{2}(1) = 0.5 + 2.5 = 3.0\text{ C}\).
3. Integral exacta: \(Q_{\text{exacta}} = \int_0^2 t^2\,dt = \left[\dfrac{t^3}{3}\right]_0^2 = \dfrac{8}{3} \approx 2.667\text{ C}\).
4. Error absoluto: \(|3.0 - 2.667| = 0.333\text{ C}\) (sobreestimación porque \(t^2\) es convexa).

**Respuesta esperada:** \(Q_{\text{trap}} = 3.0\text{ C}\), \(Q_{\text{exacta}} = 2.667\text{ C}\), error absoluto \(0.333\text{ C}\).

</details>

</details>

### Tema 2: Circuitos DC y AC: Kirchhoff, Thévenin y Norton · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reducir una red resistiva lineal a su equivalente de Thévenin (\(V_{th}, R_{th}\)) y calcular la caída de tensión al conectar una carga \(R_L\).
- Cuantificar el efecto de carga cuando la impedancia de entrada de un ADC o instrumento de medida no es despreciable frente a la impedancia de salida del sensor.
- Verificar la conservación de corrientes y tensiones mediante las leyes de Kirchhoff (KCL y KVL).

**Problema real:** Un diseñador construye un divisor resistivo de \(5\text{ V}\) a \(2.5\text{ V}\) con dos resistencias de \(1\text{ k}\Omega\) para leer un sensor, pero al conectarlo a una etapa con resistencia de entrada de \(1\text{ k}\Omega\) la tensión cae a \(1.667\text{ V}\). El teorema de Thévenin predice exactamente esta caída antes de fabricar la placa y muestra cómo evitarla.

**Modelo mental:** Desde los terminales de salida, cualquier red lineal de fuentes y resistencias se comporta exactamente como una sola pila ideal \(V_{th}\) (la tensión medida en vacío) en serie con una resistencia interna \(R_{th}\). Al conectar una carga \(R_L\), se forma un nuevo divisor de tensión \(V_L = V_{th}\dfrac{R_L}{R_{th} + R_L}\): para medir sin perturbar el circuito necesitas que \(R_L \gg R_{th}\) (al menos \(10\) a \(100\) veces mayor).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
fuente, r1, r2, carga = 5.0, 1000.0, 1000.0, 1000.0
vth = fuente * r2 / (r1 + r2)
rth = r1 * r2 / (r1 + r2)
# La entrada de medida es parte del circuito.
v_carga = vth * carga / (rth + carga)
print(f"Vth={vth:.3f} V; Rth={rth:.0f} ohm; salida={v_carga:.3f} V")
```

```bash
python3 circuitos.py
```

```text
Vth=2.500 V; Rth=500 ohm; salida=1.667 V
```

> **Trampa común:** Sumar \(R_1 + R_2\) en vez de calcular el paralelo \(R_1 \parallel R_2\) al hallar \(R_{th}\) de un divisor de tensión. Al anular la fuente de tensión ideal (reemplazarla por un cortocircuito a tierra), \(R_1\) y \(R_2\) quedan conectadas entre el nodo de salida y tierra, es decir, en paralelo.

#### Ejercicio verificable 2
Con el mismo divisor resistivo (\(V_{th} = 2.5\text{ V}\), \(R_{th} = 500\;\Omega\)), calcula el valor mínimo de la resistencia de carga \(R_L\) necesario para que el error por efecto de carga sea menor o igual al \(1\%\) (es decir, \(V_L \ge 0.99\,V_{th}\)).

<details>
<summary>Ver solución comentada</summary>

1. Exigimos \(\dfrac{R_L}{R_{th} + R_L} \ge 0.99 \implies R_L \ge 0.99 R_{th} + 0.99 R_L\).
2. Despejando: \(0.01 R_L \ge 0.99 R_{th} \implies R_L \ge 99 R_{th}\).
3. Sustituyendo \(R_{th} = 500\;\Omega\): \(R_L \ge 99 \times 500 = 49\,500\;\Omega = 49.5\text{ k}\Omega\).

**Respuesta esperada:** \(R_L \ge 49.5\text{ k}\Omega\) (aproximadamente \(100\,R_{th}\)).

</details>

</details>

### Tema 3: Electrónica analógica: diodos, transistores y amplificadores · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular la ganancia de tensión en lazo cerrado \(A_v = 1 + R_f/R_g\) de un amplificador operacional en configuración no inversora.
- Predecir cuándo la salida de una etapa analógica entra en saturación (recorte) al alcanzar los rieles de alimentación \(V_{CC}\) o tierra.
- Dimensionar la ganancia de acondicionamiento de un sensor para aprovechar el rango dinámico del ADC sin recortar los picos de señal.

**Problema real:** Un sensor de temperatura o celda de carga entrega apenas unos cientos de milivoltios, demasiado pequeños para aprovechar la resolución de un ADC de \(3.3\text{ V}\). Un amplificador operacional multiplica esa señal, pero si el diseñador elige una ganancia excesiva, los valores altos se recortan a \(3.3\text{ V}\) (saturación) y el firmware cree que la temperatura dejó de subir.

**Modelo mental:** Un amplificador operacional con realimentación negativa se comporta como un «multiplicador exacto» fijado por la razón de resistencias \(R_f/R_g\), siempre que su salida permanezca cómodamente entre sus carriles de alimentación \([V_{EE}, V_{CC}]\). En cuanto la salida ideal supera el riel positivo (o cae por debajo del negativo), los transistores internos se saturan y la salida queda clavada en un techo plano, destruyendo la linealidad y la información de la señal.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
vin, rf, rg, alimentacion = 0.2, 9000, 1000, 3.3
ganancia = 1 + rf / rg
ideal = vin * ganancia
# Modelo didáctico: un amplificador no supera su alimentación.
salida = min(max(ideal, 0), alimentacion)
print(f"Ganancia={ganancia:.1f}; salida={salida:.2f} V")
```

```bash
python3 analogica.py
```

```text
Ganancia=10.0; salida=2.00 V
```

**Trampa común:** Olvidar el margen de seguridad (*headroom*) en el diseño de ganancia: si un sensor entrega normalmente \(0.30\text{ V}\) y el riel es \(3.3\text{ V}\), fijar \(A_v = 11\) deja la salida exactamente en el límite de saturación, de modo que cualquier deriva térmica o tolerancia de resistencias al \(5\%\) recortará las lecturas reales.

#### Ejercicio verificable 3
Con el amplificador no inversor del ejemplo (\(R_f = 9\text{ k}\Omega\), \(R_g = 1\text{ k}\Omega\), alimentación de \(0\text{ V}\) a \(3.3\text{ V}\)), calcula la salida ideal y la salida real si \(v_{in} = 0.40\text{ V}\). Luego determina el valor máximo de \(R_f\) (manteniendo \(R_g = 1\text{ k}\Omega\)) para que \(v_{in} = 0.40\text{ V}\) alcance como máximo \(3.0\text{ V}\) sin saturar.

<details>
<summary>Ver solución comentada</summary>

1. Con \(A_v = 10\) y \(v_{in} = 0.40\text{ V}\), la salida ideal es \(4.0\text{ V}\), que excede \(3.3\text{ V}\), por lo que la salida real satura en \(3.30\text{ V}\).
2. Para que \(0.40\text{ V}\) produzca \(3.0\text{ V}\), la ganancia máxima es \(A_{v,\max} = 3.0 / 0.40 = 7.5\).
3. Despejando de \(1 + R_f / 1000 = 7.5\): \(R_f = 6.5 \times 1000 = 6500\;\Omega = 6.5\text{ k}\Omega\).

**Respuesta esperada:** Salida ideal \(4.00\text{ V}\), salida real saturada \(3.30\text{ V}\); para limitar a \(3.0\text{ V}\) se requiere \(R_f \le 6.5\text{ k}\Omega\).

</details>

</details>

### Tema 4: Electrónica digital: lógica y máquinas de estados · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Construir tablas de verdad completas para funciones booleanas combinacionales con \(n\) entradas (\(2^n\) combinaciones).
- Traducir requisitos de seguridad (enclavamientos o permisos) en expresiones lógicas verificables mediante álgebra de Boole.
- Distinguir cuándo una decisión depende únicamente de las entradas actuales (lógica combinacional) y cuándo requiere memoria de estados previos (lógica secuencial).

**Problema real:** En una estación automatizada de empaquetado de RutaFlow, un actuador solo debe despachar un paquete si el sensor confirma presencia de paquete **y** la compuerta de seguridad está cerrada. Un error en una condición booleana (usar `OR` en lugar de `AND`, o invertir la lógica de un sensor normalmente cerrado) puede provocar un despacho no autorizado con la compuerta abierta.

**Modelo mental:** La lógica digital discretiza el mundo en dos estados inequívocos (`0` / `False` y `1` / `True`) para que el ruido pequeño no cambie las decisiones. Una tabla de verdad es una prueba exhaustiva: si verificas las \(2^n\) filas posibles y compruebas qué salida exige la especificación en cada una, eliminas ambigüedades antes de escribir el firmware o cablear las compuertas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
for paquete in (False, True):
    for cerrada in (False, True):
        # La decisión exige ambas condiciones.
        despachar = paquete and cerrada
        print(int(paquete), int(cerrada), int(despachar))
```

```bash
python3 digital.py
```

```text
0 0 0
0 1 0
1 0 0
1 1 1
```

**Trampa común:** Confundir lógica activa en alto (*active-high*) con lógica activa en bajo (*active-low*). Muchos botones de paro de emergencia y sensores industriales entregan `0 V` (`False`) cuando se activan (diseño *fail-safe* ante cable cortado); no invertir esa señal en software invierte por completo la condición de seguridad.

#### Ejercicio verificable 4
Añade una tercera entrada booleana `emergencia` (donde `True` significa paro de emergencia activado) de modo que `despachar = paquete and cerrada and (not emergencia)`. ¿Cuántas filas tiene ahora la tabla de verdad y en cuántas de ellas `despachar` vale `1`?

<details>
<summary>Ver solución comentada</summary>

1. Con \(n = 3\) variables binarias, la tabla de verdad tiene \(2^3 = 8\) filas.
2. Como la expresión es una conjunción (`AND`) de tres literales, solo es verdadera cuando se cumplen simultáneamente `paquete = 1`, `cerrada = 1` y `emergencia = 0`.
3. Por tanto, `despachar` vale `1` en exactamente \(1\) de las \(8\) filas (la fila `(1, 1, 0)`).

**Respuesta esperada:** \(8\) filas en total, con `despachar = 1` únicamente en \(1\) fila (`paquete=1, cerrada=1, emergencia=0`).

</details>

</details>

### Tema 5: Microcontroladores: GPIO, ADC, PWM e interrupciones · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el tamaño de paso (LSB) \(\Delta V = \dfrac{V_{\text{ref}}}{2^N - 1}\) (o \(V_{\text{ref}}/2^N\)) y el código entero de cuantización de un conversor analógico-digital (ADC) de \(N\) bits.
- Estimar el error máximo de cuantización \(\pm \dfrac{1}{2}\text{ LSB}\) al reconstruir una tensión continua desde el registro del ADC.
- Relacionar periféricos clave del microcontrolador (GPIO, ADC, PWM, interrupciones) con la adquisición y actuación en lazos de control digital.

**Problema real:** Un microcontrolador con ADC de 12 bits y referencia de \(3.3\text{ V}\) lee un termistor para RutaFlow. Si el software necesita detectar cambios de temperatura equivalentes a \(0.5\text{ mV}\), el ingeniero debe verificar antes de elegir el hardware si la resolución del ADC (su paso LSB) es suficiente o si requiere un ADC externo de 16 bits o amplificación previa.

**Modelo mental:** Un ADC convierte una rampa continua de voltaje en una escalera finita de \(2^N\) peldaños numerados de \(0\) a \(2^N - 1\). Toda tensión que caiga entre dos peldaños se redondea al más cercano: esa diferencia irreversible es el ruido de cuantización. Añadir \(1\) bit extra al ADC duplica el número de peldaños y reduce a la mitad el error de cuantización (ganando \(\approx 6\text{ dB}\) de relación señal-ruido).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
bits, referencia, voltaje = 12, 3.3, 1.65
maximo = 2 ** bits - 1
# Cuantización ideal; no representa ruido ni tolerancias.
codigo = round(voltaje / referencia * maximo)
reconstruido = codigo / maximo * referencia
print(f"ADC={codigo}; reconstruido={reconstruido:.4f} V")
```

```bash
python3 microcontroladores.py
```

```text
ADC=2048; reconstruido=1.6504 V
```

**Trampa común:** Usar la tensión de alimentación ruidosa `VCC` como referencia `Vref` del ADC sin estabilizarla y luego asumir en el código que `referencia = 3.3` es exacta. Si la batería cae a \(3.1\text{ V}\), todas las lecturas del ADC se sesgan más de un \(6\%\) aunque el sensor no haya cambiado.

#### Ejercicio verificable 5
Un microcontrolador usa un ADC de \(10\) bits (\(2^{10} - 1 = 1023\)) con referencia \(V_{\text{ref}} = 5.0\text{ V}\). Calcula el tamaño de paso (LSB en \(\text{mV}\)), el código entero correspondiente a \(V = 2.0\text{ V}\), la tensión reconstruida y el error de cuantización absoluto.

<details>
<summary>Ver solución comentada</summary>

1. Paso LSB: \(\Delta V = \dfrac{5.0}{1023} \approx 0.004888\text{ V} = 4.89\text{ mV}\).
2. Código cuantizado: \(\text{round}\!\left(\dfrac{2.0}{5.0} \times 1023\right) = \text{round}(409.2) = 409\).
3. Tensión reconstruida: \(\dfrac{409}{1023} \times 5.0 \approx 1.9990\text{ V}\).
4. Error absoluto: \(|1.9990 - 2.0000| \approx 0.0010\text{ V} = 1.0\text{ mV}\) (menor que \(0.5\text{ LSB} = 2.44\text{ mV}\)).

**Respuesta esperada:** \(\text{LSB} \approx 4.89\text{ mV}\), código `409`, reconstruido \(1.9990\text{ V}\), error absoluto \(\approx 1.0\text{ mV}\).

</details>

</details>

### Tema 6: Comunicaciones: modulación y detección de errores · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el bit de paridad par/impar de una trama binaria y verificar la detección de errores de un solo bit.
- Demostrar por qué un bit de paridad simple falla silenciosamente ante un número par de bits alterados (errores dobles).
- Justificar cuándo escalar desde paridad simple hacia códigos CRC (Comprobación de Redundancia Cíclica) en buses industriales e IoT.

**Problema real:** Un sensor de temperatura envía tramas por un enlace serie UART o RS-485 cerca de un variador de frecuencia que genera interferencia electromagnética. Si dos bits de la trama se voltean simultáneamente por una ráfaga de ruido, un chequeo de paridad simple aprobará la trama corrupta y el controlador PID reaccionará ante una temperatura falsa.

**Modelo mental:** La detección de errores añade redundancia estructurada para que solo una fracción de las combinaciones binarias sea «válida». La paridad simple cuenta si el número de unos es par o impar: cambiar \(1\) bit (o \(3, 5, \dots\)) invierte esa paridad y dispara la alarma, pero cambiar \(2\) bits (o cualquier número par) devuelve la paridad al estado original y el error pasa inadvertido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
dato = 0b10110010
paridad = bin(dato).count("1") % 2
recibido = dato ^ 0b00000001
# Un cambio de un bit altera la paridad.
valido = bin(recibido).count("1") % 2 == paridad
print(f"Trama válida: {valido}")
```

```bash
python3 comunicaciones.py
```

```text
Trama válida: False
```

**Trampa común:** Pensar que `valido == True` en una comprobación de paridad significa «el dato llegó intacto». En realidad solo significa «no ocurrió un número impar de errores de bit»; si el ruido invirtió \(2\) bits (`dato ^ 0b00000011`), la función devolverá `True` sobre un dato corrupto.

#### Ejercicio verificable 6
Partiendo de `dato = 0b10110010`, calcula el resultado decimal del dato original y del dato corrupto tras una ráfaga de 2 bits (`recibido = dato ^ 0b00000011`), y comprueba qué devuelve la verificación de paridad `bin(recibido).count("1") % 2 == paridad`.

<details>
<summary>Ver solución comentada</summary>

1. `dato = 0b10110010` equivale a \(128 + 32 + 16 + 2 = 178\), con cuatro unos (`paridad = 0`).
2. Al aplicar XOR con `0b00000011`, se invierten los dos bits menos significativos: `recibido = 0b10110001`, que equivale a \(128 + 32 + 16 + 1 = 177\).
3. `0b10110001` sigue teniendo exactamente cuatro unos (`4 % 2 == 0`), por lo que la comprobación de paridad devuelve `True` (falso negativo: el error doble pasó inadvertido).

**Respuesta esperada:** Original `178`, corrupto `177`, y la verificación de paridad devuelve `True` pese a que el dato cambió.

</details>

</details>

### Tema 7: Señales y sistemas: muestreo, Fourier y convolución · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reproducir el fenómeno de *aliasing* mostrando cómo dos senoides de frecuencias \(f\) y \(f_s - f\) generan muestras idénticas cuando \(f > f_s/2\).
- Aplicar el teorema de muestreo de Nyquist-Shannon (\(f_s > 2 f_{\max}\)) para elegir la frecuencia de muestreo y especificar un filtro analógico *anti-aliasing*.
- Explicar por qué el *aliasing* es irreversible una vez que la señal ha pasado por el ADC.

**Problema real:** Un sensor de vibración de un motor eléctrico muestrea a \(f_s = 10\text{ Hz}\), pero un rodamiento defectuoso vibra a \(7\text{ Hz}\) (o entra interferencia de red a \(50/60\text{ Hz}\)). Sin filtrado previo, esa vibración aparece disfrazada en el espectro digital como una señal falsa de \(3\text{ Hz}\), engañando al sistema de diagnóstico o inyectando oscilaciones erróneas en un lazo de control digital.

**Modelo mental:** Muestrear una señal es tomarle fotografías periódicas cada \(T_s = 1/f_s\) segundos. Igual que las ruedas de un coche en una película parecen girar al revés si la cámara graba muy despacio, una onda que oscila más rápido que la mitad de tu frecuencia de muestreo (\(f_N = f_s/2\)) «se dobla» y se hace indistinguible de una frecuencia más baja. Una vez tomadas las fotos, ningún filtro digital puede saber cuál era la frecuencia original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
import math
fs = 10
a = [math.cos(2 * math.pi * 7 * n / fs) for n in range(10)]
b = [math.cos(2 * math.pi * 3 * n / fs) for n in range(10)]
# El alias se comprueba sobre todas las muestras.
print(f"Diferencia máxima: {max(abs(x-y) for x,y in zip(a,b)):.6f}")
```

```bash
python3 senales.py
```

```text
Diferencia máxima: 0.000000
```

**Trampa común:** Elegir \(f_s\) mirando solo la frecuencia de la señal que *quieres* medir (por ejemplo \(1\text{ Hz}\) de temperatura) e ignorar el ruido de \(50\text{ Hz}\) o \(60\text{ Hz}\) de la red eléctrica que se acopla en los cables. Si muestreas a \(50\text{ Hz}\) una interferencia de \(50\text{ Hz}\), esta se convierte en un sesgo DC constante (*offset*) imposible de distinguir de la temperatura real.

#### Ejercicio verificable 7
Si un ADC muestrea a \(f_s = 20\text{ Hz}\) sin filtro *anti-aliasing* y entra una interferencia senoidal de \(f = 16\text{ Hz}\), ¿a qué frecuencia aparente \(f_{\text{alias}} \in [0, f_s/2]\) aparecerá en el espectro discreto?

<details>
<summary>Ver solución comentada</summary>

1. La frecuencia de Nyquist es \(f_N = f_s / 2 = 10\text{ Hz}\).
2. Como \(f = 16\text{ Hz} > 10\text{ Hz}\), calculamos la distancia al múltiplo entero más cercano de \(f_s = 20\text{ Hz}\): \(f_{\text{alias}} = |f - k f_s| = |16 - 20| = 4\text{ Hz}\).
3. Comprobación: \(\cos(2\pi \cdot 16 n / 20) = \cos(2\pi n - 2\pi \cdot 4 n / 20) = \cos(2\pi \cdot 4 n / 20)\) para todo entero \(n\).

**Respuesta esperada:** Aparecerá con frecuencia aparente \(f_{\text{alias}} = 4\text{ Hz}\).

</details>

</details>

### Tema 8: DSP: filtros digitales y compresión · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Implementar un filtro FIR de media móvil causal de ventana \(M\), \(y[n] = \dfrac{1}{M}\sum_{k=0}^{M-1} x[n-k]\), y calcular su respuesta ante un pico impulsivo.
- Cuantificar el retardo de grupo \(\tau_g = \dfrac{M - 1}{2}\) muestras introducido por una media móvil y evaluar su impacto sobre el margen de fase de un lazo de control.
- Distinguir entre filtrado causal en tiempo real y promediado no causal fuera de línea (*offline*).

**Problema real:** Un sensor de temperatura de RutaFlow sufre picos esporádicos de ruido electromagnético que dispararían falsas alarmas de sobrecalentamiento. Aplicar una media móvil suaviza los picos, pero si el desarrollador agranda demasiado la ventana \(M\), el retardo de fase desestabiliza el controlador de temperatura o retrasa la detección de una falla real.

**Modelo mental:** Una media móvil causal de ventana \(M\) reemplaza cada muestra por el promedio de las últimas \(M\) lecturas. Un pico aislado de altura \(A\) se «aplana» dividiendo su altura por \(M\) (pasa de \(+9^\circ\text{C}\) a \(+3^\circ\text{C}\) con \(M = 3\)), pero a cambio ese pico permanece visible durante \(M\) muestras y el centro de gravedad de la respuesta se retrasa \((M - 1)/2\) pasos temporales. En tiempo real nunca puedes promediar muestras futuras porque aún no han ocurrido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
muestras = [20, 20, 29, 20, 20]
ventana = 3
# Media causal: solo usa presente y pasado.
filtradas = [sum(muestras[i-ventana+1:i+1]) / ventana
             for i in range(ventana-1, len(muestras))]
print(filtradas)
```

```bash
python3 dsp.py
```

```text
[23.0, 23.0, 23.0]
```

**Trampa común:** Usar una media móvil para eliminar picos aislados gigantes (*outliers* de lectura I2C corrupta). Un solo valor erróneo de \(9999^\circ\text{C}\) contamina las siguientes \(M\) salidas de la media móvil; para rechazar *outliers* impulsivos sin sesgar el promedio se usa un **filtro de mediana** antes de la media móvil.

#### Ejercicio verificable 8
Si aplicas una media móvil causal de ventana \(M = 5\) muestras a un sensor muestreado a \(f_s = 20\text{ Hz}\) (\(T_s = 0.05\text{ s}\)), calcula: (a) el retardo de grupo en muestras y en segundos, y (b) el atraso de fase adicional en grados que introduce a una frecuencia de cruce \(\omega_c = 2\text{ rad/s}\).

<details>
<summary>Ver solución comentada</summary>

1. Retardo de grupo en muestras: \(\tau_g = \dfrac{M - 1}{2} = \dfrac{5 - 1}{2} = 2\text{ muestras}\).
2. En segundos: \(\tau_g = 2 \times T_s = 2 \times 0.05 = 0.10\text{ s}\).
3. Atraso de fase en \(\omega_c = 2\text{ rad/s}\): \(\Delta\phi = -\omega_c \tau_g = -2 \times 0.10 = -0.20\text{ rad} \approx -11.46^\circ\).

**Respuesta esperada:** \(\tau_g = 2\text{ muestras}\) (\(0.10\text{ s}\)) y atraso de fase de \(-11.5^\circ\) en \(\omega_c = 2\text{ rad/s}\).

</details>

</details>

### Tema 9: Instrumentación: calibración, DAQ e incertidumbre · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular los parámetros de calibración lineal de dos puntos (pendiente \(m\) y sesgo \(b\)) que mapean cuentas crudas de ADC a unidades físicas trazables (\(y = m x + b\)).
- Validar el modelo de calibración mediante un tercer punto independiente (punto de verificación) y distinguir entre interpolación y extrapolación.
- Diferenciar exactitud, precisión, resolución e incertidumbre al registrar datos en un sistema DAQ o backend IoT.

**Problema real:** Dos sensores de temperatura del mismo lote de fábrica rara vez entregan el mismo código ADC a \(0^\circ\text{C}\) y \(100^\circ\text{C}\) debido a tolerancias de resistencias y deriva del amplificador. Antes de desplegar un nodo de RutaFlow en campo, calibrarlo con dos referencias físicas conocidas (baño de hielo y punto de ebullición ajustado por presión) y verificar un punto intermedio evita errores sistemáticos de varios grados.

**Modelo mental:** Calibrar con dos puntos traza una recta exacta que pasa por las dos referencias: por construcción el error en esos dos puntos es cero, así que **no demuestran** que el sensor sea lineal. Solo un tercer punto independiente (preferiblemente en el medio del rango) revela si la curva física del sensor se arquea (no linealidad) o si tu modelo lineal es confiable. Además, salirte del rango calibrado (extrapolar) dispara la incertidumbre.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
raw_frio, raw_caliente = 102, 902
ref_frio, ref_caliente = 0.0, 100.0
pendiente = (ref_caliente-ref_frio) / (raw_caliente-raw_frio)
offset = ref_frio - pendiente * raw_frio
# Modelo lineal válido entre referencias bajo estas condiciones.
print(f"Temperatura: {pendiente * 502 + offset:.2f} °C")
```

```bash
python3 sensores.py
```

```text
Temperatura: 50.00 °C
```

**Trampa común:** Guardar en la base de datos únicamente la temperatura ya calibrada y descartar la lectura cruda (`raw`) y la versión de los coeficientes de calibración. Si después descubres que el patrón frío estaba a \(2^\circ\text{C}\) y no a \(0^\circ\text{C}\), sin los datos crudos o la metadata de calibración resulta imposible recalcular el histórico.

#### Ejercicio verificable 9
Con el mismo sensor calibrado (`raw_frio = 102 -> 0.0 °C`, `raw_caliente = 902 -> 100.0 °C`), calcula la temperatura estimada para una lectura cruda `raw = 302`. Si un termómetro patrón en ese punto mide \(24.20^\circ\text{C}\), ¿cuál es el error de no linealidad en ese punto de verificación?

<details>
<summary>Ver solución comentada</summary>

1. Pendiente \(m = \dfrac{100.0 - 0.0}{902 - 102} = \dfrac{100}{800} = 0.125^\circ\text{C/cuenta}\) y offset \(b = 0 - 0.125(102) = -12.75^\circ\text{C}\).
2. Para `raw = 302`: \(T_{\text{est}} = 0.125(302) - 12.75 = 37.75 - 12.75 = 25.00^\circ\text{C}\).
3. Error respecto al patrón: \(e = T_{\text{est}} - T_{\text{patrón}} = 25.00 - 24.20 = +0.80^\circ\text{C}\).

**Respuesta esperada:** \(T_{\text{est}} = 25.00^\circ\text{C}\), con un error de verificación de \(+0.80^\circ\text{C}\).

</details>

</details>

### Tema 10: Control automático: realimentación, PID y estabilidad · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Simular en tiempo discreto un lazo de control proporcional (\(u = K_p e\)) con saturación del actuador sobre una planta térmica de primer orden.
- Demostrar algebraicamente por qué un controlador puramente proporcional sobre una planta de tipo 0 presenta un error estacionario permanente distinto de cero (\(e_{ss} > 0\)).
- Explicar el papel de la acción integral (\(K_i\)) para anular el error estacionario y del *anti-windup* cuando el actuador satura.

**Problema real:** Un horno o cámara frigorífica de transporte en RutaFlow usa un calefactor controlado por un lazo proporcional \(P\). Aunque el usuario pide \(25.0^\circ\text{C}\), la temperatura se estanca en \(23.33^\circ\text{C}\) porque el calefactor necesita un error distinto de cero para seguir entregando potencia y compensar las pérdidas de calor hacia el ambiente (\(20^\circ\text{C}\)).

**Modelo mental:** En una planta con pérdidas naturales (como calor escapando por las paredes), mantener la temperatura por encima del ambiente exige inyectar potencia constante todo el tiempo. Con control solo proporcional (\(u = K_p(r - y)\)), si la temperatura llegara a la referencia (\(e = 0\)), la potencia caería a cero y el sistema se enfriaría de nuevo; por eso encuentra un punto de equilibrio por debajo de la consigna. La acción integral acumula ese error residual hasta generar exactamente la potencia de equilibrio necesaria cuando \(e = 0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
temperatura, referencia = 20.0, 25.0
for _ in range(100):
    error = referencia - temperatura
    # Control P con saturación y planta discreta de primer orden.
    potencia = min(10.0, max(0.0, 2 * error))
    temperatura += 0.1 * (potencia - (temperatura - 20))
print(f"Temperatura: {temperatura:.2f} °C")
```

```bash
python3 control.py
```

```text
Temperatura: 23.33 °C
```

**Trampa común:** Elegir un paso de integración de Euler demasiado grande (por ejemplo sustituir `0.1` por `1.0` con \(K_p = 2\)). La ecuación en diferencias se vuelve \(T_{k+1} = T_k + 1.0(2(25 - T_k) - (T_k - 20)) = 70 - 2T_k\), cuyo polo discreto está en \(z = -2\) (\(|z| > 1\)): la simulación explota numéricamente aunque la planta continua sea estable.

#### Ejercicio verificable 10
En el lazo térmico del código (`potencia = Kp * (25 - T)` sin saturar, equilibrio cuando `potencia = T - 20`), calcula analíticamente la temperatura de equilibrio \(T_{ss}\) y el error estacionario \(e_{ss}\) si subes la ganancia proporcional de \(K_p = 2\) a \(K_p = 8\). ¿Qué pasa si además la referencia sube a \(35^\circ\text{C}\) con la saturación en \(10.0\)?

<details>
<summary>Ver solución comentada</summary>

1. En equilibrio con \(K_p = 8\) y \(r = 25^\circ\text{C}\): \(8(25 - T_{ss}) = T_{ss} - 20 \implies 200 - 8T_{ss} = T_{ss} - 20 \implies 9T_{ss} = 220 \implies T_{ss} \approx 24.44^\circ\text{C}\). El error baja a \(e_{ss} = 25 - 24.44 = 0.56^\circ\text{C}\) (la potencia de equilibrio es \(4.44 < 10\), no satura).
2. Si \(r = 35^\circ\text{C}\), se necesitaría `potencia = 35 - 20 = 15`, que supera el límite físico `10.0`. El actuador se satura en \(10.0\) y el equilibrio máximo posible es \(T_{ss} - 20 = 10 \implies T_{ss} = 30.0^\circ\text{C}\) (\(e_{ss} = 5.0^\circ\text{C}\)), independientemente de \(K_p\) o de añadir acción integral.

**Respuesta esperada:** Con \(K_p = 8\) y \(r = 25^\circ\text{C}\): \(T_{ss} = 24.44^\circ\text{C}\) (\(e_{ss} = 0.56^\circ\text{C}\)). Con \(r = 35^\circ\text{C}\), el actuador satura en \(10.0\) y la temperatura máxima alcanzable es \(30.0^\circ\text{C}\).

</details>

</details>

### Tema 11: Potencia: conversión, eficiencia y disipación · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el ciclo de trabajo ideal \(D = V_{\text{out}} / V_{\text{in}}\) de un convertidor reductor conmutado (*buck*) en conducción continua.
- Calcular la potencia de entrada \(P_{\text{in}} = P_{\text{out}} / \eta\) y la potencia disipada en calor \(P_{\text{pérd}} = P_{\text{in}} - P_{\text{out}}\) a partir de la eficiencia \(\eta\).
- Comparar la disipación térmica entre un regulador lineal (LDO) y un convertidor conmutado (*buck*) para elegir la fuente adecuada en un nodo embebido.

**Problema real:** Un nodo IoT alimentado desde la batería de \(12\text{ V}\) de un vehículo necesita \(5\text{ V}\) a \(1\text{ A}\) (\(5\text{ W}\)) para sus sensores y radio. Con un regulador lineal (como un 7805), se desperdician \((12 - 5)\text{ V} \times 1\text{ A} = 7\text{ W}\) en calor, quemando la placa sin un disipador voluminoso; un convertidor *buck* al \(90\%\) de eficiencia reduce esa disipación a solo \(0.556\text{ W}\).

**Modelo mental:** La energía no desaparece: toda la diferencia entre la potencia que entra a una fuente y la potencia útil que entrega a la carga se transforma en calor dentro del regulador. Un regulador lineal funciona como una resistencia variable que «quema» el voltaje sobrante; un convertidor conmutado (*buck*) funciona como un interruptor rápido con un inductor y un condensador que transfieren paquetes de energía con muy pocas pérdidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
vin, vout, corriente, eficiencia = 12, 5, 1, 0.9
duty = vout / vin
pout = vout * corriente
pin = pout / eficiencia
# Las pérdidas se convierten principalmente en calor.
print(f"Duty={duty:.3f}; pérdidas={pin-pout:.3f} W")
```

```bash
python3 potencia.py
```

```text
Duty=0.417; pérdidas=0.556 W
```

**Trampa común:** Usar la eficiencia pico de la portada del datasheet (por ejemplo \(95\%\) a \(1\text{ A}\)) para calcular la autonomía de un dispositivo IoT que pasa el \(99\%\) del tiempo dormido consumiendo \(100\;\mu\text{A}\). A cargas muy ligeras, la corriente de reposo (*quiescent current*) del convertidor domina y la eficiencia real puede caer por debajo del \(30\%\).

#### Ejercicio verificable 11
Compara las pérdidas térmicas y la corriente tomada de la batería de \(12\text{ V}\) para alimentar una carga de \(5\text{ V}\) y \(1\text{ A}\) (\(P_{\text{out}} = 5\text{ W}\)) usando: (a) un convertidor *buck* con \(\eta = 0.90\) y (b) un regulador lineal ideal (LDO) donde \(I_{\text{in}} = I_{\text{out}} = 1\text{ A}\).

<details>
<summary>Ver solución comentada</summary>

1. **Convertidor *buck* (\(\eta = 0.90\)):** \(P_{\text{in}} = 5 / 0.90 = 5.556\text{ W}\), pérdidas \(P_{\text{pérd}} = 0.556\text{ W}\), corriente de entrada \(I_{\text{in}} = P_{\text{in}} / 12 = 0.463\text{ A}\).
2. **Regulador lineal (LDO):** \(I_{\text{in}} = 1.0\text{ A}\), potencia de entrada \(P_{\text{in}} = 12 \times 1.0 = 12.0\text{ W}\), eficiencia \(\eta = 5/12 = 41.7\%\), pérdidas térmicas \(P_{\text{pérd}} = 12.0 - 5.0 = 7.0\text{ W}\) (\(12.6\) veces más calor que el *buck*).

**Respuesta esperada:** *Buck*: \(I_{\text{in}} = 0.463\text{ A}\), pérdidas \(0.556\text{ W}\). Lineal: \(I_{\text{in}} = 1.0\text{ A}\), pérdidas \(7.0\text{ W}\).

</details>

</details>

### Tema 12: PCB: esquemático, ERC, DRC y fabricación · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular el espacio libre (*clearance*) entre dos pistas adyacentes a partir de la distancia centro a centro y sus anchos individuales: \(e = d_{\text{centros}} - \dfrac{w_a + w_b}{2}\).
- Distinguir las comprobaciones de reglas eléctricas (ERC en el esquemático) de las reglas de diseño geométrico y fabricación (DRC en el trazado PCB).
- Identificar por qué una separación insuficiente viola las tolerancias de grabado del fabricante o las distancias de aislamiento por tensión.

**Problema real:** Un prototipo diseñado en KiCad parece correcto en pantalla, pero al enviar los archivos Gerber a fabricación, dos pistas de \(0.30\text{ mm}\) separadas \(0.50\text{ mm}\) centro a centro dejan apenas \(0.20\text{ mm}\) de cobre libre entre ellas, violando el mínimo de \(0.25\text{ mm}\) exigido para aislamiento o proceso de grabado económico y arriesgando cortocircuitos en la placa real.

**Modelo mental:** En una PCB real el cobre tiene grosor, ancho finito y tolerancias de ataque químico. La distancia entre los ejes centrales de dos pistas no es el aire que las separa: debes restar la mitad del ancho de cada pista para hallar el hueco real de sustrato FR-4 entre bordes de cobre. El ERC revisa que la lógica eléctrica del esquemático tenga sentido (sin salidas en cortocircuito ni pines sin conectar), mientras que el DRC revisa que la geometría física sea fabricable y segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
centros_mm, ancho_a, ancho_b, minimo = 0.50, 0.30, 0.30, 0.25
# Distancia de centros menos ambas mitades de pista.
espacio = centros_mm - (ancho_a + ancho_b) / 2
print(f"Espacio={espacio:.2f} mm; cumple={espacio >= minimo}")
```

```bash
python3 pcb.py
```

```text
Espacio=0.20 mm; cumple=False
```

**Trampa común:** Reducir el ancho de una pista de potencia para ganar *clearance* sin verificar su capacidad de corriente (norma IPC-2221). Pasar una pista de \(1\text{ A}\) a \(0.15\text{ mm}\) en cobre de \(1\text{ oz}\) resuelve el error de DRC de separación, pero provoca calentamiento excesivo y caída de tensión parásita.

#### Ejercicio verificable 12
Una pista de alimentación de ancho \(w_a = 0.60\text{ mm}\) corre paralela a una pista de señal de ancho \(w_b = 0.20\text{ mm}\). Si la regla DRC exige un espacio libre mínimo de \(0.25\text{ mm}\), ¿cuál es la distancia mínima centro a centro (\(d_{\text{centros}}\)) permitida entre ambas pistas?

<details>
<summary>Ver solución comentada</summary>

1. De la relación \(c = d_{\text{centros}} - \dfrac{w_a + w_b}{2} \ge c_{\min}\), despejamos \(d_{\text{centros}} \ge c_{\min} + \dfrac{w_a + w_b}{2}\).
2. Sustituyendo los valores: \(d_{\text{centros}} \ge 0.25 + \dfrac{0.60 + 0.20}{2} = 0.25 + 0.40 = 0.65\text{ mm}\).

**Respuesta esperada:** La distancia mínima centro a centro es \(0.65\text{ mm}\).

</details>

</details>

### Tema 13: Sistemas embebidos: RTOS, buses y firmware · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Calcular la utilización de CPU \(U = \sum_i \dfrac{C_i}{T_i}\) de un conjunto de tareas periódicas y compararla con la cota suficiente de Liu y Layland para Rate Monotonic Scheduling (RMS).
- Simular la planificación *preemptive* por prioridad fija (RMS) tick a tick para detectar incumplimientos reales de *deadline*.
- Explicar por qué una utilización total \(U < 1\) no garantiza automáticamente que todas las tareas cumplan sus plazos bajo prioridad fija.

**Problema real:** Un microcontrolador en RutaFlow debe leer el sensor de temperatura cada \(20\text{ ms}\) (duración \(2\text{ ms}\)) y publicar por radio cada \(100\text{ ms}\) (duración \(5\text{ ms}\)). Cuando el equipo agrega una tercera tarea de cifrado o registro en memoria flash, el sistema puede incumplir el *deadline* del lazo de control aunque el promedio de CPU siga por debajo del \(85\%\).

**Modelo mental:** Un RTOS de prioridad fija con desalojo (*preemption*) asigna mayor prioridad a las tareas de periodo más corto (Rate Monotonic): si llega el pulso de muestreo del sensor mientras se está publicando un paquete, el planificador pausa la publicación, atiende el sensor y luego reanuda. Sin embargo, si las tareas de alta prioridad se comen demasiada ventana justo cuando coincide el instante crítico (todas llegan juntas en \(t = 0\)), una tarea de baja prioridad puede quedar sin tiempo antes de su siguiente llegada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
def simular_rms(tareas, horizonte_ms):
    """Planificación por prioridad fija Rate Monotonic (menor periodo = mayor
    prioridad), con preempción real tick a tick (resolución 1 ms). Un deadline
    incumplido se detecta observando la ejecución -- no sumando utilización --:
    ocurre cuando llega una nueva instancia de una tarea y la anterior todavía
    tiene trabajo pendiente."""
    orden = sorted(tareas, key=lambda t: t[2])  # menor periodo primero
    restante = {nombre: 0 for nombre, _, _ in tareas}
    fallos = []
    for tick in range(horizonte_ms):
        for nombre, coste, periodo in tareas:
            if tick % periodo == 0:
                if restante[nombre] > 0:
                    fallos.append((tick, nombre, restante[nombre]))
                restante[nombre] = coste
        activa = next((nombre for nombre, _, _ in orden if restante[nombre] > 0), None)
        if activa:
            restante[activa] -= 1
    return fallos

tareas = [("sensor", 2, 20), ("publicar", 5, 100)]
fallos = simular_rms(tareas, horizonte_ms=200)
print(f"Deadlines incumplidos en 200 ms simulados: {len(fallos)}")
for tick, nombre, pendiente in fallos:
    print(f"  t={tick}ms tarea={nombre}: quedan {pendiente}ms de la instancia anterior")
```

```bash
python3 embebidos.py
```

```text
Deadlines incumplidos en 200 ms simulados: 0
```

**Trampa común:** Ignorar el bloqueo por recursos compartidos (como un bus I2C o un *mutex* de memoria) al calcular tiempos de respuesta. Una tarea de baja prioridad que retiene un *mutex* puede provocar **inversión de prioridad** y hacer que la tarea crítica del sensor pierda su *deadline* aunque la utilización total de CPU sea muy baja.

#### Ejercicio verificable 13
Considera dos tareas periódicas bajo RMS: \(A\) con coste \(C_A = 4\text{ ms}\) y periodo \(T_A = 10\text{ ms}\), y \(B\) con coste \(C_B = 7\text{ ms}\) y periodo \(T_B = 15\text{ ms}\). Calcula la utilización total \(U = C_A/T_A + C_B/T_B\) y determina si la tarea \(B\) cumple su primer *deadline* en \(t = 15\text{ ms}\) (cuando ambas llegan en \(t = 0\)).

<details>
<summary>Ver solución comentada</summary>

1. Utilización total: \(U = \dfrac{4}{10} + \dfrac{7}{15} = 0.40 + 0.4667 = 0.8667\) (\(86.7\% < 100\%\), pero supera la cota suficiente de Liu-Layland para \(n = 2\), que es \(2(\sqrt{2} - 1) \approx 82.8\%\)).
2. En el intervalo \([0, 15)\text{ ms}\), la tarea \(A\) (mayor prioridad) se libera en \(t = 0\text{ ms}\) y en \(t = 10\text{ ms}\), consumiendo \(4 + 4 = 8\text{ ms}\) de CPU.
3. Quedan \(15 - 8 = 7\text{ ms}\) disponibles para \(B\): \(B\) corre durante \([4, 10)\) (\(6\text{ ms}\)) y \([14, 15)\) (\(1\text{ ms}\)), completando exactamente sus \(7\text{ ms}\) en \(t = 15\text{ ms}\). Por tanto, cumple justito el *deadline* (si \(C_B\) subiera a \(8\text{ ms}\), fallaría con \(U = 93.3\% < 100\%\)).

**Respuesta esperada:** \(U = 86.7\%\); \(B\) termina exactamente en \(t = 15\text{ ms}\) y cumple su primer *deadline* sin holgura.

</details>

</details>

### Tema 14: Programación de bajo nivel: C, memoria y depuración · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Empaquetar y desempaquetar enteros de 16 bits sin signo (`uint16_t`) especificando explícitamente el orden de bytes (*endianness*) en un contrato binario.
- Diagnosticar fallos silenciosos cuando un microcontrolador *little-endian* y un protocolo de red *big-endian* interpretan la misma trama en orden inverso.
- Calcular el rango representable y los riesgos de desbordamiento (*overflow*) en enteros con y sin signo de ancho fijo.

**Problema real:** Un microcontrolador ARM Cortex-M (*little-endian*) envía por radio el valor crudo de temperatura `513` (`0x0201`) en dos bytes `[0x01, 0x02]`. Si el servidor backend o un PLC industrial desempaqueta esos dos bytes en orden *big-endian* (`>H`), lee `0x0102 = 258`, corrompiendo por completo la telemetría de RutaFlow sin lanzar ningún error de sintaxis.

**Modelo mental:** La memoria es una fila plana de bytes numerados, pero un entero de 16 o 32 bits ocupa varios bytes consecutivos. El *endianness* define qué extremo del número se guarda primero: *little-endian* (`<`) coloca el byte menos significativo en la dirección más baja (`513 = 0x0201` -> `01 02`), mientras que *big-endian* (`>`, orden de red) coloca primero el byte más significativo (`02 01`). Un protocolo binario solo es confiable si emisor y receptor fijan el contrato de formato de forma explícita.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
import struct
medicion = 513
# Contrato explícito: dos bytes, sin signo, little-endian.
trama = struct.pack("<H", medicion)
print(trama.hex(), struct.unpack("<H", trama)[0])
```

```bash
python3 bajo-nivel.py
```

```text
0102 513
```

**Trampa común:** Usar `struct.pack("H", medicion)` sin prefijo `<` o `>` (orden nativo de la máquina). El código pasará todas las pruebas unitarias en tu portátil x86, pero fallará en producción si se comunica con un sensor I2C o un protocolo de red que transmite en *big-endian*.

#### Ejercicio verificable 14
El emisor empaqueta el entero `medicion = 1000` en formato *little-endian* de 16 bits sin signo (`struct.pack("<H", 1000)`). Determina los dos bytes en hexadecimal que viajan por el cable y qué valor entero leerá un receptor que por error desempaquete esa misma trama con `struct.unpack(">H", trama)[0]`.

<details>
<summary>Ver solución comentada</summary>

1. En hexadecimal, \(1000 = 3 \times 256 + 232 = \text{0x03E8}\) (MSB = `0x03`, LSB = `0xE8`).
2. En *little-endian* (`<H`), primero va el LSB y luego el MSB: los bytes transmitidos son `e8 03`.
3. Si el receptor lee `e8 03` como *big-endian* (`>H`), interpreta `0xE803` \(= 232 \times 256 + 3 = 59\,395\).

**Respuesta esperada:** Bytes transmitidos `e803`; el receptor *big-endian* leerá erróneamente `59395`.

</details>

</details>

### Tema 15: Electromagnetismo: Faraday y líneas de transmisión · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Aplicar la ley de inducción de Faraday \(\varepsilon = -N \dfrac{d\Phi_B}{dt} = -N A \dfrac{dB}{dt}\) para estimar la tensión de ruido inducida en un lazo de cableado o PCB.
- Explicar cómo el área de lazo \(A\) entre una pista de señal y su retorno de tierra determina la susceptibilidad a interferencias electromagnéticas (EMI).
- Aplicar técnicas prácticas de mitigación (par trenzado, plano de tierra continuo, separación de cargas inductivas) en el diseño de sensores y controladores.

**Problema real:** Un cable de termopar o de sensor analógico pasa paralelo a un conductor de motor que conmuta corriente rápidamente. El campo magnético variable atraviesa el área abierta entre el hilo de señal y el hilo de retorno, induciendo pulsos de varios milivoltios que se suman directamente a la lectura del sensor y perturban el lazo de control.

**Modelo mental:** Cualquier bucle cerrado de cable o pistas de cobre actúa involuntariamente como el devanado secundario de un transformador aéreo. La ley de Faraday dice que el voltaje parásito inducido es directamente proporcional al **área** del bucle \(A\) y a la rapidez con que cambia el campo magnético \(\Delta B / \Delta t\). Como no siempre puedes apagar los motores vecinos, tu mejor defensa es encoger el área \(A\) casi a cero (pegando la señal a su retorno mediante par trenzado o un plano de masa continuo).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
area, cambio_campo, intervalo = 0.001, 0.01, 0.001
# Campo uniforme y perpendicular; una sola vuelta.
voltaje = -area * cambio_campo / intervalo
print(f"Tensión inducida: {voltaje:.3f} V")
```

```bash
python3 electromagnetismo.py
```

```text
Tensión inducida: -0.010 V
```

**Trampa común:** Asumir que reducir la frecuencia de repetición de un PWM reduce el ruido inducido si los flancos de subida siguen siendo igual de rápidos. La tensión inducida depende de \(dB/dt\) (la pendiente instantánea durante la conmutación \(\Delta t\)), no solo de la frecuencia promedio del PWM.

#### Ejercicio verificable 15
En el circuito del ejemplo (\(A = 0.001\text{ m}^2\), \(\Delta B = 0.01\text{ T}\)), si un conmutador más rápido realiza el mismo cambio de campo en \(\Delta t = 0.2\text{ ms}\) (\(0.0002\text{ s}\)), calcula la nueva tensión inducida. Luego calcula a qué área máxima \(A_{\max}\) (en \(\text{cm}^2\)) debes reducir el lazo de cableado para mantener el ruido inducido en magnitud \(\le 1\text{ mV}\) (\(0.001\text{ V}\)).

<details>
<summary>Ver solución comentada</summary>

1. Con \(\Delta t = 0.0002\text{ s}\): \(\varepsilon = -0.001 \times \dfrac{0.01}{0.0002} = -0.050\text{ V}\) (\(-50\text{ mV}\), cinco veces mayor).
2. Para limitar \(|\varepsilon| \le 0.001\text{ V}\): \(A_{\max} \cdot \dfrac{0.01}{0.0002} \le 0.001 \implies 50\,A_{\max} \le 0.001 \implies A_{\max} \le 2 \times 10^{-5}\text{ m}^2 = 0.2\text{ cm}^2\).

**Respuesta esperada:** Nueva tensión inducida \(-0.050\text{ V}\); área máxima permitida \(A_{\max} = 2 \times 10^{-5}\text{ m}^2\) (\(0.2\text{ cm}^2\)).

</details>

</details>

### Tema 16: Gestión profesional: requisitos, riesgos y evidencia · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Traducir una necesidad de producto en criterios de aceptación cuantitativos y verificables (por ejemplo error máximo absoluto \(\le 0.5^\circ\text{C}\) en todo el rango de operación).
- Evaluar automáticamente evidencia experimental contra umbrales de aceptación y documentar las condiciones bajo las cuales la prueba es válida.
- Distinguir entre error medio (que puede ocultar picos peligrosos) y error máximo absoluto (\(\max_i |r_i - y_i|\)) al aprobar un sensor o controlador.

**Problema real:** Un equipo entrega el sensor de temperatura de RutaFlow asegurando que «funciona bien» porque el error promedio en tres pruebas fue de \(0.1^\circ\text{C}\), pero en la zona de congelación el error alcanzó \(1.2^\circ\text{C}\) y echó a perder una carga farmacéutica. Un criterio de aceptación formal basado en peor caso y trazabilidad de evidencia evita aprobar prototipos frágiles.

**Modelo mental:** En ingeniería profesional, un requisito que no se puede medir no existe. Un buen criterio de aceptación fija tres cosas antes de correr el experimento: la magnitud y sus unidades (\(\text{error absoluto en } ^\circ\text{C}\)), el umbral de pasa/falla (\(\le 0.5^\circ\text{C}\)) y la cobertura de la prueba (en qué puntos del rango y bajo qué condiciones ambientales se midió). Aprobar una prueba demuestra cumplimiento **solo** dentro de esa cobertura, nunca fuera de ella.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
referencias = [0, 25, 50]
medidas = [0.2, 25.4, 49.7]
# La aceptación parte de un requisito medible.
errores = [abs(a-b) for a,b in zip(referencias, medidas)]
print(f"Error máximo={max(errores):.2f} °C; acepta={max(errores) <= 0.5}")
```

```bash
python3 gestion.py
```

```text
Error máximo=0.40 °C; acepta=True
```

**Trampa común:** Cambiar el umbral de aceptación *después* de ver fallar el prototipo (por ejemplo relajar \(0.5^\circ\text{C}\) a \(0.8^\circ\text{C}\) sin análisis de impacto en el sistema completo) o eliminar «muestras molestas» sin investigar su causa raíz física.

#### Ejercicio verificable 16
Un lote de pruebas entrega referencias `[0, 25, 50] °C` y medidas `[-0.3, 25.6, 49.8] °C` frente al requisito de error máximo absoluto \(\le 0.5^\circ\text{C}\). Calcula: (a) el error medio con signo, (b) el error máximo absoluto, y (c) el veredicto de aceptación (`True`/`False`), explicando por qué el error medio sería engañoso aquí.

<details>
<summary>Ver solución comentada</summary>

1. Errores con signo (\(m_i - r_i\)): `[-0.3, +0.6, -0.2] °C`. Error medio con signo: \((-0.3 + 0.6 - 0.2)/3 = +0.033^\circ\text{C}\) (parece casi perfecto porque se cancelan los signos).
2. Errores absolutos: `[0.3, 0.6, 0.2] °C`. Error máximo absoluto: \(0.60^\circ\text{C}\).
3. Como \(0.60^\circ\text{C} > 0.50^\circ\text{C}\), el veredicto es `acepta = False`.

**Respuesta esperada:** Error medio con signo \(+0.033^\circ\text{C}\), error máximo absoluto \(0.60^\circ\text{C}\), veredicto `acepta = False`.

</details>

</details>

### Tema 17: PLC y control industrial: ciclo de scan e IEC 61131-3 · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Modelar un enclavamiento (*interlock*) de seguridad industrial en lógica determinista y verificar que una orden de marcha nunca habilita un actuador si falta un permisivo o existe alarma.
- Describir las tres fases del ciclo de *scan* de un PLC (lectura de entradas, ejecución de programa, actualización de salidas) y su relación con la latencia de respuesta.
- Verificar circuitos no lineales con diodos y Zener mediante hipótesis de conducción comprobadas simultáneamente por KCL y desigualdades de tensión/corriente.

**Problema real:** En una cinta transportadora o prensa industrial controlada por un PLC bajo norma IEC 61131-3, el operario pulsa «Marcha» mientras una guarda de seguridad sigue abierta. El enclavamiento (*interlock*) debe bloquear el motor de forma determinista en el mismo ciclo de *scan*; al mismo tiempo, las tarjetas de entrada/salida protegen el PLC frente a sobretensiones usando redes de diodos y Zener cuyo estado de conducción debe verificarse exactamente.

**Modelo mental:** Un PLC no ejecuta eventos impredecibles como un sistema operativo de escritorio: repite eternamente un ciclo determinista llamado *scan* (leer todas las entradas a una imagen en memoria -> evaluar toda la lógica -> escribir todas las salidas a la vez). Un *interlock* es una cadena de compuertas `AND` donde **todos** los permisivos deben cumplirse y ninguna alarma puede estar activa; si una sola condición falla, la salida cae inmediatamente a estado seguro (`False`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```python
entradas = {"marcha": True, "puerta_cerrada": False, "alarma": False}
# Interlock: marcha solicitada no basta para habilitar motor.
motor = entradas["marcha"] and entradas["puerta_cerrada"] and not entradas["alarma"]
print(f"Motor habilitado: {motor}")
```

```bash
python3 plc.py
```

```text
Motor habilitado: False
```

```bash
mkdir practica-diodos && cd practica-diodos
```

```python
from fractions import Fraction as F

izquierda, derecha = F(0), F(-10)
x, y, z, u = F(1, 2), F(0), F(-2), F(-10)
w = y - 10
# Corrientes orientadas de ánodo a cátodo según la lista de conexiones.
i2 = (y - z) / 1000
i3 = (z - y) / 1000
i4 = (w - u) / 1000
i1 = (8 - x) / 3000 - i2

# KCL en los cuatro nodos desconocidos.
assert (x - 8) / 3000 + i1 + i2 == 0
assert (y - z) / 1000 + (w - u) / 1000 - i2 == 0
assert (z - y) / 1000 - i3 == 0
assert (u - w) / 1000 + i4 == 0
# Cada hipótesis debe satisfacer tanto tensión como corriente.
assert x - izquierda == F(1, 2) and i1 > 0
assert x - y == F(1, 2) and i2 > 0
assert derecha - z == -8 and i3 < 0
assert -8 < u - derecha < F(1, 2) and i4 == 0

print(f"D1 directa: {float(i1 * 1000):.3f} mA")
print(f"D2 directa: {float(i2 * 1000):.3f} mA")
print(f"D3 ruptura Zener: {float(-i3 * 1000):.3f} mA (sentido inverso)")
print("D4 bloqueado: 0.000 mA")
```

```bash
python3 diodos.py
```

**Trampa común:** En el análisis de circuitos con diodos (como `diodos.py`), comprobar únicamente las ecuaciones de nodos (KCL) sin verificar el signo de las corrientes y las desigualdades de tensión de cada diodo supuesto. Una hipótesis falsa (suponer un diodo en directa cuando la corriente resultante sale negativa) satisface KCL algebraicamente pero es físicamente imposible.

#### Ejercicio verificable 17
Un PLC con tiempo de *scan* fijo de \(10\text{ ms}\) evalúa `motor = marcha and puerta_cerrada and not alarma`. (a) Si en el instante \(t = 1\text{ ms}\) (justo después de la lectura de entradas del primer *scan*) se abre la puerta (`puerta_cerrada = False`), ¿en qué tiempo máximo aproximado en el peor caso se desenergizará la salida del motor? (b) En `diodos.py`, calcula el valor exacto en \(\text{mA}\) de \(i_1\) y \(i_2\).

<details>
<summary>Ver solución comentada</summary>

1. **(a) Peor caso de latencia del *scan*:** Como la puerta se abrió justo después de la lectura de entradas en \(t = 0\text{ ms}\), el cambio no se leerá hasta el inicio del segundo *scan* (\(t = 10\text{ ms}\)) y la salida física se actualizará al final de ese segundo *scan* (\(t = 20\text{ ms}\)), es decir, casi \(2\) ciclos de *scan* (\(\approx 19\text{--}20\text{ ms}\)).
2. **(b) Corrientes en `diodos.py`:** Con \(x = 1/2\text{ V}\), \(y = 0\text{ V}\), \(z = -2\text{ V}\):
   - \(i_2 = \dfrac{y - z}{1000} = \dfrac{0 - (-2)}{1000} = 2\text{ mA}\).
   - \(i_1 = \dfrac{8 - 0.5}{3000} - i_2 = \dfrac{7.5}{3000} - 0.002 = 0.0025 - 0.002 = 0.0005\text{ A} = 0.5\text{ mA}\).

**Respuesta esperada:** (a) Hasta \(2\) ciclos de *scan* (\(\approx 20\text{ ms}\)); (b) \(i_1 = 0.500\text{ mA}\) y \(i_2 = 2.000\text{ mA}\).

</details>

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Electrónica, sensores y control para software e IoT** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Electrónica, sensores y control para software e IoT** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Electrónica, sensores y control para software e IoT** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
