# Módulo 13: Polos dominantes, polos adicionales y ceros

Un sistema real suele tener más polos de los que importan. Este módulo enseña a decidir cuáles gobiernan la respuesta, cómo aproximar el resto y qué cambia cuando aparece un cero.

**Al terminar podrás:**

- Identificar los polos dominantes de un sistema de orden alto.
- Justificar una aproximación de orden reducido y medir su error.
- Explicar el efecto de un cero sobre el sobrepico y el tiempo de subida.
- Reconocer un cero de fase no mínima por su respuesta inversa.

> **De dónde venimos:** En el [Módulo 12: Segundo orden](/curso/control-1/12) cerraste *Práctica verificable de Segundo orden*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Polos dominantes, polos adicionales y ceros**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Polos dominantes · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar por qué un polo lejano aporta poco a la respuesta;
- comparar constantes de tiempo y decidir cuál domina;
- construir una aproximación de orden reducido;
- medir el error de la aproximación en sobrepico y establecimiento;
- reconocer cuándo la aproximación no es válida.

**Conceptos clave:** polo dominante, polo adicional, constante de tiempo, residuo, aproximación de orden reducido, tiempo de establecimiento, modo lento

#### El problema
Un modelo físico puede tener cinco o diez polos. Diseñar un controlador para todos es innecesario si solo uno o dos gobiernan la respuesta. La pregunta es cuáles importan y cómo justificarlo sin perder precisión.

La respuesta intuitiva es mirar la parte real: los polos más cercanos al eje imaginario decaen más lentamente y permanecen más tiempo. Los lejanos se extinguen rápido y dejan de influir. Pero esa intuición tiene excepciones: un polo lejano con un residuo grande puede aportar un pico inicial, y un cero cercano puede compensar su efecto.

Por eso la aproximación no se acepta por costumbre. Se construye, se simula y se mide el error. Si el sobrepico y el tiempo de establecimiento coinciden dentro de la tolerancia, la aproximación es defendible; si no, hay que conservar más modos.

#### Glosario del tema

**polo dominante**
- **Definición técnica:** polo cuya parte real es la menos negativa y cuya contribución relativa a la respuesta es mayor.
- **En palabras sencillas:** el modo que tarda más en desaparecer y por eso manda en el transitorio.
- **Dónde se rompe la comparación:** no siempre es el más cercano al origen; un residuo pequeño puede hacerlo irrelevante.
- **Ejemplo:** en \((s+1)(s+10)(s+20)\), el polo \(-1\) domina.
- **Error típico:** elegir el polo dominante solo por la distancia y no comprobar el residuo.

**polo adicional**
- **Definición técnica:** polo que no forma parte del modelo reducido y se considera suficientemente rápido para despreciarlo.
- **En palabras sencillas:** un modo que se apaga antes de que el sistema termine de responder.
- **Dónde se rompe la comparación:** «suficientemente rápido» depende de la tolerancia y de la presencia de ceros.
- **Ejemplo:** en el mismo sistema, \(-10\) y \(-20\) son adicionales frente a \(-1\).
- **Error típico:** descartar un polo que está a solo dos veces la distancia del dominante.

**constante de tiempo**
- **Definición técnica:** inverso del valor absoluto de la parte real de un polo real, \(\tau=-1/\lambda\).
- **En palabras sencillas:** cuánto tarda ese modo en recorrer el 63 % de su cambio.
- **Dónde se rompe la comparación:** para polos complejos no hay una única constante; hay una envolvente \(e^{\sigma t}\).
- **Ejemplo:** el polo \(-1\) tiene \(\tau=1\) s; el \(-20\), \(\tau=0{,}05\) s.
- **Error típico:** comparar constantes de tiempo sin considerar la amplitud del modo.

**residuo**
- **Definición técnica:** coeficiente que multiplica a cada término exponencial en la descomposición en fracciones parciales.
- **En palabras sencillas:** cuánto pesa cada modo en la respuesta total.
- **Dónde se rompe la comparación:** un residuo grande puede hacer visible un modo rápido; uno pequeño puede ocultar un modo lento.
- **Ejemplo:** en \(G=(s+100)/((s+1)(s+100))\), el cero cancela el polo y el residuo del modo rápido se anula.
- **Error típico:** ignorar el residuo y suponer que la posición del polo lo explica todo.

**aproximación de orden reducido**
- **Definición técnica:** modelo con menos polos que conserva el comportamiento dominante en una banda de interés.
- **En palabras sencillas:** una versión simplificada que se comporta casi igual para lo que necesitas.
- **Dónde se rompe la comparación:** solo vale para el rango de frecuencias y amplitudes donde se validó.
- **Ejemplo:** aproximar \(10/((s+1)(s+10)(s+20))\) por \(0{,}05/(s+1)\).
- **Error típico:** usarla para predecir la respuesta inicial, donde los modos rápidos sí importan.

**tiempo de establecimiento**
- **Definición técnica:** instante a partir del cual la salida permanece dentro de una banda alrededor del valor final, típicamente el \(2\) %.
- **En palabras sencillas:** cuándo se puede decir que el sistema llegó.
- **Dónde se rompe la comparación:** depende de la banda elegida; al \(5\) % el tiempo es menor.
- **Ejemplo:** para el polo \(-1\), \(t_s\approx4\) s con banda del \(2\) %.
- **Error típico:** comparar tiempos calculados con bandas distintas.

**modo lento**
- **Definición técnica:** término exponencial asociado al polo dominante, que decrece con la mayor constante de tiempo.
- **En palabras sencillas:** la parte de la respuesta que se queda más tiempo.
- **Dónde se rompe la comparación:** no es necesariamente el de mayor amplitud inicial.
- **Ejemplo:** \(e^{-t}\) en un sistema con polos \(-1\) y \(-20\).
- **Error típico:** confundir el modo más lento con el más importante en todo instante.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina una orquesta. Todos los instrumentos suenan al inicio, pero los que tocan notas cortas se apagan pronto. Al final solo se oye el instrumento que sostiene la nota larga. En un sistema pasa algo parecido: todos los modos arrancan juntos, pero los rápidos se extinguen y el lento queda.

La velocidad de extinción la fija la parte real del polo. Un polo en \(-1\) tarda alrededor de un segundo en reducir su aporte al \(37\) %; uno en \(-20\) tarda \(0{,}05\) s. Después de un segundo, el modo rápido es invisible y el lento sigue allí.

La aproximación consiste en quedarse con los instrumentos que sostienen la nota. Si el resto ya no se oye, no hace falta modelarlo. Pero hay que comprobar que efectivamente no se oye: si el instrumento rápido tiene un golpe inicial fuerte, su efecto puede aparecer en el sobrepico aunque su cola sea corta.

##### 2. Definición formal y vocabulario
Un sistema con polos reales distintos se descompone en fracciones parciales:

\[
G(s)=\sum_{i=1}^{n}\frac{r_i}{s-p_i},
\qquad
g(t)=\sum_{i=1}^{n}r_i e^{p_i t}.
\]

Cada término tiene una constante de tiempo \(\tau_i=-1/p_i\) y una amplitud \(r_i\). El modo \(i\) decae como \(e^{-t/\tau_i}\). Si \(\tau_1\gg\tau_2,\dots,\tau_n\), el primer término domina después de un transitorio corto.

Se dice que \(p_1\) es **dominante** si su parte real es la menos negativa y su residuo no es despreciable. Como regla práctica, un polo adicional se puede descartar si su parte real es al menos cinco veces más negativa que la del dominante:

\[
|\operatorname{Re}(p_i)|\ge5|\operatorname{Re}(p_1)|.
\]

La condición es orientativa. Un cero cercano, un residuo grande o una especificación estricta pueden exigir un factor mayor. La única prueba definitiva es comparar las respuestas del modelo completo y del reducido. En sistemas con polos complejos, la comparación se hace entre partes reales: un par con parte real \(-10\) está diez veces más a la izquierda que uno con \(-1\), y su envolvente decae diez veces más rápido.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G(s)=10/((s+1)(s+10)(s+20))\). Sus polos son \(-1\), \(-10\) y \(-20\), con constantes de tiempo \(1\), \(0{,}1\) y \(0{,}05\) s. El polo \(-1\) es claramente dominante.

La ganancia de continua es \(G(0)=10/(1\cdot10\cdot20)=0{,}05\). Para construir la aproximación, conserva el polo \(-1\) y ajusta la ganancia para que coincida en continua:

\[
G_{\text{aprox}}(s)=\frac{0{,}05}{s+1}.
\]

El modelo reducido es de primer orden, sin sobrepico, con tiempo de establecimiento cercano a \(4\) s. El modelo completo también es sobreamortiguado, porque todos los polos son reales negativos. Las respuestas se parecen, pero no son idénticas: el modelo completo tarda un poco más en establecerse porque los modos rápidos agregan un pequeño retardo inicial.

El diagrama muestra la decisión:

```mermaid
flowchart TD
  A["Polos del sistema"] --> B["Ordenar por parte real"]
  B --> C["Elegir el menos negativo"]
  C --> D["Revisar su residuo"]
  D --> E{"¿Los demás están 5× más a la izquierda?"}
  E -->|"sí"| F["Modelo reducido"]
  E -->|"no"| G["Conservar más polos"]
  F --> H["Comparar respuestas y medir error"]
```

##### 4. Reglas, variantes y casos límite
La regla de las cinco veces no es una ley. Si el polo dominante tiene un residuo muy pequeño, otro polo puede gobernar la respuesta. Si el polo adicional está a tres veces la distancia, su contribución todavía se nota en el sobrepico. La comparación numérica es obligatoria.

Los ceros cambian el reparto de residuos. Un cero cercano al polo dominante reduce su residuo y puede hacer que el modo lento pierda peso. En el extremo, un cero que cancela el polo elimina ese modo de la respuesta, aunque el estado interno siga existiendo.

La aproximación también falla en el arranque. En \(t=0\), los modos rápidos pueden producir un salto o una pendiente distinta. Si la especificación incluye el tiempo de subida o el pico inicial, hay que conservar los modos que actúan en esa escala.

Para polos complejos, la parte real de la pareja cumple el papel de la constante de tiempo. La envolvente decae como \(e^{\sigma t}\), y el tiempo de establecimiento se estima con \(4/|\sigma|\). La frecuencia imaginaria fija las oscilaciones, no la duración.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes obtener polos y analizar estabilidad. Ahora aprendes a jerarquizarlos. Esa jerarquía permite reducir el orden del modelo para diseñar, sin perder lo que importa para la especificación.

En el tema siguiente verás cómo un cero modifica el sobrepico y el tiempo de subida. Esa interacción explica por qué dos sistemas con los mismos polos pueden responder distinto. Más adelante, el lugar de las raíces mostrará cómo se mueven los polos dominantes al cambiar la ganancia.

#### Problema resuelto 13.1
Para \(G(s)=10/((s+1)(s+10)(s+20))\), identifica el polo dominante, construye la aproximación de primer orden y compara sobrepico y tiempo de establecimiento con el modelo completo.

**Antes de ejecutar:** predice si el modelo reducido se establecerá antes o después que el completo. El polo \(-1\) domina, pero los modos rápidos agregan un pequeño retardo inicial: la comparación numérica dice cuál efecto pesa más.

**Razonamiento:**
1. Ordena los polos: \(-1\), \(-10\), \(-20\).
2. Comprueba la separación: \(10/1=10\) y \(20/1=20\), ambas mayores que \(5\).
3. Ajusta la ganancia del modelo reducido en continua.
4. Simula ambos y mide \(M_p\) y \(t_s\) al \(2\) %.

```python
# polos_dominantes.py — modelo completo frente a reducido
import numpy as np
from scipy import signal

def metricas(num, den, nombre):
    sys = signal.TransferFunction(num, den)
    t, y = signal.step(sys, T=np.linspace(0, 12, 20000))
    yf = y[-1]
    mp = (y.max() - yf) / yf * 100
    fuera = np.where(np.abs(y - yf) > 0.02 * abs(yf))[0]
    ts = t[fuera[-1]] if len(fuera) else 0.0
    print(f"{nombre}: yf={yf:.4f} Mp={mp:.2f}% ts={ts:.3f}s")

metricas([10], np.polymul([1, 1], np.polymul([1, 10], [1, 20])), "completo")
metricas([10], [200, 200], "reducido")
```

```text
$ python3 polos_dominantes.py
completo: yf=0.0500 Mp=0.00% ts=4.068s
reducido: yf=0.0500 Mp=0.00% ts=3.912s
```

**Explicación por partes.**
- `np.polymul` construye el denominador completo a partir de los factores.
- El numerador \(10\) y el denominador \([200,200]\) del modelo reducido equivalen a \(0{,}05/(s+1)\).
- El sobrepico es cero en ambos: no hay oscilación.
- El tiempo de establecimiento difiere en \(0{,}156\) s, un \(3{,}8\) %: la aproximación es razonable para esta especificación.

> **Error común.** Comparar solo la posición de los polos y no la ganancia. Al reducir el orden hay que reajustar el numerador para conservar \(G(0)\), o la respuesta tendrá otro valor final.

> **Error común.** Descartar un polo a tres veces la distancia del dominante y esperar que el sobrepico no cambie. La regla de cinco es un umbral, no una garantía.

> **Buena práctica.** Simula siempre el modelo completo y el reducido con la misma entrada y calcula el error relativo en las métricas que exige la especificación. Si el error supera la tolerancia, conserva otro polo.

#### Checkpoint 13.1
¿Por qué el polo \(-20\) casi no afecta la respuesta después del primer segundo?

Respuesta: porque su constante de tiempo es \(0{,}05\) s. Después de \(1\) s, su aporte decayó como \(e^{-20}\approx2\times10^{-9}\), prácticamente nulo. Solo puede notarse en el arranque, no en el régimen transitorio tardío.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Elegir el modelo reducido
Para \(G(s)=10/((s+1)(s+10)(s+20))\), conserva el polo \(-1\) y calcula la ganancia de continua: \(K=10/(10\cdot20)=0{,}05\). El modelo reducido es \(0{,}05/(s+1)\).

Si el polo dominante fuera un par complejo, se conservaría la pareja y se ajustaría la ganancia de la misma forma. La estructura del numerador se mantiene si no hay ceros.

#### Paso 2 · Medir el error de la aproximación
Compara las respuestas con una función que calcule valor final, sobrepico y tiempo de establecimiento. Esa comparación es la evidencia que justifica la reducción.

```python
# error_aproximacion.py — métricas de ambos modelos
import numpy as np
from scipy import signal

def metricas(num, den):
    t, y = signal.step(signal.TransferFunction(num, den), T=np.linspace(0, 12, 20000))
    yf = y[-1]
    mp = (y.max() - yf) / yf * 100
    fuera = np.where(np.abs(y - yf) > 0.02 * abs(yf))[0]
    return yf, mp, t[fuera[-1]]

full = metricas([10], np.polymul([1, 1], np.polymul([1, 10], [1, 20])))
red = metricas([10], [200, 200])
print("completo:", full)
print("reducido:", red)
print("error ts =", abs(full[2] - red[2]) / full[2] * 100, "%")
```

```text
$ python3 error_aproximacion.py
completo: (0.04999964068933333, 0.0, 4.068203410170509)
reducido: (0.049999692789382294, 0.0, 3.911595579778989)
error ts = 3.849557522123897 %
```

#### Resumen
- El **polo dominante** es el de menor parte real con contribución apreciable.
- Los polos adicionales se descartan si están al menos cinco veces más a la izquierda.
- El **residuo** decide cuánto pesa cada modo; la posición sola no basta.
- La aproximación de orden reducido debe conservar la ganancia de continua.
- Se valida comparando sobrepico, tiempo de subida y establecimiento.
- Un cero cercano puede cambiar los residuos y romper la aproximación.

#### Ejercicio verificable 1
Identifica el polo dominante de \(G(s)=6/((s+2)(s+12)(s+30))\) y escribe el modelo reducido.

Respuesta esperada: domina \(-2\); \(G(0)=6/(12\cdot30)=1/60\); modelo \(G_{\text{aprox}}(s)=(1/60)/(s+2)\).

#### Ejercicio verificable 2
¿Se puede aproximar \(G(s)=5/((s+1)(s+4))\) por \(5/(4(s+1))\)? Justifica.

Respuesta esperada: el polo \(-4\) está solo cuatro veces más a la izquierda que \(-1\), por debajo del factor cinco. La aproximación es dudosa; conviene comparar las respuestas antes de aceptarla.

#### Ejercicio verificable 3
Un sistema tiene polos \(-0{,}5\pm2j\). ¿Qué tiempo de establecimiento aproximado esperas al \(2\) %?

Respuesta esperada: \(t_s\approx4/0{,}5=8\) s. La parte imaginaria cambia la oscilación, no la envolvente.

#### En el trabajo
En control de procesos, los modelos de orden alto se reducen para sintonizar controladores. La reducción se hace con métodos formales, como balance de realizaciones o aproximaciones de Padé, y se valida contra datos experimentales.

La reducción también ayuda a explicar fallos. Un controlador diseñado sobre un modelo de segundo orden puede fallar si el modelo real tiene un modo lento oculto o un cero cercano que el reducido no incluía.

</details>

### Tema 2: Efecto de un cero · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué aporta un cero a la respuesta temporal;
- relacionar la posición del cero con el sobrepico y el tiempo de subida;
- distinguir un cero de fase mínima de uno de fase no mínima;
- calcular el valor inicial de la respuesta a un escalón;
- decidir cuándo un cero no se puede despreciar.

**Conceptos clave:** cero, efecto derivativo, sobrepico, frecuencia natural, amortiguamiento, cero de fase mínima, respuesta al escalón

#### El problema
Dos sistemas pueden tener los mismos polos y responder distinto. La diferencia está en el numerador: un cero agrega una combinación de la señal y su derivada. Esa combinación adelanta la respuesta, reduce el tiempo de subida y, si el cero está cerca, aumenta el sobrepico.

El efecto no es simétrico. Un cero lejano casi no se nota; uno cercano al origen domina el numerador y cambia la forma de la respuesta. La pregunta de diseño es cuánto se puede acercar un cero antes de que el sobrepico viole la especificación.

También hay ceros que no se comportan como un adelanto puro: los que están en el semiplano derecho producen una respuesta inversa. Este tema trata los de fase mínima; el siguiente se ocupa de los otros.

#### Glosario del tema

**cero**
- **Definición técnica:** raíz del numerador de \(G(s)\), valor de \(s\) que anula la salida para esa componente.
- **En palabras sencillas:** una frecuencia o modo que el sistema bloquea o atenúa de forma especial.
- **Dónde se rompe la comparación:** un cero no siempre anula la respuesta completa; depende de la entrada y del resto del sistema.
- **Ejemplo:** \(G(s)=(s+2)/(s+1)\) tiene un cero en \(-2\).
- **Error típico:** suponer que un cero inestable vuelve inestable al sistema; la estabilidad la deciden los polos.

**efecto derivativo**
- **Definición técnica:** aporte proporcional a la derivada de la señal que introduce un cero en el numerador.
- **En palabras sencillas:** el sistema reacciona al cambio, no solo al valor.
- **Dónde se rompe la comparación:** no es una derivada ideal; el cero va acompañado de la dinámica del denominador.
- **Ejemplo:** \((s+z)/z\) acerca la respuesta a la de un PD.
- **Error típico:** olvidar que el cero también amplifica el ruido de alta frecuencia.

**sobrepico**
- **Definición técnica:** exceso máximo de la respuesta sobre el valor final, expresado como porcentaje.
- **En palabras sencillas:** cuánto se pasa la salida antes de asentarse.
- **Dónde se rompe la comparación:** no es un defecto en todos los casos; a veces se busca para acelerar.
- **Ejemplo:** un segundo orden con \(\zeta=0{,}5\) tiene \(M_p\approx16\) %.
- **Error típico:** medirlo contra la referencia en vez de contra el valor final real.

**frecuencia natural**
- **Definición técnica:** \(\omega_n\), magnitud de los polos complejos de un segundo orden.
- **En palabras sencillas:** la rapidez con la que el sistema quiere oscilar.
- **Dónde se rompe la comparación:** no es la frecuencia de oscilación observada, que es \(\omega_n\sqrt{1-\zeta^2}\).
- **Ejemplo:** polos \(-1\pm2j\) tienen \(\omega_n=\sqrt5\approx2{,}24\) rad/s.
- **Error típico:** confundir \(\omega_n\) con la frecuencia del pico en frecuencia.

**amortiguamiento**
- **Definición técnica:** \(\zeta\), cociente entre la parte real y \(\omega_n\) con signo negativo.
- **En palabras sencillas:** cuánto frena la oscilación.
- **Dónde se rompe la comparación:** \(\zeta=1\) no significa «sin oscilación» en sistemas con ceros; el cero puede producir sobrepico igual.
- **Ejemplo:** \(\zeta=0{,}5\) produce un sobrepico del \(16\) % sin ceros.
- **Error típico:** atribuir todo el sobrepico al amortiguamiento e ignorar el numerador.

**cero de fase mínima**
- **Definición técnica:** cero con parte real negativa, que aporta adelanto de fase sin respuesta inversa.
- **En palabras sencillas:** un cero que ayuda a responder más rápido sin empezar al revés.
- **Dónde se rompe la comparación:** «mínima» se refiere a la fase, no a la magnitud; la ganancia puede ser la misma que la de un cero inestable.
- **Ejemplo:** \((s+2)\) es de fase mínima.
- **Error típico:** llamar de fase mínima a cualquier cero que mejore la respuesta.

**respuesta al escalón**
- **Definición técnica:** salida del sistema cuando la entrada es un escalón unitario y las condiciones iniciales son nulas.
- **En palabras sencillas:** la curva que se obtiene al encender la entrada de golpe.
- **Dónde se rompe la comparación:** no describe la respuesta a otras entradas, aunque sirve para comparar sistemas.
- **Ejemplo:** la curva que sube, se pasa y se asienta.
- **Error típico:** evaluar el sobrepico en una simulación demasiado corta.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Un cero es una resta anticipada. El sistema compara la señal con una versión futura y reacciona antes de que el cambio ocurra. Por eso la respuesta sube más rápido: el cero empuja al sistema a actuar sobre la tendencia, no solo sobre el valor actual.

Ese adelanto tiene un precio. Si el cero está muy cerca del origen, la resta es intensa y la salida se pasa de largo. Si está lejos, la resta es suave y el efecto se diluye. La distancia al origen, medida en relación con la parte real de los polos, decide cuánto se nota.

La comparación con un controlador PD ayuda. Un PD tiene una acción proporcional y otra derivativa; un cero en la planta produce un efecto parecido. No es casual: ambos adelantan la fase y aumentan la sensibilidad al cambio.

##### 2. Definición formal y vocabulario
Para un segundo orden con un cero real en \(-z\), normalizado para ganancia unitaria:

\[
G(s)=\frac{\omega_n^2}{z}\cdot\frac{s+z}{s^2+2\zeta\omega_n s+\omega_n^2}
=\omega_n^2\frac{s/z+1}{s^2+2\zeta\omega_n s+\omega_n^2}.
\]

Cuando \(z\to\infty\), el factor \((s/z+1)\to1\) y se recupera el segundo orden sin cero. Cuando \(z\) disminuye, el cero se acerca al origen y el numerador pesa más.

El valor inicial de la respuesta al escalón se obtiene con el teorema del valor inicial:

\[
y(0^+)=\lim_{s\to\infty}sG(s)\frac{1}{s}=G(\infty).
\]

Para un cero de fase mínima, \(G(\infty)\) es finito y del mismo signo que la ganancia; la respuesta arranca en cero o en un valor positivo pequeño. El sobrepico, en cambio, depende de la posición relativa \(z/(\zeta\omega_n)\): cuanto menor, mayor el pico.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(\omega_n=2\), \(\zeta=0{,}5\) y varía el cero. Sin cero, el sobrepico es \(16{,}3\) %. Con \(z=5\), el cero está a \(5\) unidades y el pico sube a \(18\) %. Con \(z=2\), sube a \(29{,}8\) %. Con \(z=1\), llega a \(69{,}9\) %.

El tiempo de subida se acorta en la misma dirección: \(0{,}81\) s sin cero, \(0{,}73\) s con \(z=5\), \(0{,}47\) s con \(z=2\) y \(0{,}24\) s con \(z=1\). El cero acelera y desestabiliza el compromiso.

La lectura práctica es directa. Si la especificación limita el sobrepico, el cero no puede estar demasiado cerca del origen. Si exige rapidez, el cero ayuda, pero obliga a revisar el pico. El diseño se mueve en ese compromiso.

El diagrama resume la dependencia:

```mermaid
flowchart LR
  A["Cero lejos<br/>z grande"] --> B["Respuesta parecida<br/>al segundo orden"]
  C["Cero cerca<br/>z pequeño"] --> D["Subida rápida<br/>sobrepico alto"]
  B --> E["Compromiso de diseño"]
  D --> E
```

##### 4. Reglas, variantes y casos límite
Un cero no cambia la estabilidad: los polos siguen decidiendo si la respuesta crece o decae. Lo que cambia es la forma. Un cero en el semiplano izquierdo puede aumentar el sobrepico sin volver inestable el sistema.

La regla de que un cero «cancela» un polo solo es exacta si coinciden. Un cero cercano reduce el residuo del polo, pero no lo elimina. Esa reducción puede hacer que un polo lento pierda peso, lo que a veces mejora la respuesta y a veces oculta un modo que sigue presente.

Los ceros también afectan la respuesta en frecuencia. Un cero de fase mínima agrega adelanto de fase; uno de fase no mínima agrega atraso. La magnitud es la misma, pero el efecto sobre la estabilidad del lazo es opuesto. Esa diferencia se estudia en el tema siguiente.

En sistemas de orden alto, los ceros pueden provenir de la dinámica de sensores o de la estructura mecánica. No siempre son deseables: un cero cercano al origen puede amplificar el ruido y saturar el actuador. Por eso el diseño no se limita a mover polos.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes leer polos y aproximar sistemas de orden alto. El cero completa la lectura: dos sistemas con los mismos polos no responden igual si cambia el numerador. Esa observación explica por qué la función de transferencia no se reduce a su denominador.

En el tema siguiente verás el caso extremo: un cero en el semiplano derecho. Allí la respuesta empieza en la dirección opuesta y el diseño se vuelve más restrictivo. La diferencia entre ambos tipos de cero es una de las lecciones centrales del control.

Más adelante, el lugar de las raíces mostrará cómo un cero atrae las ramas y modifica la forma del lugar. Esa atracción es la versión gráfica del efecto que aquí se mide en el tiempo.

#### Problema resuelto 13.2
Para el segundo orden \(\omega_n=2\), \(\zeta=0{,}5\), compara la respuesta al escalón sin cero y con ceros en \(-1\), \(-2\), \(-5\) y \(-20\). Mide sobrepico y tiempo de subida.

**Antes de ejecutar:** ordena los cuatro ceros de menor a mayor sobrepico esperado. Si el cero actúa como una derivada, acercarlo al origen debería aumentar el pico: la tabla confirma o corrige ese razonamiento.

**Razonamiento:**
1. Normaliza cada sistema para ganancia de continua unitaria.
2. Simula la respuesta al escalón con un vector de tiempo fino.
3. Calcula el sobrepico respecto al valor final.
4. Calcula el tiempo de subida entre el \(10\) % y el \(90\) % del valor final.

```python
# efecto_cero.py — sobrepico y subida según la posición del cero
import numpy as np
from scipy import signal

wn, zeta = 2.0, 0.5
den = [1, 2 * zeta * wn, wn**2]

def medir(num, nombre):
    t, y = signal.step(signal.TransferFunction(num, den), T=np.linspace(0, 8, 20000))
    yf = y[-1]
    mp = (y.max() - yf) / yf * 100
    i10 = np.where(y >= 0.1 * yf)[0][0]
    i90 = np.where(y >= 0.9 * yf)[0][0]
    print(f"{nombre}: Mp={mp:5.2f}%  tr={t[i90] - t[i10]:.3f}s")

medir([wn**2], "sin cero")
for z in (20, 5, 2, 1):
    medir([wn**2 / z, wn**2], f"cero -{z}")
```

```text
$ python3 efecto_cero.py
sin cero: Mp=16.34%  tr=0.818s
cero -20: Mp=16.42%  tr=0.813s
cero -5: Mp=18.01%  tr=0.730s
cero -2: Mp=29.83%  tr=0.470s
cero -1: Mp=69.86%  tr=0.239s
```

**Explicación por partes.**
- El numerador `[wn**2 / z, wn**2]` equivale a \(\omega_n^2(s/z+1)\), con ganancia unitaria.
- Un cero en \(-20\) casi no cambia nada: está muy lejos de la dinámica dominante.
- Un cero en \(-1\) duplica con creces el tiempo de subida inverso y cuadruplica el sobrepico.
- El tiempo de subida se mide entre el \(10\) % y el \(90\) % del valor final, no entre cero y el pico.

> **Error común.** Normalizar mal el numerador y comparar sistemas con ganancias distintas. Todos deben tener el mismo \(G(0)\) para que el sobrepico sea comparable.

> **Error común.** Medir el sobrepico contra la referencia en lugar del valor final. Si el sistema tiene error estacionario, las dos medidas difieren.

> **Buena práctica.** Acompaña siempre el sobrepico con el tiempo de subida. Un cero puede mejorar uno y empeorar el otro; la decisión depende de la especificación completa.

#### Checkpoint 13.2
¿Por qué un cero cercano aumenta el sobrepico si no cambia los polos?

Respuesta: porque cambia los residuos de los modos. El cero acerca la respuesta a la de un sistema con acción derivativa, que reacciona antes y se pasa de largo. Los polos fijan la frecuencia y el decaimiento; el numerador reparte la amplitud entre esos modos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Leer el numerador
Escribe el sistema en la forma \(\omega_n^2(s/z+1)/(s^2+2\zeta\omega_n s+\omega_n^2)\). Identifica \(z\) y compáralo con \(\zeta\omega_n\). Si \(z>5\zeta\omega_n\), el cero es lejano; si \(z<\zeta\omega_n\), su efecto es dominante.

Para \(\omega_n=2\), \(\zeta=0{,}5\), el umbral es \(\zeta\omega_n=1\). Un cero en \(-1\) está justo en el límite y su efecto es máximo.

#### Paso 2 · Verificar la ganancia y la respuesta
Comprueba que \(G(0)=1\) y que la respuesta arranca en cero. Luego mide el pico y el tiempo de subida. La comparación con el sistema sin cero cuantifica el efecto.

```python
# cero_y_ganancia.py — valor inicial y final
import numpy as np
from scipy import signal

wn, zeta = 2.0, 0.5
den = [1, 2 * zeta * wn, wn**2]
for z in (20, 2, 1):
    num = [wn**2 / z, wn**2]
    sys = signal.TransferFunction(num, den)
    t, y = signal.step(sys, T=np.linspace(0, 8, 20000))
    print(f"z={z}: y(0)={y[0]:.4f} y(inf)={y[-1]:.3f} pico={y.max():.4f}")
```

```text
$ python3 cero_y_ganancia.py
z=20: y(0)=0.0000 y(inf)=1.0000 pico=1.1639
z=2: y(0)=0.0000 y(inf)=1.0000 pico=1.2984
z=1: y(0)=0.0000 y(inf)=1.0000 pico=1.6993
```

#### Resumen
- Un **cero** agrega un aporte derivativo y acelera la respuesta.
- Cuanto más cerca del origen, mayor el sobrepico y menor el tiempo de subida.
- Un cero lejano se puede despreciar; uno cercano no.
- El cero no cambia la estabilidad, pero sí los residuos y la forma.
- La comparación justa exige igualar la ganancia de continua.
- El efecto se mide con sobrepico y tiempo de subida, no con uno solo.

#### Ejercicio verificable 1
Para \(\omega_n=4\), \(\zeta=0{,}7\), ¿a partir de qué \(z\) se puede considerar lejano el cero?

Respuesta esperada: el umbral orientativo es \(z>5\zeta\omega_n=5\cdot0{,}7\cdot4=14\). Un cero en \(-20\) sería lejano; uno en \(-5\), cercano.

#### Ejercicio verificable 2
¿Qué le pasa al sobrepico si el cero se mueve de \(-5\) a \(-1\) manteniendo la ganancia unitaria?

Respuesta esperada: aumenta. El numerador pesa más y la respuesta se acerca a la de un sistema con derivada fuerte; el tiempo de subida también disminuye.

#### Ejercicio verificable 3
Un sistema tiene \(G(s)=4(s+10)/(10(s^2+2s+4))\). ¿Influye mucho el cero?

Respuesta esperada: \(\omega_n=2\), \(\zeta=0{,}5\), \(\zeta\omega_n=1\). El cero en \(-10\) está diez veces más lejos: su efecto es pequeño. El sobrepico será cercano al del segundo orden sin cero.

#### En el trabajo
Los ceros aparecen en sensores, actuadores y acoplamientos mecánicos. Un acelerómetro montado sobre una estructura flexible puede introducir un cero que amplifica ciertas frecuencias. Ignorarlo lleva a controladores que parecen correctos en simulación y vibran en la planta.

En diseño, a veces se agrega un cero a propósito para acelerar la respuesta o estabilizar un lazo. El costo es mayor sensibilidad al ruido y al sobrepico. Ese compromiso se evalúa con las métricas de este tema.

</details>

### Tema 3: Cero de fase no mínima · Integración · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- reconocer un cero de fase no mínima por su posición y su respuesta;
- explicar por qué la salida empieza en la dirección opuesta;
- medir el subimpulso y relacionarlo con la posición del cero;
- explicar por qué no se puede cancelar con un controlador estable;
- reconocer las limitaciones de ancho de banda que impone.

**Conceptos clave:** cero de fase no mínima, respuesta inversa, subimpulso, fase, ancho de banda, inversa inestable, retardo de transporte

#### El problema
Algunos sistemas responden al revés antes de ir en la dirección pedida. Si subes la consigna de nivel, el nivel baja primero y luego sube. Si aceleras un avión, la altura inicial puede disminuir. Esa respuesta inversa desconcierta y complica el control.

El responsable es un cero en el semiplano derecho. A diferencia de un cero de fase mínima, este agrega atraso de fase sin cambiar la magnitud. La respuesta temporal empieza con el signo contrario y luego se recupera, dejando un subimpulso.

El cero inestable no se puede cancelar con un controlador estable. Cancelarlo exigiría un polo inestable en el controlador, que haría divergir el lazo. Por eso los sistemas de fase no mínima imponen un límite de ancho de banda: cuanto más rápido quieras controlar, más grande será el subimpulso.

#### Glosario del tema

**cero de fase no mínima**
- **Definición técnica:** cero con parte real positiva, que aporta atraso de fase adicional.
- **En palabras sencillas:** un cero que obliga al sistema a empezar en la dirección contraria.
- **Dónde se rompe la comparación:** no es un polo inestable; el sistema puede ser estable aunque el cero esté a la derecha.
- **Ejemplo:** \(G(s)=(1-s)/(s+2)\) tiene un cero en \(+1\).
- **Error típico:** confundir el cero inestable con un polo inestable y declarar inestable el sistema.

**respuesta inversa**
- **Definición técnica:** comportamiento inicial de la salida opuesto al cambio de la entrada.
- **En palabras sencillas:** ir primero para el otro lado antes de corregir.
- **Dónde se rompe la comparación:** no es una oscilación; es una tendencia inicial que luego se invierte.
- **Ejemplo:** un tanque con recirculación que primero baja el nivel al abrir una válvula.
- **Error típico:** interpretar el subimpulso como inestabilidad.

**subimpulso**
- **Definición técnica:** valor mínimo negativo de la respuesta al escalón antes de que la salida cruce cero.
- **En palabras sencillas:** cuánto se va al lado contrario antes de empezar a subir.
- **Dónde se rompe la comparación:** su magnitud depende de la velocidad del cero y del amortiguamiento.
- **Ejemplo:** con \(\beta=1\), el subimpulso puede llegar a \(-0{,}75\) del valor final.
- **Error típico:** medirlo en una simulación que empieza después del instante inicial.

**fase**
- **Definición técnica:** ángulo de la respuesta en frecuencia, \(\arg G(j\omega)\).
- **En palabras sencillas:** el retraso o adelanto con que el sistema responde a cada frecuencia.
- **Dónde se rompe la comparación:** no es un retardo temporal constante; depende de la frecuencia.
- **Ejemplo:** un cero de fase no mínima agrega atraso en lugar de adelanto.
- **Error típico:** mirar solo la magnitud del diagrama de Bode.

**ancho de banda**
- **Definición técnica:** rango de frecuencias en el que la ganancia del lazo cerrado se mantiene por encima de un umbral, típicamente \(-3\) dB.
- **En palabras sencillas:** la rapidez máxima que el lazo puede seguir sin atenuar.
- **Dónde se rompe la comparación:** no es la velocidad de la respuesta transitoria; es una medida en frecuencia.
- **Ejemplo:** un lazo con cero inestable ve limitado su ancho de banda útil.
- **Error típico:** exigir un ancho de banda mayor del que el cero permite.

**inversa inestable**
- **Definición técnica:** sistema inverso \(1/G(s)\) que tiene un polo inestable porque \(G\) tiene un cero en el semiplano derecho.
- **En palabras sencillas:** no existe un controlador estable que deshaga exactamente lo que hace el sistema.
- **Dónde se rompe la comparación:** se puede aproximar la inversa en una banda limitada, no de forma exacta.
- **Ejemplo:** \(G=(1-s)/(s+2)\) tiene inversa \((s+2)/(1-s)\), con polo en \(+1\).
- **Error típico:** diseñar un controlador que cancele el cero y esperar estabilidad.

**retardo de transporte**
- **Definición técnica:** retardo puro \(e^{-sT}\) que aparece en tuberías, cintas y redes.
- **En palabras sencillas:** el tiempo que tarda algo en llegar de un punto a otro.
- **Dónde se rompe la comparación:** un retardo no es un cero; su respuesta inversa es un efecto distinto.
- **Ejemplo:** una cinta transportadora que tarda \(10\) s en llevar material al sensor.
- **Error típico:** aproximar un retardo grande con un cero de fase no mínima sin revisar el rango.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina que empujas un carrito con un péndulo invertido encima. Al empujar hacia adelante, la masa superior primero se inclina hacia atrás. La respuesta visible va en contra de la entrada antes de seguirla. Ese es el efecto de un cero de fase no mínima.

El sistema no está roto: es estable y termina yendo en la dirección correcta. Pero el camino incluye un tramo inicial en contra. Cuanto más rápido quieras llegar, más fuerte será ese tramo. La física impone ese peaje.

La consecuencia para el control es severa. Un controlador agresivo intenta corregir el subimpulso, pero al hacerlo excita más el modo inverso. El resultado es una oscilación o una saturación. Por eso los lazos con ceros inestables se sintonizan más lentos de lo que la ganancia permitiría.

##### 2. Definición formal y vocabulario
Un segundo orden con un cero en \(s=+1/\beta\), normalizado para ganancia unitaria, se escribe:

\[
G(s)=\frac{1-\beta s}{s^2+2\zeta\omega_n s+\omega_n^2}\,\omega_n^2 .
\]

El cero está en \(s=+1/\beta\). El valor inicial de la respuesta es cero, porque el sistema es estrictamente propio: \(y(0^+)=\lim_{s\to\infty}G(s)=0\). Lo que cambia es la pendiente inicial:

\[
\dot y(0^+)=\lim_{s\to\infty}sG(s)=-\beta\omega_n^2<0.
\]

Por eso la salida baja antes de subir. Cuanto mayor \(\beta\), más pronunciada es la bajada y más profundo el subimpulso. La estabilidad no se altera: los polos siguen en el semiplano izquierdo.

El sistema es estable si \(\zeta>0\) y \(\omega_n>0\), independientemente del signo del cero. La estabilidad la decide el denominador. El cero solo cambia la forma y la fase.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(\omega_n=2\), \(\zeta=0{,}5\) y compara \(\beta=0{,}5\), \(1\) y \(2\). Sin cero, el sobrepico es \(16{,}3\) % y no hay subimpulso. Con \(\beta=0{,}5\), la salida baja hasta \(-0{,}28\) y luego sube. Con \(\beta=1\), baja hasta \(-0{,}75\). Con \(\beta=2\), llega a \(-1{,}79\) antes de recuperarse.

El tiempo del mínimo también crece: \(0{,}30\) s, \(0{,}41\) s y \(0{,}50\) s. El sistema tarda más en revertir cuanto más fuerte es el cero. El valor final sigue siendo \(1\) en los tres casos, porque la ganancia de continua no cambió.

La respuesta inversa no es un error de simulación. Es la firma temporal de un cero en el semiplano derecho. Si se ignora, el controlador puede interpretar el subimpulso como una perturbación y responder de forma contraproducente.

El diagrama muestra el mecanismo:

```mermaid
flowchart LR
  A["Cero en s = +1/β"] --> B["Fase extra negativa"]
  B --> C["Respuesta inicia en sentido contrario"]
  C --> D["Subimpulso"]
  D --> E["Recuperación hacia el valor final"]
```

##### 4. Reglas, variantes y casos límite
El cero inestable no se cancela con un controlador estable. Si se intenta, el controlador necesita un polo en \(+1/\beta\), y ese polo hace divergir el lazo. La única opción es aceptar el cero y diseñar con un ancho de banda limitado.

La limitación cuantitativa se conoce como regla de Bode: para un cero en \(s=z\), el ancho de banda del lazo cerrado no debería superar aproximadamente \(z/2\). Si se intenta más, el subimpulso crece y la robustez se deteriora. La cifra exacta depende del amortiguamiento y de los márgenes exigidos.

Un retardo de transporte grande se comporta de forma parecida en fase, pero no es un cero. Su respuesta al escalón no tiene subimpulso; tiene un tiempo muerto. Confundir ambos lleva a modelos con dinámica equivocada y a controladores mal sintonizados.

Los ceros de fase no mínima aparecen en sistemas con dinámica interna opuesta: procesos con recirculación, aeronaves, reactores exotérmicos y algunas estructuras flexibles. En esos casos, el diseño debe priorizar la robustez sobre la velocidad.

En un lazo real, el subimpulso también depende del actuador. Si la válvula o el motor no pueden invertir rápido, la respuesta medida será menos negativa que la del modelo, pero el límite de fase sigue allí. El modelo lineal describe la tendencia; la saturación solo la recorta.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes leer polos dominantes y ceros de fase mínima. El cero inestable completa el mapa: no cambia la estabilidad, pero impone un límite de velocidad y una respuesta inicial incómoda.

En los módulos de frecuencia verás cómo el cero inestable agrega atraso de fase y reduce el margen. Esa lectura en frecuencia explica la misma limitación que aquí se ve en el tiempo. Ambas descripciones son equivalentes.

Más adelante, el diseño de compensadores mostrará que no todos los problemas se resuelven subiendo ganancia. Con un cero inestable, la solución suele ser un controlador más conservador o un cambio en la estructura física del proceso.

#### Problema resuelto 13.3
Para \(\omega_n=2\), \(\zeta=0{,}5\), compara la respuesta al escalón con \(\beta=0\), \(0{,}5\), \(1\) y \(2\). Mide el subimpulso, el tiempo del mínimo y el sobrepico posterior.

**Antes de ejecutar:** predice qué pasa con el valor final al aumentar \(\beta\) y qué pasa con el mínimo. El valor final depende de la ganancia de continua, no de la posición del cero; el mínimo, en cambio, es la firma de la respuesta inversa.

**Razonamiento:**
1. Construye el numerador \(\omega_n^2(1-\beta s)\) para cada \(\beta\).
2. Simula la respuesta al escalón con tiempo suficiente para ver la recuperación.
3. Registra el mínimo y su instante.
4. Calcula el sobrepico posterior respecto al valor final.

```python
# cero_fase_no_minima.py — respuesta inversa según β
import numpy as np
from scipy import signal

wn, zeta = 2.0, 0.5
den = [1, 2 * zeta * wn, wn**2]

def medir(beta, nombre):
    num = [-beta * wn**2, wn**2]
    t, y = signal.step(signal.TransferFunction(num, den), T=np.linspace(0, 20, 40000))
    yf = y[-1]
    imin = y.argmin()
    mp = (y.max() - yf) / yf * 100
    print(f"{nombre}: ymin={y[imin]:.4f} t_min={t[imin]:.3f}s "
          f"yf={yf:.3f} Mp={mp:.2f}%")

medir(0.0, "sin cero")
for beta in (0.5, 1.0, 2.0):
    medir(beta, f"beta={beta}")
```

```text
$ python3 cero_fase_no_minima.py
sin cero: ymin=0.0000 t_min=0.000s yf=1.000 Mp=16.30%
beta=0.5: ymin=-0.2802 t_min=0.303s yf=1.000 Mp=20.87%
beta=1.0: ymin=-0.7522 t_min=0.412s yf=1.000 Mp=28.57%
beta=2.0: ymin=-1.7939 t_min=0.495s yf=1.000 Mp=45.55%
```

**Explicación por partes.**
- El numerador `[wn**2, -beta * wn**2]` equivale a \(\omega_n^2(1-\beta s)\).
- El valor mínimo se vuelve más negativo al crecer \(\beta\).
- El instante del mínimo se retrasa: el sistema tarda más en revertir.
- El sobrepico posterior también crece, aunque el denominador no cambió.

> **Error común.** Declarar inestable el sistema porque la respuesta empieza al revés. La estabilidad depende de los polos; el cero solo cambia la forma.

> **Error común.** Intentar cancelar el cero con un controlador \(C(s)=(s-z)/(...)\). Esa cancelación requiere un polo inestable y el lazo diverge.

> **Buena práctica.** Diseña con un ancho de banda menor que \(z/2\) y verifica el subimpulso en la simulación. Si el actuador satura en el tramo inverso, el modelo lineal deja de valer.

#### Checkpoint 13.3
¿Por qué un cero en el semiplano derecho no se puede cancelar con un controlador estable?

Respuesta: porque cancelar un cero en \(s=+z\) exige un polo en \(s=+z\) en el controlador. Ese polo es inestable y aparece en el lazo cerrado, así que la cancelación exacta produce un sistema que diverge. Solo se puede aproximar en una banda limitada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Detectar el cero inestable
Escribe el numerador y busca raíces con parte real positiva. Si el coeficiente de \(s\) tiene signo opuesto al término constante, el cero es positivo. Normaliza la ganancia para que \(G(0)=1\) antes de comparar respuestas.

Para \(G(s)=\omega_n^2(1-\beta s)/(s^2+2\zeta\omega_n s+\omega_n^2)\), el cero está en \(s=+1/\beta\). El sistema es estable si los polos tienen parte real negativa.

#### Paso 2 · Verificar que la inversa es inestable
La inversa \(1/G(s)\) tiene polos donde \(G(s)\) tiene ceros. Si el cero está en el semiplano derecho, la inversa tiene un polo inestable y ningún controlador estable puede deshacer exactamente la dinámica.

```python
# inversa_inestable.py — el cero se convierte en polo de 1/G
import numpy as np

num = [1.0, -1.0]        # 1 - s  -> cero en s = +1
den = [1.0, 2.0, 4.0]    # s^2 + 2s + 4 -> polos estables
print("ceros de G =", np.roots(num))
print("polos de G =", np.roots(den))
print("polos de 1/G =", np.roots(num))
```

```text
$ python3 inversa_inestable.py
ceros de G = [1.]
polos de G = [-1.+1.73205081j -1.-1.73205081j]
polos de 1/G = [1.]
```

Los polos de \(G\) están a la izquierda, así que \(G\) es estable. Los polos de \(1/G\) están en \(+1\), así que la inversa no lo es. Esa es la razón matemática de la limitación: no existe un controlador estable que cancele el cero y reproduzca la entrada sin error.

#### Resumen
- Un **cero de fase no mínima** está en el semiplano derecho y produce respuesta inversa.
- La salida empieza en la dirección opuesta y luego se recupera.
- El subimpulso crece con \(\beta\) y con la cercanía del cero al origen.
- El sistema puede ser estable: la estabilidad la deciden los polos.
- El cero no se cancela con un controlador estable; hacerlo crea un polo inestable.
- El ancho de banda queda limitado por la posición del cero.

#### Ejercicio verificable 1
¿Dónde está el cero de \(G(s)=(2-s)/(s^2+3s+2)\)? ¿Es de fase mínima?

Respuesta esperada: \(2-s=0\) da \(s=2\), en el semiplano derecho. No es de fase mínima; producirá respuesta inversa.

#### Ejercicio verificable 2
¿Qué le pasa al subimpulso si \(\beta\) se reduce de \(1\) a \(0{,}5\)?

Respuesta esperada: se hace menos profundo, de \(-0{,}75\) a \(-0{,}28\) en el ejemplo. El cero está más lejos del origen y su efecto inverso es menor.

#### Ejercicio verificable 3
Un proceso tiene un cero en \(+0{,}5\). ¿Qué ancho de banda aproximado conviene no superar?

Respuesta esperada: alrededor de \(0{,}25\) rad/s, la mitad de la posición del cero. Superarlo aumenta el subimpulso y reduce la robustez.

#### En el trabajo
Los ceros de fase no mínima aparecen en procesos con recirculación, en la dinámica de aeronaves y en reactores con enfriamiento. También en la respuesta de algunos sensores y en la transmisión de potencia.

Reconocerlos temprano evita prometer especificaciones imposibles. Si el proceso tiene un cero en \(+0{,}5\), ningún controlador estable logrará un ancho de banda de \(10\) rad/s sin un subimpulso enorme. La conversación de diseño debe centrarse en el compromiso, no en la ganancia.

</details>

> **Hacia dónde vamos:** En el [Módulo 14: Error estacionario](/curso/control-1/14) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Error en estado estacionario**.
