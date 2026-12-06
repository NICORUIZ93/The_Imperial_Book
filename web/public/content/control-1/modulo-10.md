# Módulo 10: Introducción al espacio de estados

La función de transferencia describe la relación entre una entrada y una salida, pero no dice qué ocurre dentro del sistema. El espacio de estados sí: guarda la memoria interna y permite trabajar con varias entradas y salidas.

**Al terminar podrás:**

- Escribir una ecuación diferencial de orden \(n\) como \(n\) ecuaciones de primer orden.
- Construir las matrices \(A\), \(B\), \(C\) y \(D\) de un sistema.
- Obtener la función de transferencia con \(G(s)=C(sI-A)^{-1}B+D\).
- Comprobar que los valores propios de \(A\) son los polos del sistema.

> **De dónde venimos:** En el [Módulo 9: Linealización](/curso/control-1/9) cerraste *Práctica verificable de Linealización*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Introducción al espacio de estados**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: La forma de espacio de estados · Aplicación · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué es el estado de un sistema y por qué basta para predecir su futuro;
- elegir variables de estado para una ecuación diferencial de orden \(n\);
- construir las matrices \(A\), \(B\), \(C\) y \(D\);
- comprobar que los valores propios de \(A\) coinciden con los polos;
- reconocer que una misma entrada-salida admite varias representaciones internas.

**Conceptos clave:** estado, vector de estado, ecuación de estado, ecuación de salida, matriz de dinámica, matriz de entrada, matriz de salida, valor propio

#### El problema
La ecuación \(\ddot y+3\dot y+2y=4u\) dice cómo se relacionan la salida \(y\) y la entrada \(u\), pero no dice cómo está el sistema en un instante dado. Si en \(t=0\) conoces \(y(0)\) pero no \(\dot y(0)\), no puedes predecir la respuesta: dos sistemas pueden partir de la misma posición con velocidades distintas.

Para simular, diseñar un controlador o estimar lo que no se mide, hace falta una descripción que incluya esa memoria. El espacio de estados la proporciona: reúne en un vector toda la información necesaria para calcular el futuro.

La idea tiene un costo y un premio. El costo es pasar de una ecuación de orden \(n\) a \(n\) ecuaciones acopladas de primer orden. El premio es que esa forma es universal: sirve para sistemas lineales y no lineales, con una o varias entradas, y se presta al cálculo numérico.

#### Glosario del tema

**estado**
- **Definición técnica:** conjunto mínimo de variables que, junto con la entrada futura, determina por completo la evolución de un sistema.
- **En palabras sencillas:** la memoria que el sistema necesita para saber qué hará después.
- **Dónde se rompe la comparación:** no es todo lo que se puede medir; es lo mínimo que hay que conocer. Medir más no agrega información sobre el futuro.
- **Ejemplo:** en una masa con resorte, la posición y la velocidad forman el estado; la posición sola no basta.
- **Error típico:** creer que la salida medida es siempre el estado completo.

**vector de estado**
- **Definición técnica:** vector \(x(t)\in\mathbb{R}^n\) cuyas componentes son las variables de estado.
- **En palabras sencillas:** la lista ordenada de toda la memoria del sistema en un instante.
- **Dónde se rompe la comparación:** su tamaño \(n\) es el orden del sistema, no el número de sensores disponibles.
- **Ejemplo:** \(x=[y,\ \dot y]^T\) para un sistema mecánico de segundo orden.
- **Error típico:** elegir componentes dependientes y aumentar el orden sin necesidad.

**ecuación de estado**
- **Definición técnica:** ecuación diferencial vectorial de primer orden \(\dot x=Ax+Bu\) en el caso lineal.
- **En palabras sencillas:** la regla que dice cómo cambia la memoria en cada instante.
- **Dónde se rompe la comparación:** no es una ecuación de segundo orden disfrazada; cada componente deriva una vez.
- **Ejemplo:** \(\dot x_1=x_2\) y \(\dot x_2=-2x_1-3x_2+4u\).
- **Error típico:** dejar derivadas de orden mayor en alguna componente.

**ecuación de salida**
- **Definición técnica:** relación algebraica \(y=Cx+Du\) entre el estado, la entrada y lo que se mide.
- **En palabras sencillas:** la fórmula que dice qué parte del estado se observa.
- **Dónde se rompe la comparación:** la salida no tiene por qué incluir todas las variables de estado.
- **Ejemplo:** \(y=x_1\) si solo se mide la posición.
- **Error típico:** confundir la salida con el estado y suponer que se mide todo.

**matriz de dinámica \(A\)**
- **Definición técnica:** matriz \(n\times n\) que multiplica al estado en \(\dot x=Ax+Bu\).
- **En palabras sencillas:** el mapa de cómo cada variable influye en el cambio de las demás.
- **Dónde se rompe la comparación:** no es una tabla de ganancias estáticas; describe acoplamientos dinámicos.
- **Ejemplo:** \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\) para \(\ddot y+3\dot y+2y=4u\).
- **Error típico:** olvidar el acoplamiento \(\dot x_1=x_2\) y llenar la matriz con los coeficientes en cualquier posición.

**matriz de entrada \(B\)**
- **Definición técnica:** matriz \(n\times m\) que distribuye las \(m\) entradas sobre las \(n\) variables de estado.
- **En palabras sencillas:** el camino por el que la entrada llega a la memoria del sistema.
- **Dónde se rompe la comparación:** no todas las entradas afectan a todos los estados; los ceros de \(B\) son información.
- **Ejemplo:** \(B=[0,\ 4]^T\) si la entrada solo empuja la aceleración.
- **Error típico:** poner la entrada en la primera componente cuando físicamente actúa sobre la derivada.

**matriz de salida \(C\)**
- **Definición técnica:** matriz \(p\times n\) que selecciona o combina estados para producir las \(p\) salidas.
- **En palabras sencillas:** la lente con la que se mira el estado.
- **Dónde se rompe la comparación:** no todos los estados son visibles; una fila de ceros significa que esa combinación no se mide.
- **Ejemplo:** \(C=[1,\ 0]\) si la salida es la posición.
- **Error típico:** suponer que \(C\) es la identidad y que siempre se mide el estado completo.

**valor propio**
- **Definición técnica:** escalar \(\lambda\) para el cual existe un vector no nulo \(v\) con \(Av=\lambda v\).
- **En palabras sencillas:** un número que resume cómo crece, decae u oscila un modo del sistema.
- **Dónde se rompe la comparación:** no es una frecuencia en hercios; es una coordenada del plano complejo.
- **Ejemplo:** los valores propios de \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\) son \(-1\) y \(-2\).
- **Error típico:** confundir el valor propio con el vector propio; el primero es un número, el segundo una dirección.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina un carrito con un resorte. Si sabes dónde está pero no a qué velocidad va, no puedes decir dónde estará dentro de un segundo. En cambio, con posición y velocidad en un instante, y con la fuerza que aplicarás después, el futuro queda determinado. Esa pareja es el estado.

La ecuación diferencial de segundo orden esconde esa pareja. Al escribirla como dos ecuaciones de primer orden, la sacas a la luz. La primera dice que la posición cambia según la velocidad; la segunda, que la velocidad cambia según la fuerza y la posición.

El espacio de estados generaliza esa idea. Un sistema de orden \(n\) necesita \(n\) números para recordar su situación. Esos números forman un vector, y la evolución del vector se escribe con una matriz. Todo el análisis posterior, incluido el control con realimentación, se apoya en esa forma.

##### 2. Definición formal y vocabulario
Un sistema lineal e invariante en el tiempo se escribe:

\[
\dot x(t)=Ax(t)+Bu(t),
\qquad
y(t)=Cx(t)+Du(t),
\]

con \(x\in\mathbb{R}^n\), \(u\in\mathbb{R}^m\), \(y\in\mathbb{R}^p\), \(A\in\mathbb{R}^{n\times n}\), \(B\in\mathbb{R}^{n\times m}\), \(C\in\mathbb{R}^{p\times n}\) y \(D\in\mathbb{R}^{p\times m}\). La primera ecuación es la **ecuación de estado**; la segunda, la **ecuación de salida**. El número \(n\) es el orden del sistema.

Para una ecuación escalar de orden \(n\):

\[
a_n y^{(n)}+a_{n-1}y^{(n-1)}+\cdots+a_1\dot y+a_0y=bu,
\]

se eligen las variables \(x_1=y\), \(x_2=\dot y\), …, \(x_n=y^{(n-1)}\). Entonces \(\dot x_i=x_{i+1}\) para \(i=1,\dots,n-1\), y la última ecuación despeja la derivada de mayor orden:

\[
\dot x_n=\frac{1}{a_n}\left(bu-a_0x_1-a_1x_2-\cdots-a_{n-1}x_n\right).
\]

En forma matricial queda la llamada **forma canónica controlable**:

\[
A=\begin{bmatrix}
0&1&0&\cdots&0\\
0&0&1&\cdots&0\\
\vdots& & &\ddots&\vdots\\
0&0&0&\cdots&1\\
-a_0/a_n&-a_1/a_n&-a_2/a_n&\cdots&-a_{n-1}/a_n
\end{bmatrix},
\quad
B=\begin{bmatrix}0\\0\\\vdots\\0\\b/a_n\end{bmatrix}.
\]

La salida se selecciona con \(C\). Si \(y=x_1\), entonces \(C=[1,0,\dots,0]\) y \(D=0\).

##### 3. Cómo funciona por dentro, paso a paso
Toma \(\ddot y+3\dot y+2y=4u\). Define \(x_1=y\) y \(x_2=\dot y\). Deriva cada una:

\[
\dot x_1=\dot y=x_2,
\qquad
\dot x_2=\ddot y=-3\dot y-2y+4u=-2x_1-3x_2+4u.
\]

Agrupa en matrices:

\[
\dot x=
\underbrace{\begin{bmatrix}0&1\\-2&-3\end{bmatrix}}_{A}
x+
\underbrace{\begin{bmatrix}0\\4\end{bmatrix}}_{B}u,
\qquad
y=\underbrace{\begin{bmatrix}1&0\end{bmatrix}}_{C}x+\underbrace{0}_{D}u.
\]

Los valores propios de \(A\) salen de \(\det(\lambda I-A)=0\). Calcula el determinante:

\[
\det\begin{bmatrix}\lambda&-1\\2&\lambda+3\end{bmatrix}
=\lambda(\lambda+3)+2=\lambda^2+3\lambda+2=(\lambda+1)(\lambda+2).
\]

Los valores propios son \(-1\) y \(-2\), exactamente los polos de \(4/(s^2+3s+2)\). Esa coincidencia no es un accidente: la matriz \(A\) guarda la dinámica natural, y sus valores propios son los modos con los que el sistema responde sin entrada.

El diagrama muestra la traducción:

```mermaid
flowchart LR
  A["Ecuación de orden 2<br/>ÿ + 3ẏ + 2y = 4u"] --> B["Estados<br/>x1 = y, x2 = ẏ"]
  B --> C["Dos ecuaciones de primer orden"]
  C --> D["Matrices A, B, C, D"]
  D --> E["Valores propios de A<br/>= polos del sistema"]
```

##### 4. Reglas, variantes y casos límite
La elección de estados no es única. Cualquier cambio \(z=Tx\) con \(T\) invertible produce otra representación \(\dot z=TAT^{-1}z+TBu\), \(y=CT^{-1}z+Du\), con los mismos valores propios y la misma función de transferencia. Lo que cambia es la interpretación de las componentes. Por eso hay formas canónicas: controlable, observable, diagonal y de Jordan, cada una útil para un análisis distinto.

No todo conjunto de variables sirve como estado. Deben ser independientes: si una es combinación algebraica de las otras, el orden aumenta artificialmente y la matriz \(A\) se vuelve singular sin motivo. El estado mínimo tiene tantas componentes como el orden del sistema después de cancelar modos que no afectan la entrada-salida. En la práctica, ese orden mínimo se detecta al comprobar cuántos modos aparecen en la función de transferencia.

El término \(D\) merece atención. Si \(D\neq0\), la entrada pasa directamente a la salida y el sistema es propio pero no estrictamente propio. En un motor, \(D\) puede representar una transmisión instantánea; en un proceso térmico suele ser cero. Confundir \(D=0\) con «no hay entrada» es un error de lectura.

La forma de estado también admite sistemas no lineales, \(\dot x=f(x,u)\), \(y=h(x,u)\). La linealización de un módulo anterior produce exactamente las matrices \(A=\partial f/\partial x\) y \(B=\partial f/\partial u\) evaluadas en el punto de operación. Así se conecta el análisis lineal con el modelo físico.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes pasar de una ecuación diferencial a \(G(s)\) y linealizar un sistema no lineal. El espacio de estados completa esa caja: además de la relación entrada-salida, guarda el estado interno. Con él puedes simular, estimar variables no medidas y aplicar realimentación de estados.

En el tema siguiente verás cómo recuperar \(G(s)\) desde las matrices. Más adelante, la controlabilidad dirá si la entrada puede llevar el estado a cualquier valor, y la observabilidad, si la salida permite reconstruirlo. Esas dos propiedades no se ven en \(G(s)\) y son la razón principal para usar el modelo de estados.

#### Problema resuelto 10.1
Escribe en espacio de estados el sistema \(\ddot y+3\dot y+2y=4u\), con \(y(0)=0\) y \(\dot y(0)=0\). Simula la respuesta a un escalón unitario y comprueba los valores propios y el valor final.

**Razonamiento:**
1. Elige \(x_1=y\) y \(x_2=\dot y\).
2. Deriva y sustituye la ecuación para obtener las dos ecuaciones de estado.
3. Arma \(A\), \(B\), \(C\) y \(D\).
4. Integra numéricamente con Euler y compara con los valores propios y el valor final teórico \(G(0)=4/2=2\).

```python
# estados_primer_orden.py — simulación de la forma de estado
import numpy as np

A = np.array([[0.0, 1.0], [-2.0, -3.0]])
B = np.array([[0.0], [4.0]])
C = np.array([[1.0, 0.0]])
x = np.zeros((2, 1))

dt, T = 0.001, 5.0
for _ in range(int(T / dt)):
    x = x + dt * (A @ x + B * 1.0)

print("A =\n", A)
print("valores propios =", np.linalg.eigvals(A))
print("y(5 s) =", float(C @ x))
print("valor final teórico =", 4 / 2)
```

```text
$ python3 estados_primer_orden.py
A =
 [[ 0.  1.]
 [-2. -3.]]
valores propios = [-1. -2.]
y(5 s) = 1.9732054473459522
valor final teórico = 2.0
```

**Explicación por partes.**
- Línea 3: \(A\) contiene el acoplamiento \(\dot x_1=x_2\) y los coeficientes de la ecuación.
- Línea 4: \(B\) coloca la entrada en la segunda ecuación, que es donde aparece \(4u\).
- Línea 8: el bucle aplica Euler; con paso \(0{,}001\) s el error es despreciable para este sistema.
- Línea 11: los valores propios confirman los polos \(-1\) y \(-2\).
- Línea 12: a los \(5\) s la salida está cerca de \(2\), el valor final teórico.

> **Error común.** Poner \(B=[4,\ 0]^T\) porque el coeficiente \(4\) aparece primero en la ecuación. La entrada actúa sobre \(\dot x_2\), no sobre \(\dot x_1\); su posición en \(B\) debe reflejar dónde entra físicamente.

> **Error común.** Escribir \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\) y luego calcular los polos con \(\det(A-\lambda I)\). El signo global no cambia las raíces, pero confundir \(A-\lambda I\) con \(\lambda I-A\) en cálculos intermedios produce errores de signo en los determinantes.

> **Buena práctica.** Después de armar las matrices, comprueba dos cosas: la dimensión de cada una y que los valores propios de \(A\) coincidan con los polos de la función de transferencia. Esas dos verificaciones detectan la mayoría de los errores de transcripción.

#### Checkpoint 10.1
¿Cuántas variables de estado necesita un sistema descrito por \(y^{(4)}+2\ddot y+y=u\)? ¿Por qué no basta con \(y\)?

Respuesta: necesita cuatro, porque la ecuación es de orden cuatro. Conocer \(y\) en un instante no determina su evolución: hacen falta también \(\dot y\), \(\ddot y\) y \(y^{(3)}\). Esas cuatro componentes forman el estado mínimo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Pasar una ecuación de tercer orden a estados
Toma \(y'''+6y''+11y'+6y=u\). Define \(x_1=y\), \(x_2=\dot y\), \(x_3=\ddot y\). Las derivadas quedan:

\[
\dot x_1=x_2,\qquad \dot x_2=x_3,\qquad \dot x_3=-6x_1-11x_2-6x_3+u.
\]

En matrices:

\[
A=\begin{bmatrix}0&1&0\\0&0&1\\-6&-11&-6\end{bmatrix},
\quad
B=\begin{bmatrix}0\\0\\1\end{bmatrix},
\quad
C=\begin{bmatrix}1&0&0\end{bmatrix},
\quad
D=0.
\]

El polinomio característico es \(\lambda^3+6\lambda^2+11\lambda+6=(\lambda+1)(\lambda+2)(\lambda+3)\). Los tres valores propios son reales y negativos: el sistema es estable y no oscila.

#### Paso 2 · Verificar dimensiones y valores propios
Antes de simular, comprueba que \(A\) es \(3\times3\), que \(B\) es \(3\times1\) y que \(C\) es \(1\times3\). Luego calcula los valores propios y compáralos con las raíces del denominador de \(G(s)\).

```python
# estados_tercer_orden.py — matrices y valores propios
import numpy as np

A = np.array([[0.0, 1.0, 0.0],
              [0.0, 0.0, 1.0],
              [-6.0, -11.0, -6.0]])
B = np.array([[0.0], [0.0], [1.0]])
C = np.array([[1.0, 0.0, 0.0]])

print("forma de A:", A.shape, "B:", B.shape, "C:", C.shape)
print("valores propios =", np.linalg.eigvals(A))
print("coeficientes del polinomio =", np.poly(A))
```

```text
$ python3 estados_tercer_orden.py
forma de A: (3, 3) B: (3, 1) C: (1, 3)
valores propios = [-1. -2. -3.]
coeficientes del polinomio = [ 1.  6. 11.  6.]
```

Los coeficientes \([1,6,11,6]\) confirman el denominador \(s^3+6s^2+11s+6\). La comprobación con `np.poly` es útil porque detecta errores en la matriz \(A\) sin resolver la ecuación.

#### Resumen
- El **estado** es la memoria mínima que determina el futuro del sistema.
- Una ecuación de orden \(n\) se escribe como \(n\) ecuaciones de primer orden.
- La forma matricial es \(\dot x=Ax+Bu\), \(y=Cx+Du\).
- \(A\) gobierna la dinámica, \(B\) distribuye la entrada, \(C\) selecciona la salida y \(D\) es la transmisión directa.
- Los **valores propios** de \(A\) son los polos del sistema.
- La representación no es única: un cambio de base invierte la interpretación pero conserva la dinámica.

#### Ejercicio verificable 1
Escribe en espacio de estados \(5\dot y+y=3u\), con salida \(y\).

Respuesta esperada: \(x=y\), \(A=-1/5\), \(B=3/5\), \(C=1\), \(D=0\). La función de transferencia es \(G(s)=3/(5s+1)\) y el valor propio es \(-0{,}2\).

#### Ejercicio verificable 2
Para \(\ddot y+6\dot y+25y=50u\), escribe \(A\), \(B\), \(C\) y calcula los valores propios.

Respuesta esperada: \(A=\begin{bmatrix}0&1\\-25&-6\end{bmatrix}\), \(B=[0,\ 50]^T\), \(C=[1,\ 0]\). Los valores propios son \(-3\pm4j\), un par complejo conjugado con parte real negativa: el sistema es estable y oscila.

#### Ejercicio verificable 3
¿Qué diferencia hay entre \(D=0\) y \(D\neq0\) en la ecuación de salida?

Respuesta esperada: con \(D=0\) la salida depende solo del estado y la función de transferencia es estrictamente propia. Con \(D\neq0\) la entrada influye de forma instantánea en la salida y la función es propia pero no estrictamente propia; el grado del numerador iguala al del denominador.

#### En el trabajo
En simulación y control, el modelo de estados es el formato estándar. Las herramientas numéricas lo usan para integrar, linealizar y diseñar controladores. Un modelo de una planta real puede tener decenas de estados: temperaturas, presiones, velocidades y sus derivadas.

La elección de estados también es una decisión de ingeniería. Variables físicas facilitan la interpretación; formas canónicas facilitan el cálculo. Muchas veces se construye primero el modelo físico y después se transforma a una base numéricamente favorable.

</details>

### Tema 2: De estados a función de transferencia · Aplicación · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aplicar Laplace a la ecuación de estado con condiciones iniciales nulas;
- calcular \(G(s)=C(sI-A)^{-1}B+D\);
- invertir una matriz \(2\times2\) a mano y comprobar con software;
- relacionar los polos de \(G(s)\) con los valores propios de \(A\);
- explicar qué información se pierde cuando hay cancelaciones.

**Conceptos clave:** función de transferencia matricial, matriz \((sI-A)\), inversa de una matriz, determinante, transmisión directa, realización, cancelación polo-cero

#### El problema
Ya sabes obtener \(G(s)\) directamente de la ecuación diferencial. Pero si el modelo está en espacio de estados, necesitas una fórmula que conecte ambas representaciones. Esa fórmula existe y es algebraica: no requiere resolver la ecuación diferencial de nuevo.

El problema práctico aparece cuando el modelo tiene varias entradas y salidas. Entonces \(G(s)\) deja de ser una fracción y se convierte en una matriz. Cada elemento describe el efecto de una entrada sobre una salida, y todos comparten el mismo denominador: el polinomio característico de \(A\).

También hay un asunto delicado: la fórmula puede producir cancelaciones entre polos y ceros. Esas cancelaciones no son un error de cálculo; revelan modos que no afectan a la salida. Distinguirlos es fundamental para no confundir estabilidad interna con estabilidad aparente.

#### Glosario del tema

**función de transferencia matricial**
- **Definición técnica:** matriz \(G(s)\) cuyos elementos \(G_{ij}(s)\) relacionan la entrada \(j\) con la salida \(i\).
- **En palabras sencillas:** una tabla de fracciones, una por cada par entrada-salida.
- **Dónde se rompe la comparación:** no es una matriz de números; cada entrada es una función de \(s\).
- **Ejemplo:** para dos entradas y una salida, \(G(s)\) tiene dimensión \(1\times2\).
- **Error típico:** tratarla como matriz numérica e invertirla sin considerar que sus elementos son funciones.

**matriz \((sI-A)\)**
- **Definición técnica:** matriz polinómica que aparece al transformar \(\dot x=Ax+Bu\) con \(x(0)=0\).
- **En palabras sencillas:** la versión en \(s\) de la dinámica del sistema.
- **Dónde se rompe la comparación:** su determinante no es un número, es el polinomio característico.
- **Ejemplo:** para \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(sI-A=\begin{bmatrix}s&-1\\2&s+3\end{bmatrix}\).
- **Error típico:** olvidar que la diagonal de \(A\) se resta y la identidad aporta \(s\) en cada posición diagonal.

**inversa de una matriz**
- **Definición técnica:** para \(M\) invertible, \(M^{-1}=\operatorname{adj}(M)/\det(M)\).
- **En palabras sencillas:** la operación que deshace el efecto de una matriz.
- **Dónde se rompe la comparación:** solo existe si el determinante no es cero; en \(s\), eso falla justo en los polos.
- **Ejemplo:** \(\begin{bmatrix}s&-1\\2&s+3\end{bmatrix}^{-1}=\frac{1}{s^2+3s+2}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix}\).
- **Error típico:** intercambiar mal los signos de la adjunta al invertir a mano.

**determinante**
- **Definición técnica:** escalar que resume si una matriz es invertible; en \((sI-A)\) es el polinomio característico.
- **En palabras sencillas:** la expresión que se anula en los polos.
- **Dónde se rompe la comparación:** no es la ganancia del sistema; es el denominador común de todas las entradas.
- **Ejemplo:** \(\det(sI-A)=s^2+3s+2\).
- **Error típico:** confundir el determinante con la traza; la traza da la suma de los valores propios, no el polinomio completo.

**transmisión directa**
- **Definición técnica:** término \(D\) que conecta la entrada con la salida sin pasar por el estado.
- **En palabras sencillas:** lo que llega a la salida de inmediato, sin atravesar la dinámica.
- **Dónde se rompe la comparación:** no es un retardo; es una ganancia instantánea.
- **Ejemplo:** un sensor con salida proporcional a la entrada y acoplado eléctricamente al actuador puede tener \(D\neq0\).
- **Error típico:** omitir \(D\) y perder el término constante de la función de transferencia.

**realización**
- **Definición técnica:** conjunto de matrices \((A,B,C,D)\) que produce una \(G(s)\) dada.
- **En palabras sencillas:** una forma concreta de construir el sistema por dentro para que se comporte como la fracción pedida.
- **Dónde se rompe la comparación:** no es única; infinitas realizaciones dan la misma \(G(s)\).
- **Ejemplo:** la forma canónica controlable es una realización de \(4/(s^2+3s+2)\).
- **Error típico:** creer que la realización obtenida es el único modelo físico posible.

**cancelación polo-cero**
- **Definición técnica:** simplificación de un factor común entre numerador y denominador de \(G(s)\).
- **En palabras sencillas:** un modo interno que no deja huella en la salida.
- **Dónde se rompe la comparación:** el modo sigue existiendo dentro del sistema aunque no se vea desde fuera.
- **Ejemplo:** si un estado inestable no es observable, \(G(s)\) puede parecer estable.
- **Error típico:** concluir que el sistema es estable solo porque \(G(s)\) no muestra el polo cancelado.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
La ecuación de estado es un sistema de ecuaciones diferenciales de primer orden. Laplace lo convierte en un sistema algebraico: cada derivada se vuelve una multiplicación por \(s\). Despejar el vector de estados es entonces resolver un sistema lineal, y eso se hace invirtiendo una matriz.

El resultado tiene una estructura muy limpia. La entrada llega al estado a través de \(B\), la dinámica la procesa a través de \((sI-A)^{-1}\), y la salida se selecciona con \(C\). El término \(D\) se suma al final si hay transmisión directa.

Ese producto de matrices es la versión matricial de la convolución. En el tema anterior viste que \(Y(s)=G(s)U(s)\); ahora \(G(s)\) deja de ser un dato y se calcula desde el modelo interno. Así se cierra el círculo entre física y función de transferencia.

##### 2. Definición formal y vocabulario
Aplica Laplace a \(\dot x=Ax+Bu\) con \(x(0)=0\):

\[
sX(s)=AX(s)+BU(s)
\quad\Rightarrow\quad
(sI-A)X(s)=BU(s).
\]

Si \((sI-A)\) es invertible:

\[
X(s)=(sI-A)^{-1}BU(s).
\]

Sustituye en la ecuación de salida:

\[
Y(s)=C(sI-A)^{-1}BU(s)+DU(s)
=\underbrace{\left[C(sI-A)^{-1}B+D\right]}_{G(s)}U(s).
\]

Por tanto:

\[
\boxed{G(s)=C(sI-A)^{-1}B+D}.
\]

Para un sistema con \(m\) entradas y \(p\) salidas, \(G(s)\) es una matriz \(p\times m\). El determinante \(\det(sI-A)\) es el **polinomio característico** y es el denominador común de todos los elementos. Sus raíces son los valores propios de \(A\), es decir, los polos del sistema antes de cualquier cancelación.

##### 3. Cómo funciona por dentro, paso a paso
Retoma \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=[0,\ 4]^T\), \(C=[1,\ 0]\), \(D=0\). Primero forma \(sI-A\):

\[
sI-A=\begin{bmatrix}s&0\\0&s\end{bmatrix}-\begin{bmatrix}0&1\\-2&-3\end{bmatrix}
=\begin{bmatrix}s&-1\\2&s+3\end{bmatrix}.
\]

El determinante es \(s(s+3)+2=s^2+3s+2\). La inversa de una matriz \(2\times2\) intercambia la diagonal, cambia el signo de las otras dos entradas y divide por el determinante:

\[
(sI-A)^{-1}=\frac{1}{s^2+3s+2}
\begin{bmatrix}s+3&1\\-2&s\end{bmatrix}.
\]

Multiplica por \(B\):

\[
(sI-A)^{-1}B
=\frac{1}{s^2+3s+2}
\begin{bmatrix}s+3&1\\-2&s\end{bmatrix}
\begin{bmatrix}0\\4\end{bmatrix}
=\frac{1}{s^2+3s+2}
\begin{bmatrix}4\\4s\end{bmatrix}.
\]

Ahora aplica \(C=[1,\ 0]\), que selecciona la primera componente:

\[
G(s)=\frac{4}{s^2+3s+2}.
\]

El resultado coincide con el cálculo directo desde la ecuación diferencial. El denominador \(s^2+3s+2\) tiene raíces \(-1\) y \(-2\), los mismos valores propios de \(A\). La cadena completa se resume así:

```mermaid
flowchart LR
  A["ẋ = Ax + Bu<br/>y = Cx + Du"] --> B["Laplace con x(0)=0"]
  B --> C["(sI − A)X = BU"]
  C --> D["X = (sI − A)⁻¹BU"]
  D --> E["G(s) = C(sI − A)⁻¹B + D"]
  E --> F["polos = valores propios de A"]
```

##### 4. Reglas, variantes y casos límite
La fórmula supone condiciones iniciales nulas. Si \(x(0)\neq0\), aparece un término adicional \(C(sI-A)^{-1}x(0)\) que es la respuesta libre. Ese término no forma parte de \(G(s)\), igual que en el caso escalar.

Las cancelaciones merecen cuidado. Si un factor común aparece en el numerador y el denominador, la fracción simplificada tiene menos polos que \(A\). Eso significa que un modo del sistema no es controlable desde la entrada o no es observable desde la salida. La estabilidad interna sigue dependiendo de ese modo oculto. Un sistema puede parecer estable en \(G(s)\) y tener un estado interno que diverge.

La fórmula también sirve para varias entradas y salidas. Cada columna de \(B\) corresponde a una entrada y cada fila de \(C\) a una salida. El denominador es común, pero los numeradores cambian. Esa estructura permite analizar acoplamientos: un elemento nulo de \(G(s)\) indica que esa entrada no afecta a esa salida.

El término \(D\) cambia el grado relativo. Si \(D\neq0\), \(G(s)\) no tiende a cero cuando \(s\to\infty\); hay un camino directo. En términos de respuesta al escalón, la salida puede saltar en \(t=0\). Un modelo físico con \(D\neq0\) suele indicar que se despreció una dinámica muy rápida.

En modelos grandes, calcular la inversa de forma simbólica es inviable. Se usan algoritmos que resuelven \((sI-A)X=B\) para valores concretos de \(s\), y se construye la respuesta en frecuencia sin invertir la matriz completa. Ese detalle importa cuando el modelo tiene decenas de estados.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes obtener \(G(s)\) desde la ecuación diferencial y desde las matrices. Las dos rutas deben coincidir; si no coinciden, hay un error en la transcripción del modelo. Esa doble vía es una herramienta de verificación muy potente.

En los módulos siguientes usarás la forma de estados para estudiar controlabilidad y observabilidad. Esas propiedades explican las cancelaciones y determinan si un controlador puede mover todos los modos o si un observador puede reconstruirlos. También verás el diseño por ubicación de polos, que actúa directamente sobre \(A\).

La fórmula \(C(sI-A)^{-1}B+D\) es la base de las funciones `ss2tf` y `tf` de las librerías de control. Entender su deducción evita tratar esas funciones como cajas negras y permite interpretar sus resultados.

#### Problema resuelto 10.2
Para el mismo sistema \(\ddot y+3\dot y+2y=4u\), calcula \(G(s)\) con SymPy a partir de las matrices, verifica el determinante y compara los polos con los valores propios.

**Razonamiento:**
1. Define \(A\), \(B\), \(C\) y \(D\) como matrices simbólicas.
2. Construye \(sI-A\), calcula su determinante y su inversa.
3. Multiplica \(C(sI-A)^{-1}B+D\) y simplifica.
4. Compara las raíces del denominador con los valores propios de \(A\).

```python
# estados_a_funcion_transferencia.py — G(s) desde matrices
from sympy import symbols, Matrix, eye, factor, simplify

s = symbols("s")
A = Matrix([[0, 1], [-2, -3]])
B = Matrix([[0], [4]])
C = Matrix([[1, 0]])
D = Matrix([[0]])

M = s * eye(2) - A
G = simplify(C * M.inv() * B + D)

print("sI - A =", M)
print("det(sI - A) =", factor(M.det()))
print("G(s) =", G[0, 0])
print("valores propios =", A.eigenvals())
```

```text
$ python3 estados_a_funcion_transferencia.py
sI - A = Matrix([[s, -1], [2, s + 3]])
det(sI - A) = (s + 1)*(s + 2)
G(s) = 4/(s**2 + 3*s + 2)
valores propios = {-1: 1, -2: 1}
```

**Explicación por partes.**
- Línea 9: `s * eye(2) - A` construye la matriz polinómica.
- Línea 10: `M.inv()` aplica la inversa simbólica; `simplify` reduce el resultado.
- Línea 13: el determinante factorizado muestra los dos polos.
- Línea 14: `G[0, 0]` extrae el elemento de la única entrada y la única salida.
- Línea 15: `eigenvals` devuelve cada valor propio con su multiplicidad.

> **Error común.** Multiplicar en el orden \(B(sI-A)^{-1}C\). El producto matricial no es conmutativo; el único orden correcto es \(C(sI-A)^{-1}B\).

> **Error común.** Calcular \(\det(sI-A)\) y usar sus raíces como ceros. Son los polos. Los ceros salen de los numeradores de \(G(s)\), no del determinante.

> **Buena práctica.** Compara siempre tres resultados: los polos de \(G(s)\), los valores propios de \(A\) y las raíces del polinomio característico. Si los tres coinciden, la realización es consistente. Si no, revisa el orden de las matrices o los signos de \(A\).

#### Checkpoint 10.2
Si \(A\) tiene un valor propio en \(+3\) pero \(G(s)\) no muestra ese polo, ¿el sistema es estable?

Respuesta: no necesariamente. El polo pudo cancelarse porque ese modo no es observable o no es controlable. La estabilidad interna la decide \(A\), no la fracción simplificada. Un sistema así puede tener una salida que parece estable mientras un estado interno crece sin límite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Construir una realización desde G(s)
Para \(G(s)=4/(s^2+3s+2)\), la forma canónica controlable se lee directamente de los coeficientes: \(A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}\), \(B=[0,\ 4]^T\), \(C=[1,\ 0]\), \(D=0\). El coeficiente del numerador ocupa la entrada y los coeficientes del denominador, con signo cambiado, la última fila de \(A\).

Esa realización no es única. Un cambio de base \(T\) produce otra con las mismas entradas y salidas. La forma canónica es útil para calcular; la forma física es útil para interpretar.

#### Paso 2 · Verificar con software
El cálculo simbólico confirma la fórmula y detecta errores de transcripción:

```python
# verificacion_estados.py — determinante, inversa y G(s)
from sympy import symbols, Matrix, eye, simplify

s = symbols("s")
A = Matrix([[0, 1], [-25, -6]])
B = Matrix([[0], [50]])
C = Matrix([[1, 0]])

M = s * eye(2) - A
G = simplify(C * M.inv() * B)
print("det =", M.det())
print("G(s) =", G[0, 0])
print("eigen =", A.eigenvals())
```

```text
$ python3 verificacion_estados.py
det = s**2 + 6*s + 25
G(s) = 50/(s**2 + 6*s + 25)
eigen = {-3 - 4*I: 1, -3 + 4*I: 1}
```

El denominador coincide con el polinomio característico y los valores propios son \(-3\pm4j\). La ganancia de continua es \(50/25=2\).

#### Resumen
- La función de transferencia se obtiene con \(G(s)=C(sI-A)^{-1}B+D\).
- El determinante de \(sI-A\) es el polinomio característico.
- Los polos de \(G(s)\) son los valores propios de \(A\), salvo cancelaciones.
- Una cancelación indica un modo no controlable o no observable, que sigue afectando la estabilidad interna.
- La realización no es única; todas las realizaciones equivalentes comparten \(G(s)\).
- \(D\) agrega transmisión directa y cambia el grado relativo.

#### Ejercicio verificable 1
Para \(A=-0{,}2\), \(B=0{,}6\), \(C=1\), \(D=0\), calcula \(G(s)\). ¿Coincide con \(3/(5s+1)\)?

Respuesta esperada: \(G(s)=1\cdot(s+0{,}2)^{-1}\cdot0{,}6=0{,}6/(s+0{,}2)=3/(5s+1)\). Sí coincide.

#### Ejercicio verificable 2
Para \(A=\begin{bmatrix}0&1\\-25&-6\end{bmatrix}\), \(B=[0,\ 50]^T\), \(C=[1,\ 0]\), calcula el determinante de \(sI-A\) y los polos.

Respuesta esperada: \(\det(sI-A)=s^2+6s+25\); polos en \(-3\pm4j\). El sistema es estable y subamortiguado, con \(\omega_n=5\) y \(\zeta=0{,}6\).

#### Ejercicio verificable 3
¿Qué ocurre si \(C=[0,\ 1]\) en el ejemplo del tema? ¿Cambia la estabilidad?

Respuesta esperada: la salida pasa a ser \(\dot y\), y \(G(s)=4s/(s^2+3s+2)\). Los polos no cambian porque dependen de \(A\); cambia el cero en el origen y, con él, la forma de la respuesta.

#### En el trabajo
En ingeniería, el modelo de estados se obtiene de la física o de la identificación experimental. La función de transferencia se calcula después para analizar frecuencia y diseñar compensadores. Tener ambas representaciones permite elegir la más cómoda para cada tarea.

La fórmula también se usa para detectar modos ocultos. Si un modelo de simulación parece estable pero la planta diverge, suele haber un estado no observable que la función de transferencia no muestra. Revisar la matriz \(A\) completa, y no solo \(G(s)\), es la forma de encontrarlo.

</details>

> **Hacia dónde vamos:** En el [Módulo 11: Primer orden](/curso/control-1/11) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Sistemas de primer orden y retardo**.
