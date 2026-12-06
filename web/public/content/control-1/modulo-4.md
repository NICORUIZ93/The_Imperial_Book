# Módulo 4: Ecuaciones diferenciales y función de transferencia

Todo sistema físico se describe con una ecuación diferencial. Laplace la convierte en álgebra y de ahí sale la función de transferencia \(G(s)\).

**Al terminar podrás:**

- Pasar una ecuación diferencial a Laplace.
- Obtener \(G(s) = Y(s)/U(s)\) a partir de la ecuación.
- Resolver la ecuación para una entrada dada, con o sin condiciones iniciales.

## Aprende construyendo

### Tema 1: Qué es la función de transferencia · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué representa \(G(s)\) y por qué no depende de la entrada;
- obtener \(G(s)\) de una ecuación diferencial lineal con coeficientes constantes;
- identificar polos, ceros y ganancia de continua;
- resolver la respuesta a un escalón con condiciones iniciales nulas;
- separar el efecto de la entrada del efecto de las condiciones iniciales.

**Conceptos clave:** ecuación diferencial lineal, condición inicial, transformada de Laplace, función de transferencia, polo, cero, ganancia de continua, respuesta al impulso

#### El problema
Un motor de corriente continua recibe una tensión y entrega una velocidad. Si subes la tensión, la velocidad sube, pero no de inmediato: la inercia y la inductancia imponen un retardo. La relación entre tensión y velocidad se escribe como una ecuación diferencial.

Esa ecuación sirve para calcular una respuesta concreta, pero no para comparar dos motores ni para diseñar un controlador. Para eso hace falta una descripción que dependa solo del sistema, no de la señal que le apliques. Esa descripción es la **función de transferencia**.

#### Conceptos clave
- **ecuación diferencial lineal:** igualdad que relaciona una función con sus derivadas, donde la función y sus derivadas aparecen sumadas con coeficientes que no dependen de ellas.
- **Dónde se rompe la comparación:** no es una receta temporal; describe una familia completa de comportamientos, uno por cada condición inicial y cada entrada.
- **condición inicial:** valor que toma la salida, o sus derivadas, en el instante \(t=0\).
- **Dónde se rompe la comparación:** no es un dato del sistema; es el estado en que lo encuentras al iniciar el experimento.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina que el sistema es una caja con una entrada y una salida. Si golpeas la entrada con una señal, la caja responde según su propia dinámica. La función de transferencia guarda esa dinámica en una sola expresión.

La clave está en mirar el problema en el dominio de Laplace. Allí, derivar se convierte en multiplicar por \(s\). Una ecuación diferencial se transforma en una ecuación algebraica, y despejar la salida es tan simple como dividir.

Con condiciones iniciales nulas, la salida es el producto de la entrada por \(G(s)\). Esa es la definición operativa: \(Y(s)=G(s)U(s)\). Si conoces \(G(s)\) y la entrada, conoces la salida.

##### 2. Definición formal y vocabulario
Sea un sistema lineal, invariante en el tiempo, descrito por una ecuación diferencial de coeficientes constantes:

\[
a_n y^{(n)} + a_{n-1} y^{(n-1)} + \cdots + a_1 \dot y + a_0 y
=
b_m u^{(m)} + \cdots + b_1 \dot u + b_0 u .
\]

Aplicando Laplace con condiciones iniciales nulas y despejando el cociente, se obtiene:

\[
G(s)=\frac{Y(s)}{U(s)}
=
\frac{b_m s^m + \cdots + b_1 s + b_0}
     {a_n s^n + \cdots + a_1 s + a_0}.
\]

El denominador se llama **polinomio característico**. Sus raíces son los **polos**. Las raíces del numerador son los **ceros**. Si \(m\le n\), la función es propia; si \(m<n\), es estrictamente propia, que es el caso habitual en sistemas físicos.

La **ganancia de continua** es \(G(0)=b_0/a_0\), siempre que \(a_0\neq 0\). La **respuesta al impulso** es \(g(t)=\mathcal{L}^{-1}\{G(s)\}\). Con ella, la salida para cualquier entrada se escribe como la convolución \(y(t)=\int_0^t g(t-\tau)u(\tau)\,d\tau\).

##### 3. Cómo funciona por dentro, paso a paso
Toma el sistema de primer orden \(5\dot y + y = 3u\). Aplica Laplace a cada término. La derivada se transforma así:

\[
\mathcal{L}\{\dot y(t)\}=sY(s)-y(0).
\]

Con \(y(0)=0\), la ecuación queda \((5s+1)Y(s)=3U(s)\). Despeja el cociente y aparece la función de transferencia:

\[
G(s)=\frac{Y(s)}{U(s)}=\frac{3}{5s+1}.
\]

El polo está en \(5s+1=0\), es decir, \(s=-0{,}2\). La ganancia de continua es \(G(0)=3\). El tiempo característico es \(\tau=5\) unidades de tiempo: la respuesta recorre aproximadamente el 63 % del cambio en ese lapso.

Para una entrada escalón unitario, \(U(s)=1/s\). Entonces:

\[
Y(s)=\frac{3}{s(5s+1)}=\frac{3}{s}-\frac{3}{s+1/5}.
\]

Al invertir cada término se obtiene \(y(t)=3\left(1-e^{-t/5}\right)\) para \(t\ge 0\). La salida parte de cero, sube con pendiente inicial \(3/5\) y tiende a \(3\). Ese valor final coincide con \(G(0)\), como debe ser.

El diagrama resume el camino:

```mermaid
flowchart LR
  A["Ecuación diferencial<br/>5ẏ + y = 3u"] --> B["Laplace con y(0)=0"]
  B --> C["(5s + 1)Y = 3U"]
  C --> D["G(s) = Y/U = 3/(5s+1)"]
  D --> E["polo: s = -0,2<br/>G(0) = 3"]
```

##### 4. Reglas, variantes y casos límite
La función de transferencia solo existe para sistemas lineales e invariantes en el tiempo. Un sistema con fricción dependiente de la velocidad, un actuador que satura o una válvula con zona muerta no tienen una \(G(s)\) exacta; a lo sumo una aproximación válida en un rango.

Si las condiciones iniciales no son nulas, aparece un término adicional. Para el ejemplo:

\[
Y(s)=\underbrace{G(s)U(s)}_{\text{respuesta forzada}}
+\underbrace{\frac{5\,y(0)}{5s+1}}_{\text{respuesta libre}}.
\]

Por eso la respuesta completa es la suma de dos efectos: lo que hace la entrada y lo que hace el estado inicial. La función de transferencia describe solo el primero.

Un polo en el semiplano derecho hace inestable al sistema. Un polo en el origen aporta integración y hace que la ganancia de continua sea infinita. Los ceros no cambian la estabilidad, pero modifican la forma de la respuesta y pueden producir sobrepicos o respuestas inversas.

La representación pierde información sobre el estado interno. Dos sistemas con la misma \(G(s)\) pueden tener estados internos distintos; esa diferencia se estudia con el espacio de estados.

Un retardo de transporte, como el de una cinta o una red de comunicación, no es un polinomio en \(s\): se representa con \(e^{-sT}\). Para analizarlo se aproxima con Padé, y esa aproximación solo es válida en un rango de frecuencias. Ignorar el retardo es una causa frecuente de controladores que parecen correctos en simulación y oscilan en la planta real.

##### 5. Relación con lo que ya sabes y lo que viene
Ya usaste Laplace para resolver ecuaciones diferenciales. Ahora ese cálculo se convierte en un objeto reutilizable: \(G(s)\) queda guardada y sirve para cualquier entrada. En los módulos siguientes verás cómo sus polos y ceros explican la respuesta temporal, la estabilidad y el diseño de controladores.

La idea se generaliza a bloques en serie, en paralelo y realimentados. Con álgebra de bloques podrás construir la función de transferencia de un lazo completo sin volver a resolver las ecuaciones desde cero. También verás que la realimentación mueve los polos: ese es el fundamento de todo controlador.

#### Problema resuelto 4.1
Obtén la función de transferencia, el polo, la ganancia de continua y la respuesta al escalón unitario para el sistema \(5\dot y+y=3u\), con \(y(0)=0\). Verifica el resultado con SymPy.

**Razonamiento:**
1. Aplica Laplace a la ecuación con \(y(0)=0\).
2. Despeja el cociente \(Y(s)/U(s)\).
3. Identifica el polo en el denominador y evalúa \(G(0)\).
4. Multiplica por \(U(s)=1/s\) e invierte la transformada.

```python
# gs_primer_orden.py — función de transferencia y respuesta al escalón
from sympy import symbols, inverse_laplace_transform

s, t = symbols("s t", positive=True)
G = 3 / (5 * s + 1)
Y = G / s                     # entrada escalón unitario: U(s) = 1/s
y = inverse_laplace_transform(Y, s, t)

print("G(s) =", G)
print("polo =", -1/5)
print("ganancia DC =", G.subs(s, 0))
print("y(t) =", y)
print("y(inf) =", y.subs(t, 100).evalf(6))
```

```text
$ python3 gs_primer_orden.py
G(s) = 3/(5*s + 1)
polo = -0.2
ganancia DC = 3
y(t) = 3 - 3*exp(-t/5)
y(inf) = 3.00000
```

**Explicación por partes.**
- Línea 5: \(G(s)\) se construye directamente desde la ecuación ya despejada.
- Línea 6: dividir por \(s\) equivale a aplicar un escalón unitario.
- Línea 7: `inverse_laplace_transform` devuelve la expresión temporal.
- Línea 10: al evaluar lejos del origen, la exponencial se extingue y queda \(3\), la ganancia de continua.

**Error común.** Invertir \(G(s)\) en vez de \(G(s)U(s)\). La transformada inversa de \(G(s)\) es la respuesta al impulso, no la respuesta al escalón. Para el escalón hay que multiplicar por \(1/s\) antes de invertir.

**Error común.** Escribir \(G(s)=3/(5s+1)\) y concluir que la salida vale siempre \(3\). Ese \(3\) es el valor final ante un escalón unitario; durante el transitorio la salida cambia.

**Buena práctica.** Antes de invertir, comprueba tres cosas: la función es propia, el polo tiene parte real negativa y \(G(0)\) coincide con el valor final esperado. Esas tres comprobaciones detectan la mayoría de los errores de álgebra.

#### Checkpoint 4.1
Si la entrada del mismo sistema es \(u(t)=2\) en vez de \(1\), ¿cambia \(G(s)\)? ¿Qué pasa con la salida?

Respuesta: \(G(s)\) no cambia, porque solo depende del sistema. La salida se duplica: \(y(t)=6\left(1-e^{-t/5}\right)\). Es la propiedad de linealidad: multiplicar la entrada por una constante multiplica la respuesta por la misma constante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · De la ecuación diferencial a G(s)
Toma el sistema \(\ddot y+6\dot y+25y=50u\), con condiciones iniciales nulas. Aplica Laplace término a término:

\[
s^2Y+6sY+25Y=50U.
\]

Agrupa y despeja:

\[
G(s)=\frac{Y(s)}{U(s)}=\frac{50}{s^2+6s+25}.
\]

El denominador tiene raíces \(-3\pm 4j\). Los polos son complejos conjugados con parte real negativa: el sistema es estable y oscila. La ganancia de continua es \(G(0)=50/25=2\).

#### Paso 2 · Verificar con SymPy
Las raíces y la ganancia se comprueban sin resolver la ecuación completa:

```python
# gs_segundo_orden.py — polos y ganancia de continua
from sympy import symbols, solve, re, im

s = symbols("s")
G = 50 / (s**2 + 6*s + 25)
polos = solve(s**2 + 6*s + 25, s)

print("G(s) =", G)
print("polos =", polos)
print("parte real =", re(polos[0]))
print("parte imaginaria =", im(polos[0]))
print("ganancia DC =", G.subs(s, 0))
```

```text
$ python3 gs_segundo_orden.py
G(s) = 50/(s**2 + 6*s + 25)
polos = [-3 - 4*I, -3 + 4*I]
parte real = -3
parte imaginaria = -4
ganancia DC = 2
```

Los polos confirman \(\omega_n=5\) y \(\zeta=3/5=0{,}6\). Con esos dos números ya puedes estimar sobrepico y tiempo de establecimiento, como verás en el módulo de respuesta temporal.

#### Resumen
- Una ecuación diferencial lineal se transforma en álgebra aplicando Laplace.
- La **función de transferencia** es \(G(s)=Y(s)/U(s)\) con condiciones iniciales nulas.
- Los **polos** son las raíces del denominador y gobiernan la estabilidad y la respuesta natural.
- Los **ceros** son las raíces del numerador y modifican la forma de la respuesta.
- La **ganancia de continua** \(G(0)\) es el valor final ante un escalón unitario, si el sistema es estable.
- Las condiciones iniciales agregan una respuesta libre que no forma parte de \(G(s)\).

#### Ejercicio verificable 1
Obtén \(G(s)\) y el polo del sistema \(5\dot y+y=3u\).

Respuesta esperada: \(G(s)=3/(5s+1)\); polo en \(s=-0{,}2\); ganancia de continua \(3\).

#### Ejercicio verificable 2
Resuelve \(\dot y+4y=8\) con \(y(0)=0\). Escribe la solución temporal y su valor final.

Respuesta esperada: \(y(t)=2\left(1-e^{-4t}\right)\); el valor final es \(2\). La función de transferencia es \(G(s)=1/(s+4)\) y la entrada es el escalón de amplitud \(8\).

#### Ejercicio verificable 3
Para \(\ddot y+6\dot y+25y=50u\), halla \(G(s)\), sus polos y su ganancia de continua. Indica si el sistema es estable.

Respuesta esperada: \(G(s)=50/(s^2+6s+25)\); polos en \(-3\pm4j\); ganancia de continua \(2\); estable, porque ambos polos tienen parte real negativa.

#### En el trabajo
En control de procesos, la función de transferencia se obtiene de datos experimentales: se excita la planta con un escalón y se ajusta un modelo de primer o segundo orden. Ese modelo alimenta el diseño del controlador y las pruebas en simulación.

Sus límites importan tanto como su utilidad. Un modelo lineal no reproduce saturación, tiempos muertos largos ni cambios de régimen. Por eso se valida en varios puntos de operación y se contrasta con mediciones antes de usarlo en producción.

</details>

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Ecuaciones diferenciales y función de transferencia** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Ecuaciones diferenciales y función de transferencia** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Ecuaciones diferenciales y función de transferencia** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.

</details>
