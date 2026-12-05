# Módulo 0: Cómo estudiar Cálculo

Este curso reconstruye el cálculo **desde cero**: límites, derivadas, integrales y una introducción al cálculo de varias variables. Cada módulo explica la intuición, la demuestra paso a paso y la verifica con Python, y te indica qué practicar en papel.

**Al terminar este módulo podrás:**

- Explicar la estructura acumulativa del curso y en qué orden estudiarlo.
- Verificar si cuentas con los prerrequisitos de álgebra, funciones y trigonometría.
- Instalar y comprobar SymPy en Python para contrastar tus cálculos manuales.
- Aplicar el ciclo de estudio papel + verificación simbólica en cada tema.

## Aprende construyendo

### Tema 1: El mapa del curso · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- identificar las cuatro capas que componen el curso de Cálculo;
- detectar qué temas de álgebra o trigonometría necesitas reforzar antes de avanzar.

**Conceptos clave:** cálculo diferencial, cálculo integral, orden acumulativo, SymPy

#### El problema
Muchos estudiantes memorizan derivadas e integrales como recetas aisladas sin entender de dónde salen. Cuando aparece un problema ligeramente distinto en física, control o ciencia de datos, la memoria falla porque falta la conexión entre límites, pendientes y áreas.

#### Glosario del tema

**orden acumulativo**
- **Definición técnica:** organización curricular donde cada tema solo emplea conceptos, notación y propiedades ya introducidos en temas o módulos anteriores.
- **En palabras sencillas:** no puedes construir el segundo piso sin haber fundido la placa del primero.
- **Dónde se rompe la comparación:** en un libro puedes hojear un capítulo suelto, pero en cálculo saltar los límites deja sin sentido la derivada.
- **Ejemplo:** la derivada se define como el límite de un cociente incremental; sin límites, la definición no se sostiene.
- **Error típico:** empezar directo por tablas de derivadas sin entender qué representa \(\lim_{h \to 0}\).

**SymPy**
- **Definición técnica:** biblioteca de Python para cálculo simbólico que manipula expresiones algebraicas, límites, derivadas e integrales de forma exacta.
- **En palabras sencillas:** una calculadora que trabaja con letras (`x`, `sin(x)`) en vez de solo decimales aproximados.
- **Dónde se rompe la comparación:** una calculadora numérica da `3.999999`, mientras que SymPy devuelve exactamente `4` o `2*x`.
- **Ejemplo:** `diff(x**2, x)` devuelve `2*x`.
- **Error típico:** olvidar declarar `x = Symbol('x')` antes de escribir una expresión algebraica en Python.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
El cálculo responde dos preguntas cotidianas: **qué tan rápido cambia algo en este instante** (derivada) y **cuánto se acumuló en total** (integral). Ambas preguntas nacen de una sola herramienta previa: **acercarse tanto como queramos** a un punto sin necesidad de tocarlo (límite).

##### 2. Definición formal y vocabulario
El curso sigue un **orden acumulativo** dividido en cuatro bloques:
1. **Límites y continuidad**: comportamiento local de \(f(x)\) alrededor de un punto \(a\).
2. **Derivadas**: tasa de cambio instantánea y pendiente de la recta tangente.
3. **Integrales**: acumulación neta, área bajo la curva y antiderivadas.
4. **Cálculo multivariable**: derivadas parciales, gradiente y optimización en varias dimensiones.

##### 3. Cómo funciona por dentro, paso a paso
Cada bloque se apoya en el anterior mediante una cadena directa de definiciones:

```mermaid
flowchart LR
  A["Álgebra y funciones"] --> B["Límites y continuidad"]
  B --> C["Derivadas (ritmo de cambio)"]
  C --> D["Integrales (acumulación)"]
  D --> E["Multivariable (gradiente)"]
```

##### 4. Reglas, variantes y casos límite
**Prerrequisitos:** factorización de polinomios, fracciones algebraicas, lectura de gráficas, razones trigonométricas básicas y propiedades de logaritmos y potencias. Si alguno de estos puntos falla, repásalo antes de continuar: la mayoría de errores al calcular límites o derivadas provienen de un paso de álgebra mal ejecutado, no del cálculo en sí.

##### 5. Relación con lo que ya sabes y lo que viene
Este mapa conecta el álgebra que ya conoces con el Módulo 1 (*Límites y continuidad*) y con cursos aplicados como *Control 1*, donde las funciones de transferencia y el régimen permanente dependen directamente de límites y derivadas.

#### Problema resuelto 0.1
Comprueba en Python que SymPy calcula exactamente un límite, una derivada y una integral básica.

**Razonamiento:**
1. Importamos `Symbol`, `limit`, `diff` e `integrate` desde `sympy`.
2. Declaramos la variable simbólica `x`.
3. Evaluamos las tres operaciones sobre \(x^2\) y \(2x\) para confirmar que el entorno responde con símbolos exactos.

```python
# verificacion.py
import sympy
from sympy import Symbol, limit, diff, integrate

x = Symbol('x')
print("sympy:", sympy.__version__)
print("limite de x^2 en 2:", limit(x**2, x, 2))
print("derivada de x^2:", diff(x**2, x))
print("integral de 2x:", integrate(2*x, x))
```

```text
sympy: 1.13.3
limite de x^2 en 2: 4
derivada de x^2: 2*x
integral de 2x: x**2
```

> **Error común.** Ejecutar `import sympy` en un entorno sin instalar la biblioteca produce `ModuleNotFoundError: No module named 'sympy'`. Instálala en tu entorno virtual con `pip install sympy`.

> **Buena práctica.** Usa un entorno virtual (`python3 -m venv .venv`) para tus prácticas de cálculo y no mezclar paquetes en el Python del sistema.

#### Checkpoint 0.1
¿Qué operación devuelve SymPy cuando ejecutas `integrate(2*x, x)`?

Respuesta: `x**2` (la antiderivada principal sin constante explícita \(+ C\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prepara el entorno Python
Crea una carpeta de práctica `~/labs/calculo` y verifica tu versión de Python y SymPy en la terminal.

```bash
mkdir -p ~/labs/calculo && cd ~/labs/calculo
python3 -m venv .venv && source .venv/bin/activate
pip install sympy
```

#### Paso 2 · Ejecuta el script de comprobación
Guarda `verificacion.py` con el código del Problema resuelto 0.1 y ejecútalo con `python3 verificacion.py`.

#### Resumen
- El cálculo avanza en cuatro capas: **límites → derivadas → integrales → multivariable**.
- El **álgebra** es el prerrequisito crítico para no atascarse en simplificaciones.
- **SymPy** permite contrastar resultados simbólicos exactos frente a tu desarrollo en papel.

#### Ejercicio verificable 1
¿Qué expresión imprime `diff(x**3, x)` en SymPy?

Respuesta esperada: `3*x**2`

#### En el trabajo
En ingeniería de control, simulación física y aprendizaje automático, las librerías simbólicas como SymPy sirven para validar derivadas analíticas, jacobianos y simplificaciones antes de traducirlos a código numérico rápido en NumPy o C++.

</details>

### Tema 2: El método de estudio · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- aplicar el ciclo de cuatro pasos (teoría → código → papel → verificación) en cada módulo;
- diagnosticar cuándo un fallo viene del razonamiento matemático o de la sintaxis en Python.

**Conceptos clave:** derivación manual, comprobación simbólica, ciclo de retroalimentación

#### El problema
Leer demostraciones resueltas da la ilusión de haber entendido un tema. Sin embargo, al enfrentarse a una hoja en blanco sin ayuda, muchos estudiantes no saben qué primer paso dar porque nunca cerraron el ciclo entre hacer el cálculo a mano y verificarlo.

#### Glosario del tema

**ciclo de retroalimentación**
- **Definición técnica:** secuencia cerrada en la que una hipótesis o cálculo manual se contrasta contra una verificación independiente para corregir errores de inmediato.
- **En palabras sencillas:** primero lo resuelves tú en papel y enseguida compruebas con Python si el resultado coincide.
- **Dónde se rompe la comparación:** si ejecutas Python antes de intentarlo a mano, solo copias la respuesta sin entrenar el criterio.
- **Ejemplo:** calcular a mano que la derivada de \(3x^2\) es \(6x\) y confirmarlo luego con `diff(3*x**2, x)`.
- **Error típico:** asumir que si el script corre sin errores, entendiste el porqué del resultado.

#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
El músculo matemático se entrena con lápiz y papel; Python actúa como un tutor inmediato que te dice si tu resultado final coincide o dónde divergió.

##### 2. Definición formal y vocabulario
El método del curso alterna **derivación manual** (aplicar definiciones y reglas paso a paso) con **comprobación simbólica** (contrastar la expresión resultante en SymPy).

##### 3. Cómo funciona por dentro, paso a paso
```mermaid
flowchart LR
  A["1. Leer Capa 1 (intuición y reglas)"] --> B["2. Resolver en papel"]
  B --> C["3. Verificar en SymPy"]
  C -->|"Coincide"| D["4. Avanzar al siguiente tema"]
  C -->|"Difiere"| B
```

##### 4. Reglas, variantes y casos límite
Cuando tu resultado manual y SymPy no coincidan, evalúa ambos en un punto numérico concreto (por ejemplo `x = 2`) antes de buscar errores complejos: muchas veces ambas expresiones son algebraicamente equivalentes escritas de otra forma (como `(x+1)**2` vs `x**2 + 2*x + 1`).

##### 5. Relación con lo que ya sabes y lo que viene
Aplicarás este mismo flujo desde el Módulo 1 (*Límites y continuidad*) hasta los últimos temas del curso.

#### Problema resuelto 0.2
Deriva \(f(x) = 3x^2\) a mano y verifica la equivalencia en Python.

**Razonamiento:**
1. Por la regla de la potencia, el exponente `2` baja multiplicando al `3` y se resta `1` al exponente: \(3 \cdot 2x^{2-1} = 6x\).
2. Contrastamos en SymPy con `diff(3*x**2, x)`.

```python
# verificacion_metodo.py
from sympy import Symbol, diff

x = Symbol('x')
manual = 6 * x
simbolico = diff(3 * x**2, x)
print("derivada:", simbolico, "| coincide:", (manual - simbolico).simplify() == 0)
```

```text
derivada: 6*x | coincide: True
```

> **Prevenir errores.** Comparar `(manual - simbolico).simplify() == 0` evita falsos negativos cuando tú factorizaste una expresión y SymPy la dejó expandida.

#### Checkpoint 0.2
Si obtienes \((x + 1)^2 - 1\) a mano y SymPy imprime `x**2 + 2*x`, ¿tu resultado es incorrecto?

Respuesta: No; ambas expresiones son algebraicamente equivalentes y su resta simplificada da `0`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Escribe tu primera comprobación de equivalencia
Crea `verificacion_metodo.py` con el código del Problema resuelto 0.2.

#### Paso 2 · Ejecuta y modifica la expresión
Prueba cambiar `3 * x**2` por `4 * x**3` y actualiza `manual` con tu cálculo antes de volver a correr `python3 verificacion_metodo.py`.

#### Resumen
- Resuelve **siempre en papel primero** antes de pedirle el resultado a Python.
- Usa `(manual - simbolico).simplify() == 0` para comprobar equivalencia algebraica.

#### Ejercicio verificable 2
¿Qué valor booleano imprime `( (x + 2)**2 - (x**2 + 4*x + 4) ).simplify() == 0` en SymPy?

Respuesta esperada: `True`

#### En el trabajo
En pruebas automatizadas de software científico y financiero, comparar la diferencia simplificada contra cero (o contra una tolerancia numérica) es el patrón estándar para validar refactorizaciones de fórmulas sin romper el comportamiento matemático.

</details>
