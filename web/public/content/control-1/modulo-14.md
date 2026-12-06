# Módulo 14: Error en estado estacionario

Un controlador no solo debe estabilizar el lazo: también debe llevar la salida al valor pedido. La diferencia que queda cuando el transitorio termina es el error en estado estacionario, y se calcula sin simular.

**Al terminar podrás:**

- Definir el error y calcularlo con el teorema del valor final.
- Clasificar un sistema por su tipo y usar las constantes \(K_p\), \(K_v\) y \(K_a\).
- Elegir una ganancia para cumplir un error de seguimiento.
- Reconocer cuándo el error pedido exige algo más que subir la ganancia.

> **De dónde venimos:** En el [Módulo 13: Polos dominantes](/curso/control-1/13) cerraste *Práctica verificable de Polos dominantes*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Error en estado estacionario**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Fórmula general del error en estado estacionario · Aplicación · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir el error de seguimiento en un lazo de realimentación unitaria;
- obtener \(E(s)\) y aplicar el teorema del valor final;
- calcular el error ante escalón para un sistema de primer y segundo orden;
- explicar por qué el error depende de la entrada y no solo de la planta;
- verificar el resultado con una simulación.

**Conceptos clave:** error de seguimiento, error en estado estacionario, referencia, realimentación unitaria, ganancia de lazo, teorema del valor final, régimen permanente

#### El problema
Un operador fija una consigna de nivel y el sistema tarda en alcanzarla. Cuando el transitorio termina, la pregunta es simple: ¿la salida quedó exactamente en la consigna o quedó un residuo? Ese residuo es el error en estado estacionario.

En un lazo real, el controlador actúa mientras exista error. Si el error desaparece, la acción también se apaga. Por eso un controlador proporcional con una planta que no integra deja siempre una diferencia: necesita un error distinto de cero para mantener la salida.

Calcular ese error por simulación es posible, pero lento y poco informativo. El teorema del valor final lo da con un límite en \(s\), usando la función de transferencia en lazo cerrado. El requisito es que el lazo sea estable; si no lo es, el «valor final» no existe.

#### Glosario del tema

**error de seguimiento**
- **Definición técnica:** diferencia \(e(t)=r(t)-y(t)\) entre la referencia y la salida.
- **En palabras sencillas:** lo que falta para llegar a lo pedido.
- **Dónde se rompe la comparación:** no es el error de medición del sensor; es una diferencia de control.
- **Ejemplo:** si la consigna es \(10\) y la salida se estabiliza en \(9{,}5\), el error es \(0{,}5\).
- **Error típico:** cambiar el signo y reportar \(y-r\) sin aclarar la convención.

**error en estado estacionario**
- **Definición técnica:** límite \(\lim_{t\to\infty}e(t)\) cuando el lazo es estable y la referencia es polinómica.
- **En palabras sencillas:** la diferencia que queda cuando todo se calma.
- **Dónde se rompe la comparación:** no siempre existe; si la salida oscila o diverge, no hay valor final.
- **Ejemplo:** un sistema tipo 0 con ganancia \(1\) deja un error de \(0{,}5\) ante un escalón unitario.
- **Error típico:** calcularlo sin comprobar la estabilidad del lazo cerrado.

**referencia**
- **Definición técnica:** señal \(r(t)\) que se desea que la salida siga.
- **En palabras sencillas:** el valor pedido.
- **Dónde se rompe la comparación:** no es una perturbación; se conoce y se puede usar en el control.
- **Ejemplo:** un escalón de \(1\) para probar la respuesta o una rampa para seguir una trayectoria.
- **Error típico:** confundir la referencia con la entrada de la planta.

**realimentación unitaria**
- **Definición técnica:** configuración en la que se compara la salida directamente con la referencia, \(e=r-y\).
- **En palabras sencillas:** el sensor no cambia la escala: lo medido se resta tal cual.
- **Dónde se rompe la comparación:** si el sensor tiene ganancia \(H\neq1\), la fórmula del error cambia.
- **Ejemplo:** un lazo de velocidad con tacómetro calibrado en las mismas unidades que la consigna.
- **Error típico:** usar \(1/(1+G)\) cuando el sensor tiene ganancia distinta de uno.

**ganancia de lazo**
- **Definición técnica:** producto de todos los bloques que recorren el lazo abierto, \(G(s)H(s)\).
- **En palabras sencillas:** cuánto amplifica el lazo completo antes de cerrarse.
- **Dónde se rompe la comparación:** no es la ganancia de la planta sola; incluye el controlador y el sensor.
- **Ejemplo:** con controlador \(K=2\) y planta \(10/(s+5)\), la ganancia de lazo es \(20/(s+5)\).
- **Error típico:** calcular el error con \(G\) de la planta y olvidar el controlador.

**teorema del valor final**
- **Definición técnica:** si \(sE(s)\) tiene todos sus polos en \(\operatorname{Re}(s)<0\), salvo a lo sumo uno simple en el origen, entonces \(\lim_{t\to\infty}e(t)=\lim_{s\to0}sE(s)\).
- **En palabras sencillas:** el valor de llegada se lee en \(s\) sin invertir la transformada.
- **Dónde se rompe la comparación:** un lazo inestable o marginal invalida el teorema aunque el límite exista.
- **Ejemplo:** \(E(s)=1/(s(s+2))\) produce \(e(\infty)=1/2\).
- **Error típico:** aplicarlo a un lazo que oscila permanentemente.

**régimen permanente**
- **Definición técnica:** comportamiento de la salida cuando el transitorio se extinguió.
- **En palabras sencillas:** lo que queda después de que el sistema se asienta.
- **Dónde se rompe la comparación:** una rampa no tiene régimen permanente constante, aunque sí un error constante.
- **Ejemplo:** un sistema tipo 1 siguiendo una rampa con error \(1/K_v\).
- **Error típico:** suponer que régimen permanente significa salida constante.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Piensa en un termostato. Si la habitación está a \(18\) °C y pides \(20\) °C, el calefactor se enciende. Cuando la temperatura llega a \(19{,}8\), el error es \(0{,}2\) y el calefactor sigue aportando, pero menos. Si el sistema pierde calor, se estabiliza en un punto donde el aporte compensa la pérdida: allí queda un error permanente.

Ese punto de equilibrio explica todo. El controlador proporcional entrega una acción proporcional al error. Para mantener una salida distinta de cero frente a una pérdida, necesita un error distinto de cero. Si la planta tuviera un integrador, acumularía acción hasta llevar el error a cero.

El error en estado estacionario mide justamente esa diferencia de equilibrio. No es un defecto del controlador, es una consecuencia de su estructura. Cambiar la estructura (agregar un integrador) o la ganancia (reducir el error) son las dos palancas disponibles.

##### 2. Definición formal y vocabulario
En un lazo de realimentación unitaria, la planta \(G(s)\) recibe la señal de error y entrega la salida:

\[
E(s)=R(s)-Y(s),\qquad Y(s)=G(s)E(s).
\]

Sustituye la segunda en la primera y despeja:

\[
E(s)=R(s)-G(s)E(s)
\quad\Rightarrow\quad
E(s)=\frac{R(s)}{1+G(s)}.
\]

El error en estado estacionario es:

\[
e_{ss}=\lim_{t\to\infty}e(t)=\lim_{s\to0}sE(s)
=\lim_{s\to0}\frac{sR(s)}{1+G(s)},
\]

siempre que el lazo cerrado sea estable y el teorema del valor final se pueda aplicar. La función \(1+G(s)\) es el denominador del lazo cerrado; sus raíces son los polos que deben estar en el semiplano izquierdo.

Para una entrada escalón de amplitud \(A\), \(R(s)=A/s\), y el error queda:

\[
e_{ss}=\frac{A}{1+G(0)}=\frac{A}{1+K_p},
\]

donde \(K_p=G(0)\) es la constante de error de posición. Si \(G(0)\to\infty\), el error tiende a cero; si \(G(0)=0\), el error es igual a la amplitud del escalón.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G(s)=50/((s+5)(s+10))\) y una referencia escalón unitario. Primero calcula el valor de continua de la planta:

\[
K_p=G(0)=\frac{50}{5\cdot10}=1.
\]

Con \(K_p=1\), el error ante el escalón es:

\[
e_{ss}=\frac{1}{1+1}=0{,}5.
\]

La salida se estabiliza en \(0{,}5\), no en \(1\). El lazo cerrado tiene función:

\[
T(s)=\frac{G(s)}{1+G(s)}
=\frac{50}{s^2+15s+100},
\]

cuyos polos son \(-7{,}5\pm6{,}6j\), ambos con parte real negativa. El lazo es estable y el valor final es válido. La ganancia de continua de \(T(s)\) es \(50/100=0{,}5\), que confirma el resultado.

El diagrama resume el cálculo:

```mermaid
flowchart LR
  A["G(s) de la planta"] --> B["Kp = G(0)"]
  B --> C["ess = A/(1 + Kp)"]
  C --> D["Comprobar estabilidad<br/>del lazo cerrado"]
  D --> E["Verificar con simulación"]
```

##### 4. Reglas, variantes y casos límite
La fórmula \(1/(1+K_p)\) supone realimentación unitaria y referencia escalón. Si el sensor tiene ganancia \(H\), el error de la señal de control es \(E=R/(1+GH)\), pero el error de la salida física es otro. Separar ambos es importante en instrumentación.

La estabilidad es una condición previa, no un detalle. Un lazo con \(K_p\) grande puede tener error pequeño en la fórmula y ser inestable en la realidad. El teorema del valor final devolvería un número, pero ese número no describe ninguna trayectoria física.

El error también depende de la entrada. Un sistema tipo 0 con error finito ante un escalón tiene error infinito ante una rampa: no puede seguir una referencia que crece indefinidamente porque necesita un error creciente para producir una salida creciente. Esa limitación se resume en el tipo de sistema, que se estudia en el tema siguiente.

Las perturbaciones agregan otro término. Una perturbación constante a la entrada de la planta produce un error adicional que depende de la ganancia de lazo. Un integrador también lo elimina, pero a costa de margen de fase y de posibles oscilaciones.

El error también puede expresarse como porcentaje de la referencia. Un error de \(0{,}5\) sobre una consigna de \(1\) es el \(50\) %; el mismo \(0{,}5\) sobre una consigna de \(10\) es el \(5\) %. Por eso las especificaciones suelen hablar de error relativo y no absoluto.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes obtener \(G(s)\), analizar estabilidad y usar el valor final. Ahora esas herramientas se combinan para responder una pregunta de desempeño: cuánto se desvía la salida de la consigna.

En el tema siguiente verás que el número de integradores en lazo abierto clasifica el sistema y determina qué entradas puede seguir con error finito. Esa clasificación permite diseñar la ganancia y, cuando no alcanza, justificar un compensador.

Más adelante, el diseño por lugar de las raíces y por frecuencia mostrará cómo reducir el error sin sacrificar estabilidad. El error estacionario es una de las especificaciones que guía ese diseño.

#### Problema resuelto 14.1
Para \(G(s)=50/((s+5)(s+10))\) con realimentación unitaria, calcula el error ante un escalón unitario y ante una rampa unitaria. Comprueba la estabilidad y verifica el caso del escalón con una simulación.

**Antes de ejecutar:** predice \(K_p\), el error ante escalón y el error ante rampa. La planta no tiene integrador: el escalón deja un residuo y la rampa no puede seguirse. Los números confirman la predicción.

**Razonamiento:**
1. Calcula \(K_p=G(0)\) y el error ante escalón.
2. Calcula \(K_v=\lim_{s\to0}sG(s)\) y el error ante rampa.
3. Comprueba que los polos de \(1+G(s)\) estén en el semiplano izquierdo.
4. Simula el lazo cerrado y compara el valor final.

```python
# error_escalon.py — valor final y simulación del lazo cerrado
from sympy import symbols, limit, simplify

s = symbols("s", positive=True)
G = 50 / ((s + 5) * (s + 10))
E = simplify(1 / (s * (1 + G)))

print("Kp =", limit(G, s, 0))
print("Kv =", limit(s * G, s, 0))
print("E(s) =", E)
print("ess escalon =", limit(s * E, s, 0))
```

```text
$ python3 error_escalon.py
Kp = 1
Kv = 0
E(s) = (s + 5)*(s + 10)/(s*((s + 5)*(s + 10) + 50))
ess escalon = 1/2
```

La simulación confirma el valor final:

```python
# error_simulado.py — lazo cerrado ante escalón
import numpy as np

x = np.zeros(2)                       # x1 = y, x2 = ẏ
A = np.array([[0.0, 1.0], [-100.0, -15.0]])
B = np.array([0.0, 50.0])
dt, T = 0.001, 5.0
for _ in range(int(T / dt)):
    x = x + dt * (A @ x + B * 1.0)

print("y(5 s) =", float(x[0]))
print("error(5 s) =", 1 - float(x[0]))
```

```text
$ python3 error_simulado.py
y(5 s) = 0.5000000000000066
error(5 s) = 0.49999999999999345
```

**Explicación por partes.**
- Línea 5: \(K_p=G(0)=1\), así que el error es \(1/(1+1)\).
- Línea 6: \(K_v=0\) porque no hay integrador; el error ante rampa será infinito.
- Línea 9: el límite confirma \(e_{ss}=0{,}5\).
- La simulación integra el lazo cerrado, no la planta sola: por eso el valor final es \(0{,}5\) y no \(50\).

> **Error común.** Simular la planta en lazo abierto y llamar «error» a la diferencia con la referencia. En lazo abierto no hay comparación; el error es una señal del lazo cerrado.

> **Error común.** Usar \(K_p=50\) en vez de \(G(0)=1\). La constante de error se evalúa en \(s=0\), no se toma el numerador.

> **Buena práctica.** Antes de calcular el error, verifica los polos de \(1+G(s)\). Si alguno tiene parte real no negativa, el error calculado no tiene sentido físico.

#### Checkpoint 14.1
Si duplicas la ganancia de la planta, ¿qué pasa con el error ante un escalón?

Respuesta: \(K_p\) se duplica y el error baja de \(1/(1+K_p)\) a \(1/(1+2K_p)\). No desaparece: para eliminarlo hace falta un integrador o una ganancia infinita, que en la práctica no existe.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Escribir el error del lazo
Para cualquier lazo de realimentación unitaria, el error se obtiene de \(E=R/(1+G)\). Escríbelo antes de sustituir la entrada: así puedes cambiar de escalón a rampa sin repetir el álgebra.

Con \(G(s)=20/((s+2)(s+4))\) y escalón unitario, \(K_p=20/8=2{,}5\) y \(e_{ss}=1/3{,}5\approx0{,}286\). Con rampa, \(K_v=0\) y el error es infinito.

#### Paso 2 · Comprobar la estabilidad del lazo cerrado
El denominador \(1+G(s)\) debe tener raíces con parte real negativa. Para el ejemplo, \(1+G=(s^2+6s+8+20)/((s+2)(s+4))\), y las raíces de \(s^2+6s+28\) son \(-3\pm4{,}36j\). Estables.

```python
# estabilidad_lazo.py — polos del lazo cerrado
from sympy import symbols, solve

s = symbols("s")
G = 20 / ((s + 2) * (s + 4))
polos = solve(1 + G, s)
print("polos del lazo cerrado =", polos)
```

```text
$ python3 estabilidad_lazo.py
polos del lazo cerrado = [-3 - sqrt(19)*I, -3 + sqrt(19)*I]
```

#### Resumen
- El error de seguimiento es \(e=r-y\).
- En realimentación unitaria, \(E(s)=R(s)/(1+G(s))\).
- El error estacionario se obtiene con \(\lim_{s\to0}sE(s)\).
- Ante un escalón de amplitud \(A\), \(e_{ss}=A/(1+K_p)\) con \(K_p=G(0)\).
- El cálculo solo vale si el lazo cerrado es estable.
- Si no hay integrador, el error ante rampa es infinito.

#### Ejercicio verificable 1
Para \(G(s)=20/((s+2)(s+4))\) y escalón unitario, calcula \(K_p\) y el error.

Respuesta esperada: \(K_p=20/8=2{,}5\); \(e_{ss}=1/3{,}5\approx0{,}2857\), es decir, \(28{,}6\) %.

#### Ejercicio verificable 2
¿Cuál es el error ante rampa para \(G(s)=3/(s+1)\)? Justifica.

Respuesta esperada: infinito. El sistema es tipo 0, \(K_v=\lim sG(s)=0\), y no puede seguir una referencia que crece sin un error creciente.

#### Ejercicio verificable 3
Un lazo tiene \(G(s)=10/(s(s+2))\). ¿Qué error esperas ante un escalón y ante una rampa?

Respuesta esperada: ante escalón, cero, porque \(K_p=\infty\). Ante rampa, \(K_v=10/2=5\) y \(e_{ss}=1/5=0{,}2\).

#### En el trabajo
En la puesta en marcha de un lazo, el error estacionario se mide con una consigna constante y se compara con el cálculo. Si la diferencia es mayor de lo previsto, suele haber una perturbación no modelada o una no linealidad.

El cálculo también orienta el diseño: si la especificación pide error cero ante escalón, el integrador es obligatorio. Si pide un error pequeño ante rampa, hay que decidir entre subir la ganancia y agregar un compensador.

</details>

### Tema 2: Tipo de sistema y constantes · Aplicación · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- clasificar un sistema por el número de integradores en lazo abierto;
- calcular \(K_p\), \(K_v\) y \(K_a\) con límites;
- leer el error ante escalón, rampa y parábola desde una tabla;
- diseñar una ganancia para cumplir un error de rampa;
- comprobar si la ganancia necesaria mantiene estable el lazo.

**Conceptos clave:** tipo de sistema, constante de error de posición, constante de error de velocidad, constante de error de aceleración, integrador en lazo abierto, ganancia de lazo, error de seguimiento

#### El problema
Calcular el error con la fórmula general funciona, pero exige repetir el límite para cada entrada. En la práctica las referencias son pocas: escalón, rampa y parábola. Clasificar el sistema por su número de integradores permite leer el error directamente y diseñar la ganancia.

El problema aparece cuando la ganancia necesaria para cumplir el error es tan alta que desestabiliza el lazo. Entonces hay que reconocer el límite del control proporcional y pasar a un compensador. Sin esa comprobación, el diseño cumple en el papel y falla en la planta.

#### Glosario del tema

**tipo de sistema**
- **Definición técnica:** número de polos en \(s=0\) de la función de transferencia en lazo abierto \(G(s)H(s)\), después de cancelar factores comunes.
- **En palabras sencillas:** cuántos integradores tiene el lazo antes de cerrarlo.
- **Dónde se rompe la comparación:** no es el orden del sistema; un sistema de tercer orden puede ser tipo 0.
- **Ejemplo:** \(10/(s(s+2))\) es tipo 1; \(10/((s+1)(s+3))\) es tipo 0.
- **Error típico:** contar un polo en el origen que se cancela con un cero del numerador.

**constante de error de posición**
- **Definición técnica:** \(K_p=\lim_{s\to0}G(s)H(s)\).
- **En palabras sencillas:** la ganancia de continua del lazo abierto.
- **Dónde se rompe la comparación:** es infinita si hay un integrador, no un número grande.
- **Ejemplo:** \(G(0)=2\) da \(K_p=2\) y error \(1/3\) ante escalón unitario.
- **Error típico:** confundirla con la ganancia de la planta en lazo cerrado.

**constante de error de velocidad**
- **Definición técnica:** \(K_v=\lim_{s\to0}sG(s)H(s)\).
- **En palabras sencillas:** la ganancia que determina el error al seguir una rampa.
- **Dónde se rompe la comparación:** no es una velocidad física; es un número con unidades de \(1/s\).
- **Ejemplo:** \(G=20/(s(s+5)(s+1))\) tiene \(K_v=20/5=4\).
- **Error típico:** calcularla sin el factor \(s\) y obtener un error diez veces distinto.

**constante de error de aceleración**
- **Definición técnica:** \(K_a=\lim_{s\to0}s^2G(s)H(s)\).
- **En palabras sencillas:** la ganancia que determina el error al seguir una parábola.
- **Dónde se rompe la comparación:** solo tiene sentido para sistemas tipo 2 o mayor.
- **Ejemplo:** \(G=10/(s^2(s+2))\) tiene \(K_a=10/2=5\).
- **Error típico:** usarla en un sistema tipo 1, donde vale cero y el error es infinito.

**integrador en lazo abierto**
- **Definición técnica:** polo en \(s=0\) de \(G(s)H(s)\), que aporta acción acumulativa.
- **En palabras sencillas:** un bloque que suma el error en el tiempo y no se conforma con uno constante.
- **Dónde se rompe la comparación:** no es un integrador ideal en la planta real; suele saturarse.
- **Ejemplo:** la acción integral de un PID agrega un polo en el origen.
- **Error típico:** agregar varios integradores sin revisar la estabilidad.

**ganancia de lazo**
- **Definición técnica:** producto \(G(s)H(s)\) que recorre el lazo abierto.
- **En palabras sencillas:** la amplificación total antes de cerrar el circuito.
- **Dónde se rompe la comparación:** no es la ganancia del controlador sola.
- **Ejemplo:** controlador \(K=5\) con planta \(2/(s+1)\) da ganancia de lazo \(10/(s+1)\).
- **Error típico:** diseñar \(K\) con la planta y olvidar el factor del sensor.

**error de seguimiento**
- **Definición técnica:** diferencia entre referencia y salida en régimen permanente.
- **En palabras sencillas:** lo que queda sin corregir cuando el sistema se asienta.
- **Dónde se rompe la comparación:** en una rampa el error es constante, pero la salida no lo es.
- **Ejemplo:** un tipo 1 con \(K_v=4\) sigue una rampa unitaria con error \(0{,}25\).
- **Error típico:** exigir error cero ante rampa a un sistema tipo 0.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Cada integrador es una memoria que acumula el error. Si el lazo tiene uno, puede producir una salida constante con error cero: el integrador guarda el valor necesario. Si tiene dos, puede seguir una rampa con error cero, porque acumula dos veces.

El tipo cuenta esos integradores. Un sistema tipo 0 no acumula: para mantener una salida distinta de cero necesita un error constante. Un sistema tipo 1 acumula una vez: elimina el error ante escalón, pero ante rampa queda un error constante. Un tipo 2 elimina ambos y deja error solo ante parábola.

Las constantes \(K_p\), \(K_v\) y \(K_a\) resumen cuánta ganancia hay en cada caso. Cuanto mayores, menor el error. Pero subir la ganancia también acerca el lazo a la inestabilidad, y ahí aparece el compromiso central del control.

##### 2. Definición formal y vocabulario
Sea \(L(s)=G(s)H(s)\) la ganancia de lazo. El tipo es el número de polos en el origen de \(L(s)\) después de cancelar factores comunes. Las constantes se definen así:

\[
K_p=\lim_{s\to0}L(s),\qquad
K_v=\lim_{s\to0}sL(s),\qquad
K_a=\lim_{s\to0}s^2L(s).
\]

Los errores ante las referencias canónicas son:

\[
e_{ss,\text{escalón}}=\frac{1}{1+K_p},\qquad
e_{ss,\text{rampa}}=\frac{1}{K_v},\qquad
e_{ss,\text{parábola}}=\frac{1}{K_a},
\]

para referencias unitarias. Si la referencia tiene amplitud \(A\), multiplica el error por \(A\). La tabla por tipo queda:

| Tipo | \(K_p\) | \(K_v\) | \(K_a\) | Escalón | Rampa | Parábola |
|---|---|---|---|---|---|---|
| 0 | \(K\) | \(0\) | \(0\) | \(1/(1+K)\) | \(\infty\) | \(\infty\) |
| 1 | \(\infty\) | \(K\) | \(0\) | \(0\) | \(1/K\) | \(\infty\) |
| 2 | \(\infty\) | \(\infty\) | \(K\) | \(0\) | \(0\) | \(1/K\) |

La constante finita \(K\) de la tabla es el coeficiente que queda al evaluar el límite correspondiente. No es la misma en las tres filas: depende de la planta y de la ganancia.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G(s)=20/(s(s+5)(s+1))\). Tiene un polo en el origen, así que es tipo 1. Calcula las constantes:

\[
K_p=\lim_{s\to0}\frac{20}{s(s+5)(s+1)}=\infty,
\]

\[
K_v=\lim_{s\to0}s\cdot\frac{20}{s(s+5)(s+1)}
=\frac{20}{5\cdot1}=4,
\]

\[
K_a=\lim_{s\to0}s^2\cdot\frac{20}{s(s+5)(s+1)}=0.
\]

Por tanto, el error ante escalón es cero, ante rampa es \(1/4=0{,}25\) y ante parábola es infinito. La salida sigue una rampa con un retraso constante de \(0{,}25\) unidades.

Ahora supón que se pide un error de rampa del \(5\) %. Con la fórmula \(e_{ss}=1/K_v\), hace falta \(K_v=20\). Si la ganancia se multiplica por \(K\), entonces \(K_v=K/5\). Igualando:

\[
\frac{K}{5}=20\quad\Rightarrow\quad K=100.
\]

El diagrama ordena la decisión:

```mermaid
flowchart TD
  A["Contar polos en s = 0"] --> B{"Tipo"}
  B -->|"0"| C["Kp = G(0)"]
  B -->|"1"| D["Kv = lim sG"]
  B -->|"2"| E["Ka = lim s²G"]
  C --> F["Error según la entrada"]
  D --> F
  E --> F
  F --> G{"¿Cumple la especificación?"}
  G -->|"sí"| H["Verificar estabilidad"]
  G -->|"no"| I["Subir K o cambiar la estructura"]
```

##### 4. Reglas, variantes y casos límite
El tipo se cuenta después de cancelar factores comunes. Un polo en el origen que se cancela con un cero no aporta integración y no cambia el tipo. Esa cancelación también puede ocultar un modo inestable, así que conviene revisar la realización completa.

Subir la ganancia reduce el error, pero reduce el margen de estabilidad. En el ejemplo, la ganancia \(K=100\) cumple el \(5\) % en la fórmula y vuelve inestable el lazo: el polinomio característico es \(s^3+6s^2+5s+100\), y el criterio de Routh muestra un cambio de signo. El error calculado no existe porque la salida diverge.

El límite práctico se encuentra antes. Para \(G=K/(s(s+5)(s+1))\), el lazo es estable mientras \(K<30\); con \(K=30\) queda marginal. La ganancia \(K=20\) es estable y deja un error de rampa del \(25\) %. Para bajar de ese valor sin desestabilizar hace falta un compensador o cambiar la estructura.

Los integradores también afectan la respuesta transitoria. Agregar uno reduce el error, pero agrega un polo en el origen que aumenta el sobrepico y reduce el margen de fase. Por eso el diseño no se hace solo con la tabla de errores: se comprueba siempre la estabilidad y el transitorio.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes calcular el error con la fórmula general y ahora puedes leerlo desde el tipo. Esa lectura rápida sirve para descartar diseños imposibles antes de hacer cuentas largas.

En los módulos siguientes verás cómo el lugar de las raíces y el análisis de frecuencia permiten reducir el error sin perder estabilidad. El compensador de atraso, por ejemplo, sube la ganancia en baja frecuencia sin mover demasiado la fase en la frecuencia de cruce.

El error estacionario también se conecta con la sensibilidad: un lazo con alta ganancia en baja frecuencia rechaza mejor las perturbaciones constantes. Esa es la misma razón por la que un integrador elimina el error.

#### Problema resuelto 14.2
Para \(G(s)=20/(s(s+5)(s+1))\), clasifica el sistema, calcula los errores ante escalón y rampa, y determina la ganancia \(K\) que daría un error de rampa del \(5\) %. Comprueba si esa ganancia es estable.

**Antes de ejecutar:** predice si la ganancia que cumple el \(5\) % será estable. El error mejora al subir \(K\), pero el margen de estabilidad empeora: las dos tendencias se cruzan en algún punto, y Routh dice dónde.

**Razonamiento:**
1. Cuenta los polos en el origen: hay uno, así que el sistema es tipo 1.
2. Calcula \(K_v\) con el límite.
3. Iguala \(1/K_v=0{,}05\) y despeja \(K\).
4. Escribe el polinomio característico del lazo cerrado y aplica Routh.

```python
# tipo_y_constantes.py — constantes de error y diseño de K
from sympy import symbols, limit, oo, solve

s = symbols("s", positive=True)

def constantes(G, nombre):
    kp = limit(G, s, 0)
    kv = limit(s * G, s, 0)
    ka = limit(s**2 * G, s, 0)
    print(nombre, "-> Kp =", kp, "Kv =", kv, "Ka =", ka)

G = 20 / (s * (s + 5) * (s + 1))
constantes(G, "G0")
constantes(100 / (s * (s + 5) * (s + 1)), "G con K=100")
print("K para error 0.05 =", solve(5 / symbols("K") - 0.05, symbols("K")))
```

```text
$ python3 tipo_y_constantes.py
G0 -> Kp = oo Kv = 4 Ka = 0
G con K=100 -> Kp = oo Kv = 20 Ka = 0
K para error 0.05 = [100.000000000000]
```

El polinomio del lazo cerrado con \(K=100\) es \(s^3+6s^2+5s+100\). La tabla de Routh:

\[
\begin{array}{c|cc}
s^3 & 1 & 5\\
s^2 & 6 & 100\\
s^1 & \frac{6\cdot5-100}{6}=-11{,}67 & 0\\
s^0 & 100 &
\end{array}
\]

Hay dos cambios de signo en la primera columna, así que hay dos polos en el semiplano derecho. La ganancia que cumple el error desestabiliza el lazo.

> **Error común.** Diseñar \(K\) con la fórmula del error y no comprobar la estabilidad. El resultado cumple una ecuación y falla en la planta.

> **Error común.** Contar como tipo 1 un sistema con un polo en el origen cancelado por un cero. Después de la cancelación, el sistema es tipo 0 y el error ante escalón no es cero.

> **Buena práctica.** Después de elegir \(K\), calcula los polos del lazo cerrado o aplica Routh. Si el margen es pequeño, reduce la ganancia o agrega un compensador.

#### Checkpoint 14.2
¿Por qué un sistema tipo 1 no tiene error ante escalón pero sí ante rampa?

Respuesta: porque el integrador acumula el error hasta anularlo cuando la referencia es constante. Ante una rampa, la salida debe crecer a velocidad constante; el integrador necesita un error constante para producir esa velocidad, y ese error es \(1/K_v\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Construir la tabla de tres sistemas
Calcula las constantes para tres plantas: tipo 0, tipo 1 y tipo 2. La comparación muestra cómo el integrador cambia la columna de errores.

```python
# tabla_errores.py — tres tipos de sistema
from sympy import symbols, limit, oo

s = symbols("s", positive=True)
plantas = {
    "tipo 0": 10 / ((s + 1) * (s + 2)),
    "tipo 1": 10 / (s * (s + 2)),
    "tipo 2": 10 / (s**2 * (s + 2)),
}
for nombre, G in plantas.items():
    kp = limit(G, s, 0)
    kv = limit(s * G, s, 0)
    ka = limit(s**2 * G, s, 0)
    print(nombre, "Kp =", kp, "Kv =", kv, "Ka =", ka)
```

```text
$ python3 tabla_errores.py
tipo 0 Kp = 5 Kv = 0 Ka = 0
tipo 1 Kp = oo Kv = 5 Ka = 0
tipo 2 Kp = oo Kv = oo Ka = 5
```

#### Paso 2 · Verificar el límite de ganancia
Para la planta tipo 1 con ganancia \(K\), el lazo cerrado es \(s^3+6s^2+5s+K\). Routh exige \(6\cdot5>K\), es decir, \(K<30\). Calcula los polos para \(K=20\), \(K=30\) y \(K=100\) y observa el cruce.

```python
# limite_ganancia.py — polos del lazo según K
from sympy import symbols, solve, N

s = symbols("s")
for K in (20, 30, 100):
    polos = solve(s**3 + 6*s**2 + 5*s + K, s)
    print("K =", K, [complex(round(float(N(p).as_real_imag()[0]), 4),
                             round(float(N(p).as_real_imag()[1]), 4)) for p in polos])
```

```text
$ python3 limite_ganancia.py
K = 20 [(-0.1319+1.8626j), (-0.1319-1.8626j), (-5.7362+0j)]
K = 30 [(-6+0j), -2.2361j, 2.2361j]
K = 100 [(0.612+3.6699j), (0.612-3.6699j), (-7.2241+0j)]
```

Con \(K=20\) los tres polos están a la izquierda; con \(K=30\) dos quedan sobre el eje imaginario; con \(K=100\) dos cruzan al semiplano derecho. El límite práctico está por debajo de \(30\).

#### Resumen
- El **tipo** es el número de polos en el origen de la ganancia de lazo.
- \(K_p=G(0)\), \(K_v=\lim sG(s)\), \(K_a=\lim s^2G(s)\).
- Tipo 0: error finito ante escalón, infinito ante rampa.
- Tipo 1: error cero ante escalón, finito ante rampa.
- Tipo 2: error cero ante escalón y rampa, finito ante parábola.
- Subir la ganancia reduce el error, pero puede desestabilizar el lazo.
- Si el error pedido exige una ganancia inestable, hace falta un compensador.

#### Ejercicio verificable 1
Clasifica \(G(s)=8/(s^2(s+4))\) y calcula \(K_a\).

Respuesta esperada: tipo 2; \(K_a=8/4=2\); error ante parábola unitaria \(1/2\).

#### Ejercicio verificable 2
Para \(G(s)=K/(s(s+2)(s+4))\), ¿qué \(K\) da un error de rampa del \(10\) %? ¿Es estable?

Respuesta esperada: \(K_v=K/8\), error \(8/K=0{,}1\), entonces \(K=80\). El lazo cerrado es \(s^3+6s^2+8s+80\); Routh exige \(48>80\), que no se cumple. Es inestable: el \(10\) % no se alcanza solo con ganancia.

#### Ejercicio verificable 3
¿Qué error ante escalón tiene un sistema tipo 0 con \(K_p=9\)?

Respuesta esperada: \(1/(1+9)=0{,}1\), es decir, \(10\) % de la amplitud de la referencia.

#### En el trabajo
El tipo de sistema es una de las primeras cosas que se revisan en una especificación de control. Si el pliego pide error cero ante escalón, el integrador es obligatorio. Si pide error acotado ante rampa, se calcula \(K_v\) y se verifica la estabilidad.

Cuando la ganancia necesaria no es estable, el diseño pasa a compensación. Un compensador de atraso sube la ganancia en baja frecuencia sin mover la fase en la frecuencia de cruce; un PI agrega un integrador y un cero. En ambos casos, el error estacionario guía la elección.

</details>

> **Hacia dónde vamos:** En el [Módulo 15: Routh-Hurwitz](/curso/control-1/15) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Estabilidad y criterio de Routh-Hurwitz**.
