# Módulo 2: Transformada de Laplace

Es la herramienta central del curso. Convierte funciones del tiempo en funciones de \(s\), y así las ecuaciones diferenciales se vuelven álgebra.

**Al terminar podrás:**

- Transformar las funciones típicas usando la tabla.
- Usar las propiedades: linealidad, desplazamiento, retardo, derivada e integral.
- Calcular el valor final de una salida sin resolverla completa.

> **De dónde venimos:** En el [Módulo 1: Complejos](/curso/control-1/1) cerraste *Práctica verificable de Complejos*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Transformada de Laplace**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: La idea de la transformada de Laplace: del tiempo al dominio s · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- explicar qué hace la transformada y para qué sirve en control;
- escribir la definición integral y reconocer sus límites;
- transformar una exponencial y una constante;
- interpretar la variable \(s\) y la región de convergencia;
- volver del dominio de \(s\) al dominio del tiempo.

**Conceptos clave:** transformada de Laplace, variable compleja \(s\), región de convergencia, transformada inversa, dominio del tiempo, dominio de \(s\)

#### El problema
Resolver una ecuación diferencial con derivadas, integrales y condiciones iniciales es trabajoso. Cada vez que cambia la entrada hay que repetir el cálculo completo. En control necesitas comparar respuestas, calcular polos y diseñar controladores, así que ese esfuerzo no escala.

La transformada de Laplace cambia el problema de terreno. En lugar de operar con funciones del tiempo y derivadas, opera con funciones de una variable compleja y multiplicaciones. Lo que era cálculo se vuelve álgebra.

El precio es que hay que aprender a ir y volver entre los dos dominios. El beneficio es que el análisis de un sistema queda reducido a manipular polinomios.

#### Glosario del tema

**transformada de Laplace**
- **Definición técnica:** operación que asigna a una función \(f(t)\) la función \(F(s)=\int_0^\infty f(t)e^{-st}\,dt\), para los valores de \(s\) donde la integral converge.
- **En palabras sencillas:** un cambio de representación que convierte el tiempo en una variable algebraica.
- **Dónde se rompe la comparación:** no es un simple cambio de unidades; mezcla toda la historia de \(f(t)\) en un solo valor para cada \(s\).
- **Ejemplo:** \(\mathcal{L}\{e^{-2t}\}=1/(s+2)\).
- **Error típico:** olvidar que la integral empieza en \(0^-\) y que las condiciones iniciales aparecen al derivar.

**variable compleja \(s\)**
- **Definición técnica:** número complejo \(s=\sigma+j\omega\) que parametriza la transformada.
- **En palabras sencillas:** una coordenada con una parte que describe crecimiento o decaimiento y otra que describe oscilación.
- **Dónde se rompe la comparación:** no es una frecuencia física; agrupa en un mismo plano el régimen transitorio y el permanente.
- **Ejemplo:** el polo \(s=-3+4j\) describe una oscilación que decae.
- **Error típico:** leer la parte imaginaria como una frecuencia real sin considerar la parte real.

**región de convergencia**
- **Definición técnica:** conjunto de valores de \(s\) para los cuales la integral que define \(F(s)\) converge.
- **En palabras sencillas:** la zona del plano donde la transformada tiene sentido matemático.
- **Dónde se rompe la comparación:** para muchas señales de control la región queda a la derecha de un polo y no se dibuja, pero sigue existiendo.
- **Ejemplo:** \(\mathcal{L}\{e^{-2t}\}\) converge para \(\operatorname{Re}(s)>-2\).
- **Error típico:** usar la tabla sin comprobar que la señal no crece más rápido que la exponencial de convergencia.

**transformada inversa**
- **Definición técnica:** operación que recupera \(f(t)\) a partir de \(F(s)\), mediante una integral de contorno o por descomposición en fracciones simples.
- **En palabras sencillas:** el camino de vuelta del dominio de \(s\) al tiempo.
- **Dónde se rompe la comparación:** no siempre se calcula integrando; en la práctica se usan tablas y fracciones parciales.
- **Ejemplo:** \(\mathcal{L}^{-1}\{1/(s+2)\}=e^{-2t}\) para \(t\ge0\).
- **Error típico:** invertir una suma sin descomponerla primero en términos de la tabla.

**dominio del tiempo y dominio de \(s\)**
- **Definición técnica:** dos representaciones equivalentes de la misma señal; una usa \(t\) y la otra \(s\).
- **En palabras sencillas:** dos idiomas para describir lo mismo: cómo evoluciona y cómo se compone.
- **Dónde se rompe la comparación:** la equivalencia es matemática, pero la intuición física es más directa en el tiempo y el álgebra en \(s\).
- **Ejemplo:** una exponencial decreciente en \(t\) es un polo negativo en \(s\).
- **Error típico:** mezclar operaciones de un dominio con resultados del otro sin transformar.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Una señal del tiempo es una película: muestra qué pasa en cada instante. La transformada la resume en una función de \(s\), que dice cómo se compone esa película a partir de exponenciales y oscilaciones.

Piensa en una receta. En el tiempo ves los ingredientes uno por uno; en \(s\) ves la mezcla completa. Para cocinar una respuesta concreta conviene el tiempo, pero para comparar recetas conviene la mezcla.

La transformada hace que derivar sea multiplicar por \(s\). Esa sola regla explica casi todo su valor en control: las ecuaciones diferenciales se convierten en ecuaciones algebraicas.

##### 2. Definición formal y vocabulario
Para una función \(f(t)\) definida para \(t\ge0\), la transformada bilateral unilateral que usa este curso es:

\[
F(s)=\mathcal{L}\{f(t)\}=\int_{0}^{\infty}f(t)e^{-st}\,dt .
\]

La integral converge en una región del plano \(s\), normalmente de la forma \(\operatorname{Re}(s)>\sigma_0\). Ese \(\sigma_0\) es la abscisa de convergencia. La transformada inversa se escribe \(\mathcal{L}^{-1}\{F(s)\}=f(t)\), y en la práctica se obtiene por tabla y fracciones parciales.

La variable \(s=\sigma+j\omega\) tiene dos lecturas. La parte real \(\sigma\) controla el crecimiento o decaimiento; la parte imaginaria \(\omega\) controla la oscilación. Un polo en \(s=-2\) describe una exponencial que decae; un polo en \(s=+2\), una que crece.

El núcleo \(e^{-st}\) es lo que hace el trabajo. Si \(s=j\omega\), la integral compara la señal con una sinusoide pura y reproduce la transformada de Fourier. Al añadir la parte real \(\sigma\), la exponencial incorpora un decaimiento que permite tratar señales que no son absolutamente integrables. Esa es la razón de que Laplace sirva para estudiar sistemas inestables, cuyo crecimiento no tiene transformada de Fourier.

##### 3. Cómo funciona por dentro, paso a paso
Calcula la transformada de \(f(t)=e^{-2t}\) desde la definición. Sustituye en la integral:

\[
F(s)=\int_0^\infty e^{-2t}e^{-st}\,dt
=\int_0^\infty e^{-(s+2)t}\,dt .
\]

La primitiva es \(-e^{-(s+2)t}/(s+2)\). Al evaluar entre \(0\) e \(\infty\), el límite superior se anula cuando \(\operatorname{Re}(s)>-2\), y queda:

\[
F(s)=\frac{1}{s+2}.
\]

El mismo cálculo para \(f(t)=1\) da \(1/s\), y para \(f(t)=t\) da \(1/s^2\). La constante \(1\) tiene un polo en el origen; la rampa tiene un polo doble en el origen. Esa correspondencia entre la forma temporal y la posición de los polos es la que usarás todo el curso.

El diagrama muestra el viaje de ida y vuelta:

```mermaid
flowchart LR
  A["f(t) en el tiempo"] -->|"integral con e^(−st)"| B["F(s) en el dominio s"]
  B -->|"tabla y fracciones parciales"| A
  A -->|"derivar"| C["f'(t)"]
  C -->|"transformar"| D["sF(s) − f(0)"]
```

##### 4. Reglas, variantes y casos límite
La transformada es lineal: \(\mathcal{L}\{af+bg\}=aF+bG\). Esa propiedad se usa sin pensarlo al transformar ecuaciones término a término.

No toda función tiene transformada. Una señal que crece más rápido que cualquier exponencial, como \(e^{t^2}\), no cumple la condición de convergencia. En control las señales físicas suelen cumplirla, pero conviene saber que la tabla tiene supuestos.

La transformada de una derivada no es solo \(sF(s)\): incluye las condiciones iniciales. Para la primera derivada, \(\mathcal{L}\{\dot f\}=sF(s)-f(0)\). Para la segunda, \(\mathcal{L}\{\ddot f\}=s^2F(s)-sf(0)-\dot f(0)\). Olvidar esos términos es el error más frecuente al resolver ecuaciones.

La transformada unilateral ignora lo que pasó antes de \(t=0\). Todo el análisis de control empieza en un instante de referencia y las condiciones iniciales resumen ese pasado.

En la práctica no se calcula la integral: se usan tablas y propiedades. Pero la definición importa para entender qué información se conserva. La transformada no pierde la señal, la reorganiza; por eso se puede volver atrás sin ambigüedad dentro de la región de convergencia. Dos señales distintas que coincidan solo antes de \(t=0\) tienen la misma transformada unilateral: el pasado previo al instante de referencia no deja rastro.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes resolver ecuaciones diferenciales lineales. La transformada no cambia el problema: cambia el lenguaje para resolverlo con álgebra. Las condiciones iniciales dejan de ser un trámite y se vuelven términos explícitos.

El hábito útil es preguntar siempre qué representa \(F(s)\) antes de manipularla. Si el denominador tiene un polo en el origen, la señal contiene un valor constante o una rampa; si los polos son complejos, contiene oscilación. Leer la transformada antes de invertirla ahorra la mitad del trabajo y detecta errores de signo.

En el módulo siguiente verás la tabla completa y en el posterior las propiedades. Con ambas herramientas podrás transformar ecuaciones completas, despejar la salida y volver al tiempo sin integrar.

Más adelante, la transformada permitirá definir la función de transferencia y estudiar polos y ceros.

#### Problema resuelto 2.1
Obtén \(\mathcal{L}\{e^{-2t}\}\) desde la definición y comprueba el resultado con SymPy. Calcula también \(\mathcal{L}\{1\}\) y \(\mathcal{L}\{t\}\).

**Razonamiento:**
1. Plantea la integral con \(f(t)=e^{-2t}\).
2. Agrupa los exponentes: \(e^{-(s+2)t}\).
3. Integra y evalúa los límites, suponiendo \(\operatorname{Re}(s)>-2\).
4. Verifica las tres transformadas con la función `laplace_transform`.

```python
# laplace_basicas.py — tres transformadas desde la definición
from sympy import symbols, laplace_transform, exp

t, s = symbols("t s", positive=True)
F, _, _ = laplace_transform(exp(-2 * t), t, s)

print("L{1} =", laplace_transform(1, t, s)[0])
print("L{t} =", laplace_transform(t, t, s)[0])
print("L{e^{-2t}} =", F)
print("F(0) =", F.subs(s, 0))
```

```text
$ python3 laplace_basicas.py
L{1} = 1/s
L{t} = s**(-2)
L{e^{-2t}} = 1/(s + 2)
F(0) = 1/2
```

**Explicación por partes.**
- Línea 5: `laplace_transform` devuelve una tupla; el primer elemento es la transformada.
- Línea 7: \(1/s\) es la transformada de la constante; el polo en el origen indica integración.
- Línea 8: \(1/s^2\) es la transformada de la rampa; el polo doble indica integración doble.
- Línea 9: al evaluar en \(s=0\) aparece \(1/2\), que es el área bajo \(e^{-2t}\).

> **Error común.** Escribir \(\mathcal{L}\{e^{-2t}\}=1/(s-2)\). El signo del exponente pasa al denominador con signo cambiado: \(e^{-at}\) produce \(1/(s+a)\).

> **Error común.** Suponer que \(\mathcal{L}\{f(t)\}\) existe para todo \(s\). La integral solo converge en la región de convergencia; fuera de ella, la expresión algebraica puede seguir escribiéndose, pero no representa la integral.

> **Buena práctica.** Comprueba cada transformada con dos casos límite: \(F(0)\) y \(F(s\to\infty)\). Para \(e^{-2t}\), \(F(0)=1/2\) y \(F(s)\to0\) cuando \(s\to\infty\). Si esos límites no tienen sentido físico, hay un error de álgebra.

#### Checkpoint 2.1
¿Cuál es la transformada de \(3e^{-2t}\) y dónde está su polo?

Respuesta: \(\mathcal{L}\{3e^{-2t}\}=3/(s+2)\), por linealidad. El polo sigue en \(s=-2\); el factor \(3\) cambia la amplitud, no la posición del polo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Transformar una constante y una rampa
Para \(f(t)=1\), la integral es \(\int_0^\infty e^{-st}dt=1/s\). Para \(f(t)=t\), se integra por partes y se obtiene \(1/s^2\). Ambos resultados valen para \(\operatorname{Re}(s)>0\).

La lectura de control es directa: la constante tiene un polo simple en el origen, la rampa un polo doble. Cuanto más rápido crece la señal, más alto es el orden del polo en el origen.

#### Paso 2 · Verificar con SymPy
Las tres transformadas básicas se comprueban en una sola ejecución:

```python
# laplace_verificacion.py — constantes, rampa y exponencial
from sympy import symbols, laplace_transform, exp

t, s = symbols("t s", positive=True)
for nombre, f in [("1", 1), ("t", t), ("e^{-2t}", exp(-2 * t))]:
    F = laplace_transform(f, t, s)[0]
    print(f"L{{{nombre}}} =", F)
```

```text
$ python3 laplace_verificacion.py
L{1} = 1/s
L{t} = s**(-2)
L{e^{-2t}} = 1/(s + 2)
```

La salida confirma lo calculado a mano. En los temas siguientes la tabla evitará repetir estas integrales.

#### Resumen
- La transformada convierte \(f(t)\) en \(F(s)\) mediante una integral.
- La variable \(s=\sigma+j\omega\) describe decaimiento y oscilación.
- La región de convergencia indica dónde la integral tiene sentido.
- Derivar en el tiempo equivale a multiplicar por \(s\) y restar las condiciones iniciales.
- La transformada inversa se obtiene por tabla y fracciones parciales.
- Las transformadas básicas son \(1/s\), \(1/s^2\) y \(1/(s+a)\).

#### Ejercicio verificable 1
Calcula \(\mathcal{L}\{5\}\) y \(\mathcal{L}\{4e^{-3t}\}\).

Respuesta esperada: \(5/s\) y \(4/(s+3)\). La primera tiene un polo en el origen; la segunda, en \(s=-3\).

#### Ejercicio verificable 2
¿Cuál es la transformada de \(e^{-2t}+t\) y dónde están sus polos?

Respuesta esperada: \(1/(s+2)+1/s^2\). Los polos son \(s=-2\) (simple) y \(s=0\) (doble).

#### Ejercicio verificable 3
Explica por qué \(\mathcal{L}\{e^{t^2}\}\) no existe en el sentido habitual.

Respuesta esperada: porque \(e^{t^2}\) crece más rápido que cualquier exponencial \(e^{st}\) con \(s\) finito; la integral diverge para todo \(s\).

#### En el trabajo
En control, la transformada se usa para pasar del modelo físico al modelo algebraico. Un ingeniero no integra cada vez: identifica la forma de la señal, busca la transformada en la tabla y opera.

El mismo procedimiento aparece en análisis de circuitos, vibraciones y procesamiento de señales. Cambia el nombre de las variables, no la matemática.

</details>

### Tema 2: La tabla de transformadas de Laplace · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- usar la tabla para transformar las señales típicas de control;
- reconocer el polo que produce cada señal;
- transformar productos como \(t e^{-at}\) con la propiedad de desplazamiento;
- elegir la entrada de la tabla a partir del enunciado;
- comprobar una transformada con sus límites.

**Conceptos clave:** tabla de transformadas, escalón unitario, rampa, exponencial, seno y coseno, delta de Dirac, polo

#### El problema
La definición integral sirve para demostrar, pero no para trabajar. En un examen o en un diseño real no hay tiempo para integrar cada señal. Se necesita una lista de pares conocidos y reglas para combinarlos.

La tabla es esa lista. Contiene las señales que aparecen una y otra vez: escalón, rampa, exponencial, seno, coseno e impulso. Cada entrada tiene su polo o sus polos, y esa correspondencia es la que se lee al analizar un sistema.

El riesgo es usar la tabla como recetario sin entender qué entrada corresponde a qué fenómeno. Por eso este tema insiste en la lectura de polos.

#### Glosario del tema

**tabla de transformadas**
- **Definición técnica:** lista de pares \(f(t)\leftrightarrow F(s)\) que evita recalcular integrales.
- **En palabras sencillas:** el formulario que relaciona cada señal con su expresión en \(s\).
- **Dónde se rompe la comparación:** la tabla no incluye todas las señales; las combinaciones se resuelven con propiedades.
- **Ejemplo:** \(e^{-at}\leftrightarrow1/(s+a)\).
- **Error típico:** usar una entrada con otro signo o con otra escala de tiempo.

**escalón unitario**
- **Definición técnica:** función \(u(t)=0\) para \(t<0\) y \(u(t)=1\) para \(t\ge0\); su transformada es \(1/s\).
- **En palabras sencillas:** una señal que se enciende y se queda encendida.
- **Dónde se rompe la comparación:** un interruptor real no cambia en cero tiempo; el escalón es una idealización.
- **Ejemplo:** aplicar \(u(t)\) como referencia de posición.
- **Error típico:** confundir el escalón unitario con una constante para todo \(t\).

**rampa**
- **Definición técnica:** señal \(f(t)=t\) para \(t\ge0\); su transformada es \(1/s^2\).
- **En palabras sencillas:** una señal que crece a velocidad constante.
- **Dónde se rompe la comparación:** una rampa real se satura o termina; la ideal crece sin límite.
- **Ejemplo:** una referencia de velocidad que aumenta linealmente.
- **Error típico:** asignarle un solo polo en el origen; en realidad tiene un polo doble.

**exponencial**
- **Definición técnica:** señal \(e^{-at}\) con \(a>0\); su transformada es \(1/(s+a)\).
- **En palabras sencillas:** una señal que decae a un ritmo fijo.
- **Dónde se rompe la comparación:** el parámetro \(a\) no es una frecuencia; es la rapidez de decaimiento.
- **Ejemplo:** la respuesta natural de un sistema de primer orden.
- **Error típico:** escribir \(1/(s-a)\) para un decaimiento.

**seno y coseno**
- **Definición técnica:** \(\sin(\omega t)\leftrightarrow\omega/(s^2+\omega^2)\) y \(\cos(\omega t)\leftrightarrow s/(s^2+\omega^2)\).
- **En palabras sencillas:** señales que oscilan sin decaer.
- **Dónde se rompe la comparación:** sus polos están en el eje imaginario, no en el eje real.
- **Ejemplo:** la respuesta de un oscilador sin fricción.
- **Error típico:** olvidar el \(\omega\) del numerador en el seno.

**delta de Dirac**
- **Definición técnica:** impulso unitario ideal; su transformada es \(1\).
- **En palabras sencillas:** un golpe instantáneo de área uno.
- **Dónde se rompe la comparación:** no es una función ordinaria; se define por su efecto al integrar.
- **Ejemplo:** la respuesta al impulso de un sistema es \(\mathcal{L}^{-1}\{G(s)\}\).
- **Error típico:** confundirla con el escalón; el escalón es la integral del impulso.

**polo**
- **Definición técnica:** raíz del denominador de \(F(s)\); fija el modo temporal asociado.
- **En palabras sencillas:** el número que dice cómo decae o crece cada componente.
- **Dónde se rompe la comparación:** un polo no es un punto del circuito; es una coordenada del plano \(s\).
- **Ejemplo:** \(1/(s+4)^2\) tiene un polo doble en \(s=-4\).
- **Error típico:** contar un polo doble como dos polos simples en posiciones distintas.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
La tabla es un diccionario de ida y vuelta. A la izquierda están las señales del tiempo; a la derecha, su expresión en \(s\). Para transformar, buscas la forma que más se parece a tu señal. Para invertir, buscas la expresión de \(s\) y lees la señal.

Casi ninguna señal real aparece tal cual en la tabla. Aparecen sumas, productos por exponenciales, retrasos. Para eso están las propiedades del tema siguiente. La tabla resuelve los ladrillos; las propiedades arman la pared.

La lectura de polos convierte la tabla en una herramienta de diagnóstico. Si ves \(1/(s+4)^2\), sabes que hay un decaimiento multiplicado por el tiempo y que el polo está en \(-4\).

##### 2. Definición formal y vocabulario
Las entradas que más se usan en control son:

\[
\begin{aligned}
u(t) &\longleftrightarrow \frac{1}{s}, &
t &\longleftrightarrow \frac{1}{s^2},\\
e^{-at} &\longleftrightarrow \frac{1}{s+a}, &
t\,e^{-at} &\longleftrightarrow \frac{1}{(s+a)^2},\\
\sin(\omega t) &\longleftrightarrow \frac{\omega}{s^2+\omega^2}, &
\cos(\omega t) &\longleftrightarrow \frac{s}{s^2+\omega^2},\\
\delta(t) &\longleftrightarrow 1 .
\end{aligned}
\]

Todas suponen \(t\ge0\) y \(a>0\), \(\omega>0\). La transformada de \(t^2\) es \(2/s^3\), y en general \(\mathcal{L}\{t^n\}=n!/s^{n+1}\).

Cada entrada tiene una lectura de polos. \(1/s\) tiene un polo en el origen; \(1/s^2\), un polo doble; \(1/(s+a)\), un polo real negativo; \(\omega/(s^2+\omega^2)\), dos polos imaginarios conjugados.

Conviene fijarse en los numeradores. En \(\sin(\omega t)\) el numerador es \(\omega\); en \(\cos(\omega t)\) es \(s\). Esa diferencia no es un capricho: garantiza que ambas señales tengan amplitud uno en el tiempo. Un error de amplitud en la inversa casi siempre viene de haber perdido ese factor. Lo mismo ocurre con las potencias: \(\mathcal{L}\{t^n\}=n!/s^{n+1}\), y el factorial es la amplitud que corresponde a la rampa de orden \(n\).

##### 3. Cómo funciona por dentro, paso a paso
Transforma \(t\,e^{-4t}\). La tabla no tiene esa entrada exacta, pero tiene \(e^{-at}\leftrightarrow1/(s+a)\) y la propiedad de desplazamiento: multiplicar por \(e^{-at}\) en el tiempo equivale a reemplazar \(s\) por \(s+a\) en la transformada.

Parte de \(t\leftrightarrow1/s^2\). Al multiplicar por \(e^{-4t}\), el desplazamiento da:

\[
\mathcal{L}\{t\,e^{-4t}\}=\frac{1}{(s+4)^2}.
\]

El polo doble en \(s=-4\) indica dos cosas a la vez: decaimiento exponencial y crecimiento lineal antes de caer. La forma temporal es \(t e^{-4t}\), que empieza en cero, sube y luego decae.

El diagrama muestra cómo se elige la entrada y se aplica la propiedad:

```mermaid
flowchart TD
  A["Señal del tiempo"] --> B{"¿Está en la tabla?"}
  B -->|"sí"| C["Leer F(s) y sus polos"]
  B -->|"no"| D["Descomponer con propiedades"]
  D --> E["Linealidad, desplazamiento o retardo"]
  E --> C
```

##### 4. Reglas, variantes y casos límite
Las entradas de la tabla son ideales. Un pulso real tiene ancho finito y un escalón real tiene tiempo de subida. Para frecuencias bajas, la idealización funciona; para frecuencias altas, el ancho del pulso importa.

El escalón unitario y el impulso están relacionados: el impulso es la derivada del escalón y el escalón es la integral del impulso. En \(s\), eso se ve como multiplicar o dividir por \(s\).

Los polos dobles no se separan en dos polos simples. \(1/(s+4)^2\) no es \(1/(s+4)+1/(s+4)\); es una forma distinta, asociada a \(t e^{-4t}\). Confundirlos cambia la respuesta y el sobrepico.

La tabla también funciona al revés para diagnosticar. Si una respuesta tiene polos complejos con parte real negativa, oscila y decae. Si están en el eje imaginario, oscila sin decaer. Si tienen parte real positiva, crece.

El retardo no está en la tabla como entrada independiente porque no cambia la forma de la señal, solo su posición. Se maneja con la propiedad \(e^{-sT}\), que verás en el tema siguiente. Por eso la tabla se organiza por formas, no por señales completas.

##### 5. Relación con lo que ya sabes y lo que viene
Ya usaste la definición integral para tres señales. La tabla amplía ese repertorio sin volver a integrar. Con ella y con las propiedades podrás transformar entradas combinadas y resolver ecuaciones completas.

Un buen ejercicio es recorrer la tabla al revés: dada una expresión en \(s\), escribir qué señal produce antes de invertirla con el software. Ese hábito convierte la tabla en intuición y permite detectar resultados absurdos, como una respuesta que no cumple las condiciones iniciales.

La lectura de polos que empieza aquí será la base del análisis de estabilidad. En los módulos de respuesta temporal verás cómo la posición de los polos fija sobrepico, tiempo de establecimiento y frecuencia de oscilación.

También verás que un cero no aparece en la tabla como polo: modifica el numerador y cambia la forma de la respuesta sin cambiar su estabilidad.

#### Problema resuelto 2.1
Obtén \(\mathcal{L}\{t e^{-4t}\}\) usando la tabla y la propiedad de desplazamiento. Comprueba con SymPy y escribe la lectura de su polo.

**Razonamiento:**
1. Reconoce el producto de una rampa \(t\) por una exponencial \(e^{-4t}\).
2. Parte de \(\mathcal{L}\{t\}=1/s^2\).
3. Aplica desplazamiento: \(s\to s+4\).
4. Verifica el resultado y localiza el polo doble.

```python
# tabla_desplazamiento.py — rampa por exponencial
from sympy import symbols, laplace_transform, exp, sin, cos

t, s = symbols("t s", positive=True)
F = laplace_transform(t * exp(-4 * t), t, s)[0]
print("L{t e^{-4t}} =", F)
print("L{sin(3t)} =", laplace_transform(sin(3 * t), t, s)[0])
print("L{cos(3t)} =", laplace_transform(cos(3 * t), t, s)[0])
```

```text
$ python3 tabla_desplazamiento.py
L{t e^{-4t}} = (s + 4)**(-2)
L{sin(3t)} = 3/(s**2 + 9)
L{cos(3t)} = s/(s**2 + 9)
```

**Explicación por partes.**
- Línea 5: el resultado \((s+4)^{-2}\) confirma el desplazamiento y el polo doble.
- Línea 6: el seno lleva \(\omega=3\) en el numerador y polos en \(\pm3j\).
- Línea 7: el coseno lleva \(s\) en el numerador y los mismos polos.

> **Error común.** Escribir \(\mathcal{L}\{t e^{-4t}\}=1/(s+4)\). Falta el exponente dos: la rampa aporta el polo doble.

> **Error común.** Poner \(\mathcal{L}\{\sin(3t)\}=1/(s^2+9)\). El numerador debe ser \(3\), la frecuencia; sin él, la amplitud de la respuesta es incorrecta.

> **Buena práctica.** Al usar la tabla, escribe primero la forma temporal, luego la entrada base y después la propiedad aplicada. Ese orden evita mezclar el desplazamiento con el cambio de escala.

#### Checkpoint 2.1
¿Cuál es la transformada de \(e^{-4t}\) y en qué se diferencia de la de \(t e^{-4t}\)?

Respuesta: \(\mathcal{L}\{e^{-4t}\}=1/(s+4)\), con un polo simple en \(-4\). La de \(t e^{-4t}\) es \(1/(s+4)^2\), con un polo doble en el mismo lugar. El polo doble produce la rampa multiplicada por la exponencial.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Leer la tabla por familias
Agrupa las entradas en tres familias: potencias y escalones (\(1/s^n\)), exponenciales (\(1/(s+a)^n\)) y oscilaciones (\(\omega/(s^2+\omega^2)\) y \(s/(s^2+\omega^2)\)). Cada familia tiene una firma de polos distinta.

Esa agrupación permite reconocer una transformada antes de invertirla. Si el denominador es \(s^2+\omega^2\), hay oscilación; si es \((s+a)^2\), hay rampa por exponencial.

#### Paso 2 · Verificar las entradas de la tabla
Las entradas de seno y coseno se comprueban directamente:

```python
# tabla_oscilaciones.py — seno y coseno
from sympy import symbols, laplace_transform, sin, cos

t, s = symbols("t s", positive=True)
print("L{sin(2t)} =", laplace_transform(sin(2 * t), t, s)[0])
print("L{cos(2t)} =", laplace_transform(cos(2 * t), t, s)[0])
```

```text
$ python3 tabla_oscilaciones.py
L{sin(2t)} = 2/(s**2 + 4)
L{cos(2t)} = s/(s**2 + 4)
```

El denominador común \(s^2+4\) confirma los polos en \(\pm2j\). El numerador distingue seno de coseno.

#### Resumen
- La tabla evita integrar las señales típicas.
- Escalón \(1/s\), rampa \(1/s^2\), exponencial \(1/(s+a)\).
- Seno \(\omega/(s^2+\omega^2)\) y coseno \(s/(s^2+\omega^2)\).
- El impulso transforma a \(1\).
- El desplazamiento convierte \(t\) en \(t e^{-at}\) y \(1/s^2\) en \(1/(s+a)^2\).
- Cada entrada tiene una firma de polos que se puede leer al invertir.

#### Ejercicio verificable 1
Escribe la transformada de \(5\), \(t^2\) y \(e^{-3t}\).

Respuesta esperada: \(5/s\), \(2/s^3\) y \(1/(s+3)\).

#### Ejercicio verificable 2
¿Qué señal en el tiempo corresponde a \(1/(s+4)^2\)?

Respuesta esperada: \(t e^{-4t}\) para \(t\ge0\), por el polo doble en \(s=-4\).

#### Ejercicio verificable 3
Una respuesta tiene polos en \(\pm5j\). ¿Qué forma temporal esperas y por qué no decae?

Respuesta esperada: una oscilación \(\sin(5t)\) o \(\cos(5t)\). No decae porque los polos están en el eje imaginario, sin parte real negativa.

#### En el trabajo
En una hoja de cálculo o en un cuaderno de diseño, la tabla es el primer recurso. Se identifica la entrada, se busca su transformada y se opera con la función de transferencia.

El error clásico no es de tabla sino de lectura: confundir un polo doble con dos simples o un coseno con un seno. Verificar los límites y la forma temporal evita la mayoría de esos fallos.

</details>

### Tema 3: Propiedades de la transformada de Laplace · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aplicar linealidad, desplazamiento, retardo, derivada e integral;
- transformar una ecuación diferencial completa;
- usar fracciones parciales para invertir;
- explicar el efecto de un retardo puro;
- reconocer cuándo una propiedad no se puede aplicar.

**Conceptos clave:** linealidad, desplazamiento en \(s\), retardo temporal, derivada, integral, convolución, fracciones parciales

#### El problema
La tabla contiene señales aisladas. Un sistema real combina varias: una entrada con retardo, una suma de modos, una derivada. Sin propiedades, cada combinación exigiría una integral nueva.

Las propiedades son las reglas de composición. Permiten transformar sumas, productos por exponenciales, retrasos y derivadas usando solo la tabla. Con ellas, una ecuación diferencial se convierte en una ecuación algebraica en pocos pasos.

El reto es aplicarlas en el orden correcto y no inventar propiedades que no existen. Por ejemplo, la transformada de un producto no es el producto de las transformadas.

#### Glosario del tema

**linealidad**
- **Definición técnica:** \(\mathcal{L}\{af(t)+bg(t)\}=aF(s)+bG(s)\).
- **En palabras sencillas:** la transformada de una suma es la suma de las transformadas, y los factores constantes salen.
- **Dónde se rompe la comparación:** vale para sumas y constantes, no para productos de funciones.
- **Ejemplo:** \(\mathcal{L}\{3e^{-2t}+5\}=3/(s+2)+5/s\).
- **Error típico:** aplicarla a un producto \(f(t)g(t)\) como si fuera \(F(s)G(s)\).

**desplazamiento en \(s\)**
- **Definición técnica:** \(\mathcal{L}\{e^{-at}f(t)\}=F(s+a)\).
- **En palabras sencillas:** multiplicar por una exponencial mueve todos los polos hacia la izquierda.
- **Dónde se rompe la comparación:** el desplazamiento es en \(s\), no en el tiempo; no equivale a un retardo.
- **Ejemplo:** \(\mathcal{L}\{t e^{-4t}\}=1/(s+4)^2\).
- **Error típico:** desplazar el numerador además del denominador.

**retardo temporal**
- **Definición técnica:** \(\mathcal{L}\{f(t-T)u(t-T)\}=e^{-sT}F(s)\) para \(T>0\).
- **En palabras sencillas:** lo que ocurre \(T\) segundos después se multiplica por una exponencial en \(s\).
- **Dónde se rompe la comparación:** un retardo no cambia la forma de la señal, solo la corre en el tiempo.
- **Ejemplo:** un escalón que llega \(2\) s tarde transforma a \(e^{-2s}/s\).
- **Error típico:** aplicar retardo a una función que no está multiplicada por \(u(t-T)\).

**derivada**
- **Definición técnica:** \(\mathcal{L}\{\dot f\}=sF(s)-f(0)\) y \(\mathcal{L}\{\ddot f\}=s^2F(s)-sf(0)-\dot f(0)\).
- **En palabras sencillas:** derivar multiplica por \(s\) y descuenta el valor inicial.
- **Dónde se rompe la comparación:** la regla no es solo \(sF(s)\); las condiciones iniciales son parte de la fórmula.
- **Ejemplo:** con \(y(0)=0\), \(\mathcal{L}\{\dot y\}=sY(s)\).
- **Error típico:** omitir \(-y(0)\) y obtener una respuesta que no cumple la condición inicial.

**integral**
- **Definición técnica:** \(\mathcal{L}\{\int_0^t f(\tau)d\tau\}=F(s)/s\).
- **En palabras sencillas:** integrar divide por \(s\) y agrega un polo en el origen.
- **Dónde se rompe la comparación:** la integral definida desde \(0\) no incluye el valor inicial de la primitiva.
- **Ejemplo:** la integral del escalón es la rampa: \((1/s)/s=1/s^2\).
- **Error típico:** olvidar el polo extra en el origen.

**convolución**
- **Definición técnica:** \((f*g)(t)=\int_0^t f(\tau)g(t-\tau)d\tau\), y \(\mathcal{L}\{f*g\}=F(s)G(s)\).
- **En palabras sencillas:** la salida de un sistema es la entrada convolucionada con su respuesta al impulso.
- **Dónde se rompe la comparación:** el producto de transformadas corresponde a convolución, no a producto punto a punto.
- **Ejemplo:** \(Y(s)=G(s)U(s)\) es una convolución en el tiempo.
- **Error típico:** invertir \(G(s)U(s)\) como si fuera \(g(t)u(t)\).

**fracciones parciales**
- **Definición técnica:** descomposición de una función racional en términos simples que aparecen en la tabla.
- **En palabras sencillas:** partir una fracción complicada en fracciones fáciles de invertir.
- **Dónde se rompe la comparación:** no siempre se puede con raíces repetidas o complejas sin ajustar la forma.
- **Ejemplo:** \((s+3)/((s+1)(s+2))=2/(s+1)-1/(s+2)\).
- **Error típico:** olvidar el término correspondiente a un polo repetido.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Las propiedades son atajos. En lugar de volver a la integral, se reconoce la operación que se hizo en el tiempo y se aplica su efecto en \(s\). Sumar es sumar; multiplicar por una exponencial es desplazar; retrasar es multiplicar por \(e^{-sT}\).

Piensa en una receta con pasos. La tabla da los ingredientes; las propiedades dicen cómo combinarlos. Sin ellas, cada plato nuevo exigiría inventar la cocina.

La propiedad más importante en control es la de la derivada. Es la que convierte una ecuación diferencial en una ecuación algebraica y la que hace aparecer las condiciones iniciales.

##### 2. Definición formal y vocabulario
Las propiedades básicas son:

\[
\begin{aligned}
\text{linealidad: } & \mathcal{L}\{af+bg\}=aF+bG,\\
\text{desplazamiento: } & \mathcal{L}\{e^{-at}f(t)\}=F(s+a),\\
\text{retardo: } & \mathcal{L}\{f(t-T)u(t-T)\}=e^{-sT}F(s),\\
\text{derivada: } & \mathcal{L}\{\dot f\}=sF(s)-f(0),\\
\text{integral: } & \mathcal{L}\left\{\int_0^t f(\tau)d\tau\right\}=\frac{F(s)}{s},\\
\text{convolución: } & \mathcal{L}\{f*g\}=F(s)G(s).
\end{aligned}
\]

Todas suponen que las transformadas existen en la región de convergencia correspondiente. La propiedad de la derivada se generaliza a orden \(n\): aparecen \(s^nF(s)\) y los \(n\) valores iniciales.

Conviene distinguir dos desplazamientos que se confunden con frecuencia. El desplazamiento en \(s\), \(\mathcal{L}\{e^{-at}f(t)\}=F(s+a)\), mueve los polos y cambia la forma de la respuesta. El retardo en el tiempo, \(\mathcal{L}\{f(t-T)u(t-T)\}=e^{-sT}F(s)\), deja los polos intactos y multiplica por una exponencial pura. El primero amortigua o amplifica; el segundo solo corre la señal. Un sistema con retardo tiene los mismos modos naturales que sin él, pero su fase cambia y eso puede desestabilizar un lazo realimentado.

##### 3. Cómo funciona por dentro, paso a paso
Transforma la ecuación \(\dot y+2y=u\) con \(y(0)=3\). Aplica linealidad y derivada:

\[
sY(s)-3+2Y(s)=U(s).
\]

Agrupa:

\[
(s+2)Y(s)=U(s)+3.
\]

Despeja:

\[
Y(s)=\frac{U(s)}{s+2}+\frac{3}{s+2}.
\]

El primer término es la respuesta forzada; el segundo, la respuesta libre por la condición inicial. Si \(u(t)=0\), queda \(Y(s)=3/(s+2)\) y \(y(t)=3e^{-2t}\). La condición inicial se extingue con el polo del sistema.

Ahora invierte una función racional. Para \((s+3)/((s+1)(s+2))\), plantea \(A/(s+1)+B/(s+2)\). Al resolver, \(A=2\) y \(B=-1\). Entonces:

\[
\frac{s+3}{(s+1)(s+2)}=\frac{2}{s+1}-\frac{1}{s+2}
\;\longleftrightarrow\;
2e^{-t}-e^{-2t}.
\]

El orden importa. Si aplicas fracciones parciales antes de agrupar, puedes perder términos o trabajar con una expresión que no corresponde a la salida. El procedimiento estable es siempre el mismo: transformar, agrupar, despejar, descomponer e invertir. Cada paso deja una expresión verificable, y cualquier error de signo se detecta comparando el valor final con la ganancia de continua.

El diagrama ordena las decisiones:

```mermaid
flowchart LR
  A["Ecuación en t"] --> B["Linealidad"]
  B --> C["Derivada: sF − f(0)"]
  C --> D["Álgebra en s"]
  D --> E["Fracciones parciales"]
  E --> F["Tabla inversa"]
```

##### 4. Reglas, variantes y casos límite
La transformada de un producto no es el producto de transformadas. Para productos hay que usar convolución o descomponer primero. Este es el error conceptual más común al empezar.

El retardo solo se aplica a la parte de la señal que efectivamente llega tarde. Si la función no está multiplicada por \(u(t-T)\), multiplicar por \(e^{-sT}\) inventa un retardo que no existe.

Con polos repetidos, las fracciones parciales incluyen términos con \((s+a)^2\). Con polos complejos, se agrupan en la forma \(\omega/(s^2+\omega^2)\) o \(s/(s^2+\omega^2)\). Forzar fracciones reales simples en un polo complejo produce cuentas incorrectas.

Las condiciones iniciales no desaparecen al transformar. Si el problema pide la respuesta completa, hay que incluirlas; si pide solo la función de transferencia, se toman como cero.

La convolución explica por qué \(Y(s)=G(s)U(s)\) no se invierte término a término. El producto en \(s\) corresponde a una integral en el tiempo, no a multiplicar las señales. Entenderlo evita el error de escribir \(y(t)=g(t)u(t)\), que además tiene las unidades equivocadas: una convolución integra a lo largo del tiempo.

##### 5. Relación con lo que ya sabes y lo que viene
Ya transformaste señales aisladas. Con las propiedades puedes transformar ecuaciones completas y volver al tiempo. Ese es el mecanismo que produce la función de transferencia y la respuesta temporal.

En la práctica, casi ningún cálculo se hace a mano: el software transforma e invierte. Lo que no se delega es decidir qué propiedades aplicar y comprobar que el resultado respeta las condiciones iniciales. Esa decisión es la que distingue un cálculo correcto de una manipulación algebraica sin sentido físico.

En los módulos siguientes verás cómo los polos del denominador determinan la forma de la respuesta y cómo los ceros modifican la amplitud. La propiedad de convolución será la base de la respuesta a entradas arbitrarias.

También aparecerá el retardo puro como un factor \(e^{-sT}\), que no es un polinomio y exige técnicas adicionales.

#### Problema resuelto 2.1
Transforma \(\ddot y+3\dot y+2y=u\) con \(y(0)=0\) y \(\dot y(0)=0\). Obtén \(Y(s)/U(s)\) y verifica la descomposición de \((s+3)/((s+1)(s+2))\).

**Razonamiento:**
1. Aplica derivada de primer y segundo orden con condiciones iniciales nulas.
2. Agrupa \(Y(s)\) y despeja el cociente.
3. Comprueba la descomposición en fracciones parciales.
4. Invierte cada término con la tabla.

```python
# propiedades_fracciones.py — fracciones parciales y transformada
from sympy import symbols, apart, laplace_transform, exp

s = symbols("s")
Y = (s + 3) / ((s + 1) * (s + 2))
print("fracciones =", apart(Y))

t = symbols("t", positive=True)
print("L{e^{-2t}} =", laplace_transform(exp(-2 * t), t, s)[0])
```

```text
$ python3 propiedades_fracciones.py
fracciones = -1/(s + 2) + 2/(s + 1)
L{e^{-2t}} = 1/(s + 2)
```

**Explicación por partes.**
- Línea 5: `apart` confirma \(2/(s+1)-1/(s+2)\).
- Línea 8: cada término se invierte con la tabla.
- La ecuación original da \(G(s)=1/(s^2+3s+2)=1/((s+1)(s+2))\), con polos en \(-1\) y \(-2\).

> **Error común.** Aplicar \(\mathcal{L}\{\dot y\}=sY(s)\) sin restar \(y(0)\). Con \(y(0)=3\), la respuesta libre desaparece y el resultado no cumple la condición inicial.

> **Error común.** Escribir \(\mathcal{L}\{f(t)g(t)\}=F(s)G(s)\). Esa igualdad corresponde a la convolución, no al producto.

> **Buena práctica.** Antes de invertir, deja la expresión como suma de términos de la tabla. Si aparece un polinomio de grado alto en el numerador, divide primero para separar la parte polinómica.

#### Checkpoint 2.1
¿Qué término agrega una condición inicial \(y(0)=5\) a la ecuación \(\dot y+4y=u\)?

Respuesta: agrega \(5/(s+4)\) a la respuesta. Al transformar, \(\mathcal{L}\{\dot y\}=sY(s)-5\), y ese \(-5\) pasa al otro lado como \(+5\), que dividido por \(s+4\) produce la respuesta libre \(5e^{-4t}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Ordenar la transformación
Para transformar una ecuación, sigue siempre el mismo orden: linealidad, derivadas, agrupar \(Y(s)\), despejar y descomponer. Ese orden evita saltarse condiciones iniciales.

Con \(\ddot y+3\dot y+2y=u\) y condiciones nulas:

\[
(s^2+3s+2)Y(s)=U(s)
\quad\Rightarrow\quad
G(s)=\frac{1}{s^2+3s+2}.
\]

Los polos son \(-1\) y \(-2\); ambos negativos, así que el sistema es estable.

#### Paso 2 · Verificar con SymPy
La descomposición y la inversión se comprueban término a término:

```python
# propiedades_verificacion.py — apart e inversa
from sympy import symbols, apart, inverse_laplace_transform

s, t = symbols("s t", positive=True)
G = 1 / (s**2 + 3*s + 2)
print("G(s) =", G)
print("fracciones =", apart(G))
print("g(t) =", inverse_laplace_transform(G, s, t))
```

```text
$ python3 propiedades_verificacion.py
G(s) = 1/(s**2 + 3*s + 2)
fracciones = -1/(s + 1) + 1/(s + 2)
g(t) = exp(-t) - exp(-2*t)
```

La respuesta al impulso \(e^{-t}-e^{-2t}\) confirma los dos polos y sus residuos.

#### Resumen
- La linealidad permite transformar sumas y sacar constantes.
- El desplazamiento mueve los polos al multiplicar por \(e^{-at}\).
- El retardo agrega \(e^{-sT}\) sin cambiar la forma.
- La derivada multiplica por \(s\) y descuenta las condiciones iniciales.
- La integral divide por \(s\) y agrega un polo en el origen.
- La convolución convierte productos de transformadas en respuestas a entradas arbitrarias.
- Las fracciones parciales preparan la inversión.

#### Ejercicio verificable 1
Transforma \(3e^{-2t}+5t\) con linealidad y tabla.

Respuesta esperada: \(3/(s+2)+5/s^2\). Los polos son \(-2\) y \(0\) (doble).

#### Ejercicio verificable 2
Un escalón unitario llega \(2\) s tarde. ¿Cuál es su transformada?

Respuesta esperada: \(e^{-2s}/s\). El retardo multiplica por \(e^{-2s}\) y el escalón aporta \(1/s\).

#### Ejercicio verificable 3
Resuelve \(\dot y+4y=8\) con \(y(0)=0\) usando propiedades.

Respuesta esperada: \(Y(s)=8/(s(s+4))=2/s-2/(s+4)\), entonces \(y(t)=2(1-e^{-4t})\).

#### En el trabajo
En el diseño de controladores, estas propiedades permiten obtener la función de transferencia de un lazo completo y simular su respuesta sin resolver la ecuación diferencial en cada prueba.

El retardo es especialmente importante en procesos industriales y en redes. Un modelo sin retardo puede parecer estable y fallar en la planta real, porque \(e^{-sT}\) cambia la fase sin cambiar la amplitud.

</details>

### Tema 4: Valor final y valor inicial · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- calcular el valor inicial y final de una señal a partir de \(Y(s)\);
- comprobar si el teorema del valor final se puede aplicar;
- reconocer los casos donde el límite engaña;
- relacionar el valor final con la ganancia de continua;
- usar los teoremas para verificar una respuesta.

**Conceptos clave:** teorema del valor inicial, teorema del valor final, condición de aplicabilidad, polo en el origen, estabilidad, régimen permanente

#### El problema
Después de diseñar un controlador, la pregunta práctica es: ¿la salida llega al valor pedido? Resolver la ecuación completa para saberlo es innecesario si solo interesa el final.

Los teoremas del valor inicial y final responden esa pregunta con dos límites en \(s\). El primero dice cómo arranca la señal; el segundo, dónde termina. Ambos evitan invertir la transformada.

El peligro es usarlos sin comprobar sus condiciones. Aplicados a un sistema inestable u oscilatorio, devuelven un número que no corresponde a ninguna realidad física.

#### Glosario del tema

**teorema del valor inicial**
- **Definición técnica:** si existe el límite, \(\lim_{t\to0^+}y(t)=\lim_{s\to\infty}sY(s)\).
- **En palabras sencillas:** el valor de arranque se lee mirando \(s\) muy grande.
- **Dónde se rompe la comparación:** no detecta discontinuidades internas ni saltos que no sean al inicio.
- **Ejemplo:** para \(Y(s)=10/(s(s+2))\), el valor inicial es \(0\).
- **Error típico:** aplicarlo a una función con impulso en \(t=0\) sin interpretar el infinito.

**teorema del valor final**
- **Definición técnica:** si \(sY(s)\) tiene todos sus polos en el semiplano izquierdo abierto, salvo a lo sumo un polo simple en el origen, entonces \(\lim_{t\to\infty}y(t)=\lim_{s\to0}sY(s)\).
- **En palabras sencillas:** el valor de llegada se lee mirando \(s\) muy pequeño.
- **Dónde se rompe la comparación:** no vale para sistemas inestables ni para osciladores; el límite puede existir y no ser el valor final.
- **Ejemplo:** para \(Y(s)=10/(s(s+2))\), el valor final es \(5\).
- **Error típico:** aplicarlo a \(1/(s^2+1)\) y concluir que la salida termina en cero.

**condición de aplicabilidad**
- **Definición técnica:** requisito sobre los polos de \(sY(s)\) para que el teorema del valor final sea válido.
- **En palabras sencillas:** el sistema debe asentarse; si oscila o crece, no hay valor final.
- **Dónde se rompe la comparación:** la condición se comprueba en \(s\), no mirando la gráfica.
- **Ejemplo:** \(sY(s)=10/(s+2)\) tiene un polo en \(-2\): cumple.
- **Error típico:** confundir un polo en el origen permitido con varios polos en el origen.

**polo en el origen**
- **Definición técnica:** raíz en \(s=0\) del denominador; aporta integración o valor constante.
- **En palabras sencillas:** el sistema acumula lo que recibe y puede quedar en un valor distinto de cero.
- **Dónde se rompe la comparación:** un polo simple en el origen es compatible con el valor final; uno doble no.
- **Ejemplo:** \(1/s\) tiene un polo simple; \(1/s^2\), uno doble.
- **Error típico:** cancelar el polo del origen con un cero sin revisar la estabilidad del resto.

**estabilidad**
- **Definición técnica:** propiedad de un sistema cuyos polos tienen parte real negativa.
- **En palabras sencillas:** el sistema vuelve a reposo si lo perturbas.
- **Dónde se rompe la comparación:** estabilidad no garantiza que la salida llegue a la referencia; puede quedar un error de estado estacionario.
- **Ejemplo:** \(1/(s+2)\) es estable; \(1/(s-2)\) no.
- **Error típico:** llamar estable a un sistema que solo está acotado.

**régimen permanente**
- **Definición técnica:** comportamiento de la salida cuando el transitorio se extinguió.
- **En palabras sencillas:** lo que queda después de que todo se calma.
- **Dónde se rompe la comparación:** no siempre existe; una rampa o una oscilación no tienen régimen permanente constante.
- **Ejemplo:** en \(10/(s(s+2))\), el régimen permanente es \(5\).
- **Error típico:** hablar de régimen permanente en un sistema que no se asienta.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
El valor inicial y el final son dos fotos: el primer instante y el último. Los teoremas dicen que esas fotos se pueden leer en \(s\) sin revelar toda la película.

Para el inicio, miras \(s\) muy grande: las potencias altas dominan y la señal responde a lo que pasa en \(t=0\). Para el final, miras \(s\) muy pequeño: las potencias bajas dominan y queda el comportamiento lento.

La condición es que la película termine. Si el sistema oscila para siempre o se va al infinito, no hay última foto, y el límite en \(s\) deja de significar lo que parece.

##### 2. Definición formal y vocabulario
Los teoremas se escriben:

\[
\lim_{t\to0^+}y(t)=\lim_{s\to\infty}sY(s),
\qquad
\lim_{t\to\infty}y(t)=\lim_{s\to0}sY(s).
\]

El primero requiere que el límite exista. El segundo exige que \(sY(s)\) tenga todos sus polos en \(\operatorname{Re}(s)<0\), con la única excepción de un polo simple en \(s=0\). Esa excepción permite estudiar escalones y referencias constantes.

La condición se comprueba antes de calcular. Si \(sY(s)\) tiene un polo en el semiplano derecho o un par de polos sobre el eje imaginario, el teorema no se aplica.

Hay que leer la condición con cuidado: se aplica a \(sY(s)\), no a \(Y(s)\). Un polo en el origen de \(Y(s)\) es normal cuando hay un escalón, porque desaparece al multiplicar por \(s\). Lo que no se admite es que quede un polo doble en el origen ni ningún polo con parte real positiva o nula. Si \(Y(s)\) tiene un polo en \(-3\) y otro en el origen, \(sY(s)\) solo conserva el de \(-3\), y el teorema vale.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(Y(s)=10/(s(s+2))\), la respuesta de un sistema de primer orden a un escalón. Primero calcula \(sY(s)=10/(s+2)\).

Los polos de \(sY(s)\) están en \(s=-2\), en el semiplano izquierdo. La condición se cumple. Entonces:

\[
y(0^+)=\lim_{s\to\infty}\frac{10}{s+2}=0,
\qquad
y(\infty)=\lim_{s\to0}\frac{10}{s+2}=5.
\]

La señal parte de cero y termina en \(5\). El valor final coincide con la ganancia de continua del sistema multiplicada por la amplitud del escalón: \(G(0)\cdot1\). Esa coincidencia no es casual; es la definición de ganancia de continua.

El valor inicial también tiene una lectura física: si el sistema tiene un cero en el origen, \(sY(s)\) puede no anularse en infinito y la salida arranca con un salto. En cambio, un sistema estrictamente propio siempre parte de cero ante un escalón. Comparar ese arranque con la condición inicial del modelo es una prueba rápida de coherencia.

El diagrama muestra la comprobación:

```mermaid
flowchart TD
  A["Y(s)"] --> B["sY(s)"]
  B --> C{"¿Polos en Re(s) < 0?"}
  C -->|"sí"| D["Valor final = lim s→0 sY(s)"]
  C -->|"no"| E["El teorema no se aplica"]
  B --> F["Valor inicial = lim s→∞ sY(s)"]
```

##### 4. Reglas, variantes y casos límite
El caso clásico donde el teorema engaña es \(Y(s)=1/(s^2+1)\), la respuesta de un oscilador. \(sY(s)=s/(s^2+1)\) no tiene polos en el semiplano izquierdo: están en \(\pm j\). El límite \(s\to0\) da \(0\), pero \(y(t)=\sin t\) no termina en cero: sigue oscilando.

Otro caso es un sistema inestable, como \(Y(s)=1/(s(s-2))\). El límite formal puede dar un número, pero la salida diverge. El teorema no autoriza a usarlo.

Un polo doble en el origen tampoco cumple la condición. \(Y(s)=1/s^2\) corresponde a una rampa, que no tiene valor final finito.

El valor inicial también tiene límites. Si \(Y(s)\) es impropia, el límite puede ser infinito; eso indica un impulso o una discontinuidad en \(t=0\). No es un error, pero hay que interpretarlo.

Cuando el teorema no aplica, la alternativa es integrar o simular. Para un sistema de segundo orden subamortiguado, el valor final existe si el amortiguamiento es positivo, aunque la respuesta oscile antes de asentarse. La condición de polos cubre ese caso: mientras la parte real sea negativa, las oscilaciones se extinguen y el límite es válido.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes obtener \(G(s)\) y transformar entradas. Los teoremas cierran el ciclo: permiten predecir el arranque y el destino sin invertir. Son la primera herramienta de verificación de una respuesta.

El uso profesional es doble: verificar un diseño antes de probarlo y explicar por qué una simulación no converge. Si el modelo predice un valor final y la planta no llega, la diferencia suele estar en una no linealidad o en una saturación que el modelo lineal no incluye.

En los módulos de error estacionario verás cómo el valor final se relaciona con el tipo de sistema y las constantes \(K_p\), \(K_v\) y \(K_a\). Allí el teorema del valor final será el cálculo central.

También usarás estos límites para comprobar simulaciones: si el valor final calculado no coincide con la simulación, hay un error en el modelo o en la entrada.

#### Problema resuelto 2.1
Para \(Y(s)=10/(s(s+2))\), calcula el valor inicial y el final. Comprueba la condición de aplicabilidad y verifica con SymPy.

**Razonamiento:**
1. Forma \(sY(s)=10/(s+2)\).
2. Identifica los polos de \(sY(s)\): \(s=-2\), en el semiplano izquierdo.
3. Calcula los límites \(s\to\infty\) y \(s\to0\).
4. Contrasta con la solución temporal \(y(t)=5(1-e^{-2t})\).

```python
# valor_inicial_final.py — límites en s
from sympy import symbols, limit, oo

s = symbols("s", positive=True)
Y = 10 / (s * (s + 2))
print("valor inicial =", limit(s * Y, s, oo))
print("valor final =", limit(s * Y, s, 0))
Y2 = 1 / (s**2 + 1)
print("limite engañoso =", limit(s * Y2, s, 0))
```

```text
$ python3 valor_inicial_final.py
valor inicial = 0
valor final = 5
limite engañoso = 0
```

**Explicación por partes.**
- Línea 5: \(sY(s)\to0\) cuando \(s\to\infty\), así que la señal arranca en cero.
- Línea 6: \(sY(s)\to5\) cuando \(s\to0\), el valor final correcto.
- Línea 8: el límite de \(1/(s^2+1)\) da \(0\), pero el teorema no aplica porque los polos están en \(\pm j\). La salida \(\sin t\) no termina en cero.

> **Error común.** Usar el teorema del valor final sin mirar los polos. El resultado numérico puede ser correcto como límite y falso como comportamiento físico.

> **Error común.** Cancelar un polo del origen con un cero y concluir que no hay integración. La cancelación puede ocultar un modo inestable o un polo doble.

> **Buena práctica.** Verifica siempre con la solución temporal o con una simulación. Si el valor final calculado no coincide con la simulación, revisa la condición de aplicabilidad antes que el álgebra.

#### Checkpoint 2.1
¿Por qué el teorema del valor final no se puede aplicar a \(Y(s)=1/(s^2+1)\)?

Respuesta: porque \(sY(s)=s/(s^2+1)\) tiene polos en \(s=\pm j\), sobre el eje imaginario. La salida \(\sin t\) oscila indefinidamente y no tiene valor final; el límite \(0\) no representa su comportamiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Comprobar la condición antes del límite
Escribe \(sY(s)\), factoriza el denominador y mira la parte real de cada polo. Solo si todos están a la izquierda, o hay un polo simple en el origen, el valor final es válido.

Para \(Y(s)=10/(s(s+2))\), \(sY(s)=10/(s+2)\) y el único polo es \(-2\). Condición cumplida.

#### Paso 2 · Verificar con la solución temporal
La inversa de \(Y(s)\) es \(y(t)=5(1-e^{-2t})\). En \(t=0\) vale \(0\); cuando \(t\to\infty\), vale \(5\). Los teoremas coinciden con la solución exacta.

```python
# valor_verificacion.py — teoremas frente a la inversa
from sympy import symbols, inverse_laplace_transform, limit, oo

s, t = symbols("s t", positive=True)
Y = 10 / (s * (s + 2))
y = inverse_laplace_transform(Y, s, t)
print("y(t) =", y)
print("y(0+) =", limit(y, t, 0, "+"))
print("y(inf) =", limit(y, t, oo))
```

```text
$ python3 valor_verificacion.py
y(t) = 5 - 5*exp(-2*t)
y(0+) = 0
y(inf) = 5
```

#### Resumen
- El valor inicial se obtiene con \(\lim_{s\to\infty}sY(s)\).
- El valor final se obtiene con \(\lim_{s\to0}sY(s)\).
- El valor final exige polos de \(sY(s)\) en el semiplano izquierdo, salvo un polo simple en el origen.
- Un oscilador o un sistema inestable invalidan el teorema aunque el límite exista.
- El valor final de un escalón coincide con la ganancia de continua.
- Verificar con la solución temporal o con simulación evita conclusiones falsas.

#### Ejercicio verificable 1
Para \(Y(s)=6/(s(s+3))\), calcula el valor inicial y el final.

Respuesta esperada: \(y(0)=0\) y \(y(\infty)=2\). La condición se cumple porque \(sY(s)=6/(s+3)\) tiene un polo en \(-3\).

#### Ejercicio verificable 2
¿Se puede aplicar el valor final a \(Y(s)=1/(s(s^2+4))\)? Justifica.

Respuesta esperada: no. \(sY(s)=1/(s^2+4)\) tiene polos en \(\pm2j\); la salida oscila y no tiene valor final.

#### Ejercicio verificable 3
Un sistema tiene \(G(s)=4/(s+2)\) y recibe un escalón de amplitud \(3\). ¿Cuál es el valor final?

Respuesta esperada: \(G(0)\cdot3=(4/2)\cdot3=6\). La salida termina en \(6\).

#### En el trabajo
En la puesta en marcha de un lazo, el valor final calculado sirve para verificar la calibración. Si la simulación y la planta difieren, el modelo o la ganancia están mal.

El teorema también evita perder tiempo: no hace falta simular horas para saber si un nivel llega a la consigna. Basta comprobar los polos y evaluar un límite.

</details>

> **Hacia dónde vamos:** En el [Módulo 3: Inversa](/curso/control-1/3) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Transformada inversa**.
