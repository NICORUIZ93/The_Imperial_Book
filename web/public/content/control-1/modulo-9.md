# Módulo 9: Linealización

Todo lo que ves en este curso supone sistemas lineales. Los reales casi nunca lo son (un tanque que se vacía por gravedad, un péndulo). Linealizar es aproximarlos por una recta alrededor del punto donde trabajan.

**Al terminar podrás:**

- Encontrar un punto de equilibrio.
- Linealizar con la serie de Taylor y obtener una \(G(s)\) válida cerca de ese punto.

> **De dónde venimos:** En el [Módulo 8: Sistemas físicos](/curso/control-1/8) cerraste *Práctica verificable de Sistemas físicos*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Linealización**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: La idea de la linealización: aproximar con la recta tangente · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- encontrar el punto de equilibrio de un sistema no lineal;
- linealizar una ecuación con la serie de Taylor de primer orden;
- obtener la función de transferencia del modelo linealizado;
- explicar por qué el modelo depende del punto de operación;
- estimar el rango en el que la aproximación sigue siendo útil.

**Conceptos clave:** sistema no lineal, punto de equilibrio, punto de operación, serie de Taylor, jacobiano, modelo linealizado, rango de validez, ganancia programada

#### El problema
Un tanque se llena con una bomba y se vacía por un orificio. La salida depende de la raíz de la altura: cuanto más lleno está, más rápido sale el agua. Esa relación no es lineal, y por tanto no tiene una función de transferencia global.

Sin embargo, un operador no lleva el tanque de vacío a lleno: lo mantiene cerca de un nivel de trabajo. En esa zona pequeña, la curva se parece a una recta. Si se elige bien el punto, el comportamiento local se describe con una ecuación lineal y se puede usar todo el arsenal del curso.

Linealizar es exactamente eso: cambiar la curva por su recta tangente en el punto de operación. El resultado no es el sistema, es una aproximación válida mientras las desviaciones sean pequeñas.

#### Glosario del tema

**sistema no lineal**
- **Definición técnica:** sistema cuya salida no es una combinación lineal de sus entradas y estados; el principio de superposición no se cumple.
- **En palabras sencillas:** un sistema donde duplicar la entrada no duplica exactamente la salida.
- **Dónde se rompe la comparación:** no significa «caótico» ni «imposible»; muchos sistemas no lineales son perfectamente predecibles en un rango.
- **Ejemplo:** el caudal de salida de un tanque, proporcional a \(\sqrt{h}\), es no lineal.
- **Error típico:** aplicar superposición a un sistema no lineal y esperar que la suma de respuestas coincida.

**punto de equilibrio**
- **Definición técnica:** estado y entrada constantes que hacen que todas las derivadas del sistema sean cero.
- **En palabras sencillas:** una situación donde el sistema se queda quieto si nadie lo molesta.
- **Dónde se rompe la comparación:** equilibrio no es sinónimo de estabilidad; un péndulo invertido está en equilibrio y se cae con cualquier soplo.
- **Ejemplo:** en el tanque, \(q_{\text{in}}=C\sqrt{h_0}\) define el equilibrio de altura \(h_0\).
- **Error típico:** elegir un punto que no es equilibrio y linealizar alrededor de él.

**punto de operación**
- **Definición técnica:** valores nominales de estado y entrada alrededor de los cuales se estudia el sistema; suele coincidir con un equilibrio.
- **En palabras sencillas:** el nivel de trabajo habitual, no necesariamente el punto donde el sistema nace.
- **Dónde se rompe la comparación:** puede cambiar con la producción; el mismo sistema tiene varios puntos de operación.
- **Ejemplo:** mantener el tanque en \(4\) m durante el turno diurno y en \(2\) m durante la noche.
- **Error típico:** linealizar en un punto y usar el modelo en otro sin recalcular.

**serie de Taylor**
- **Definición técnica:** expansión de una función derivable en potencias de la desviación respecto a un punto, \(f(x_0+\delta)=f(x_0)+f'(x_0)\delta+\cdots\).
- **En palabras sencillas:** describir una curva con su valor, su pendiente y correcciones cada vez más pequeñas.
- **Dónde se rompe la comparación:** la igualdad solo es exacta con infinitos términos; al cortar en el primero queda una aproximación.
- **Ejemplo:** \(\sqrt{h_0+\delta}\approx\sqrt{h_0}+\delta/(2\sqrt{h_0})\).
- **Error típico:** olvidar el término de primer orden y quedarse solo con \(f(x_0)\).

**jacobiano**
- **Definición técnica:** matriz de derivadas parciales de un campo vectorial; generaliza la pendiente al caso de varias variables.
- **En palabras sencillas:** la tabla que dice cuánto cambia cada salida cuando cambia cada entrada.
- **Dónde se rompe la comparación:** no es una matriz de ganancias constantes; se evalúa en el punto de operación.
- **Ejemplo:** en \(\dot x=f(x,u)\), el jacobiano respecto a \(x\) da la matriz \(A\) del modelo lineal.
- **Error típico:** confundir la matriz \(A\) con el jacobiano evaluado en otro punto.

**modelo linealizado**
- **Definición técnica:** ecuación lineal en las variables de desviación que aproxima al sistema cerca de un punto de operación.
- **En palabras sencillas:** la recta tangente convertida en ecuación diferencial.
- **Dónde se rompe la comparación:** solo vale localmente; lejos del punto, el error crece y el modelo deja de representar al sistema.
- **Ejemplo:** \(\dot{\delta h}= -0{,}075\,\delta h+0{,}5\,\delta q\) para el tanque en \(h_0=4\) m.
- **Error típico:** usarlo para grandes cambios de consigna sin comprobar el error.

**rango de validez**
- **Definición técnica:** conjunto de desviaciones para las cuales el error del modelo lineal se mantiene dentro de una tolerancia aceptada.
- **En palabras sencillas:** la zona alrededor del punto donde la recta todavía se parece a la curva.
- **Dónde se rompe la comparación:** no es un número único; depende de la tolerancia que exijas y de la entrada.
- **Ejemplo:** para el tanque, un cambio de caudal de \(0{,}1\) m³/s produce alrededor de \(3{,}6\) % de error.
- **Error típico:** declarar un rango sin medir el error contra el modelo no lineal.

**ganancia programada**
- **Definición técnica:** técnica de control que ajusta los parámetros del controlador según el punto de operación.
- **En palabras sencillas:** cambiar las reglas del controlador a medida que el sistema se mueve por distintas zonas.
- **Dónde se rompe la comparación:** no elimina la no linealidad; la reparte en varios modelos lineales.
- **Ejemplo:** un controlador de nivel con ganancias distintas para \(2\) m y \(6\) m.
- **Error típico:** programar ganancias sin garantizar continuidad entre zonas.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Dibuja la curva de caudal contra altura. Es una curva, no una recta. Si el tanque trabaja siempre cerca de \(4\) m, solo usas un tramo pequeño de esa curva. En ese tramo, la curva y su recta tangente son casi indistinguibles.

La linealización consiste en reemplazar la curva por esa recta. El precio es que el modelo deja de ser válido lejos del punto. El beneficio es enorme: una ecuación lineal tiene función de transferencia, polos, respuesta al escalón y todas las herramientas que ya conoces.

Por eso el primer paso nunca es derivar: es encontrar el punto de equilibrio. Sin punto de operación no hay tangente, y sin tangente no hay modelo lineal.

##### 2. Definición formal y vocabulario
Un sistema no lineal autónomo se escribe \(\dot x=f(x,u)\), donde \(x\) es el estado y \(u\) la entrada. Un punto de equilibrio \((x_0,u_0)\) cumple \(f(x_0,u_0)=0\).

Define las variables de desviación \(\delta x=x-x_0\) y \(\delta u=u-u_0\). La expansión de Taylor de primer orden alrededor del equilibrio es:

\[
\dot{\delta x}
\approx
\left.\frac{\partial f}{\partial x}\right|_{(x_0,u_0)}\delta x
+
\left.\frac{\partial f}{\partial u}\right|_{(x_0,u_0)}\delta u .
\]

Las matrices \(A=\partial f/\partial x\) y \(B=\partial f/\partial u\) evaluadas en el punto son el **jacobiano** del sistema. El modelo linealizado es \(\dot{\delta x}=A\,\delta x+B\,\delta u\). Para una salida \(y=h(x,u)\), se agrega \(C=\partial h/\partial x\) y \(D=\partial h/\partial u\).

En el caso de una sola variable, la derivada parcial se reduce a la derivada ordinaria. El modelo es la recta tangente: misma pendiente y mismo valor que la curva en el punto.

##### 3. Cómo funciona por dentro, paso a paso
Toma el tanque de Torricelli. El balance de volumen es:

\[
A\frac{dh}{dt}=q_{\text{in}}-C\sqrt{h},
\]

donde \(A\) es el área, \(q_{\text{in}}\) el caudal de entrada, \(C\) el coeficiente de descarga y \(h\) la altura. El término \(C\sqrt{h}\) es la parte no lineal.

Primero busca el equilibrio. Con altura constante \(h_0\) y caudal \(q_0\), la derivada es cero:

\[
q_0=C\sqrt{h_0}.
\]

Ahora escribe \(h=h_0+\delta h\) y \(q_{\text{in}}=q_0+\delta q\). Sustituye y usa la aproximación \(\sqrt{h_0+\delta h}\approx\sqrt{h_0}+\delta h/(2\sqrt{h_0})\):

\[
A\frac{d(\delta h)}{dt}
=
q_0+\delta q-C\sqrt{h_0}-\frac{C}{2\sqrt{h_0}}\delta h .
\]

Como \(q_0=C\sqrt{h_0}\), los términos constantes se cancelan y queda una ecuación lineal en las desviaciones:

\[
\frac{d(\delta h)}{dt}
=
-\frac{C}{2A\sqrt{h_0}}\,\delta h+\frac{1}{A}\,\delta q .
\]

Aplica Laplace y despeja:

\[
G(s)=\frac{\Delta H(s)}{\Delta Q(s)}
=
\frac{1/A}{s+\dfrac{C}{2A\sqrt{h_0}}}
=
\frac{K}{\tau s+1},
\]

con \(\tau=\dfrac{2A\sqrt{h_0}}{C}\) y \(K=\dfrac{2\sqrt{h_0}}{C}\). El sistema linealizado es de primer orden, con un polo en \(-1/\tau\). El diagrama resume el proceso:

```mermaid
flowchart LR
  A["Modelo no lineal<br/>A ḣ = q − C√h"] --> B["Equilibrio<br/>q0 = C√h0"]
  B --> C["Taylor en h0<br/>√(h0+δh) ≈ √h0 + δh/(2√h0)"]
  C --> D["Modelo lineal<br/>δḣ = −a δh + δq/A"]
  D --> E["G(s) = K/(τs+1)"]
```

##### 4. Reglas, variantes y casos límite
El modelo linealizado siempre es local. Su error crece con el cuadrado de la desviación, porque el término siguiente de Taylor es de segundo orden. Por eso un cambio pequeño puede ser aceptable y el doble de ese cambio puede arruinar la predicción.

El punto de equilibrio no tiene que ser estable. El péndulo invertido cumple \(\ddot\theta+(g/L)\sin\theta=0\). En \(\theta=0\) (colgando) el equilibrio es estable y los polos lineales son \(\pm j\sqrt{g/L}\). En \(\theta=\pi\) (invertido) el equilibrio es inestable: al linealizar aparece un polo real positivo \(+\sqrt{g/L}\). El modelo lineal no solo describe la respuesta: también revela que cualquier perturbación crece.

Si el sistema tiene varias entradas o estados, se usa el jacobiano. Si el equilibrio se mueve con la consigna, se recalcula el modelo o se aplica ganancia programada. Ninguna de esas técnicas vuelve lineal al sistema; solo lo aproximan por tramos.

Hay no linealidades que no se pueden linealizar en un punto: saturación, zona muerta, histéresis y retardo puro. En esos casos se recurre a modelos por tramos, funciones descriptivas o simulación numérica.

El modelo también cambia si cambian los parámetros físicos. Un tanque con incrustaciones tiene otro coeficiente \(C\) y, por tanto, otra constante de tiempo y otro polo. Por eso la identificación se repite cuando la planta envejece o se modifica.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes obtener \(G(s)\) de una ecuación diferencial. La linealización te da la ecuación diferencial lineal que falta cuando el sistema real no lo es. El flujo completo es: modelo físico, equilibrio, Taylor, \(G(s)\), polos y diseño.

Ese flujo explica por qué dos instalaciones iguales pueden necesitar controladores distintos: trabajan en puntos de operación diferentes y, por tanto, tienen modelos lineales diferentes.

En los módulos siguientes usarás esta idea para el péndulo, para el tanque y para el espacio de estados, donde el jacobiano se convierte directamente en la matriz \(A\).

#### Problema resuelto 9.1
Un tanque tiene \(A=2\) m², \(C=0{,}6\) y trabaja en \(h_0=4\) m. Obtén el modelo linealizado y compara su respuesta con la del modelo no lineal para un aumento de caudal de \(0{,}1\) m³/s.

**Razonamiento:**
1. Calcula el caudal de equilibrio: \(q_0=C\sqrt{h_0}=0{,}6\cdot2=1{,}2\) m³/s.
2. Calcula el polo: \(a=C/(2A\sqrt{h_0})=0{,}6/8=0{,}075\) s⁻¹.
3. Calcula la constante de tiempo y la ganancia: \(\tau=1/a=13{,}33\) s y \(K=(1/A)/a=6{,}67\) m/(m³/s).
4. Simula ambos modelos con el mismo escalón y compara las alturas al cabo de \(60\) s.

```python
# tanque_lineal.py — modelo no lineal frente a su linealización
import math

A, C, h0, dq = 2.0, 0.6, 4.0, 0.1
q0 = C * math.sqrt(h0)
a = C / (2 * A * math.sqrt(h0))       # coeficiente lineal
tau = 1 / a
K = (1 / A) / a                       # ganancia de continua

# Simulación no lineal y lineal (Euler, paso 0,01 s, 60 s)
h_nl, dh = h0, 0.0
dt, T = 0.01, 60.0
for _ in range(int(T / dt)):
    h_nl += dt * ((q0 + dq) - C * math.sqrt(max(h_nl, 0))) / A
    dh += dt * (dq / A - a * dh)
h_lin = h0 + dh

print("q0 =", round(q0, 3), "m3/s")
print("tau =", round(tau, 3), "s")
print("K =", round(K, 3), "m/(m3/s)")
print("h no lineal =", round(h_nl, 4), "m")
print("h lineal =", round(h_lin, 4), "m")
print("error =", round(abs(h_nl - h_lin), 4), "m")
print("error relativo =", round(100 * abs(h_nl - h_lin) / (h_nl - h0), 2), "%")
```

```text
$ python3 tanque_lineal.py
q0 = 1.2 m3/s
tau = 13.333 s
K = 6.667 m/(m3/s)
h no lineal = 4.684 m
h lineal = 4.6593 m
error = 0.0247 m
error relativo = 3.61 %
```

**Explicación por partes.**
- Línea 5: el caudal de equilibrio se obtiene de la ecuación no lineal con derivada cero.
- Línea 6: el coeficiente \(a\) es la pendiente de la linealización; su inverso es la constante de tiempo.
- Líneas 12–14: ambos modelos avanzan con el mismo paso; el no lineal usa \(\sqrt{h}\), el lineal usa \(a\).
- Línea 22: el error relativo se mide contra el cambio total de altura, no contra la altura absoluta.

> **Error común.** Comparar la altura absoluta del modelo lineal con la del no lineal y concluir que el modelo es malo. La comparación correcta es entre las desviaciones: el modelo lineal parte de \(h_0\) y describe \(\delta h\).

> **Error común.** Usar \(q_0=C\sqrt{h_0}\) con \(h_0\) en centímetros y \(C\) calibrado en metros. Las unidades deben ser coherentes antes de linealizar.

> **Buena práctica.** Antes de confiar en el modelo, simula dos o tres amplitudes de escalón y mide el error relativo. Si el error supera la tolerancia en la amplitud de trabajo, reduce el intervalo o divide el rango en varios puntos de operación.

#### Checkpoint 9.1
Si el tanque trabajara en \(h_0=1\) m en vez de \(4\) m, ¿qué pasaría con la constante de tiempo y con la ganancia?

Respuesta: como \(\tau\propto\sqrt{h_0}\) y \(K\propto\sqrt{h_0}\), ambas se reducen a la mitad: \(\tau=6{,}67\) s y \(K=3{,}33\) m/(m³/s). El tanque responde más rápido y es menos sensible, porque la pendiente de \(\sqrt{h}\) es mayor cerca de cero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Linealizar el péndulo
El péndulo sin fricción cumple:

\[
\ddot\theta+\frac{g}{L}\sin\theta=0.
\]

Los equilibrios son \(\theta=0\) (colgando) y \(\theta=\pi\) (invertido). Con \(\theta=\theta_0+\delta\theta\) y \(\sin(\theta_0+\delta\theta)\approx\sin\theta_0+\cos(\theta_0)\,\delta\theta\), el modelo lineal es:

\[
\ddot{\delta\theta}+\frac{g}{L}\cos(\theta_0)\,\delta\theta=0.
\]

En \(\theta_0=0\), \(\cos(0)=1\): quedan polos \(\pm j\sqrt{g/L}\), un oscilador. En \(\theta_0=\pi\), \(\cos(\pi)=-1\): queda \(\ddot{\delta\theta}-(g/L)\delta\theta=0\), con un polo real positivo. Ese polo explica por qué el péndulo invertido se cae.

#### Paso 2 · Verificar los polos con Python
El signo de \(\cos\theta_0\) decide entre oscilación y caída:

```python
# pendulo_lineal.py — polos en los dos equilibrios
import math

g, L = 9.81, 1.0
for th0, name in [(0, "colgando"), (math.pi, "invertido")]:
    coef = math.cos(th0) * g / L
    print(name, "theta0 =", round(th0, 3), "coeficiente =", round(coef, 3))
    if coef > 0:
        print("  polos = +/-", round(math.sqrt(coef), 3), "j")
    else:
        print("  polo inestable =", round(math.sqrt(-coef), 3))
```

```text
$ python3 pendulo_lineal.py
colgando theta0 = 0 coeficiente = 9.81
  polos = +/- 3.132 j
invertido theta0 = 3.142 coeficiente = -9.81
  polo inestable = 3.132
```

El mismo número \(3{,}132=\sqrt{9{,}81/1}\) aparece como frecuencia en un caso y como tasa de crecimiento en el otro. La diferencia está en el signo, no en la magnitud.

#### Resumen
- Un sistema no lineal no admite una \(G(s)\) global.
- Se elige un **punto de equilibrio** y se trabaja con **variables de desviación**.
- La **serie de Taylor** de primer orden produce un modelo lineal local.
- En varias variables, el jacobiano da las matrices \(A\), \(B\), \(C\) y \(D\).
- El modelo depende del punto de operación y tiene un **rango de validez** limitado.
- Un polo positivo al linealizar un equilibrio indica que ese equilibrio es inestable.

#### Ejercicio verificable 1
Linealiza un tanque con \(A=3\) m² y \(C=0{,}5\) en \(h_0=9\) m. Calcula \(\tau\), \(K\) y el polo.

Respuesta esperada: \(q_0=1{,}5\) m³/s; \(a=0{,}5/18=0{,}02778\) s⁻¹; \(\tau=36\) s; \(K=2\sqrt{9}/0{,}5=12\) m/(m³/s); \(G(s)=0{,}333/(s+0{,}02778)\).

#### Ejercicio verificable 2
Linealiza el péndulo invertido con \(L=4\) m y \(g=9{,}81\) m/s². Indica el polo y qué significa físicamente.

Respuesta esperada: \(\sqrt{g/L}=1{,}566\) rad/s; el modelo es \(\ddot{\delta\theta}-1{,}566^2\delta\theta=0\), con un polo en \(+1{,}566\). Significa que una desviación pequeña crece de forma exponencial: el equilibrio es inestable.

#### Ejercicio verificable 3
Con el tanque del problema resuelto, simula un cambio de caudal de \(0{,}5\) m³/s en lugar de \(0{,}1\). Compara el error relativo.

Respuesta esperada: el error relativo sube de \(3{,}61\) % a \(15{,}05\) %. El modelo lineal sigue siendo útil cualitativamente, pero ya no es preciso para esa amplitud.

#### En el trabajo
En la industria, casi ningún modelo de planta es lineal. El procedimiento habitual es identificar el punto de operación, tomar datos alrededor de él y ajustar un modelo lineal para el controlador. Después se valida con pruebas en varios niveles.

La linealización también explica fallos típicos: un controlador sintonizado para un nivel de producción funciona mal en otro. La solución no es «más ganancia», sino reconocer que el modelo cambió y recalcularlo.

</details>

> **Hacia dónde vamos:** En el [Módulo 10: Espacio de estados](/curso/control-1/10) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Introducción al espacio de estados**.
