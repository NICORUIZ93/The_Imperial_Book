# Módulo 5: Sistemas de control y diagramas de bloques

Qué es un sistema de control, cuáles son sus partes y cómo combinar bloques para llegar a una sola función de transferencia.

**Al terminar podrás:**

- Explicar lazo abierto y lazo cerrado con ejemplos.
- Enumerar y definir los elementos de cualquier sistema (punto 1 del Parcial 1).
- Reducir diagramas: serie, paralelo y realimentación.

> **De dónde venimos:** En el [Módulo 4: Ecuaciones y G(s)](/curso/control-1/4) cerraste *Práctica verificable de Ecuaciones y G(s)*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Sistemas de control y diagramas de bloques**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: ¿Qué es un sistema de control? · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Distinguir la arquitectura de lazo abierto frente a la de lazo cerrado mediante la presencia de realimentación de la salida \(Y(s)\).
- Evaluar cuantitativamente el rechazo de perturbaciones \(D(s)\) usando la sensibilidad \(Y(s)/D(s) = \frac{1}{1 + C(s)G_p(s)}\).
- Comparar el comportamiento de un proceso físico (como un tanque lineal) bajo control proporcional (P) y proporcional-integral (PI).

> **Problema real:** Un horno industrial que regula temperatura en lazo abierto con una potencia fija se enfría cada vez que se abre la puerta o cambia la temperatura ambiente. Sin medir la temperatura real ni corregir el error, el proceso pierde calidad y repetibilidad frente a cualquier perturbación externa.

> **Modelo mental:** El lazo abierto actúa "a ciegas" siguiendo una receta preestablecida; el lazo cerrado compara continuamente lo que quieres (\(R\)) con lo que realmente ocurre (\(Y\)) y usa la diferencia (\(E = R - Y\)) para empujar la planta hacia la referencia y atenuar perturbaciones por un factor \(1 + C G_p\).

#### CÓMO FUNCIONA
![Diagrama de bloques de lazo cerrado](content/figures/control-1/lazo-cerrado.svg)

En un sistema en **lazo abierto**, la acción de control se calcula únicamente a partir de la referencia \(R(s)\), sin medir la salida real \(Y(s)\). Si aparece una perturbación aditiva \(D(s)\) a la salida de la planta \(G_p(s)\), el efecto sobre la salida es directo:
\[
Y_{\text{abierto}}(s) = G_p(s)\,U(s) + D(s)
\]

En un sistema en **lazo cerrado** con realimentación negativa unitaria, el controlador \(C(s)\) actúa sobre el error \(E(s) = R(s) - Y(s)\). Cuando la referencia es nula (\(R(s)=0\)) y entra una perturbación \(D(s)\), la ganancia de lazo \(L(s) = C(s)G_p(s)\) atenúa su impacto:
\[
\frac{Y(s)}{D(s)} = \frac{1}{1 + C(s)G_p(s)}
\]
Cuanto mayor es la magnitud de \(C(s)G_p(s)\), menor es la desviación causada por la perturbación, aunque aumentar demasiado la ganancia puede comprometer la estabilidad o saturar el actuador.

#### Glosario del tema
- **Lazo cerrado (realimentación negativa):**
  - **Definición técnica:** Configuración en la que la señal de salida \(Y(s)\) se mide y se resta de la referencia \(R(s)\) para generar la señal de error \(E(s) = R(s) - Y(s)\) que excita al controlador.
  - **En palabras sencillas:** Un sistema que mira continuamente el resultado obtenido y corrige su acción hasta acercarse a la meta.
  - **Ejemplo:** Un control de crucero automotriz que mide la velocidad real y abre más el acelerador al subir una pendiente.
  - **Error típico:** Confundir un temporizador automático (como un microondas) con un sistema de lazo cerrado; aunque sea automático, no mide la temperatura del alimento.
- **Perturbación (\(D(s)\)):**
  - **Definición técnica:** Señal exógena no manipulada que ingresa a la planta y tiende a desviar la variable controlada \(Y(s)\) de su referencia.
  - **En palabras sencillas:** Cualquier factor externo indeseado que empuja al proceso fuera de su punto de operación.
  - **Ejemplo:** Una ráfaga de viento sobre un dron o la entrada de fluido más frío en un intercambiador de calor.
  - **Error típico:** Suponer que calibrar mejor el modelo en lazo abierto elimina las perturbaciones; sin realimentación, ninguna calibración previa compensa una perturbación imprevista.
- **Saturación del actuador:**
  - **Definición técnica:** Limitación física no lineal donde la señal manipulada \(u(t)\) queda recortada entre un mínimo y un máximo (\(u_{\min} \le u(t) \le u_{\max}\)), impidiendo aplicar la acción calculada por el controlador.
  - **En palabras sencillas:** Pedirle a una válvula que abra al 150 % cuando físicamente solo llega al 100 %.
  - **Ejemplo:** En el simulador del tanque, el caudal queda limitado al intervalo \([0,\;1.5]\ \text{m}^3/\text{s}\).
  - **Error típico:** Integrar el error sin freno mientras el actuador está saturado (windup), provocando sobreimpulsos largos cuando el error cambia de signo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
# Compara lazo abierto vs. lazo cerrado ante una perturbación D=1,
# usando Y/D = 1/(1+C*Gp) (se demuestra más adelante, en el Tema 3).
Gp = 10  # ganancia de la planta
C = 10   # ganancia del controlador
D = 1    # perturbación

y_abierto = D
y_cerrado = D / (1 + C * Gp)
print("lazo_abierto:", y_abierto)
print("lazo_cerrado:", y_cerrado)
```

```bash
python3 verificacion.py
```

```python
#!/usr/bin/env python3
"""Simula un tanque lineal con control P y PI; solo usa la biblioteca estándar."""

import argparse
import csv
from pathlib import Path

AREA = 2.0       # m²
SALIDA = 0.5     # m²/s; q_salida = SALIDA * altura
PASO = 0.02      # s
DURACION = 50.0  # s
CAMBIO = 5.0     # s

def simular(kp: float, ki: float) -> list[tuple[float, float, float, float]]:
    altura = 1.0
    integral = 0.0
    filas = []
    for n in range(round(DURACION / PASO) + 1):
        tiempo = n * PASO
        referencia = 1.0 if tiempo < CAMBIO else 1.5
        error = referencia - altura
        caudal_libre = 0.5 + kp * error + ki * integral
        caudal = max(0.0, min(1.5, caudal_libre))
        filas.append((tiempo, referencia, altura, caudal))
        if n < round(DURACION / PASO):
            if 0.0 < caudal_libre < 1.5 or (caudal == 0 and error > 0) or (caudal == 1.5 and error < 0):
                integral += error * PASO
            altura += (caudal - SALIDA * altura) / AREA * PASO
    return filas

def guardar_csv(ruta: Path, filas: list[tuple[float, float, float, float]]) -> None:
    with ruta.open("w", newline="", encoding="utf-8") as archivo:
        escritor = csv.writer(archivo)
        escritor.writerow(("tiempo_s", "referencia_m", "altura_m", "caudal_m3_s"))
        escritor.writerows((f"{valor:.4f}" for valor in fila) for fila in filas)

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--salida", type=Path, default=Path("."))
    args = parser.parse_args()
    args.salida.mkdir(parents=True, exist_ok=True)
    for nombre, kp, ki in (("P", 0.8, 0.0), ("PI", 0.8, 0.15)):
        filas = simular(kp, ki)
        guardar_csv(args.salida / f"tanque-{nombre}.csv", filas)
        final = filas[-1][2]
        print(f"{nombre}: altura_final={final:.3f} m; error_final={1.5-final:.3f} m")

if __name__ == "__main__":
    main()
```

> **Trampa común:** Usar signo positivo en la realimentación (\(E = R + Y\)) en lugar de negativo (\(E = R - Y\)). En vez de atenuar la perturbación con \(1/(1 + C G_p)\), la realimentación positiva produce \(1/(1 - C G_p)\), lo que amplifica errores y desestabiliza la planta.

#### Ejercicio verificable 1
En un sistema con planta \(G_p = 5\) y controlador proporcional \(C = 4\) en realimentación negativa unitaria, ingresa una perturbación constante \(D = 2\) a la salida de la planta (con referencia \(R = 0\)). ¿Cuál es el valor de la salida en lazo abierto y en lazo cerrado, y en qué porcentaje se reduce el efecto de la perturbación?

<details>
<summary>Ver solución comentada</summary>

1. En **lazo abierto**, la perturbación pasa íntegra a la salida: \(y_{\text{abierto}} = D = 2\).
2. En **lazo cerrado**, se aplica la función de sensibilidad:
\[
y_{\text{cerrado}} = \frac{D}{1 + C\,G_p} = \frac{2}{1 + 4 \cdot 5} = \frac{2}{21} \approx 0.0952
\]
3. La reducción porcentual es \(\frac{2 - 2/21}{2} \times 100\% = \frac{20}{21} \times 100\% \approx 95.24\%\).

</details>

**Respuesta esperada:** \(y_{\text{abierto}} = 2\), \(y_{\text{cerrado}} = 2/21 \approx 0.0952\) (reducción del \(95.24\%\)).

</details>

### Tema 2: Los elementos de un lazo de control · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Identificar y definir los seis componentes esenciales de un lazo de control: variable controlada, planta, sensor, actuador, controlador y perturbación.
- Mapear cada señal física (\(r(t)\), \(e(t)\), \(u(t)\), \(y(t)\), \(d(t)\)) al bloque correspondiente en un proceso industrial o mecatrónico.
- Diferenciar entre la variable manipulada (salida del actuador) y la variable controlada (salida de la planta).

> **Problema real:** Al diseñar o auditar el control de temperatura de un horno de tratamiento térmico, confundir el actuador (resistencia eléctrica) con el controlador (PLC o microcontrolador) lleva a especificaciones erróneas de potencia, cableado y modelado dinámico.

> **Modelo mental:** Un lazo de control funciona como un cuerpo humano regulando una tarea: el **sensor** son los ojos que miden la **variable controlada**, el **controlador** es el cerebro que compara con la referencia y decide, el **actuador** son los músculos que aplican energía sobre la **planta**, y la **perturbación** es cualquier empujón externo.

#### CÓMO FUNCIONA
Todo sistema de control realimentado se descompone en bloques funcionales bien definidos que intercambian señales físicas:

1. **Referencia o setpoint (\(r(t)\)):** valor deseado para la variable de interés.
2. **Comparador (punto suma):** calcula el error \(e(t) = r(t) - y_m(t)\), donde \(y_m(t)\) es la salida medida por el sensor.
3. **Controlador (\(C(s)\)):** algoritmo o circuito que transforma el error \(e(t)\) en una señal de mando de baja potencia.
4. **Actuador:** dispositivo de potencia (válvula proporcional, motor, resistencia con relé de estado sólido) que convierte la señal de mando en una **variable manipulada** capaz de modificar el estado físico de la planta.
5. **Planta o proceso (\(G_p(s)\)):** sistema físico cuya dinámica se desea gobernar.
6. **Sensor o transductor (\(H(s)\)):** mide la **variable controlada** \(y(t)\) y la traduce a una señal eléctrica o digital comparable con la referencia.
7. **Perturbación (\(d(t)\)):** entrada no controlada que altera \(y(t)\).

#### Glosario del tema
- **Variable manipulada vs. variable controlada:**
  - **Definición técnica:** La variable manipulada es la magnitud física que el actuador modifica directamente sobre la planta; la variable controlada es la magnitud de salida que se desea mantener en la referencia.
  - **En palabras sencillas:** Lo que mueves para controlar (perilla o válvula) frente a lo que realmente quieres regular (temperatura o nivel).
  - **Ejemplo:** En un horno eléctrico, la potencia entregada por la resistencia es la variable manipulada y la temperatura interna (\(180\ ^\circ\text{C}\)) es la variable controlada.
  - **Error típico:** Llamar "variable controlada" a la corriente del actuador cuando el objetivo del lazo es regular la temperatura o la posición.
- **Transductor / Sensor (\(H(s)\)):**
  - **Definición técnica:** Elemento de medición que convierte una magnitud física de la planta en una señal interpretable por el controlador, aportando su propia ganancia y dinámica \(H(s)\).
  - **En palabras sencillas:** El instrumento que traduce lo que pasa en el mundo físico a voltios o números.
  - **Ejemplo:** Un termopar tipo K que convierte la temperatura del horno en milivoltios.
  - **Error típico:** Asumir siempre \(H(s) = 1\) sin verificar si el sensor tiene retardo térmico significativo o una ganancia de escala distinta de la unidad.
- **Actuador:**
  - **Definición técnica:** Etapa de conversión energética que traduce la señal de control de baja potencia en fuerza, par, caudal o flujo de calor sobre la planta.
  - **En palabras sencillas:** El músculo del sistema que ejecuta la orden del controlador.
  - **Ejemplo:** Una válvula neumática proporcional que regula el caudal de entrada a un tanque.
  - **Error típico:** Confundir el controlador (lógica de decisión) con el actuador (elemento que entrega energía al proceso).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
sistema = {
    "variable": "temperatura (180 C)",
    "planta": "horno con aire y paredes",
    "sensor": "termopar",
    "actuador": "resistencia electrica",
    "controlador": "calcula error y decide la accion",
    "perturbacion": "apertura de la puerta",
}
for elemento, definicion in sistema.items():
    print(f"{elemento}: {definicion}")
```

```bash
python3 verificacion.py
```

> **Trampa común:** Identificar la **perturbación** como si fuera la referencia o un fallo del sensor. La perturbación actúa físicamente sobre la planta (por ejemplo, abrir la puerta del horno o aumentar el caudal de salida de un tanque), mientras que el ruido de medición entra en la rama del sensor \(H(s)\).

#### Ejercicio verificable 2
En un sistema automático que mantiene el nivel de agua de un tanque industrial en \(1.5\ \text{m}\) mediante una electroválvula proporcional en la tubería de entrada, un sensor ultrasónico de nivel en el techo, un PLC con algoritmo PI y una válvula manual de drenaje que los operarios abren de forma variable, identifica los seis elementos del lazo de control.

<details>
<summary>Ver solución comentada</summary>

- **Variable controlada:** nivel de agua en el tanque (referencia: \(1.5\ \text{m}\)).
- **Planta:** el tanque de almacenamiento y el volumen de líquido contenido.
- **Sensor:** sensor ultrasónico de nivel.
- **Actuador:** electroválvula proporcional en la tubería de entrada (variable manipulada: caudal de entrada).
- **Controlador:** PLC que ejecuta el algoritmo PI sobre el error de nivel.
- **Perturbación:** variación del caudal de drenaje cuando los operarios abren o cierran la válvula manual.

</details>

**Respuesta esperada:** Variable: nivel (\(1.5\ \text{m}\)); Planta: tanque; Sensor: ultrasónico; Actuador: electroválvula proporcional; Controlador: PLC con PI; Perturbación: caudal de drenaje variable.

</details>

### Tema 3: Álgebra de bloques · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- Reducir bloques conectados en serie (\(G_1 G_2\)), paralelo (\(G_1 \pm G_2\)) y realimentación negativa (\(\frac{G}{1 + GH}\)) a una única función de transferencia equivalente \(T(s)\).
- Aplicar el movimiento de puntos de suma y puntos de ramificación preservando la equivalencia algebraica de las señales.
- Verificar simbólicamente la reducción de lazos cerrados en Python con `sympy`.

> **Problema real:** Un servomecanismo real combina el controlador, la etapa de potencia, el motor DC, la caja reductora y el tacómetro en múltiples lazos anidados. Antes de analizar estabilidad o respuesta transitoria, necesitas colapsar ese diagrama en una sola función de transferencia \(T(s) = Y(s)/R(s)\).

> **Modelo mental:** El álgebra de bloques es simplemente álgebra lineal en el dominio de Laplace dibujada con flechas: cada bloque multiplica su entrada por \(G(s)\), cada punto suma combina señales y cada lazo cerrado resuelve una ecuación lineal en \(Y(s)\) de la forma \(Y = G(R - HY)\).

#### CÓMO FUNCIONA
Las tres reglas fundamentales del álgebra de bloques permiten reducir la gran mayoría de los diagramas de Control I:

1. **Bloques en serie (cascada):** si la salida de \(G_1(s)\) entra directamente en \(G_2(s)\) sin efecto de carga, la transferencia equivalente es el producto:
\[
G_{\text{serie}}(s) = G_1(s)\,G_2(s)
\]
2. **Bloques en paralelo:** si una misma señal entra a \(G_1(s)\) y \(G_2(s)\) y sus salidas se suman o restan, la transferencia equivalente es la suma algebraica:
\[
G_{\text{paralelo}}(s) = G_1(s) \pm G_2(s)
\]
3. **Lazo de realimentación:** con rama directa \(G(s)\) y rama de realimentación \(H(s)\), se cumple \(Y(s) = G(s)\bigl(R(s) \mp H(s)Y(s)\bigr)\), de donde:
\[
T(s) = \frac{Y(s)}{R(s)} = \frac{G(s)}{1 \pm G(s)H(s)}
\]
El signo del denominador es **opuesto** al signo del punto suma: realimentación negativa (\(-\)) da \(1 + GH\), y realimentación positiva (\(+\)) da \(1 - GH\).

Cuando hay lazos anidados, se reduce siempre **de adentro hacia afuera**, moviendo puntos de ramificación o suma solo cuando sea necesario para desacoplar lazos cruzados.

#### Glosario del tema
- **Función de transferencia en lazo cerrado (\(T(s)\)):**
  - **Definición técnica:** Cociente \(T(s) = Y(s)/R(s)\) entre la salida y la referencia con condiciones iniciales nulas y perturbaciones en cero.
  - **En palabras sencillas:** La fórmula única que resume cómo responde todo el lazo completo cuando cambias la consigna.
  - **Ejemplo:** Para \(G(s) = \frac{10}{s+2}\) con realimentación unitaria (\(H(s)=1\)), resulta \(T(s) = \frac{10}{s+12}\).
  - **Error típico:** Olvidar el signo de la realimentación y escribir \(1 - GH\) en un lazo negativo, o sumar \(G + H\) en lugar de multiplicar \(GH\) en el denominador.
- **Ganancia de lazo (\(L(s) = G(s)H(s)\)):**
  - **Definición técnica:** Producto de todas las funciones de transferencia recorridas al dar una vuelta completa alrededor del lazo cerrado.
  - **En palabras sencillas:** Cuánto se amplifica o atenúa una señal al recorrer el circuito completo de ida y vuelta.
  - **Ejemplo:** Si \(G(s) = \frac{5}{s+1}\) y \(H(s) = 2\), entonces \(L(s) = \frac{10}{s+1}\).
  - **Error típico:** Confundir \(G(s)\) (rama directa) con \(L(s) = G(s)H(s)\) cuando \(H(s) \ne 1\); en el numerador de \(T(s)\) va solo \(G(s)\), nunca \(GH\).
- **Punto de ramificación (bifurcación):**
  - **Definición técnica:** Nodo donde una misma señal se distribuye sin dividirse ni atenuarse hacia dos o más bloques simultáneamente.
  - **En palabras sencillas:** Una "T" de señal que copia exactamente el mismo valor hacia dos caminos distintos.
  - **Ejemplo:** La salida \(Y(s)\) que va al exterior del sistema y, a la vez, regresa por el bloque sensor \(H(s)\).
  - **Error típico:** Mover un punto de ramificación delante o detrás de un bloque \(G(s)\) sin compensar la rama derivada multiplicando por \(G(s)\) o \(1/G(s)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

```python
# verificacion.py
from sympy import symbols, simplify, together

s = symbols("s")
G = 10 / (s + 2)
T = simplify(G / (1 + G))
print("T(s):", together(T))
```

```bash
python3 verificacion.py
```

> **Trampa común:** Aplicar la fórmula \(\frac{G}{1 + GH}\) poniendo \(G(s)H(s)\) en el numerador cuando \(H(s) \ne 1\). Recuerda que \(H(s)\) solo multiplica en el denominador; si \(H(s) = 2\), el resultado es \(\frac{G}{1 + 2G}\), no \(\frac{2G}{1 + 2G}\).

#### Ejercicio verificable 3
Un lazo de control con realimentación negativa tiene dos bloques en serie en la rama directa, \(G_1(s) = 4\) y \(G_2(s) = \frac{1}{s + 3}\), y un sensor en la rama de realimentación con \(H(s) = \frac{1}{2}\). Obtén la función de transferencia en lazo cerrado \(T(s) = Y(s)/R(s)\) simplificada y calcula su ganancia estática \(T(0)\).

<details>
<summary>Ver solución comentada</summary>

1. Combinamos los bloques en serie de la rama directa:
\[
G(s) = G_1(s)\,G_2(s) = \frac{4}{s + 3}
\]
2. Aplicamos la fórmula de realimentación negativa con \(H(s) = \frac{1}{2}\):
\[
T(s) = \frac{G(s)}{1 + G(s)H(s)} = \frac{\frac{4}{s+3}}{1 + \frac{4}{s+3}\cdot\frac{1}{2}} = \frac{\frac{4}{s+3}}{\frac{s+3+2}{s+3}} = \frac{4}{s + 5}
\]
3. Evaluamos la ganancia en estado estacionario (\(s = 0\)):
\[
T(0) = \frac{4}{5} = 0.8
\]

</details>

**Respuesta esperada:** \(T(s) = \frac{4}{s + 5}\), con ganancia estática \(T(0) = 0.8\).

</details>

> **Hacia dónde vamos:** En el [Módulo 6: Bloques y Mason](/curso/control-1/6) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Reducción de diagramas de bloques y regla de Mason**.
