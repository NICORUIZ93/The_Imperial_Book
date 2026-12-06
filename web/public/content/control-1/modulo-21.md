# Módulo 21: Parciales resueltos

Los dos parciales del curso, resueltos paso a paso. Intenta cada punto en papel antes de abrir la solución.

> **De dónde venimos:** En el [Módulo 20: Bode](/curso/control-1/20) cerraste *Práctica verificable de Bode*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Parciales resueltos**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Parcial 1 resuelto paso a paso · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar los elementos de un lazo de control en un enunciado;
- obtener la función de transferencia de un circuito con impedancias en \(s\);
- modelar un primer orden con retardo y evaluar su respuesta;
- antitransformar una función racional con polos complejos;
- justificar las ventajas de P, I y D con números.

**Conceptos clave:** planta, lazo abierto, impedancia en \(s\), función de transferencia, retardo de transporte, antitransformada, error en estado estacionario

#### El problema
Un parcial de control no evalúa memoria: evalúa si sabes pasar de un enunciado a un modelo y de un modelo a una conclusión. Los cuatro puntos típicos son identificar los elementos del lazo, resolver un circuito, modelar un primer orden con retardo y explicar las acciones de control.

El riesgo es responder con definiciones sueltas. Un circuito mal resuelto arrastra el error a todo el parcial; un retardo omitido cambia la respuesta; una antitransformada sin condiciones iniciales queda incompleta. Cada punto tiene una verificación que permite detectar el error antes de entregar.

Este tema resuelve esos puntos con el mismo orden que conviene usar en el examen: modelo, cálculo, comprobación y frase de cierre. La solución no basta: hay que poder explicar por qué el resultado es razonable.

#### Glosario del tema

**planta**
- **Definición técnica:** parte del sistema que se quiere controlar, sin el controlador ni el sensor.
- **En palabras sencillas:** lo que recibe la acción y produce el efecto físico.
- **Dónde se rompe la comparación:** no es todo el lazo; el controlador y el sensor son bloques aparte.
- **Ejemplo:** el motor de un ventilador, sin la tarjeta que lo regula.
- **Error típico:** llamar planta al conjunto completo y confundir su ganancia con la del lazo.

**lazo abierto**
- **Definición técnica:** configuración en la que la salida no se mide ni se usa para corregir la entrada.
- **En palabras sencillas:** el sistema actúa sin mirar lo que pasa.
- **Dónde se rompe la comparación:** no significa que no haya realimentación física; significa que no hay realimentación de control.
- **Ejemplo:** una bomba que gira siempre a la misma velocidad.
- **Error típico:** llamar lazo abierto a un sistema con sensor que no se usa en el control.

**impedancia en \(s\)**
- **Definición técnica:** cociente \(V(s)/I(s)\) de un elemento, con \(Z_R=R\), \(Z_C=1/(sC)\) y \(Z_L=sL\).
- **En palabras sencillas:** la resistencia generalizada que usa Laplace para bobinas y condensadores.
- **Dónde se rompe la comparación:** solo vale con condiciones iniciales nulas y para señales transformadas.
- **Ejemplo:** un condensador de \(1\ \mu\text{F}\) tiene \(Z_C=10^6/s\).
- **Error típico:** usar \(Z_C=sC\) en vez de \(1/(sC)\).

**función de transferencia**
- **Definición técnica:** cociente \(Y(s)/U(s)\) con condiciones iniciales nulas, para un sistema lineal e invariante.
- **En palabras sencillas:** la receta que convierte una entrada en una salida, en el dominio de Laplace.
- **Dónde se rompe la comparación:** no describe la respuesta ante amplitudes que saturan el sistema.
- **Ejemplo:** \(G(s)=10/(s+2)\) tiene ganancia \(5\) y polo en \(-2\).
- **Error típico:** calcularla sin condiciones iniciales nulas y arrastrar términos de \(y(0)\).

**retardo de transporte**
- **Definición técnica:** bloque \(e^{-Ts}\) que desplaza la señal \(T\) segundos sin cambiar su forma.
- **En palabras sencillas:** el tiempo que tarda algo en llegar de un punto a otro.
- **Dónde se rompe la comparación:** no es un polo; no cambia la amplitud, solo la fase y el tiempo.
- **Ejemplo:** una cinta que tarda \(0{,}5\) s en llevar la pieza al sensor.
- **Error típico:** aproximarlo con un polo y perder el desfase a alta frecuencia.

**antitransformada**
- **Definición técnica:** operación que devuelve \(y(t)\) a partir de \(Y(s)\), usando fracciones parciales o tablas.
- **En palabras sencillas:** volver del dominio de Laplace al tiempo.
- **Dónde se rompe la comparación:** no es única sin la región de convergencia; en control se asume causal.
- **Ejemplo:** \(1/(s+2)\to e^{-2t}\) para \(t\ge0\).
- **Error típico:** olvidar el factor de escala del numerador al completar cuadrados.

**error en estado estacionario**
- **Definición técnica:** diferencia que queda entre referencia y salida cuando el transitorio se extinguió.
- **En palabras sencillas:** lo que falta para llegar del todo.
- **Dónde se rompe la comparación:** no existe si el lazo es inestable.
- **Ejemplo:** un proporcional con \(K_p=1\) deja error \(0{,}5\) ante un escalón unitario.
- **Error típico:** confundirlo con el error de medición del sensor.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Resolver un parcial de control es contar una historia técnica en cuatro actos. Primero se describe el sistema y se identifican sus partes. Segundo se obtiene el modelo de un bloque físico. Tercero se analiza una respuesta en el tiempo. Cuarto se justifica una decisión de control.

Cada acto tiene una trampa. En el primero, confundir planta con lazo. En el segundo, invertir la impedancia del condensador. En el tercero, olvidar que el retardo desplaza la respuesta. En el cuarto, repetir ventajas de memoria sin un número que las respalde.

La estrategia es la misma en todos: escribir el modelo, calcular, comprobar con un caso límite y cerrar con una frase que conecte el resultado con el enunciado. Esa estructura es la que distingue una respuesta completa de una lista de fórmulas.

##### 2. Definición formal y vocabulario
Un lazo de control tiene referencia \(r(t)\), error \(e=r-y\), controlador \(C(s)\), actuador, planta \(G_p(s)\) y sensor \(H(s)\). La función de lazo abierto es \(L=CG_pH\) y la de lazo cerrado, con realimentación unitaria, es \(T=G_pC/(1+G_pC)\).

Para un circuito, la función de transferencia se obtiene con impedancias complejas y las mismas reglas de divisores resistivos. Un op-amp inversor con impedancia de entrada \(Z_1\) y de realimentación \(Z_2\) cumple:

\[
G(s)=-\frac{Z_2(s)}{Z_1(s)}.
\]

Un primer orden con retardo se escribe:

\[
G(s)=\frac{K e^{-Ts}}{\tau s+1}.
\]

Ante un escalón de amplitud \(A\), la salida es cero hasta \(t=T\) y después:

\[
y(t)=AK\left(1-e^{-(t-T)/\tau}\right),\qquad t\ge T.
\]

La antitransformada de una función con polos complejos se obtiene completando cuadrados. Si \(Y(s)=A\omega/((s+\sigma)^2+\omega^2)\), entonces \(y(t)=Ae^{-\sigma t}\sin(\omega t)\).

##### 3. Cómo funciona por dentro, paso a paso
**Punto 1: elementos del lazo.** Se identifican referencia, comparador, controlador, actuador, planta y sensor. Se distingue lazo abierto (sin realimentación de control) de lazo cerrado (con ella). La respuesta se cierra explicando qué variable mide el sensor y qué acción ejecuta el actuador.

**Punto 2: circuito.** Se reemplaza cada componente por su impedancia, se combinan serie y paralelo y se aplica el divisor o la ganancia del op-amp. Para un inversor con \(Z_1=R_1\) y \(Z_2=R_2\parallel(1/(sC))\):

\[
Z_2=\frac{R_2}{1+sR_2C},
\qquad
G(s)=-\frac{R_2}{R_1(1+sR_2C)}.
\]

Con \(R_1=10\ \text{k}\Omega\), \(R_2=100\ \text{k}\Omega\) y \(C=1\ \mu\text{F}\), queda \(G(s)=-10/(1+0{,}1s)\): ganancia \(-10\) y polo en \(-10\) rad/s.

**Punto 3: primer orden con retardo.** Se leen \(K\), \(\tau\) y \(T\) de la gráfica o del enunciado. La salida no empieza en \(t=0\) sino en \(t=T\). A los \(3\tau\) después del retardo, alcanza el \(95\) % del valor final. Omitir \(T\) desplaza toda la curva y arruina la comparación.

**Punto 4: acciones de control.** P actúa sobre el presente y deja error; I acumula el pasado y lo elimina, pero puede oscilar; D mira la tendencia y anticipa, pero amplifica ruido. La respuesta se apoya en un número: por ejemplo, un P con \(K_p=4\) sobre una planta de ganancia \(2\) deja error \(1/(1+8)=0{,}111\).

El diagrama del método:

```mermaid
flowchart TD
  A["Leer el enunciado"] --> B["Identificar modelo y variables"]
  B --> C["Resolver con Laplace o impedancias"]
  C --> D["Comprobar caso límite"]
  D --> E["Cerrar con la interpretación física"]
```

##### 4. Reglas, variantes y casos límite
Las impedancias en \(s\) suponen condiciones iniciales nulas. Si el enunciado da una carga inicial en el condensador, hay un término adicional \(v_C(0)/s\) que no se puede ignorar. En un parcial, ese dato suele aparecer como «el condensador está cargado a \(5\) V».

El retardo no se puede tratar como un polo. Un polo en \(-1/T\) produce una exponencial; el retardo produce un desplazamiento puro. A baja frecuencia se parecen, pero la fase del retardo crece sin límite y la del polo se satura en \(-90^\circ\). Esa diferencia importa para la estabilidad.

Al antitransformar, el factor del numerador se conserva. En \(370/(s^2+2s+37)\), el denominador es \((s+1)^2+36\), así que la antitransformada es \((370/6)e^{-t}\sin(6t)\). Dividir por \(6\) y no por \(36\) es el error clásico.

Las unidades también se verifican. Una constante de tiempo se mide en segundos; una ganancia de continua, en unidades de salida por unidad de entrada. Si el resultado no tiene unidades coherentes, hay un error de escala.

##### 5. Relación con lo que ya sabes y lo que viene
Este parcial cubre los módulos de modelado, circuitos, primer orden y acciones de control. Cada punto se apoya en los anteriores: sin función de transferencia no se resuelve el circuito, y sin respuesta temporal no se explica el efecto de P, I y D.

El segundo parcial continúa con lugar de raíces, frecuencia y sintonía. La lógica es la misma: modelo, cálculo, comprobación. Lo que cambia es la herramienta matemática, no el método.

Más adelante, el simulacro del módulo siguiente combina ambos parciales en un examen más largo. Practicar la estructura de cuatro pasos es la mejor preparación para ese formato.

#### Problema resuelto 21.1
Obtén la función de transferencia del op-amp inversor con \(R_1=10\ \text{k}\Omega\), \(R_2=100\ \text{k}\Omega\) y \(C=1\ \mu\text{F}\) en la realimentación. Indica ganancia de continua, polo y tipo de acción.

**Antes de ejecutar:** predice el signo de la ganancia de continua y dónde cae el polo. En continua el condensador abre; el polo aparece cuando \(sR_2C=1\), es decir, en \(s=-1/(R_2C)\).

**Razonamiento:**
1. Escribe la impedancia de cada elemento.
2. Calcula \(Z_2\) como paralelo de \(R_2\) y \(C\).
3. Aplica \(G=-Z_2/Z_1\).
4. Sustituye valores y lee ganancia y polo.

```python
# circuito_opamp.py — función de transferencia de un op-amp inversor
from sympy import symbols, simplify, together

s, R1, R2, C = symbols("s R1 R2 C", positive=True)
Z1 = R1
Z2 = R2 / (1 + s * R2 * C)
G = simplify(-Z2 / Z1)
print("G(s) =", G)
Gv = G.subs({R1: 10000, R2: 100000, C: 1e-6})
print("G con valores =", together(Gv))
```

```text
$ python3 circuito_opamp.py
G(s) = -R2/(R1*(C*R2*s + 1))
G con valores = -10/(0.1*s + 1)
```

**Explicación por partes.**
- `Z2 = R2/(1 + sR2C)` es el paralelo de la resistencia y el condensador.
- El signo negativo viene de la entrada inversora del op-amp.
- Con los valores dados, la ganancia de continua es \(-10\) y el polo está en \(-10\) rad/s.
- El circuito implementa un proporcional con filtro de primer orden, no un integrador puro.

> **Error común.** Escribir \(Z_C=sC\). La impedancia del condensador es \(1/(sC)\); invertirla convierte un polo en un cero y cambia el resultado.

> **Error común.** Ignorar el signo del op-amp inversor. La ganancia de continua es negativa y eso afecta la fase del lazo.

> **Buena práctica.** Comprueba el resultado en continua: con \(s=0\), el condensador es un circuito abierto, \(Z_2=R_2\) y \(G=-R_2/R_1=-10\). Si no coincide, hay un error de álgebra.

#### Checkpoint 21.1
¿Qué pasa con la ganancia de continua del circuito si el condensador se abre?

Respuesta: queda \(G(0)=-R_2/R_1=-10\). El condensador abierto elimina el camino de realimentación capacitivo y deja solo la resistencia \(R_2\), que es el caso de continua.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Resolver el primer orden con retardo
Con \(G(s)=2e^{-0{,}5s}/(3s+1)\), la salida ante un escalón unitario es cero hasta \(0{,}5\) s y después \(2(1-e^{-(t-0{,}5)/3})\). A los \(3\) s del retardo, alcanza el \(63\) %; a los \(9\) s, el \(95\) %.

Evalúa en tres instantes para comprobar la forma: en \(t=T\) vale \(0\); en \(t=T+\tau\), \(1{,}264\); en \(t=T+3\tau\), \(1{,}900\).

```python
# primer_orden_retardo.py — respuesta de K e^(-Ts)/(tau s + 1)
import math

K, tau, T = 2.0, 3.0, 0.5
for t in (0.5, 3.5, 9.5):
    y = 0.0 if t < T else K * (1 - math.exp(-(t - T) / tau))
    print(f"t={t:4.1f} s -> y={y:.4f}")
```

```text
$ python3 primer_orden_retardo.py
t= 0.5 s -> y=0.0000
t= 3.5 s -> y=1.2642
t= 9.5 s -> y=1.9004
```

#### Paso 2 · Antitransformar y comprobar
Completa cuadrados en \(370/(s^2+2s+37)\): el denominador es \((s+1)^2+36\), con \(\sigma=1\) y \(\omega=6\). La antitransformada es \((370/6)e^{-t}\sin(6t)\). La comprobación simbólica confirma la igualdad.

```python
# parcial1_laplace.py — antitransformada de 370/(s^2+2s+37)
from sympy import symbols, inverse_laplace_transform, simplify, exp, sin

s, t = symbols("s t", positive=True)
G = 370 / (s**2 + 2*s + 37)
respuesta = inverse_laplace_transform(G, s, t)
esperada = 370 * exp(-t) * sin(6*t) / 6
print("respuesta =", respuesta)
print("coincide =", simplify(respuesta - esperada) == 0)
```

```text
$ python3 parcial1_laplace.py
respuesta = 185*exp(-t)*sin(6*t)/3
coincide = True
```

#### Resumen
- Un lazo se describe con referencia, controlador, actuador, planta y sensor.
- La **impedancia en \(s\)** permite resolver circuitos con las reglas resistivas.
- El op-amp inversor cumple \(G=-Z_2/Z_1\).
- El **retardo** desplaza la respuesta; no cambia su forma.
- La **antitransformada** se obtiene completando cuadrados.
- P deja error, I lo elimina, D anticipa y amplifica ruido.

#### Ejercicio verificable 1
Un circuito tiene \(Z_1=5\ \text{k}\Omega\) y \(Z_2=50\ \text{k}\Omega\). ¿Cuál es su ganancia de continua si es un op-amp inversor?

Respuesta esperada: \(G(0)=-50/5=-10\).

#### Ejercicio verificable 2
Para \(G(s)=3e^{-2s}/(4s+1)\), ¿cuánto vale la salida en \(t=6\) s ante un escalón unitario?

Respuesta esperada: \(3(1-e^{-(6-2)/4})=3(1-e^{-1})=1{,}896\).

#### Ejercicio verificable 3
¿Qué acción elimina el error ante un escalón y cuál lo reduce sin eliminarlo?

Respuesta esperada: la integral elimina el error porque acumula hasta que la referencia se alcanza; la proporcional solo lo reduce, porque necesita un error distinto de cero para mantener la salida.

#### En el trabajo
Los parciales resueltos sirven como lista de verificación. Antes de entregar un diseño, se revisa si el modelo tiene retardo, si el circuito está bien escalado y si la acción elegida tiene sentido para la perturbación.

En una entrevista técnica, los mismos cuatro pasos aparecen como preguntas: qué es la planta, cómo modelas el sensor, qué retardo tiene el proceso y por qué elegiste PI en vez de PID. La estructura de la respuesta importa tanto como el número.

</details>

### Tema 2: Parcial 2 resuelto paso a paso · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- elegir \(K\) desde el lugar de las raíces para un amortiguamiento;
- calcular el margen de fase de un lazo de tercer orden;
- sintonizar un PID con Ziegler-Nichols por ganancia crítica;
- obtener \(G(s)\) desde un modelo de estados;
- explicar qué dato del enunciado decide cada método.

**Conceptos clave:** lugar de las raíces, margen de fase, frecuencia de cruce, ganancia crítica, Ziegler-Nichols, espacio de estados, función de transferencia equivalente

#### El problema
El segundo parcial combina cuatro herramientas que parecen independientes: lugar de raíces, Bode, sintonía y estados. En el examen aparecen juntas, y el riesgo es aplicar la fórmula correcta al problema equivocado.

El lugar de raíces responde «¿qué ganancia?». Bode responde «¿cuánto margen?». Ziegler-Nichols responde «¿qué parámetros?». El modelo de estados responde «¿qué función de transferencia?». Cada método tiene supuestos y unidades distintas.

La solución completa exige reconocer cuál corresponde, ejecutarlo y verificar el resultado con una comprobación independiente. Ese hábito evita el error de calcular un margen de fase sobre un lazo que ya es inestable.

#### Glosario del tema

**lugar de las raíces**
- **Definición técnica:** conjunto de polos de lazo cerrado al variar \(K\ge0\).
- **En palabras sencillas:** el camino de los polos al girar la ganancia.
- **Dónde se rompe la comparación:** no es la respuesta temporal; es una trayectoria en el plano \(s\).
- **Ejemplo:** \(1/(s(s+2))\) tiene ramas que se juntan en \(-1\) y suben.
- **Error típico:** confundir la ganancia de diseño con la ganancia crítica.

**margen de fase**
- **Definición técnica:** diferencia entre \(-180^\circ\) y la fase en la frecuencia donde \(|L(j\omega)|=1\).
- **En palabras sencillas:** cuánto atraso adicional tolera el lazo antes de oscilar.
- **Dónde se rompe la comparación:** no es una garantía de robustez si la magnitud cruza varias veces.
- **Ejemplo:** un margen de \(51{,}8^\circ\) corresponde a un amortiguamiento cercano a \(0{,}5\).
- **Error típico:** calcularlo en una frecuencia que no es la de cruce.

**frecuencia de cruce**
- **Definición técnica:** \(\omega_c\) donde \(|L(j\omega_c)|=1\), también llamada frecuencia de cruce de ganancia.
- **En palabras sencillas:** la frecuencia donde el lazo amplifica exactamente uno.
- **Dónde se rompe la comparación:** no es la frecuencia de oscilación del lazo cerrado.
- **Ejemplo:** para \(10/(s(0{,}1s+1))\), \(\omega_c=7{,}86\) rad/s.
- **Error típico:** usar la frecuencia de un polo como si fuera el cruce.

**ganancia crítica**
- **Definición técnica:** \(K_u\) para la cual el lazo cerrado tiene polos en el eje imaginario.
- **En palabras sencillas:** la ganancia que hace oscilar el sistema sin amortiguarse.
- **Dónde se rompe la comparación:** no es la ganancia de diseño; es el límite de estabilidad.
- **Ejemplo:** en \(1/(s(s+1)(s+2))\), \(K_u=6\).
- **Error típico:** sintonizar con \(K_u\) sin reducirlo según la regla.

**Ziegler-Nichols**
- **Definición técnica:** método empírico de sintonía que usa \(K_u\) y el período de oscilación \(T_u\).
- **En palabras sencillas:** una receta para pasar de la oscilación crítica a los parámetros del PID.
- **Dónde se rompe la comparación:** no es óptimo; prioriza rapidez y suele dar sobrepico alto.
- **Ejemplo:** con \(K_u=8\) y \(T_u=2\), el PID queda \(K_p=4{,}8\), \(T_i=1\), \(T_d=0{,}25\).
- **Error típico:** aplicar la tabla de PID cuando el ensayo fue en lazo abierto.

**espacio de estados**
- **Definición técnica:** representación \(\dot x=Ax+Bu\), \(y=Cx+Du\) de un sistema lineal.
- **En palabras sencillas:** describir el sistema por sus variables internas y cómo cambian.
- **Dónde se rompe la comparación:** no es única; distintas bases de estado dan la misma \(G(s)\).
- **Ejemplo:** \(A=[[0,1],[-2,-3]]\), \(B=[0,1]^T\), \(C=[1,0]\) da \(1/(s^2+3s+2)\).
- **Error típico:** olvidar la matriz \(D\) cuando el sistema tiene acción directa.

**función de transferencia equivalente**
- **Definición técnica:** \(G(s)=C(sI-A)^{-1}B+D\) para un modelo de estados.
- **En palabras sencillas:** la misma receta entrada-salida, calculada desde las matrices.
- **Dónde se rompe la comparación:** puede ocultar modos no controlables o no observables.
- **Ejemplo:** el modelo de dos estados anterior da \(G(0)=0{,}5\).
- **Error típico:** invertir \(sI-A\) con \(A\) mal escrita.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
El segundo parcial se parece a un taller con cuatro herramientas. El lugar de raíces es una regla: mide distancias en el plano. Bode es un mapa de frequencias: muestra dónde el lazo amplifica y cuánto se atrasa. Ziegler-Nichols es una receta de cocina: convierte una oscilación medida en parámetros. El modelo de estados es una radiografía: muestra las variables internas.

El error típico es usar la herramienta equivocada. Si el enunciado pide «la ganancia que cumple un amortiguamiento», no sirve un margen de fase; si pide «cuánto margen hay», no sirve el lugar. Reconocer la pregunta es la mitad de la respuesta.

La otra mitad es verificar. Cada método tiene una comprobación barata: los polos para el lugar, la fase para Bode, la simulación para la sintonía y la evaluación en \(s=0\) para el modelo de estados.

##### 2. Definición formal y vocabulario
Para el lugar de raíces, la ecuación característica es \(1+KG_0(s)=0\). Un par con amortiguamiento \(\zeta\) cumple \(\sigma=-\zeta\omega_n\) y \(\omega_d=\omega_n\sqrt{1-\zeta^2}\). La ganancia se obtiene con \(K=1/|G_0(s_d)|\).

Para Bode, el margen de fase es:

\[
\text{MF}=180^\circ+\angle L(j\omega_c),
\qquad |L(j\omega_c)|=1.
\]

Un margen positivo indica estabilidad en el caso típico de un solo cruce. El margen de ganancia se mide en la frecuencia donde la fase vale \(-180^\circ\).

Ziegler-Nichols por ganancia crítica usa:

\[
K_p=0{,}6K_u,\qquad T_i=\frac{T_u}{2},\qquad T_d=\frac{T_u}{8},
\]

con \(K_i=K_p/T_i\) y \(K_d=K_pT_d\). La tabla supone un lazo con oscilación sostenida y un ensayo bien hecho.

Para el modelo de estados:

\[
G(s)=C(sI-A)^{-1}B+D.
\]

La inversa de \(sI-A\) se calcula resolviendo el sistema lineal, no invirtiendo a mano si la matriz es grande.

##### 3. Cómo funciona por dentro, paso a paso
**Punto 1: lugar de raíces.** Con \(G_0=1/(s(s+2))\), la ecuación es \(s^2+2s+K=0\). Para \(\zeta=0{,}5\), \(2\zeta\omega_n=2\), así que \(\omega_n=2\) y \(K=4\). Los polos quedan en \(-1\pm1{,}732j\).

**Punto 2: Bode.** Con \(L=10/(s(0{,}1s+1))\), la magnitud vale \(1\) cuando \(10=\omega\sqrt{1+0{,}01\omega^2}\). Resolviendo, \(\omega_c=7{,}862\) rad/s. La fase es \(-90^\circ-\arctan(0{,}1\omega_c)=-128{,}17^\circ\), y el margen es \(51{,}83^\circ\).

**Punto 3: sintonía.** Si el ensayo da \(K_u=8\) y \(T_u=2\) s, el PID queda \(K_p=4{,}8\), \(T_i=1\) s, \(T_d=0{,}25\) s. En forma paralela, \(K_i=4{,}8\) y \(K_d=1{,}2\).

**Punto 4: estados.** Con \(A=[[0,1],[-2,-3]]\), \(B=[0,1]^T\), \(C=[1,0]\), la inversa de \(sI-A\) lleva a \(G(s)=1/(s^2+3s+2)\). En \(s=0\), \(G(0)=1/2\), que coincide con \(C(-A)^{-1}B\).

El diagrama de decisión:

```mermaid
flowchart TD
  A["Enunciado"] --> B{"¿Pide ganancia?"}
  B -->|"sí"| C["Lugar de raíces"]
  B -->|"no"| D{"¿Pide margen?"}
  D -->|"sí"| E["Bode"]
  D -->|"no"| F{"¿Pide parámetros PID?"}
  F -->|"sí"| G["Ziegler-Nichols"]
  F -->|"no"| H["Espacio de estados"]
```

##### 4. Reglas, variantes y casos límite
El margen de fase solo es concluyente si la magnitud cruza una vez. Si hay varios cruces, el criterio de Bode puede engañar y conviene usar Nyquist. En un parcial con un lazo simple, el supuesto se cumple, pero la frase «margen positivo implica estabilidad» no es universal.

La sintonía de Ziegler-Nichols supone que el ensayo alcanzó una oscilación sostenida. Si el lazo saturó antes, \(K_u\) y \(T_u\) no son válidos. Además, la tabla prioriza rapidez: el sobrepico resultante suele superar el \(20\) %, y en procesos con retardo conviene reducirlo.

El modelo de estados puede tener modos no observables que no aparecen en \(G(s)\). Dos sistemas con la misma función de transferencia pueden diferir internamente. Para estabilidad interna hay que revisar los valores propios de \(A\), no solo los polos de \(G\).

Las unidades se comprueban al final. \(K_p\) tiene unidades de ganancia; \(T_i\) y \(T_d\), de tiempo; \(K_i\), de ganancia por segundo; \(K_d\), de ganancia por segundo. Un resultado con unidades incoherentes delata un error.

Un último hábito sirve en los cuatro puntos: escribir el resultado en una frase con sujeto y condición. «Para \(\zeta=0{,}5\), \(K=4\) y los polos quedan en \(-1\pm1{,}732j\)» es verificable; «\(K=4\)» a secas no dice qué se cumplió. La frase obliga a revisar si el número responde a lo pedido y no a una cuenta intermedia.

Cuando el tiempo aprieta, conviene resolver primero los puntos que se dominan y dejar para el final los que dependen de un cálculo largo. Un parcial se corrige por puntos, no por orden: entregar tres puntos completos vale más que cuatro a medias.

##### 5. Relación con lo que ya sabes y lo que viene
El lugar de raíces y Bode vienen de los módulos de estabilidad y frecuencia. Ziegler-Nichols conecta con las acciones P, I y D. El modelo de estados conecta con el módulo de representación interna.

El simulacro del módulo siguiente combina estos cuatro puntos con los del primer parcial. La estructura de respuesta es la misma: identificar, calcular, verificar e interpretar.

Más adelante, el diseño de compensadores y el criterio de Nyquist profundizan en los casos donde los métodos simples no bastan.

#### Problema resuelto 21.2
Para \(G_0(s)=1/(s(s+2))\), elige \(K\) para \(\zeta=0{,}5\) y verifica los polos. Después calcula el margen de fase de \(L=10/(s(0{,}1s+1))\).

**Antes de ejecutar:** predice \(K\) y el signo del margen. Con \(a=2\) y \(\zeta=0{,}5\), \(\omega_n=2\) y \(K=4\). Para el margen, la fase en el cruce debe quedar por encima de \(-180^\circ\) si el lazo es estable.

**Razonamiento:**
1. Compara la ecuación característica con la forma estándar.
2. Despeja \(\omega_n\) y \(K\).
3. Calcula \(\omega_c\) igualando la magnitud a uno.
4. Evalúa la fase y suma \(180^\circ\).

```python
# parcial2_lugar.py — K para zeta = 0,5 en 1/(s(s+2))
import numpy as np

zeta = 0.5
a = 2.0
wn = a / (2 * zeta)
K = wn ** 2
polos = np.roots([1, a, K])
print("wn =", wn, "K =", K)
print("polos =", np.round(polos, 4))
```

```text
$ python3 parcial2_lugar.py
wn = 2.0 K = 4.0
polos = [-1.+1.7321j -1.-1.7321j]
```

```python
# parcial2_bode.py — margen de fase de 10/(s(0.1s+1))
import numpy as np
from scipy.optimize import brentq

def mag(w):
    return 10 / (w * np.sqrt(1 + (0.1 * w) ** 2))

wc = brentq(lambda w: mag(w) - 1, 0.1, 100)
PM = 180 + np.degrees(np.angle(10 / (1j * wc * (1 + 0.1j * wc))))
print("wc =", round(wc, 3), "rad/s")
print("PM =", round(PM, 2), "grados")
```

```text
$ python3 parcial2_bode.py
wc = 7.862 rad/s
PM = 51.83 grados
```

**Explicación por partes.**
- `brentq` busca la frecuencia donde la magnitud vale uno.
- La fase se evalúa con números complejos y se convierte a grados.
- El margen de \(51{,}83^\circ\) es positivo: el lazo es estable con ese margen.
- Para el lugar, \(K=4\) coloca el par en \(-1\pm1{,}732j\), con \(\zeta=0{,}5\).

> **Error común.** Calcular el margen en la frecuencia de un polo. La definición exige la frecuencia donde la magnitud del lazo vale uno, no donde cambia la pendiente.

> **Error común.** Usar \(K_u\) directamente como \(K_p\). La tabla de Ziegler-Nichols reduce la ganancia a \(0{,}6K_u\); usar \(K_u\) deja el lazo al borde de la oscilación.

> **Buena práctica.** Verifica el modelo de estados en \(s=0\): \(G(0)=C(-A)^{-1}B\). Si no coincide con la función de transferencia calculada, hay un error en las matrices.

#### Checkpoint 21.2
¿Por qué un margen de fase positivo no garantiza estabilidad en todos los casos?

Respuesta: porque el criterio simple supone un solo cruce de magnitud. Con varios cruces, la fase puede dar más de una vuelta y el lazo ser inestable aunque el margen calculado en el primer cruce sea positivo. En esos casos se usa Nyquist.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Sintonizar el PID
Con \(K_u=8\) y \(T_u=2\) s, aplica la tabla: \(K_p=4{,}8\), \(T_i=1\), \(T_d=0{,}25\). Convierte a la forma paralela para implementar: \(K_i=4{,}8\) y \(K_d=1{,}2\).

Comprueba que \(T_i\) y \(T_d\) tengan unidades de tiempo y que \(K_i\) sea \(K_p/T_i\), no \(K_p\cdot T_i\).

```python
# parcial2_pid.py — sintonía de Ziegler-Nichols
Ku, Tu = 8.0, 2.0
Kp = 0.6 * Ku
Ti = Tu / 2
Td = Tu / 8
print("Kp =", Kp, "Ti =", Ti, "Td =", Td)
print("Ki =", Kp / Ti, "Kd =", Kp * Td)
```

```text
$ python3 parcial2_pid.py
Kp = 4.8 Ti = 1.0 Td = 0.25
Ki = 4.8 Kd = 1.2
```

#### Paso 2 · Obtener la función de transferencia desde el modelo de estados
Evalúa \(C(sI-A)^{-1}B\) en dos valores de \(s\) y compara con la función racional. En \(s=0\) debe dar \(0{,}5\); en \(s=1\), \(1/6\).

```python
# parcial2_estado.py — función de transferencia desde A, B, C
import numpy as np

A = np.array([[0.0, 1.0], [-2.0, -3.0]])
B = np.array([[0.0], [1.0]])
C = np.array([[1.0, 0.0]])
for s in (0, 1):
    G = C @ np.linalg.inv(s * np.eye(2) - A) @ B
    print(f"G({s}) =", G[0, 0])
print("den = s^2 + 3s + 2")
```

```text
$ python3 parcial2_estado.py
G(0) = 0.5
G(1) = 0.16666666666666669
den = s^2 + 3s + 2
```

#### Resumen
- El **lugar de raíces** elige \(K\) para un amortiguamiento.
- El **margen de fase** se mide en la frecuencia de cruce de ganancia.
- **Ziegler-Nichols** usa \(K_u\) y \(T_u\) y reduce la ganancia a \(0{,}6K_u\).
- El **espacio de estados** da \(G(s)=C(sI-A)^{-1}B+D\).
- Cada método tiene un supuesto que hay que declarar.
- La verificación independiente detecta la mayoría de los errores.

#### Ejercicio verificable 1
Para \(1/(s(s+2))\), ¿qué \(K\) da \(\zeta=0{,}707\)?

Respuesta esperada: \(\omega_n=2/(2\cdot0{,}707)=1{,}414\); \(K=2\). Los polos quedan en \(-1\pm j\).

#### Ejercicio verificable 2
Con \(K_u=10\) y \(T_u=4\) s, calcula los parámetros del PID por Ziegler-Nichols.

Respuesta esperada: \(K_p=6\), \(T_i=2\) s, \(T_d=0{,}5\) s; \(K_i=3\), \(K_d=3\).

#### Ejercicio verificable 3
Un modelo tiene \(A=[[0,1],[-6,-5]]\), \(B=[0,1]^T\), \(C=[1,0]\). ¿Cuál es su función de transferencia?

Respuesta esperada: \(1/(s^2+5s+6)=1/((s+2)(s+3))\).

#### En el trabajo
El segundo parcial refleja decisiones reales: elegir una ganancia, medir un margen, sintonizar un controlador y traducir un modelo interno. En la industria, esas cuatro tareas aparecen en la misma puesta en marcha, a menudo en ese orden.

La verificación es lo que separa un cálculo de un diseño. Un margen de fase positivo en el papel no sirve si el actuador satura o si el retardo real es mayor que el modelado. Comprobar con simulación y con datos de planta es parte del trabajo.

</details>

> **Hacia dónde vamos:** En el [Módulo 22: Simulacro](/curso/control-1/22) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Simulacro y formulario**.
