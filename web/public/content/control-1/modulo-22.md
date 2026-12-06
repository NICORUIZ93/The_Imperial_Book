# Módulo 22: Simulacro y formulario

Un parcial nuevo con el estilo de los anteriores y el formulario completo para el examen.

> **De dónde venimos:** En el [Módulo 21: Parciales resueltos](/curso/control-1/21) cerraste *Práctica verificable de Parciales resueltos*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Simulacro y formulario**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Simulacro con solución · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- resolver un examen de siete puntos en el orden adecuado;
- reconocer qué herramienta pide cada enunciado;
- verificar cada resultado antes de pasar al siguiente;
- administrar el tiempo entre puntos fáciles y difíciles;
- corregir tus errores con la tabla de soluciones.

**Conceptos clave:** simulacro, reducción de bloques, circuito RC, primer orden con retardo, antitransformada, lugar de raíces, margen de fase, error estacionario

#### El problema
Un simulacro sirve para algo más que practicar cuentas: entrena la decisión de qué resolver primero y cómo repartir el tiempo. En un examen real, siete puntos con 90 minutos dejan unos 12 minutos por punto, y algunos consumen más.

El riesgo es quedarse atascado en un punto largo y perder los fáciles. El simulacro permite ensayar la estrategia: empezar por lo que se domina, marcar lo dudoso y volver. También revela qué fórmula te falta en el formulario.

Las soluciones no son el final del ejercicio. La corrección es la parte más útil: por cada punto fallado, se identifica el módulo que lo explica y se anota el tipo de error. Esa lista es el plan de repaso para el examen.

#### Glosario del tema

**simulacro**
- **Definición técnica:** examen de práctica con formato, tiempo y dificultad comparables al real.
- **En palabras sencillas:** un ensayo general antes de la función.
- **Dónde se rompe la comparación:** no reproduce la presión real ni el criterio del profesor.
- **Ejemplo:** siete puntos en 90 minutos.
- **Error típico:** resolverlo mirando las soluciones, sin cronómetro.

**reducción de bloques**
- **Definición técnica:** combinación algebraica de bloques en serie, paralelo y realimentación hasta obtener una sola función de transferencia.
- **En palabras sencillas:** simplificar el diagrama hasta una caja con entrada y salida.
- **Dónde se rompe la comparación:** la fórmula de realimentación supone lazos que no se tocan entre sí.
- **Ejemplo:** serie \(G_1G_2\) y realimentación \(H\) da \(G_1G_2/(1+G_1G_2H)\).
- **Error típico:** sumar ganancias en serie en vez de multiplicarlas.

**circuito RC**
- **Definición técnica:** divisor con impedancias en \(s\) que da \(G(s)=1/(RCs+1)\) para el pasa-bajos.
- **En palabras sencillas:** un filtro que suaviza los cambios rápidos.
- **Dónde se rompe la comparación:** con carga a la salida, la fórmula cambia.
- **Ejemplo:** \(R=1\ \text{k}\Omega\) y \(C=1\ \mu\text{F}\) dan polo en \(-1000\) rad/s.
- **Error típico:** olvidar convertir \(1\ \text{k}\Omega\) a \(1000\ \Omega\).

**primer orden con retardo**
- **Definición técnica:** \(Ke^{-Ts}/(\tau s+1)\), con respuesta al escalón \(AK(1-e^{-(t-T)/\tau})\) para \(t\ge T\).
- **En palabras sencillas:** un sistema que responde lento y además tarda en enterarse.
- **Dónde se rompe la comparación:** el retardo no cambia el valor final, solo lo desplaza.
- **Ejemplo:** \(K=2\), \(\tau=2\), \(T=0{,}5\).
- **Error típico:** evaluar la exponencial con \(t\) en vez de \(t-T\).

**margen de fase**
- **Definición técnica:** \(180^\circ\) más la fase del lazo en la frecuencia donde su magnitud vale uno.
- **En palabras sencillas:** el colchón de fase antes de oscilar.
- **Dónde se rompe la comparación:** con varios cruces de magnitud, el criterio simple no decide.
- **Ejemplo:** \(51{,}83^\circ\) para \(5/(s(0{,}2s+1))\).
- **Error típico:** evaluarlo en la frecuencia del polo.

**error estacionario**
- **Definición técnica:** diferencia entre referencia y salida cuando el transitorio terminó.
- **En palabras sencillas:** lo que queda sin corregir.
- **Dónde se rompe la comparación:** no existe si el lazo es inestable.
- **Ejemplo:** \(3/13\approx0{,}231\) para \(G=20/((s+2)(s+3))\) ante escalón.
- **Error típico:** aplicar la fórmula sin comprobar la estabilidad.

**antitransformada**
- **Definición técnica:** operación que devuelve \(y(t)\) desde \(Y(s)\), por fracciones parciales o tablas.
- **En palabras sencillas:** volver de Laplace al tiempo.
- **Dónde se rompe la comparación:** no es única sin la región de convergencia; en control se asume causal.
- **Ejemplo:** \(10/((s+2)^2+25)\to2e^{-2t}\sin(5t)\).
- **Error típico:** olvidar dividir por \(\omega\) al antitransformar un numerador constante.

**lugar de raíces**
- **Definición técnica:** conjunto de polos de lazo cerrado al variar \(K\ge0\).
- **En palabras sencillas:** el camino que siguen los polos al subir la ganancia.
- **Dónde se rompe la comparación:** no es la respuesta temporal; es una trayectoria en el plano \(s\).
- **Ejemplo:** \(1/(s(s+6))\) con \(\zeta=0{,}5\) da \(K=36\).
- **Error típico:** confundir el punto de \(\zeta\) pedido con el cruce del eje imaginario.

**formulario**
- **Definición técnica:** hoja con las fórmulas esenciales de Laplace, métricas, errores, lugar de raíces, Bode y sintonía.
- **En palabras sencillas:** la chuleta de consulta rápida.
- **Dónde se rompe la comparación:** no reemplaza entender cada fórmula; solo evita memorizar.
- **Ejemplo:** \(M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}}\).
- **Error típico:** usarlo sin saber cuándo aplica cada expresión.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Un simulacro es un ensayo con público: se hace en las mismas condiciones que el examen para que el día real no haya sorpresas. La diferencia entre aprobar y quedarse corto suele ser la administración del tiempo, no el conocimiento.

La estrategia más efectiva es una primera pasada rápida por todos los puntos, anotando cuáles salen de inmediato y cuáles requieren pensar. Después se resuelven los fáciles, se aseguran los puntos y recién entonces se vuelve a los difíciles. Un punto a medias no suma.

La corrección cierra el ciclo. Cada error tiene una causa: fórmula confundida, concepto faltante, cuenta mal hecha o tiempo agotado. Clasificar el error permite atacar la causa y no el síntoma. Repasar el módulo correspondiente vale más que repetir el simulacro.

##### 2. Definición formal y vocabulario
El simulacro tiene siete puntos que cubren el arco del curso:

1. **Bloques:** \(G_1=2\), \(G_2=3\) en serie y realimentación \(H=0{,}5\). \(T=6/(1+3)=1{,}5\).
2. **Circuito:** RC pasa-bajos con \(R=1\ \text{k}\Omega\), \(C=1\ \mu\text{F}\). \(G(s)=1/(0{,}001s+1)\).
3. **Primer orden con retardo:** \(G=2e^{-0{,}5s}/(2s+1)\); en \(t=2{,}5\) s, \(y=2(1-e^{-1})=1{,}2642\).
4. **Laplace:** \(Y=10/(s^2+4s+29)\to y=2e^{-2t}\sin(5t)\).
5. **Lugar:** \(1/(s(s+6))\) con \(\zeta=0{,}5\): \(\omega_n=6\), \(K=36\), polos \(-3\pm5{,}196j\).
6. **Bode:** \(5/(s(0{,}2s+1))\): \(\omega_c=3{,}931\), \(\text{MF}=51{,}83^\circ\).
7. **Error:** \(G=20/((s+2)(s+3))\): \(K_p=10/3\), \(e_{ss}=3/13\approx0{,}231\).

Cada punto tiene un modelo, una cuenta y una comprobación. El tiempo de cada uno depende de la soltura, pero ninguno debería superar los 15 minutos.

##### 3. Cómo funciona por dentro, paso a paso
**P1.** Se multiplican los bloques en serie y se aplica la fórmula de realimentación. Comprobación: con \(H=0\) el resultado sería \(6\); la realimentación lo reduce a \(1{,}5\).

**P2.** Se usa el divisor de impedancias. Comprobación: en continua, el condensador abre y la ganancia es \(1\); el polo está en \(-1/(RC)=-1000\).

**P3.** Se identifica \(K=2\), \(\tau=2\), \(T=0{,}5\). Para \(t=2{,}5\), \((t-T)/\tau=1\), y \(1-e^{-1}=0{,}632\). Comprobación: el valor final es \(2\) y \(1{,}264\) es el \(63\) % de ese valor.

**P4.** Se completa el cuadrado: \(s^2+4s+29=(s+2)^2+25\). La antitransformada de \(10/((s+2)^2+25)\) es \((10/5)e^{-2t}\sin(5t)\). Comprobación: en \(t=0\), \(y=0\); la derivada inicial es \(10\).

**P5.** Se compara \(s^2+6s+K\) con \(s^2+2\zeta\omega_n s+\omega_n^2\). Con \(\zeta=0{,}5\), \(2\zeta\omega_n=6\) da \(\omega_n=6\), y \(K=36\). Comprobación: los polos tienen módulo \(6\) y parte real \(-3\).

**P6.** Se busca \(\omega_c\) con \(|L|=1\). La fase es \(-90^\circ-\arctan(0{,}2\omega_c)\). Comprobación: un margen de \(51{,}8^\circ\) corresponde a un amortiguamiento cercano a \(0{,}5\).

**P7.** \(K_p=\lim G(s)=20/6=10/3\). El error es \(1/(1+K_p)=1/(13/3)=3/13\). Comprobación: los polos del lazo están en \(-2{,}5\pm4{,}444j\), con parte real negativa.

El diagrama del plan de examen:

```mermaid
flowchart TD
  A["Primera pasada: leer los 7 puntos"] --> B["Resolver los que salen rápido"]
  B --> C["Asegurar puntos completos"]
  C --> D["Volver a los difíciles"]
  D --> E["Revisar unidades y comprobaciones"]
  E --> F["Corregir y clasificar errores"]
```

##### 4. Reglas, variantes y casos límite
La administración del tiempo tiene una regla simple: si un punto lleva más de 15 minutos sin avanzar, se deja y se vuelve después. Un examen se corrige por puntos completos, y aferrarse a uno puede costar tres.

Las comprobaciones no son opcionales. Un valor final, un polo en continua o un caso límite detectan la mayoría de los errores de signo y de escala. En un examen con varios puntos, un error arrastrado puede contaminar los siguientes.

Los puntos de Laplace y de lugar de raíces son los que más tiempo consumen. Conviene resolver primero los de bloques, circuito y error, que son cortos, y dejar los largos para el final con tiempo asegurado.

Las unidades se revisan al final de cada punto. Un polo en rad/s, un tiempo en segundos, una ganancia adimensional. Si el resultado no tiene las unidades correctas, la cuenta está mal aunque el número parezca razonable.

Hay una diferencia entre resolver y resolver bien. Un punto resuelto sin comprobación puede estar bien por suerte; uno con comprobación está bien por construcción. En el examen, esa diferencia se nota en los puntos largos, donde un signo equivocado arruina el resto de la cuenta. Escribir la comprobación ocupa dos líneas y ahorra el punto entero.

##### 5. Relación con lo que ya sabes y lo que viene
El simulacro reúne los módulos de modelado, Laplace, lugar de raíces, Bode, errores y sintonía. Cada punto corresponde a una familia de problemas que ya resolviste por separado; el simulacro entrena resolverlos juntos y bajo tiempo.

El formulario del tema siguiente condensa las fórmulas que aparecen. Memorizar el formulario no es el objetivo; saber cuál aplicar y cuándo es lo que se evalúa.

Más allá del examen, la misma estructura de siete puntos aparece en una entrevista técnica o en un informe de diseño. Modelar, calcular, verificar e interpretar es el ciclo completo de cualquier análisis de control.

#### Problema resuelto 22.1
Resuelve el punto 5 del simulacro: para \(G_0(s)=1/(s(s+6))\), halla \(K\) que da \(\zeta=0{,}5\) y verifica los polos. Resuelve también el punto 7: \(G(s)=20/((s+2)(s+3))\), error ante escalón.

**Antes de ejecutar:** predice \(K\) con \(\omega_n=6\) y el error con \(K_p=10/3\). Si el error te sale mayor que el \(30\) %, revisa la fórmula: \(e_{ss}=1/(1+K_p)\), no \(1/K_p\).

**Razonamiento:**
1. Compara la ecuación característica con la forma estándar del segundo orden.
2. Despeja \(\omega_n\) y \(K\).
3. Calcula los polos y su amortiguamiento.
4. Para el error, calcula \(K_p\) y aplica \(1/(1+K_p)\).

```python
# p5_lugar.py — K para zeta = 0.5 en 1/(s(s+6))
import numpy as np

a, zeta = 6.0, 0.5
wn = a / (2 * zeta)
K = wn ** 2
polos = np.roots([1, a, K])
print("wn =", wn, "K =", K)
print("polos =", np.round(polos, 4))
```

```text
$ python3 p5_lugar.py
wn = 6.0 K = 36.0
polos = [-3.+5.1962j -3.-5.1962j]
```

```python
# p7_error.py — error estacionario ante escalón
from sympy import symbols, limit, solve, N

s = symbols("s", positive=True)
G = 20 / ((s + 2) * (s + 3))
Kp = limit(G, s, 0)
ess = 1 / (1 + Kp)
print("Kp =", Kp, "ess =", ess, "=", float(ess))

x = symbols("x")
polos = solve(x**2 + 5 * x + 26, x)
print("polos lazo cerrado =", [complex(round(float(N(p).as_real_imag()[0]), 4),
                                     round(float(N(p).as_real_imag()[1]), 4)) for p in polos])
```

```text
$ python3 p7_error.py
Kp = 10/3 ess = 3/13 = 0.23076923076923078
polos lazo cerrado = [(-2.5-4.4441j), (-2.5+4.4441j)]
```

**Explicación por partes.**
- En el punto 5, \(a=6\) es el coeficiente de \(s\); \(2\zeta\omega_n=a\) da \(\omega_n=6\) y \(K=\omega_n^2=36\).
- Los polos tienen módulo \(6\) y parte real \(-3\): el amortiguamiento es \(0{,}5\), como se pidió.
- En el punto 7, \(K_p=G(0)=20/6=10/3\).
- El error es \(1/(1+10/3)=3/13\), y los polos del lazo confirman estabilidad.

> **Error común.** Usar \(K=\omega_n^2\) cuando la ecuación no está en la forma mónica \(s^2+as+K\). Si el coeficiente de \(s^2\) no es uno, hay que normalizar primero.

> **Error común.** Calcular el error sin verificar los polos. Si el lazo fuera inestable, \(3/13\) no describiría ninguna salida real.

> **Buena práctica.** Anota al lado de cada resultado la comprobación que usaste. En la revisión final, esa nota vale más que repetir la cuenta.

#### Checkpoint 22.1
¿Por qué conviene resolver primero los puntos de bloques, circuito y error?

Respuesta: porque son cortos y verificables en pocos minutos. Asegurar esos puntos libera tiempo para los de Laplace y lugar de raíces, que son más largos y propensos a errores de cuenta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Resolver el simulacro con cronómetro
Copia los siete enunciados en una hoja, sin soluciones, y pon 90 minutos. Marca cada punto al terminarlo y anota el tiempo. Al final, compara con las soluciones del tema y clasifica cada error.

El registro de tiempos es tan importante como el puntaje: muestra qué tipo de punto consume más de lo previsto.

#### Paso 2 · Corregir y elegir el repaso
Por cada punto fallado, busca el módulo que lo explica y anota una acción concreta: releer el tema, repetir tres ejercicios o rehacer la cuenta sin mirar.

```python
# p1_bloques.py — reducción serie y realimentación
G1, G2, H = 2.0, 3.0, 0.5
G = G1 * G2
T = G / (1 + G * H)
print("G serie =", G)
print("T =", T)
```

```text
$ python3 p1_bloques.py
G serie = 6.0
T = 1.5
```

```python
# p3_primer_orden.py — escalón de 2e^(-0.5s)/(2s+1)
import math

K, tau, T, t = 2.0, 2.0, 0.5, 2.5
y = 0 if t < T else K * (1 - math.exp(-(t - T) / tau))
print(f"y({t}) = {y:.4f}")
```

```text
$ python3 p3_primer_orden.py
y(2.5) = 1.2642
```

#### Resumen
- El **simulacro** entrena tiempo y estrategia, no solo conocimiento.
- Se resuelve primero lo corto y verificable.
- Cada punto se comprueba con un caso límite o una interpretación.
- La **reducción de bloques** multiplica en serie y aplica la fórmula de realimentación.
- El **RC** tiene polo en \(-1/(RC)\).
- El **retardo** desplaza la respuesta, no la forma.
- La corrección clasifica errores y define el repaso.

#### Ejercicio verificable 1
Resuelve el punto 2 del simulacro y di dónde está el polo.

Respuesta esperada: \(G(s)=1/(0{,}001s+1)\); polo en \(-1000\) rad/s, constante de tiempo \(1\) ms.

#### Ejercicio verificable 2
Resuelve el punto 4: antitransforma \(10/(s^2+4s+29)\).

Respuesta esperada: \(2e^{-2t}\sin(5t)\), con \(\sigma=2\) y \(\omega=5\).

#### Ejercicio verificable 3
Resuelve el punto 6 y explica si el lazo es estable.

Respuesta esperada: \(\omega_c=3{,}931\) rad/s y margen de fase \(51{,}83^\circ\). Positivo, así que el lazo es estable con margen razonable.

#### En el trabajo
El formato de simulacro se repite en las certificaciones profesionales y en las entrevistas técnicas. La diferencia es que en el trabajo no hay 90 minutos: hay días, y las comprobaciones las hace la simulación o la planta.

Aun así, la disciplina de repartir el esfuerzo y verificar cada resultado se traslada. Un ingeniero que documenta sus comprobaciones detecta antes los errores que uno que solo entrega números.

</details>

### Tema 2: Formulario completo · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- disponer de las fórmulas esenciales en una sola hoja;
- reconocer cuándo aplica cada expresión y cuándo no;
- verificar las fórmulas con casos conocidos;
- evitar los errores de unidades más frecuentes;
- usar el formulario sin depender de la memoria.

**Conceptos clave:** par de Laplace, métrica del segundo orden, constante de error, regla del lugar, márgenes, tabla de Ziegler-Nichols, condición de aplicación

#### El problema
Un examen con siete puntos no da tiempo para deducir cada fórmula. Se necesita una referencia compacta y confiable, que incluya las expresiones y sus condiciones de aplicación.

El riesgo de un formulario es confiar en él sin entender. Una fórmula aplicada fuera de su supuesto da un número incorrecto con apariencia de correcto. Por eso cada entrada debe llevar su condición: segundo orden sin ceros, lazo estable, realimentación unitaria.

El formulario de este tema está verificado con código: las fórmulas se evalúan en casos conocidos y se comparan con los valores esperados. Esa verificación es la que distingue una chuleta útil de una lista de símbolos.

#### Glosario del tema

**par de Laplace**
- **Definición técnica:** correspondencia entre \(f(t)\) y \(F(s)\) para funciones elementales.
- **En palabras sencillas:** la traducción entre tiempo y \(s\).
- **Dónde se rompe la comparación:** vale para \(t\ge0\) y condiciones iniciales nulas.
- **Ejemplo:** \(e^{-at}\leftrightarrow1/(s+a)\).
- **Error típico:** olvidar el escalón unitario \(1/s\) al transformar una entrada.

**métrica del segundo orden**
- **Definición técnica:** \(M_p\), \(t_s\), \(t_p\) y \(t_r\) expresadas en función de \(\zeta\) y \(\omega_n\).
- **En palabras sencillas:** los números que describen cómo responde un sistema oscilatorio.
- **Dónde se rompe la comparación:** suponen segundo orden sin ceros.
- **Ejemplo:** \(M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}}\).
- **Error típico:** aplicarlas a un sistema con ceros cercanos.

**constante de error**
- **Definición técnica:** \(K_p\), \(K_v\) y \(K_a\), límites de \(L(s)\), \(sL(s)\) y \(s^2L(s)\) en \(s=0\).
- **En palabras sencillas:** la ganancia que determina el error ante cada entrada.
- **Dónde se rompe la comparación:** solo valen en lazos estables y con realimentación unitaria.
- **Ejemplo:** tipo 1 tiene \(K_p=\infty\) y \(K_v\) finita.
- **Error típico:** usarlas con un sensor de ganancia distinta de uno.

**regla del lugar**
- **Definición técnica:** conjunto de reglas de ramas, eje real, asíntotas, quiebres y cruce.
- **En palabras sencillas:** el método para dibujar el camino de los polos.
- **Dónde se rompe la comparación:** el dibujo se valida siempre con la condición de fase.
- **Ejemplo:** \(n-m\) asíntotas desde el centroide.
- **Error típico:** contar solo polos en la regla del eje real.

**márgenes**
- **Definición técnica:** margen de fase en el cruce de ganancia y margen de ganancia en el cruce de fase.
- **En palabras sencillas:** los colchones antes de la inestabilidad.
- **Dónde se rompe la comparación:** con múltiples cruces se necesita Nyquist.
- **Ejemplo:** \(\text{MF}=180^\circ+\angle L(j\omega_c)\).
- **Error típico:** mezclar grados y radianes.

**tabla de Ziegler-Nichols**
- **Definición técnica:** parámetros de P, PI y PID en función de \(K_u\) y \(T_u\).
- **En palabras sencillas:** la receta de sintonía a partir de la oscilación crítica.
- **Dónde se rompe la comparación:** supone oscilación sostenida medida con precisión.
- **Ejemplo:** PID con \(K_p=0{,}6K_u\), \(T_i=T_u/2\), \(T_d=T_u/8\).
- **Error típico:** confundir \(T_i\) con \(K_i\).

**condición de aplicación**
- **Definición técnica:** supuesto que debe cumplirse para que una fórmula sea válida.
- **En palabras sencillas:** el «solo si» que acompaña a cada expresión.
- **Dónde se rompe la comparación:** no es un detalle opcional; ignorarla invalida el resultado.
- **Ejemplo:** \(e_{ss}=1/(1+K_p)\) exige estabilidad del lazo.
- **Error típico:** usarla en un lazo inestable porque el número sale finito.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Un formulario es una caja de herramientas con etiquetas. Cada herramienta sirve para algo y tiene un límite. El destornillador no reemplaza al martillo, y la fórmula de sobrepico no reemplaza al análisis de un sistema con ceros.

La forma de usarlo es al revés de lo que parece: primero se reconoce el problema, después se busca la herramienta. Si se empieza por la fórmula, se termina aplicando la que se recuerda y no la que corresponde.

La hoja se organiza por bloques del curso: Laplace, primer y segundo orden, errores, lugar de raíces, frecuencia y sintonía. Cada bloque tiene sus fórmulas y sus condiciones. Saber qué bloque mirar ahorra la mitad del tiempo en el examen.

##### 2. Definición formal y vocabulario
**Laplace y pares básicos.**

\[
\delta(t)\leftrightarrow1,\quad
u(t)\leftrightarrow\frac1s,\quad
e^{-at}\leftrightarrow\frac{1}{s+a},
\]

\[
\frac{\omega}{(s+a)^2+\omega^2}\leftrightarrow e^{-at}\sin(\omega t),
\quad
\frac{s+a}{(s+a)^2+\omega^2}\leftrightarrow e^{-at}\cos(\omega t).
\]

**Primer orden** \(G=K/(\tau s+1)\): polo en \(-1/\tau\), respuesta al escalón \(K(1-e^{-t/\tau})\), \(63\) % en \(t=\tau\), \(95\) % en \(t=3\tau\).

**Segundo orden** \(G=\omega_n^2/(s^2+2\zeta\omega_n s+\omega_n^2)\):

\[
M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}},\quad
t_p=\frac{\pi}{\omega_n\sqrt{1-\zeta^2}},\quad
t_s\approx\frac{4}{\zeta\omega_n}.
\]

**Errores** con \(L(s)=G(s)H(s)\):

\[
K_p=\lim_{s\to0}L,\quad K_v=\lim_{s\to0}sL,\quad K_a=\lim_{s\to0}s^2L,
\]

\[
e_{ss,\text{escalón}}=\frac{1}{1+K_p},\quad
e_{ss,\text{rampa}}=\frac{1}{K_v},\quad
e_{ss,\text{parábola}}=\frac{1}{K_a}.
\]

**Lugar de raíces:** \(n-m\) asíntotas con ángulos \((2k+1)180^\circ/(n-m)\) desde \(\sigma_a=(\sum p-\sum z)/(n-m)\); en el eje real pertenece el tramo con número impar de polos y ceros a la derecha; la ganancia es \(K=1/|G_0(s)|\).

**Bode:** \(\omega_c\) donde \(|L|=1\); \(\text{MF}=180^\circ+\angle L(j\omega_c)\); \(\omega_{180}\) donde \(\angle L=-180^\circ\); \(\text{MG}=-20\log_{10}|L(j\omega_{180})|\) dB.

**Ziegler-Nichols por ganancia crítica:** P \(K_p=0{,}5K_u\); PI \(K_p=0{,}45K_u\), \(T_i=T_u/1{,}2\); PID \(K_p=0{,}6K_u\), \(T_i=T_u/2\), \(T_d=T_u/8\).

##### 3. Cómo funciona por dentro, paso a paso
Cada fórmula se comprueba con un caso conocido. Para el sobrepico, con \(\zeta=0{,}5\):

\[
M_p=e^{-\pi\cdot0{,}5/\sqrt{0{,}75}}
=e^{-1{,}814}\approx0{,}163,
\]

es decir, \(16{,}3\) %, el valor clásico del segundo orden con \(\zeta=0{,}5\).

Para el tiempo de establecimiento, con \(\zeta=1\) y \(\omega_n=2\), \(t_s=4/2=2\) s. Para el error, con \(K_p=9\), \(e_{ss}=0{,}1\).

La verificación también revela cuándo una fórmula no aplica. Si se pide \(\zeta\) para \(M_p=10\) %, se despeja:

\[
\zeta=\frac{|\ln M_p|}{\sqrt{\pi^2+\ln^2M_p}}\approx0{,}591.
\]

Ese valor sirve para diseñar, pero un cero cercano puede hacer que el sobrepico real sea mayor. La fórmula da el punto de partida; la simulación da el resultado.

El diagrama de uso:

```mermaid
flowchart TD
  A["Enunciado"] --> B{"¿Dominio tiempo o s?"}
  B -->|"s"| C["Laplace: pares y propiedades"]
  B -->|"tiempo"| D{"¿Orden 1 o 2?"}
  D -->|"1"| E["tau, K, retardo"]
  D -->|"2"| F["zeta, wn, Mp, ts, tp"]
  A --> G{"¿Ganancia o margen?"}
  G -->|"ganancia"| H["Lugar de raíces"]
  G -->|"margen"| I["Bode"]
  A --> J{"¿Error o sintonía?"}
  J -->|"error"| K["Kp, Kv, Ka"]
  J -->|"sintonía"| L["Ziegler-Nichols"]
```

##### 4. Reglas, variantes y casos límite
Las fórmulas del segundo orden suponen ausencia de ceros y de polos adicionales cercanos. Con un cero en \(-1\) y polos con \(\zeta=0{,}5\), el sobrepico sube de \(16\) % a casi \(70\) %. La condición no es un adorno.

Las constantes de error suponen lazo estable y realimentación unitaria. Con un sensor de ganancia \(H\), el error de la señal de control es distinto del error de la salida física. En un examen típico \(H=1\), pero conviene declararlo.

Los márgenes de Bode suponen un solo cruce de magnitud y uno de fase. En un lazo con varios cruces, el criterio puede dar un margen positivo y el sistema ser inestable. Nyquist resuelve ese caso.

La tabla de Ziegler-Nichols tiene variantes: la de ganancia crítica, la de curva de reacción y la de respuesta al escalón. Cada una usa datos distintos y da parámetros distintos. Mezclarlas produce un PID mal sintonizado.

También conviene recordar qué no está en el formulario. No hay fórmula para «elegir el controlador correcto» ni para «decidir si el lazo es robusto». Esas decisiones salen de combinar las expresiones con el contexto: qué perturbación domina, qué actuador existe, qué retardo real tiene el proceso. El formulario acelera la cuenta, no reemplaza el criterio.

Una última recomendación de uso: cuando una fórmula dé un resultado extraño, vuelve a la definición antes de dudar del número. Un error de unidades, un signo o una condición incumplida explican casi todos los resultados imposibles. La definición es la red de seguridad del formulario.

##### 5. Relación con lo que ya sabes y lo que viene
El formulario condensa los módulos anteriores: Laplace, primer y segundo orden, errores, lugar de raíces, Bode y sintonía. No agrega conceptos; organiza los que ya tienes.

El simulacro del tema anterior muestra cómo se usa bajo presión. La combinación de ambos es la preparación completa: practicar con tiempo y consultar la hoja sin perder el hilo.

Después del examen, el formulario sigue siendo útil en el trabajo, ampliado con los datos de la planta y los márgenes exigidos por el proyecto.

#### Problema resuelto 22.2
Verifica con código tres fórmulas del formulario: el sobrepico para \(\zeta=0{,}5\), el amortiguamiento que da \(M_p=10\) % y el tiempo de establecimiento para \(\zeta=1\), \(\omega_n=2\).

**Antes de ejecutar:** recuerda los valores clásicos: \(16{,}3\) % para \(\zeta=0{,}5\) y \(\zeta\approx0{,}59\) para \(M_p=10\) %. Si el código no los reproduce, la fórmula está mal recordada, no el caso conocido.

**Razonamiento:**
1. Evalúa \(M_p\) con \(\zeta=0{,}5\).
2. Despeja \(\zeta\) para \(M_p=0{,}1\).
3. Calcula \(t_s\) con la aproximación \(4/(\zeta\omega_n)\).
4. Compara con los valores esperados.

```python
# formulario.py — verificación de fórmulas clave
from sympy import symbols, exp, pi, sqrt, solve, Rational

zeta = symbols("zeta", positive=True)
Mp = exp(-pi * zeta / sqrt(1 - zeta ** 2))
print("Mp(0.5) =", float(Mp.subs(zeta, 0.5)) * 100, "%")
print("zeta para Mp=10% =", [float(r) for r in solve(Mp - Rational(1, 10), zeta)
                            if r.is_real and r < 1])
print("ts = 4/(zeta wn); ts(1,2) =", 4 / (1 * 2))
```

```text
$ python3 formulario.py
Mp(0.5) = 16.303353482158048 %
zeta para Mp=10% = [0.5911550337988976]
ts = 4/(zeta wn); ts(1,2) = 2.0
```

**Explicación por partes.**
- \(M_p(0{,}5)=16{,}3\) % coincide con el valor clásico y con la simulación del módulo 12.
- \(\zeta=0{,}591\) para \(M_p=10\) % es el mismo valor que usa la zona de diseño del módulo 16.
- \(t_s=2\) s para \(\zeta=1\), \(\omega_n=2\) confirma la aproximación \(4/(\zeta\omega_n)\).
- `solve` devuelve dos raíces; se filtra la positiva menor que uno.

> **Error común.** Usar \(M_p\) en tanto por uno dentro de la fórmula. La exponencial no depende de la escala; el porcentaje se aplica al resultado, no al argumento.

> **Error común.** Confundir \(\omega_n\) con \(\omega_d\) en \(t_p\). La fórmula usa \(\omega_d=\omega_n\sqrt{1-\zeta^2}\).

> **Buena práctica.** Verifica cada fórmula con un caso conocido antes de usarla en el examen. Si el caso conocido falla, la fórmula está mal recordada.

#### Checkpoint 22.2
¿Qué condición debe cumplir un lazo para que \(e_{ss}=1/(1+K_p)\) describa la salida real?

Respuesta: debe ser estable. Si algún polo del lazo cerrado tiene parte real no negativa, la salida no converge y el error calculado no corresponde a ninguna trayectoria física.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Armar la hoja de una página
Organiza el formulario en seis bloques: Laplace, primer y segundo orden, errores, lugar de raíces, Bode y sintonía. En cada fórmula anota la condición de aplicación al margen.

Una hoja manuscrita obliga a sintetizar. Copia solo lo que usarías en un examen y deja fuera lo que puedes deducir en segundos.

#### Paso 2 · Verificar cada bloque con un caso
Por cada bloque, elige un caso conocido y compruébalo. Si el resultado no coincide, corrige la fórmula antes de confiar en ella.

```python
# formulario_bloques.py — dos comprobaciones más
from sympy import symbols, limit, oo

s = symbols("s", positive=True)
G = 10 / (s * (s + 2))
print("tipo 1: Kp =", limit(G, s, 0), "Kv =", limit(s * G, s, 0))
print("ess rampa =", 1 / limit(s * G, s, 0))
```

```text
$ python3 formulario_bloques.py
tipo 1: Kp = oo Kv = 5
ess rampa = 1/5
```

#### Resumen
- El **formulario** organiza las fórmulas por bloque y lleva su condición.
- Los pares de Laplace suponen \(t\ge0\) y condiciones iniciales nulas.
- Las métricas del segundo orden suponen ausencia de ceros.
- Las constantes de error suponen lazo estable y realimentación unitaria.
- Los márgenes de Bode suponen un solo cruce.
- La tabla de Ziegler-Nichols tiene variantes que no se mezclan.
- Cada fórmula se verifica con un caso conocido.

#### Ejercicio verificable 1
¿Qué sobrepico tiene un segundo orden con \(\zeta=0{,}7\)?

Respuesta esperada: \(M_p=e^{-\pi\cdot0{,}7/\sqrt{0{,}51}}\approx4{,}3\) %.

#### Ejercicio verificable 2
Para un sistema tipo 2 con \(K_a=5\), ¿qué error hay ante una parábola unitaria?

Respuesta esperada: \(1/K_a=0{,}2\).

#### Ejercicio verificable 3
¿Qué margen de fase tiene un lazo cuya fase en el cruce es \(-120^\circ\)?

Respuesta esperada: \(180-120=60^\circ\).

#### En el trabajo
Los formularios de ingeniería son documentos vivos: se amplían con cada proyecto y se corrigen con cada error. Un ingeniero de control suele tener su propia hoja con las fórmulas que usa a diario y los valores típicos de su planta.

La disciplina de anotar condiciones evita el error más caro: aplicar una fórmula correcta a un problema que no cumple sus supuestos. Esa distinción entre fórmula y condición es la que se lleva del curso al trabajo.

</details>

> **Hacia dónde vamos:** En el [Módulo 23: Nyquist](/curso/control-1/23) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Criterio de Nyquist**.
