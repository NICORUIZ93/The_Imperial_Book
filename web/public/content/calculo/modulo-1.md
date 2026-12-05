# Módulo 1: Límites y continuidad

Antes de derivar o integrar necesitas dominar una sola idea: **acercarse**. No es teoría abstracta: en ingeniería de control, el valor en el que un sistema se estabiliza en régimen permanente es exactamente un límite. Aquí vas a entenderlo desde la intuición, la demostración algebraica y la verificación en Python.

**Al terminar este módulo podrás:**

- Explicar qué es un límite con una imagen mental y con notación formal.
- Resolver indeterminaciones del tipo \(0/0\) mediante factorización y simplificación.
- Determinar cuándo un límite bilateral no existe comparando sus límites laterales.
- Verificar si una función es continua en un punto \(a\).

## Aprende construyendo

### Tema 1: La idea de "acercarse" · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- distinguir entre el valor de una función en un punto \(f(a)\) y su límite \(\lim_{x \to a} f(x)\);
- aproximar numéricamente y calcular simbólicamente un límite cuando \(f(a)\) no está definido.

**Conceptos clave:** límite, vecindad, indeterminación, límite finito

#### El problema
Queremos saber cómo se comporta la función \(f(x) = \frac{\sin(x)}{x}\) cerca de \(x = 0\). Si intentas sustituir \(x = 0\) directamente obtienes \(\frac{0}{0}\), una división indefinida. ¿Significa eso que la función explota o desaparece cerca de cero?

#### Glosario del tema

**límite**
- **Definición técnica:** valor \(L\) al que se aproxima \(f(x)\) cuando \(x\) se acerca arbitrariamente a \(a\) sin llegar necesariamente a ser igual a \(a\), denotado \(\lim_{x \to a} f(x) = L\).
- **En palabras sencillas:** hacia qué altura apunta la gráfica cuando caminas hacia \(a\), aunque justo en \(a\) haya un hueco.
- **Dónde se rompe la comparación:** caminar hacia una pared ocurre en pasos discretos, mientras que en los reales siempre hay infinitos puntos entre tú y \(a\).
- **Ejemplo:** \(\lim_{x \to 0} \frac{\sin(x)}{x} = 1\), aunque \(\frac{\sin(0)}{0}\) no exista.
- **Error típico:** asumir que si \(f(a)\) no está definido, entonces el límite tampoco existe.

**indeterminación**
- **Definición técnica:** expresión resultante de una sustitución directa (como \(0/0\) o \(\infty/\infty\)) que no determina por sí sola el valor del límite.
- **En palabras sencillas:** una señal de «aquí falta trabajo algebraico antes de concluir».
- **Dónde se rompe la comparación:** \(1/0\) sí indica una asíntota o divergencia; \(0/0\) puede converger a `0`, `1`, `6` o cualquier número según la función.
- **Ejemplo:** al sustituir \(x = 0\) en \(\sin(x)/x\) aparece \(0/0\), pero el límite real vale `1`.
- **Error típico:** escribir `0/0 = 0` o `0/0 = 1` sin analizar la función.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina que caminas hacia una puerta y en cada paso avanzas la mitad de lo que te falta. Nunca pisas la línea exacta de la puerta, pero cualquiera que te observe sabe exactamente hacia qué punto te diriges. Un límite mide ese destino.

![Acercándose a un punto por los dos lados](content/figures/calculo/limite-acercarse.svg)

##### 2. Definición formal y vocabulario
Escribimos \(\lim_{x \to a} f(x) = L\) cuando podemos hacer que \(f(x)\) esté tan cerca de \(L\) como queramos, tomando \(x\) suficientemente cerca de \(a\) (con \(x \neq a\)). El punto \(x = a\) queda excluido de la pregunta: solo importa lo que ocurre en su **vecindad**.

##### 3. Cómo funciona por dentro, paso a paso
Para evaluar \(\sin(x)/x\) cerca de \(0\):
1. Probamos valores cercanos positivos y negativos (`0.5`, `0.1`, `0.01`, `-0.01`).
2. Observamos que tanto \(\sin(x)\) como \(x\) tienden a `0` casi al mismo ritmo.
3. Su cociente se estabiliza cada vez más cerca de `1`.

```mermaid
flowchart LR
  A["x = 0.5 → 0.95885"] --> B["x = 0.1 → 0.99833"]
  B --> C["x = 0.01 → 0.99998"]
  C --> D["Límite en x → 0 es 1"]
```

##### 4. Reglas, variantes y casos límite
Un límite existe como número real finito solo cuando los valores de \(f(x)\) se estabilizan alrededor de un único número \(L\). Si oscilan sin parar (como \(\sin(1/x)\) en \(0\)) o crecen sin cota (como \(1/x^2\) en \(0\)), el límite finito no existe.

##### 5. Relación con lo que ya sabes y lo que viene
Este concepto fundamenta el Tema 2 (resolver \(0/0\) por factorización) y es la base directa de la derivada en el Módulo 2: \(\lim_{h \to 0} \frac{f(x+h)-f(x)}{h}\).

#### Problema resuelto 1.1
Aproxima numéricamente \(\frac{\sin(x)}{x}\) para \(x \in \{0.5, 0.1, 0.01\}\) y confirma el límite exacto con SymPy.

**Razonamiento:**
1. Evaluamos `N(sin(v)/v, 6)` en valores decrecientes hacia `0`.
2. Calculamos el límite simbólico con `limit(sin(x)/x, x, 0)`.

```python
# limite_aproximacion.py
from sympy import sin, limit, Symbol, N

x = Symbol('x')
for v in [0.5, 0.1, 0.01]:
    print(f"x={v}: sin(x)/x = {N(sin(v)/v, 6)}")
print("se acerca a:", limit(sin(x)/x, x, 0))
```

```text
x=0.5: sin(x)/x = 0.958851
x=0.1: sin(x)/x = 0.998334
x=0.01: sin(x)/x = 0.999983
se acerca a: 1
```

> **Error común.** Evaluar `sin(x)/x` en grados en lugar de radianes cambia el límite a \(\pi/180 \approx 0.01745\). En cálculo todas las funciones trigonométricas trabajan en **radianes**.

> **Buena práctica.** Cuando dudes si una expresión tiene límite, evalúala en `a ± 0.01` y `a ± 0.001` antes de concluir.

#### Checkpoint 1.1
Si \(f(2)\) no está definido porque hay un hueco en la gráfica, ¿significa automáticamente que \(\lim_{x \to 2} f(x)\) no existe?

Respuesta: No. El límite depende de los valores alrededor de `2`, no de lo que ocurra exactamente en `x = 2`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta la aproximación en Python
Guarda `limite_aproximacion.py` y ejecútalo en tu terminal para ver la convergencia hacia `1`.

#### Paso 2 · Prueba por el lado negativo
Agrega `-0.5`, `-0.1` y `-0.01` a la lista `for v in [...]` y comprueba que también converge a `1`.

#### Resumen
- El límite pregunta **hacia dónde apunta \(f(x)\)** cerca de \(a\), ignorando \(f(a)\).
- `0/0` es una **indeterminación**, no una respuesta final.
- Las funciones trigonométricas en cálculo siempre se miden en **radianes**.

#### Ejercicio verificable 1
¿Qué valor imprime `limit((1 - cos(x))/x, x, 0)` en SymPy?

Respuesta esperada: `0`

#### En el trabajo
En ingeniería de control y procesamiento de señales, el teorema del valor final usa \(\lim_{t \to \infty} y(t)\) para predecir en qué estado se estabilizará un sistema físico sin necesidad de simularlo indefinidamente.

</details>

### Tema 2: El caso 0/0 (el que confunde a todos) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar cuándo una sustitución directa produce una indeterminación \(0/0\);
- eliminar el factor común que anula el denominador para calcular el límite exacto.

**Conceptos clave:** factorización, discontinuidad evitable, cancelación algebraica

#### El problema
Al calcular \(\lim_{x \to 3} \frac{x^2 - 9}{x - 3}\), sustituir \(x = 3\) arroja \(\frac{0}{0}\). Necesitamos un método sistemático para saber a qué altura exacta apunta la función alrededor de \(x = 3\).

#### Glosario del tema

**discontinuidad evitable**
- **Definición técnica:** punto \(a\) donde \(\lim_{x \to a} f(x)\) existe y es finito, pero no coincide con \(f(a)\) o \(f(a)\) no está definido.
- **En palabras sencillas:** un hueco puntual en la gráfica que se puede tapar asignando un único punto.
- **Dónde se rompe la comparación:** si la gráfica da un salto de altura o se va al infinito, ya no es evitable.
- **Ejemplo:** \(f(x) = \frac{x^2 - 9}{x - 3}\) tiene una discontinuidad evitable en \(x = 3\) con límite `6`.
- **Error típico:** cancelar \((x - 3)\) y afirmar que la función original es igual a \(x + 3\) en *todo* punto (difieren justo en \(x = 3\)).

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Cuando numerador y denominador se hacen cero en \(x = a\), ambos esconden el factor \((x - a)\). Como en un límite \(x\) se acerca a \(a\) pero **nunca vale \(a\)**, ese factor es distinto de cero y podemos simplificarlo.

##### 2. Definición formal y vocabulario
Si \(P(a) = 0\) y \(Q(a) = 0\) en un cociente polinómico \(\frac{P(x)}{Q(x)}\), el teorema del factor garantiza que ambos polinomios son divisibles por \((x - a)\).

##### 3. Cómo funciona por dentro, paso a paso
1. Verifica que al sustituir \(x = 3\) da \(0/0\).
2. Factoriza el numerador: \(x^2 - 9 = (x - 3)(x + 3)\).
3. Cancela \((x - 3)\) (válido porque \(x \neq 3\) en el límite).
4. Evalúa la expresión equivalente: \(\lim_{x \to 3} (x + 3) = 3 + 3 = 6\).

##### 4. Reglas, variantes y casos límite
Solo puedes cancelar factores que **multiplican** a todo el numerador y a todo el denominador. Nunca canceles términos que están sumando o restando. Si tras simplificar el denominador sigue siendo `0` pero el numerador ya no es `0`, el límite no es finito (hay asíntota vertical).

##### 5. Relación con lo que ya sabes y lo que viene
Toda derivada usa exactamente este truco: en \(\frac{(x+h)^2 - x^2}{h}\), expandes y cancelas la `h` que anula el denominador antes de tomar \(h \to 0\).

#### Problema resuelto 2.1
Calcula \(\lim_{x \to 2} \frac{x^2 - 4}{x - 2}\) a mano y confírmalo con SymPy.

**Razonamiento:**
1. Sustituir \(x = 2\) produce \(\frac{4 - 4}{2 - 2} = \frac{0}{0}\).
2. Factorizamos la diferencia de cuadrados: \(x^2 - 4 = (x - 2)(x + 2)\).
3. Simplificamos \((x - 2)\) para \(x \neq 2\) y evaluamos \(x + 2\) en \(2\), obteniendo `4`.

```python
# factorizacion_limite.py
from sympy import Symbol, limit, factor

x = Symbol('x')
print("factor:", factor(x**2 - 4))
print("limite:", limit((x**2 - 4) / (x - 2), x, 2))
```

```text
factor: (x - 2)*(x + 2)
limite: 4
```

> **Error común.** Cancelar sumandos sueltos: en \(\frac{x^2 - 4}{x - 2}\), tachar `x` con `x` o `-4` con `-2` rompe por completo la igualdad algebraica.

> **Buena práctica.** Factoriza explícitamente numerador y denominador antes de tachar factores; te protege de errores de signo.

#### Checkpoint 2.1
¿Cuál es el valor de \(\lim_{x \to 5} \frac{x^2 - 25}{x - 5}\)?

Respuesta: `10`, porque \(\frac{(x - 5)(x + 5)}{x - 5} = x + 5\) para \(x \neq 5\), y \(5 + 5 = 10\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Verifica la factorización y el límite
Ejecuta `python3 factorizacion_limite.py` y comprueba que SymPy entrega `(x - 2)*(x + 2)` y `4`.

#### Paso 2 · Resuelve y comprueba un caso cúbico
Calcula en papel \(\lim_{x \to 1} \frac{x^3 - 1}{x - 1}\) y agrega `print(limit((x**3 - 1)/(x - 1), x, 1))` al script para validar tu resultado.

#### Resumen
- La forma \(0/0\) indica un factor común \((x - a)\) oculto en numerador y denominador.
- Como \(x \neq a\) durante el límite, es válido cancelar \((x - a)\) y luego evaluar.

#### Ejercicio verificable 2
¿Qué valor imprime `limit((x**3 - 1)/(x - 1), x, 1)` en SymPy?

Respuesta esperada: `3`

#### En el trabajo
En algoritmos numéricos de gráficos 3D y simulación física, las divisiones \(0/0\) cercanas a puntos singulares causan valores `NaN` en pantalla; simplificar algebraicamente la fórmula antes de programarla elimina la singularidad numérica.

</details>

### Tema 3: Cuándo NO existe, y continuidad · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- calcular límites laterales por izquierda (\(x \to a^-\)) y por derecha (\(x \to a^+\));
- aplicar las tres condiciones formales de continuidad en un punto.

**Conceptos clave:** límite lateral, discontinuidad de salto, continuidad

#### El problema
No todas las funciones apuntan al mismo lugar desde ambos lados: un interruptor eléctrico pasa instantáneamente de `0 V` a `5 V` en \(t = 0\). ¿Cómo describimos matemáticamente ese salto y por qué decimos que la señal no es continua?

#### Glosario del tema

**límite lateral**
- **Definición técnica:** valor al que tiende \(f(x)\) cuando \(x\) se aproxima a \(a\) exclusivamente por valores menores que \(a\) (\(x \to a^-\)) o exclusivamente por valores mayores que \(a\) (\(x \to a^+\)).
- **En palabras sencillas:** mirar hacia dónde apunta la gráfica viniendo solo desde la izquierda o solo desde la derecha.
- **Dónde se rompe la comparación:** un límite lateral puede existir perfectamente aunque el límite bilateral no exista.
- **Ejemplo:** para \(|x|/x\), el límite por izquierda en `0` es `-1` y por derecha es `1`.
- **Error típico:** evaluar solo por la derecha y dar por hecho que por la izquierda vale lo mismo.

**continuidad**
- **Definición técnica:** propiedad de \(f\) en \(a\) que se cumple cuando existen \(f(a)\) y \(\lim_{x \to a} f(x)\), y además \(\lim_{x \to a} f(x) = f(a)\).
- **En palabras sencillas:** poder trazar la curva alrededor de \(a\) sin levantar el lápiz del papel.
- **Dónde se rompe la comparación:** algunas funciones tienen saltos en infinitos puntos racionales y no se pueden dibujar, pero la regla de las tres condiciones sigue decidiendo con precisión.
- **Ejemplo:** \(f(x) = x^2\) es continua en todo \(\mathbb{R}\) porque en cada \(a\) su límite coincide con \(a^2\).
- **Error típico:** comprobar solo que el límite existe y olvidar verificar si coincide con \(f(a)\).

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Si dos personas caminan hacia el mismo puente desde orillas opuestas y una llega al nivel del río mientras la otra llega a diez metros de altura, el camino está roto: no hay un único punto de encuentro.

##### 2. Definición formal y vocabulario
El límite bilateral \(\lim_{x \to a} f(x) = L\) existe **si y solo si** ambos límites laterales existen y son iguales:
\[
\lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L
\]
Además, \(f\) es **continua en \(a\)** si cumple simultáneamente: (1) \(f(a)\) existe, (2) \(\lim_{x \to a} f(x)\) existe y (3) \(\lim_{x \to a} f(x) = f(a)\).

##### 3. Cómo funciona por dentro, paso a paso
Analizamos \(f(x) = \frac{|x|}{x}\) en \(a = 0\):
1. Si \(x < 0\), \(|x| = -x\), por lo que \(f(x) = \frac{-x}{x} = -1\). Así, \(\lim_{x \to 0^-} f(x) = -1\).
2. Si \(x > 0\), \(|x| = x\), por lo que \(f(x) = \frac{x}{x} = 1\). Así, \(\lim_{x \to 0^+} f(x) = 1\).
3. Como \(-1 \neq 1\), el límite bilateral en `0` **no existe** y la función es discontinua en `0`.

##### 4. Reglas, variantes y casos límite
Existen tres tipos clásicos de discontinuidad: **evitable** (un hueco puntual), **de salto** (los laterales existen pero son distintos) y **esencial o infinita** (al menos un lateral diverge o oscila).

##### 5. Relación con lo que ya sabes y lo que viene
La continuidad es requisito previo para teoremas fundamentales como el Teorema del Valor Intermedio y para garantizar que una función pueda ser derivable: toda función derivable en \(a\) es necesariamente continua en \(a\).

#### Problema resuelto 1.2
Comprueba en SymPy los límites laterales de \(\frac{|x|}{x}\) en \(x = 0\) y verifica que no coinciden.

**Razonamiento:**
1. Definimos `x = Symbol('x', real=True)` para que SymPy trate `Abs(x)` sobre números reales.
2. Calculamos `limit(Abs(x)/x, x, 0, '-')` y `limit(Abs(x)/x, x, 0, '+')` y comparamos si son iguales.

```python
# limites_laterales.py
from sympy import Symbol, limit, Abs

x = Symbol('x', real=True)
izq = limit(Abs(x) / x, x, 0, '-')
der = limit(Abs(x) / x, x, 0, '+')
print("izquierda:", izq, "| derecha:", der, "| existe:", izq == der)
```

```text
izquierda: -1 | derecha: 1 | existe: False
```

> **Error común.** Omitir `real=True` en `Symbol('x')` cuando trabajas con `Abs(x)` puede impedir que SymPy simplifique límites laterales sobre la recta real.

> **Prevenir errores.** Para verificar continuidad en un punto \(a\), escribe siempre las tres comprobaciones en lista: `f(a)`, `limite_izq == limite_der`, y `limite == f(a)`.

#### Checkpoint 1.2
Si \(\lim_{x \to 2^-} f(x) = 5\), \(\lim_{x \to 2^+} f(x) = 5\), pero \(f(2) = 9\), ¿\(f\) tiene límite en \(2\)? ¿Es continua en \(2\)?

Respuesta: Sí tiene límite (vale `5` porque ambos laterales coinciden), pero **no es continua** en `2` porque \(\lim_{x \to 2} f(x) = 5 \neq f(2) = 9\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el análisis lateral
Guarda `limites_laterales.py` y ejecútalo con `python3 limites_laterales.py` para confirmar `-1`, `1` y `False`.

#### Paso 2 · Evalúa una función continua con valor absoluto
Cambia `Abs(x) / x` por `Abs(x)` en el script y comprueba que tanto por izquierda como por derecha el límite en `0` es `0` y coincide con `Abs(0)`.

#### Resumen
- El límite bilateral existe solo si **izquierda y derecha coinciden**.
- La **continuidad** en \(a\) exige tres condiciones: \(f(a)\) definido, límite existente y ambos iguales.
- Un salto en la función implica discontinuidad y ausencia de límite bilateral.

#### Ejercicio verificable 3
¿Qué valor imprime `limit(Abs(x), x, 0, '-') == limit(Abs(x), x, 0, '+')` en SymPy?

Respuesta esperada: `True`

#### En el trabajo
En sistemas embebidos y automatización, detectar discontinuidades de salto en lecturas de sensores (por ejemplo, un salto instantáneo de temperatura o posición) permite filtrar fallos de hardware antes de que un controlador PID reaccione con un pico violento.

</details>
