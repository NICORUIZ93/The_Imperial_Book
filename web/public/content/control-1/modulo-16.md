# Módulo 16: Plano s, estabilidad y zona de diseño

Los polos no son solo números: su posición en el plano \(s\) dice cómo responde el sistema. Este módulo traduce esa geometría a especificaciones de sobrepico, rapidez y estabilidad.

**Al terminar podrás:**

- Leer un polo complejo y extraer \(\zeta\), \(\omega_n\), \(M_p\), \(t_s\) y \(t_p\).
- Clasificar un sistema como estable, marginal o inestable por sus polos.
- Dibujar la zona del plano \(s\) que cumple varias especificaciones.
- Decidir si un par de polos candidatos es aceptable.

## Aprende construyendo

### Tema 1: Geometría de un polo en el plano s · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- ubicar un polo \(s=\sigma+j\omega\) y leer su parte real e imaginaria;
- relacionar el ángulo del polo con el amortiguamiento;
- calcular \(\omega_n\), \(M_p\), \(t_s\) y \(t_p\) desde la posición;
- explicar qué familias de curvas representan \(\zeta\), \(\omega_n\), \(\sigma\) y \(\omega_d\) constantes;
- usar la geometría para comparar dos sistemas sin simular.

**Conceptos clave:** plano \(s\), parte real, parte imaginaria, frecuencia natural, frecuencia amortiguada, ángulo del polo, factor de amortiguamiento, constante de tiempo

#### El problema
Un polinomio característico tiene raíces, pero una lista de números no dice mucho. ¿Qué significa que un polo esté en \(-3+4j\)? ¿Es rápido? ¿Oscila mucho? ¿Cuánto se pasa la salida?

La geometría del plano \(s\) responde esas preguntas de un vistazo. La distancia al origen es la frecuencia natural; el ángulo con el eje real negativo es el amortiguamiento; la parte real fija la rapidez de decaimiento; la imaginaria, la frecuencia de oscilación. Cada especificación se convierte en una frontera.

Ese cambio de representación es la base del diseño. En lugar de probar polos al azar, se dibuja la región donde se cumplen las especificaciones y se busca un controlador que lleve los polos allí.

#### Conceptos clave
- **plano \(s\):** plano complejo donde se representan los valores de \(s=\sigma+j\omega\).
- **Dónde se rompe la comparación:** no es un plano físico; cada punto es una coordenada matemática.
- **parte real:** coordenada \(\sigma\) de \(s\); fija la tasa de decaimiento o crecimiento.
- **Dónde se rompe la comparación:** no es la velocidad de la respuesta completa; es la de un modo.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Dibuja un mapa con dos ejes: horizontal para el decaimiento, vertical para la oscilación. Un polo a la izquierda decae; a la derecha crece. Cuanto más arriba, más rápido oscila. Cuanto más lejos del origen, más rápido responde.

Ese mapa permite comparar sistemas sin resolver ecuaciones. Dos polos con la misma distancia al origen tienen la misma frecuencia natural. Dos polos sobre la misma recta que sale del origen tienen el mismo amortiguamiento y, por tanto, el mismo sobrepico. Dos polos sobre la misma vertical tienen la misma parte real y el mismo tiempo de establecimiento aproximado.

La geometría convierte especificaciones en regiones. «Sobrepico menor al \(10\) %» se vuelve un sector angular. «Establecerse en menos de un segundo» se vuelve una franja a la izquierda de una vertical. El diseño consiste en llevar los polos a la intersección.

##### 2. Definición formal y vocabulario
Para un par de polos complejos conjugados:

\[
s_{1,2}=\sigma\pm j\omega_d=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2},
\]

con \(0<\zeta<1\). La distancia al origen es \(\omega_n\), el ángulo desde el eje real negativo cumple \(\cos\theta=\zeta\), y la parte real es \(\sigma=-\zeta\omega_n\).

Las métricas de un segundo orden sin ceros son:

\[
M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}},\qquad
t_s\approx\frac{4}{\zeta\omega_n}=\frac{4}{|\sigma|},\qquad
t_p=\frac{\pi}{\omega_d}.
\]

El tiempo de subida no tiene una fórmula única tan simple, pero disminuye al aumentar \(\omega_n\) y al aumentar \(\zeta\) en la zona subamortiguada. Para el diseño preliminar bastan \(M_p\), \(t_s\) y \(t_p\).

Las familias de curvas del plano \(s\) se resumen así: verticales \(\sigma=\) constante fijan \(t_s\); rayos desde el origen fijan \(\zeta\) y \(M_p\); circunferencias centradas en el origen fijan \(\omega_n\); horizontales \(\omega_d=\) constante fijan \(t_p\).

##### 3. Cómo funciona por dentro, paso a paso
Toma el polo \(-3+4j\). La parte real es \(-3\) y la imaginaria \(4\). Calcula:

\[
\omega_n=\sqrt{3^2+4^2}=5,\qquad
\zeta=\frac{3}{5}=0{,}6,\qquad
\omega_d=4.
\]

Con \(\zeta=0{,}6\), el sobrepico es:

\[
M_p=e^{-\pi\cdot0{,}6/\sqrt{1-0{,}36}}
=e^{-2{,}356}\approx0{,}0948,
\]

es decir, \(9{,}48\) %. El tiempo de establecimiento al \(2\) % es \(4/3=1{,}33\) s, y el tiempo de pico \(\pi/4=0{,}785\) s.

El diagrama muestra cómo se lee:

```mermaid
flowchart LR
  A["Polo −3 + 4j"] --> B["|s| = 5 → ωn"]
  A --> C["σ = −3 → ts = 4/3"]
  A --> D["ωd = 4 → tp = π/4"]
  A --> E["ζ = 3/5 → Mp = 9,48 %"]
```

##### 4. Reglas, variantes y casos límite
Las fórmulas suponen un segundo orden sin ceros. Un cero cercano aumenta el sobrepico y reduce el tiempo de subida; un polo adicional cercano también modifica las métricas. Por eso la geometría sirve para el diseño preliminar, pero se valida con la respuesta completa.

Para \(\zeta\ge1\), los polos son reales y no hay oscilación. El tiempo de establecimiento se estima con el polo dominante, \(t_s\approx4/|\sigma_{\text{dom}}|\). El tiempo de pico no existe porque no hay pico.

La parte imaginaria se mide en radianes por segundo. Para pasarla a hercios se divide por \(2\pi\). Un polo en \(-3+4j\) oscila a \(4/(2\pi)\approx0{,}64\) Hz, no a \(4\) Hz.

El ángulo se mide desde el eje real negativo, no desde el positivo. Un polo en \(-3+4j\) está a \(53{,}1^\circ\) de la izquierda; si se mide desde la derecha, el ángulo es \(126{,}9^\circ\) y el coseno cambia de signo. Esa convención es la fuente más común de errores.

Conviene distinguir tres lecturas que suelen confundirse. La distancia al origen, \(\omega_n\), mide la rapidez natural del par y se usa para comparar sistemas con distinto amortiguamiento. La proyección sobre el eje real, \(\sigma\), mide la rapidez de asentamiento y es la que entra en \(t_s\). La proyección sobre el eje imaginario, \(\omega_d\), mide la frecuencia de las oscilaciones visibles y fija \(t_p\). Un polo puede tener \(\omega_n\) grande y aun así asentarse lentamente si su parte real es pequeña: los dos números no son intercambiables. Esa separación explica por qué dos sistemas con la misma frecuencia natural pueden tener tiempos de establecimiento muy distintos.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes calcular polos y analizar estabilidad. Ahora esos números se traducen en prestaciones. El mismo par de polos que antes era «estable» ahora tiene un sobrepico y un tiempo de establecimiento concretos.

En el tema siguiente verás la clasificación completa según la posición: izquierda, eje o derecha. Esa clasificación es la primera frontera del plano y la condición para que las métricas tengan sentido.

En el tema de la zona de diseño combinarás varias especificaciones. Allí la geometría deja de ser descriptiva y se vuelve una herramienta de decisión: la región donde el sistema cumple el pliego.

#### Problema resuelto 16.1
Para un sistema con polos dominantes en \(-3\pm4j\), calcula \(\omega_n\), \(\zeta\), \(M_p\), \(t_s\) y \(t_p\). Comprueba si cumple \(M_p\le12\) % y \(t_s\le1{,}5\) s.

**Antes de ejecutar:** estima \(\zeta\) y decide cuál de las dos especificaciones crees que falla. Con \(\zeta=0{,}6\), el sobrepico ronda el \(9\) % y el establecimiento \(1{,}33\) s: ambas deberían cumplir, pero el margen es distinto.

**Razonamiento:**
1. Calcula la distancia al origen y el amortiguamiento.
2. Aplica las fórmulas de sobrepico y tiempos.
3. Compara con las especificaciones.
4. Verifica con una simulación del segundo orden.

```python
# geometria_polo.py — métricas desde la posición del polo
import math

sigma, wd = -3.0, 4.0
wn = math.hypot(sigma, wd)
zeta = -sigma / wn
mp = math.exp(-math.pi * zeta / math.sqrt(1 - zeta**2)) * 100
ts = 4 / abs(sigma)
tp = math.pi / wd

print("wn =", round(wn, 3), "rad/s")
print("zeta =", round(zeta, 3))
print("Mp =", round(mp, 2), "%")
print("ts =", round(ts, 3), "s")
print("tp =", round(tp, 3), "s")
print("cumple Mp:", mp <= 12)
print("cumple ts:", ts <= 1.5)
```

```text
$ python3 geometria_polo.py
wn = 5.0 rad/s
zeta = 0.6
Mp = 9.48 %
ts = 1.333 s
tp = 0.785 s
cumple Mp: True
cumple ts: True
```

**Explicación por partes.**
- `math.hypot` calcula \(\sqrt{\sigma^2+\omega_d^2}\) sin riesgo de desbordamiento.
- El sobrepico sale de \(\zeta\) solamente; no depende de \(\omega_n\).
- El tiempo de establecimiento depende de la parte real, no de la frecuencia.
- El sistema cumple ambas especificaciones: el sobrepico queda casi tres puntos por debajo del \(12\) % y el establecimiento, por debajo de \(1{,}5\) s.

**Error común.** Calcular \(\zeta\) como \(|\omega_d|/\omega_n\). Es al revés: \(\zeta=|\sigma|/\omega_n\). Con el cociente equivocado, \(-3+4j\) daría \(\zeta=0{,}8\) y un sobrepico mucho menor.

**Error común.** Usar \(t_s=1/\sigma\) en vez de \(4/\sigma\). El primero es la constante de tiempo; el segundo, la estimación al \(2\) %.

**Buena práctica.** Comprueba siempre que \(\sigma^2+\omega_d^2=\omega_n^2\) y que \(\zeta<1\) antes de aplicar las fórmulas de sobrepico.

#### Checkpoint 16.1
Dos sistemas tienen polos \(-2\pm2j\) y \(-4\pm4j\). ¿Cuál es más rápido y cuál se pasa más?

Respuesta: ambos tienen \(\zeta=0{,}707\), así que se pasan lo mismo (\(4{,}3\) %). El segundo es más rápido: su parte real es \(-4\), por lo que \(t_s\approx1\) s frente a \(2\) s del primero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Leer un polo en sus tres coordenadas
Escribe el polo, calcula su módulo, su ángulo y su parte real. Con esos tres números ya tienes \(\omega_n\), \(\zeta\) y \(t_s\). No hace falta simular para una primera evaluación.

Para \(-3+4j\): módulo \(5\), ángulo \(53{,}1^\circ\), parte real \(-3\). La lectura es «frecuencia natural \(5\), amortiguamiento \(0{,}6\), establecimiento \(1{,}33\) s».

#### Paso 2 · Verificar con la respuesta temporal
La simulación confirma las fórmulas y revela el efecto de ceros o polos adicionales:

```python
# verificacion_geometria.py — respuesta del segundo orden
import numpy as np
from scipy import signal

wn, zeta = 5.0, 0.6
sys = signal.TransferFunction([wn**2], [1, 2 * zeta * wn, wn**2])
t, y = signal.step(sys, T=np.linspace(0, 6, 20000))
print("valor final =", round(y[-1], 4))
print("pico =", round(y.max(), 4))
print("Mp simulado =", round((y.max() - y[-1]) / y[-1] * 100, 2), "%")
```

```text
$ python3 verificacion_geometria.py
valor final = 1.0
pico = 1.0948
Mp simulado = 9.48 %
```

#### Resumen
- Un polo \(s=\sigma+j\omega_d\) se lee con módulo, ángulo y parte real.
- \(\omega_n=|s|\), \(\zeta=|\sigma|/\omega_n\), \(\omega_d=\omega_n\sqrt{1-\zeta^2}\).
- \(M_p\) depende solo de \(\zeta\); \(t_s\approx4/|\sigma|\); \(t_p=\pi/\omega_d\).
- Verticales fijan \(t_s\), rayos fijan \(M_p\), circunferencias fijan \(\omega_n\).
- Las fórmulas valen para segundo orden sin ceros; con ceros hay que simular.
- El ángulo se mide desde el eje real negativo.

#### Ejercicio verificable 1
Para polos \(-5\pm5j\), calcula \(\zeta\), \(M_p\) y \(t_s\).

Respuesta esperada: \(\omega_n=\sqrt{50}\approx7{,}07\), \(\zeta=5/7{,}07=0{,}707\), \(M_p\approx4{,}3\) %, \(t_s=4/5=0{,}8\) s.

#### Ejercicio verificable 2
¿Qué polo tiene \(\omega_n=10\) y \(\zeta=0{,}8\)?

Respuesta esperada: \(\sigma=-8\), \(\omega_d=10\sqrt{1-0{,}64}=6\). El polo es \(-8+6j\).

#### Ejercicio verificable 3
Un sistema tiene \(t_s=2\) s y \(M_p=20\) %. Estima la posición de sus polos dominantes.

Respuesta esperada: \(\sigma=-4/2=-2\). Para \(M_p=0{,}2\), \(\zeta\approx0{,}456\); \(\omega_n=2/0{,}456\approx4{,}39\) y \(\omega_d\approx3{,}9\). Polos aproximados \(-2\pm3{,}9j\).

#### En el trabajo
La geometría del plano \(s\) se usa para comunicar especificaciones entre diseño mecánico y control. «Necesitamos un sobrepico menor al \(5\) %» se traduce en \(\zeta\ge0{,}69\); «establecerse en \(0{,}5\) s» se traduce en \(\sigma\le-8\).

También sirve para diagnosticar. Si la respuesta medida tiene más sobrepico del previsto, los polos efectivos están más cerca del eje imaginario o hay un cero que el modelo no incluía.

</details>

### Tema 2: Estabilidad según la posición de los polos · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- clasificar un sistema como estable, marginal o inestable;
- explicar el efecto de un polo múltiple en el eje imaginario;
- distinguir estabilidad interna de estabilidad entrada-salida;
- usar el criterio de Routh para anticipar la estabilidad;
- reconocer que los ceros no cambian la estabilidad.

**Conceptos clave:** estabilidad asintótica, estabilidad marginal, inestabilidad, semiplano izquierdo, eje imaginario, polo múltiple, criterio de Routh, estabilidad interna

#### El problema
La posición de los polos decide si la respuesta crece, se mantiene o desaparece. Esa clasificación parece simple, pero tiene matices: un polo en el eje imaginario no crece en un sistema de primer orden y sí en uno con polo doble; un sistema puede ser estable en su función de transferencia y tener un modo interno inestable.

También hay una diferencia entre estabilidad y desempeño. Un sistema muy amortiguado es estable pero lento; uno con polos cerca del eje es estable pero oscila mucho. La estabilidad es la condición mínima, no el objetivo completo.

El criterio de Routh permite decidir la estabilidad sin calcular las raíces. Es útil en diseño, cuando se quiere saber para qué rango de ganancia el lazo sigue siendo estable.

#### Conceptos clave
- **estabilidad asintótica:** propiedad de un sistema cuyos polos tienen todos parte real estrictamente negativa.
- **Dónde se rompe la comparación:** no dice qué tan rápido vuelve ni cuánto se pasa.
- **estabilidad marginal:** sistema con polos en el eje imaginario y ninguno en el semiplano derecho, sin polos múltiples en el eje.
- **Dónde se rompe la comparación:** no es robusta; una perturbación o un cambio de ganancia puede volverlo inestable.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
El eje imaginario es una frontera. A la izquierda, los modos se apagan; a la derecha, crecen. Sobre la línea, se quedan oscilando o constantes. La primera regla de estabilidad es simple: todos los polos a la izquierda.

Pero la frontera tiene una excepción importante. Un polo simple en el eje produce una oscilación sostenida; un polo doble produce una rampa, que crece. Dos polos en el mismo punto del eje no se comportan como dos oscilaciones independientes: se multiplican por el tiempo y divergen.

La segunda regla es igual de importante: la estabilidad se decide con los polos, no con los ceros. Un cero puede cambiar la forma de la respuesta, pero no hace crecer un modo. Si el denominador tiene un polo inestable, el sistema es inestable aunque el numerador lo disimule.

##### 2. Definición formal y vocabulario
Sea \(G(s)=N(s)/D(s)\) con \(D(s)=a_ns^n+\cdots+a_0\). El sistema es:

- **asintóticamente estable** si todas las raíces de \(D(s)\) tienen \(\operatorname{Re}(s)<0\);
- **marginalmente estable** si no hay raíces con \(\operatorname{Re}(s)>0\), hay al menos una con \(\operatorname{Re}(s)=0\) y ninguna raíz en el eje tiene multiplicidad mayor que uno;
- **inestable** si alguna raíz tiene \(\operatorname{Re}(s)>0\) o hay una raíz múltiple en el eje.

El criterio de Routh construye una tabla con los coeficientes. El número de cambios de signo en la primera columna es el número de raíces en el semiplano derecho. Si aparece una fila de ceros, se usa el polinomio auxiliar de la fila anterior; ese caso suele indicar raíces simétricas respecto al origen, incluidas parejas en el eje imaginario.

La estabilidad interna exige que la matriz \(A\) del modelo de estados tenga todos sus valores propios a la izquierda. Una cancelación polo-cero en \(G(s)\) puede eliminar un modo de la salida sin eliminarlo del sistema.

##### 3. Cómo funciona por dentro, paso a paso
Clasifica cuatro sistemas por sus polos:

- \(1/(s+2)\): polo \(-2\), estable asintótico.
- \(1/(s^2+1)\): polos \(\pm j\), marginal; la respuesta al impulso es \(\sin t\).
- \(1/(s-1)\): polo \(+1\), inestable; la respuesta crece como \(e^t\).
- \(1/s^2\): polo doble en \(0\), inestable; la respuesta al impulso es \(t\), que crece sin límite.

El caso \(1/s^2\) muestra por qué la multiplicidad importa. Dos integradores no producen una constante: producen una rampa. En un lazo real, eso significa que la salida se aleja indefinidamente aunque el sistema no tenga ningún polo con parte real positiva.

El diagrama resume la frontera:

```mermaid
flowchart TD
  A["Polos de D(s)"] --> B{"¿Alguno con Re(s) > 0?"}
  B -->|"sí"| C["Inestable"]
  B -->|"no"| D{"¿Hay polos en el eje?"}
  D -->|"no"| E["Asintóticamente estable"]
  D -->|"sí, simples"| F["Marginal"]
  D -->|"sí, múltiples"| C
```

##### 4. Reglas, variantes y casos límite
Un polo muy cercano al eje es técnicamente estable, pero su constante de tiempo puede ser de minutos u horas. En la práctica se trata como un modo lento que hay que compensar, no como un sistema asentado.

El criterio de Routh no distingue entre un polo simple y uno doble en el eje cuando la fila auxiliar aparece. En ese caso hay que analizar el polinomio auxiliar: sus raíces pueden ser imaginarias puras o simétricas. La conclusión de marginalidad exige comprobar la multiplicidad.

La estabilidad de un lazo cerrado se evalúa con \(1+G(s)H(s)=0\). El criterio de Routh se aplica a ese polinomio, no al de la planta. Es un error frecuente analizar \(G(s)\) sola y concluir sobre el lazo.

Los ceros no cambian la estabilidad, pero sí la respuesta. Un cero puede hacer que una respuesta estable tenga un subimpulso o un sobrepico grande. Esa diferencia entre estabilidad y forma es central en el diseño.

Otro matiz aparece en los lazos con integradores. Un integrador agrega un polo en el origen, que es simple y marginal por sí solo; al cerrar el lazo, ese polo se mueve y la estabilidad depende de la ganancia. Por eso no se clasifica la planta aislada: se clasifica el polinomio \(1+G(s)H(s)\). Un sistema tipo 1 puede ser estable en lazo cerrado y seguir teniendo un polo en el origen en lazo abierto, y ambas cosas son ciertas a la vez porque describen configuraciones distintas.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes leer la posición de un polo y calcular sus métricas. Ahora esa lectura se completa con la clasificación de estabilidad, que es la primera condición de cualquier diseño.

En el tema siguiente convertirás las especificaciones en una región del plano. La frontera de estabilidad será el límite izquierdo de esa región: ningún polo de diseño puede cruzar el eje imaginario.

Más adelante, el lugar de las raíces mostrará cómo se mueven los polos al cambiar la ganancia y en qué punto cruzan el eje. Ese cruce es la frontera de estabilidad en acción.

#### Problema resuelto 16.2
Clasifica los sistemas \(1/(s+2)\), \(1/(s^2+1)\), \(1/(s-1)\) y \(1/s^2\). Simula su respuesta al impulso durante \(10\) s y comprueba la clasificación.

**Antes de ejecutar:** clasifica los cuatro solo con sus polos. El caso \(1/s^2\) es el que más se falla: no tiene parte real positiva y, aun así, no es marginal. La simulación muestra por qué.

**Razonamiento:**
1. Identifica los polos de cada denominador.
2. Aplica la clasificación por parte real y multiplicidad.
3. Simula la respuesta al impulso.
4. Compara el valor final y el máximo con la predicción.

```python
# clasificacion_polos.py — impulso en cuatro sistemas
import numpy as np
from scipy import signal

sistemas = {
    "estable 1/(s+2)": ([1], [1, 2]),
    "marginal 1/(s^2+1)": ([1], [1, 0, 1]),
    "inestable 1/(s-1)": ([1], [1, -1]),
    "doble en 0 1/s^2": ([1], [1, 0, 0]),
}

for nombre, (num, den) in sistemas.items():
    t, y = signal.impulse(signal.TransferFunction(num, den), T=np.linspace(0, 10, 10001))
    print(f"{nombre}: y(10)={y[-1]:.3e} max|y|={np.abs(y).max():.3e}")
```

```text
$ python3 clasificacion_polos.py
estable 1/(s+2): y(10)=2.061e-09 max|y|=1.000e+00
marginal 1/(s^2+1): y(10)=-5.440e-01 max|y|=1.000e+00
inestable 1/(s-1): y(10)=2.203e+04 max|y|=2.203e+04
doble en 0 1/s^2: y(10)=1.000e+01 max|y|=1.000e+01
```

**Explicación por partes.**
- El estable decae a casi cero en \(10\) s.
- El marginal se mantiene oscilando con amplitud \(1\).
- El inestable crece exponencialmente hasta \(22026\).
- El polo doble en el origen crece linealmente hasta \(10\), sin ningún polo a la derecha.

**Error común.** Mirar solo el valor en \(t=10\) y no la tendencia. Una simulación corta puede hacer parecer acotado un sistema que crece lentamente.

**Error común.** Clasificar \(1/s^2\) como marginal porque el polo está en el eje. La multiplicidad lo vuelve inestable.

**Buena práctica.** Combina la clasificación analítica con una simulación de tiempo suficiente. Si el máximo crece al duplicar el horizonte, hay un modo inestable o marginal no identificado.

#### Checkpoint 16.2
¿Es estable un sistema con polos en \(-1\), \(-1\) y \(+0{,}1\)? ¿Y uno con polos en \(-2\) y \(\pm3j\)?

Respuesta: el primero es inestable por el polo \(+0{,}1\), aunque los otros dos sean estables. El segundo es marginal: tiene polos en el eje, simples, y ninguno a la derecha. La salida oscilará sin crecer, pero tampoco se asentará.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Aplicar Routh a un lazo cerrado
Para \(1+G(s)=0\) con \(G=K/(s(s+5)(s+1))\), el polinomio es \(s^3+6s^2+5s+K\). El arreglo de Routh empieza:

\[
\begin{array}{c|cc}
s^3 & 1 & 5\\
s^2 & 6 & K\\
s^1 & \frac{30-K}{6} & 0\\
s^0 & K &
\end{array}
\]

Para que no haya cambios de signo hacen falta \(K>0\) y \(30-K>0\), es decir, \(0<K<30\). En \(K=30\) aparece una fila de ceros y el lazo es marginal.

#### Paso 2 · Verificar el cruce del eje
Los polos del lazo confirman el límite: con \(K=30\), dos polos quedan en \(\pm j\sqrt5\). Con \(K=100\), cruzan al semiplano derecho.

```python
# routh_cruce.py — polos en el límite de ganancia
import numpy as np

for K in (20, 30, 100):
    polos = np.roots([1, 6, 5, K])
    print("K =", K, "polos =", np.round(polos, 4))
```

```text
$ python3 routh_cruce.py
K = 20 polos = [-5.7362+0.j     -0.1319+1.8626j -0.1319-1.8626j]
K = 30 polos = [-6.+0.j     -0.+2.2361j -0.-2.2361j]
K = 100 polos = [-7.2241+0.j      0.612 +3.6699j  0.612 -3.6699j]
```

#### Resumen
- **Asintóticamente estable:** todos los polos con \(\operatorname{Re}(s)<0\).
- **Marginal:** polos simples en el eje y ninguno a la derecha.
- **Inestable:** algún polo a la derecha o uno múltiple en el eje.
- Un polo doble en el origen produce una rampa, no una constante.
- **Routh** cuenta los polos inestables sin calcularlos.
- Los ceros no cambian la estabilidad; los polos sí.
- La estabilidad interna exige revisar todos los estados, no solo la salida.

#### Ejercicio verificable 1
Clasifica \(G(s)=1/(s^3+2s^2+3s+6)\).

Respuesta esperada: Routh da una fila de ceros en \(s^1\); el polinomio auxiliar \(2s^2+6\) tiene raíces \(\pm j\sqrt3\). Hay un polo real en \(-2\) y dos imaginarios simples: el sistema es marginal.

#### Ejercicio verificable 2
¿Por qué \(1/(s^2(s+1))\) es inestable?

Respuesta esperada: tiene un polo doble en \(s=0\). La respuesta al impulso incluye un término \(t\), que crece sin límite aunque los polos no tengan parte real positiva.

#### Ejercicio verificable 3
Un lazo tiene \(1+G(s)=s^3+4s^2+5s+K\). ¿Para qué \(K\) es estable?

Respuesta esperada: Routh exige \(K>0\) y \(4\cdot5-K>0\), es decir, \(0<K<20\).

#### En el trabajo
La clasificación de estabilidad es el primer filtro de cualquier diseño. Un controlador que no estabiliza el lazo no se discute por su sobrepico. Routh permite descartar rangos de ganancia antes de simular.

En sistemas multivariables, la estabilidad se evalúa con los valores propios de \(A\). Las herramientas numéricas los calculan directamente; Routh se reserva para análisis simbólicos y para lazos de orden bajo.

</details>

### Tema 3: La zona de diseño · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- traducir \(M_p\), \(t_s\) y \(t_p\) a fronteras en el plano \(s\);
- dibujar la zona que cumple las tres especificaciones;
- comprobar si un par de polos candidatos pertenece a la zona;
- reconocer especificaciones incompatibles;
- explicar por qué la zona es una herramienta de diseño y no una garantía.

**Conceptos clave:** zona de diseño, sector de amortiguamiento, frontera de velocidad, frontera de frecuencia, factibilidad, polos dominantes, especificación de diseño

#### El problema
Un pliego de control suele pedir varias cosas a la vez: sobrepico máximo, tiempo de establecimiento máximo y, a veces, tiempo de pico máximo. Cada especificación impone una frontera en el plano \(s\), y el diseño debe cumplirlas todas.

El problema es que las fronteras pueden no intersectarse. Si se pide un sobrepico muy bajo y una respuesta muy rápida, la zona puede quedar vacía para un segundo orden. Detectar esa incompatibilidad antes de diseñar ahorra tiempo y evita prometer lo imposible.

La zona también ayuda a elegir entre candidatos. Dos pares de polos pueden cumplir el sobrepico y diferir en rapidez; la zona muestra cuál está más cerca del centro y cuál del borde.

#### Conceptos clave
- **zona de diseño:** región del plano \(s\) donde los polos dominantes cumplen todas las especificaciones.
- **Dónde se rompe la comparación:** no es una garantía para sistemas de orden alto con ceros; es una condición sobre los polos dominantes.
- **sector de amortiguamiento:** conjunto de puntos con \(\zeta\ge\zeta_{\min}\), delimitado por dos rayos desde el origen.
- **Dónde se rompe la comparación:** el sector no dice nada sobre la rapidez; solo sobre el sobrepico.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Cada especificación es una línea en el mapa. El sobrepico dibuja un cono: cuanto más estrecho, menos se pasa el sistema. El tiempo de establecimiento dibuja una vertical: cuanto más a la izquierda, más rápido. El tiempo de pico dibuja una horizontal: cuanto más arriba, más rápido oscila.

La zona de diseño es la intersección de esas regiones. Si existe, cualquier polo dentro cumple el pliego en un segundo orden. Si no existe, el pliego es incompatible con esa estructura y hay que cambiar algo.

La herramienta es visual y rápida. Antes de calcular un controlador, se dibuja la zona y se ve si los polos deseados caben. Esa comprobación evita diseñar para un objetivo imposible.

##### 2. Definición formal y vocabulario
Para un segundo orden con polos \(s=\sigma\pm j\omega_d\), las especificaciones se traducen así:

\[
M_p\le M_{p,\max}
\;\Longrightarrow\;
\zeta\ge\zeta_{\min}
=\frac{|\ln M_{p,\max}|}{\sqrt{\pi^2+\ln^2 M_{p,\max}}},
\]

\[
t_s\le t_{s,\max}
\;\Longrightarrow\;
|\sigma|\ge\frac{4}{t_{s,\max}},
\]

\[
t_p\le t_{p,\max}
\;\Longrightarrow\;
\omega_d\ge\frac{\pi}{t_{p,\max}}.
\]

La zona es la intersección del sector \(\zeta\ge\zeta_{\min}\), el semiplano \(\sigma\le-4/t_{s,\max}\) y la franja \(\omega_d\ge\pi/t_{p,\max}\), tomando solo el semiplano superior por simetría.

Si la intersección es vacía, no existe un segundo orden que cumpla todo. Si existe pero es muy pequeña, el diseño será sensible a incertidumbres y a polos adicionales.

##### 3. Cómo funciona por dentro, paso a paso
Supón \(M_p\le10\) %, \(t_s\le1\) s y \(t_p\le0{,}8\) s. Calcula las fronteras:

\[
\zeta_{\min}=0{,}591,\qquad
\sigma\le-4,\qquad
\omega_d\ge\frac{\pi}{0{,}8}=3{,}927.
\]

La zona es el sector de \(\pm53{,}8^\circ\), a la izquierda de \(\sigma=-4\) y por encima de \(\omega_d=3{,}93\). Los polos \(-5\pm5j\) están dentro; los \(-3\pm4j\) quedan fuera por el tiempo de establecimiento; los \(-2\pm3j\) fallan las tres.

El diagrama muestra la intersección:

```mermaid
flowchart LR
  A["Mp ≤ 10 %"] --> D["Sector |θ| ≤ 53,8°"]
  B["ts ≤ 1 s"] --> E["σ ≤ −4"]
  C["tp ≤ 0,8 s"] --> F["ωd ≥ 3,93"]
  D --> G["Zona de diseño"]
  E --> G
  F --> G
```

##### 4. Reglas, variantes y casos límite
La zona se calcula con las fórmulas del segundo orden sin ceros. Un cero cercano aumenta el sobrepico y puede sacar al sistema de la zona aunque los polos estén dentro. Un polo adicional cercano también modifica las métricas. La zona es una condición necesaria, no suficiente.

Las especificaciones pueden ser incompatibles. Si se pide \(M_p\le1\) % y \(t_s\le0{,}01\) s, la zona existe matemáticamente pero exige frecuencias muy altas, probablemente fuera del ancho de banda del actuador. La factibilidad física es otra restricción.

El tiempo de pico solo tiene sentido en sistemas subamortiguados. Si el pliego pide \(\zeta\ge1\), no hay pico y la restricción de \(t_p\) desaparece. Imponer ambas cosas a la vez es contradictorio.

La zona también se usa para comparar controladores. Si un diseño coloca los polos cerca del borde del sector, el sobrepico será justo el máximo permitido; cualquier incertidumbre lo violará. Es preferible dejar margen hacia el interior.

Hay una relación geométrica que ayuda a leer la zona sin calculadora. El rayo que limita el sector forma un ángulo \(\theta=\arccos\zeta\) con el eje real negativo. Un sobrepico del \(10\) % pide \(\zeta\ge0{,}591\), es decir, un ángulo de \(53{,}8^\circ\); un \(5\) %, \(\zeta\ge0{,}690\) y \(46{,}4^\circ\); un \(20\) %, \(\zeta\ge0{,}456\) y \(62{,}9^\circ\). Cuanto más estrecho el cono, más amortiguado el sistema. La vertical de velocidad y la horizontal de frecuencia recortan ese cono y dejan un sector angular con dos esquinas. Los polos útiles son los que caen dentro de esas esquinas, no los que están sobre los bordes.

La frontera de frecuencia merece una advertencia. \(\omega_d\ge\pi/t_p\) exige que exista un primer pico, y eso solo ocurre si el sistema oscila. En un lazo sobreamortiguado, la salida sube sin pasarse y el tiempo de pico no está definido; imponer una cota de \(t_p\) a un diseño con \(\zeta>1\) es una contradicción de partida. Lo mismo vale para el sobrepico: si el pliego exige \(M_p=0\), la única forma de cumplirlo con un segundo orden es \(\zeta\ge1\), y entonces la zona deja de ser un sector para convertirse en el eje real negativo.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes leer un polo y clasificar la estabilidad. La zona combina ambas cosas: la frontera de estabilidad es el límite izquierdo, y las especificaciones recortan la región útil.

En los módulos siguientes verás cómo mover los polos hacia la zona con un controlador. El lugar de las raíces muestra las trayectorias posibles; el diseño por frecuencia traduce la zona a márgenes de ganancia y fase.

La zona también explica por qué no todo se resuelve con ganancia. Si el lugar de las raíces no entra en la región, hace falta un compensador que cambie su forma.

#### Problema resuelto 16.3
Para \(M_p\le10\) %, \(t_s\le1\) s y \(t_p\le0{,}8\) s, calcula la zona de diseño y comprueba los candidatos \(-2\pm3j\), \(-3\pm4j\), \(-4\pm4j\), \(-5\pm6j\) y \(-6\pm4j\).

**Antes de ejecutar:** marca cada candidato como dentro o fuera mirando solo el dibujo: el sector de \(\pm53{,}8^\circ\), la vertical \(-4\) y la horizontal \(3{,}93\). Después compara con la salida; los que están justo en el borde son los más instructivos.

**Razonamiento:**
1. Convierte el sobrepico máximo en \(\zeta_{\min}\).
2. Convierte el tiempo de establecimiento en la vertical \(\sigma=-4\).
3. Convierte el tiempo de pico en la horizontal \(\omega_d=3{,}927\).
4. Para cada candidato, calcula \(\zeta\), \(t_s\) y \(t_p\) y compara.

```python
# zona_diseno.py — fronteras y verificación de candidatos
import math

mp_max, ts_max, tp_max = 0.10, 1.0, 0.8
zeta_min = abs(math.log(mp_max)) / math.sqrt(math.pi**2 + math.log(mp_max)**2)
sigma_max = -4 / ts_max
wd_min = math.pi / tp_max

print("zeta_min =", round(zeta_min, 4))
print("sigma_max =", sigma_max)
print("wd_min =", round(wd_min, 4))

for p in [complex(-2, 3), complex(-3, 4), complex(-4, 4), complex(-5, 6), complex(-6, 4)]:
    wn = abs(p)
    zeta = -p.real / wn
    mp = math.exp(-math.pi * zeta / math.sqrt(1 - zeta**2))
    ts = 4 / abs(p.real)
    tp = math.pi / abs(p.imag)
    ok = zeta >= zeta_min and p.real <= sigma_max and abs(p.imag) >= wd_min
    print(f"{p}: zeta={zeta:.3f} Mp={mp*100:.2f}% ts={ts:.2f}s tp={tp:.2f}s -> {ok}")
```

```text
$ python3 zona_diseno.py
zeta_min = 0.5912
sigma_max = -4.0
wd_min = 3.927
(-2+3j): zeta=0.555 Mp=12.31% ts=2.00s tp=1.05s -> False
(-3+4j): zeta=0.600 Mp=9.48% ts=1.33s tp=0.79s -> False
(-4+4j): zeta=0.707 Mp=4.32% ts=1.00s tp=0.79s -> True
(-5+6j): zeta=0.640 Mp=7.29% ts=0.80s tp=0.52s -> True
(-6+4j): zeta=0.832 Mp=0.90% ts=0.67s tp=0.79s -> True
```

**Explicación por partes.**
- \(\zeta_{\min}=0{,}5912\) sale de despejar \(\zeta\) en la fórmula del sobrepico.
- La vertical \(\sigma=-4\) exige que la parte real sea menor o igual a \(-4\).
- La horizontal \(\omega_d=3{,}927\) descarta los polos con parte imaginaria pequeña.
- \(-3+4j\) cumple sobrepico y tiempo de pico, pero falla el establecimiento.
- \(-4+4j\) está justo en el borde del tiempo de establecimiento; cualquier error lo saca.

**Error común.** Usar \(t_s=3/|\sigma|\) o \(5/|\sigma|\) sin aclarar la banda. La zona cambia según el criterio; hay que fijarlo antes de dibujar.

**Error común.** Medir el ángulo desde el eje positivo. El sector de \(\pm53{,}8^\circ\) se abre hacia la izquierda, no hacia la derecha.

**Buena práctica.** Deja margen respecto a las fronteras. Un polo exactamente en el borde cumple en el papel y falla con la más pequeña incertidumbre.

#### Checkpoint 16.3
¿Qué significa que la zona de diseño sea vacía?

Respuesta: que ningún segundo orden sin ceros cumple todas las especificaciones a la vez. Hay que relajar alguna, cambiar la estructura del controlador o aceptar que el pliego es físicamente imposible.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Dibujar las tres fronteras
Convierte cada especificación en una línea o curva. El sector se dibuja con dos rayos desde el origen; la velocidad, con una vertical; la frecuencia, con una horizontal. La zona es la intersección hacia la izquierda.

Para \(M_p\le10\) %, \(t_s\le1\) y \(t_p\le0{,}8\), el sector abre \(53{,}8^\circ\), la vertical está en \(-4\) y la horizontal en \(3{,}93\).

#### Paso 2 · Verificar candidatos y margen
Comprueba cada par con las fórmulas y calcula la distancia a las fronteras. Un candidato con \(t_s=0{,}99\) s cumple, pero su margen es mínimo. La verificación numérica evita depender de una lectura visual.

```python
# margen_zona.py — distancia a las fronteras
import math

zeta_min, sigma_lim, wd_lim = 0.5912, -4.0, 3.927
for p in [complex(-4, 4), complex(-5, 6)]:
    wn = abs(p)
    zeta = -p.real / wn
    print(p, "margen zeta =", round(zeta - zeta_min, 3),
          "margen sigma =", round(p.real - sigma_lim, 3),
          "margen wd =", round(abs(p.imag) - wd_lim, 3))
```

```text
$ python3 margen_zona.py
(-4+4j) margen zeta = 0.116 margen sigma = 0.0 margen wd = 0.073
(-5+6j) margen zeta = 0.049 margen sigma = -1.0 margen wd = 2.073
```

El primer candidato tiene margen nulo en velocidad; el segundo tiene más margen en velocidad pero menos en amortiguamiento. La elección depende de qué incertidumbre preocupa más.

#### Resumen
- La **zona de diseño** es la intersección de las regiones que cumplen cada especificación.
- \(M_p\) define un sector; \(t_s\), una vertical; \(t_p\), una horizontal.
- \(\zeta_{\min}=|\ln M_p|/\sqrt{\pi^2+\ln^2M_p}\).
- \(\sigma\le-4/t_s\) y \(\omega_d\ge\pi/t_p\).
- La zona es necesaria pero no suficiente con ceros o polos adicionales.
- Un polo en el borde cumple en el papel y falla con incertidumbre.

#### Ejercicio verificable 1
Calcula \(\zeta_{\min}\) para \(M_p\le5\) %.

Respuesta esperada: \(\zeta_{\min}=|\ln0{,}05|/\sqrt{\pi^2+\ln^2 0{,}05}\approx0{,}690\).

#### Ejercicio verificable 2
Para \(t_s\le2\) s, ¿dónde está la frontera de velocidad?

Respuesta esperada: \(\sigma\le-4/2=-2\). La zona está a la izquierda de la vertical \(-2\).

#### Ejercicio verificable 3
¿Cumple \(-2\pm5j\) la zona de \(M_p\le10\) %, \(t_s\le1\) s?

Respuesta esperada: \(\zeta=2/\sqrt{29}\approx0{,}371\), muy por debajo de \(0{,}591\); \(t_s=2\) s, mayor que \(1\). No cumple.

#### En el trabajo
La zona de diseño se usa en las primeras reuniones de un proyecto para acordar especificaciones realistas. Si el cliente pide un sobrepico muy bajo y una respuesta muy rápida, la zona muestra el conflicto antes de invertir semanas en un controlador inviable.

También guía la sintonización. Un controlador que coloca los polos en el centro de la zona tolera mejor las incertidumbres que uno que los coloca en el borde. Esa diferencia se nota en la puesta en marcha.

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Plano s, estabilidad y zona de diseño** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Plano s, estabilidad y zona de diseño** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Plano s, estabilidad y zona de diseño** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
