# Módulo 0: Cómo estudiar Cálculo

Este curso reconstruye el cálculo **desde cero**: límites, derivadas, integrales y una introducción al cálculo de varias variables. Cada módulo explica la intuición, la demuestra y la verifica con Python, y te dice qué practicar en tu libro.

**Al terminar este módulo podrás:**

- Entender cómo está organizado el curso y en qué orden estudiarlo.
- Saber qué prerrequisitos necesitas y dónde repasarlos.
- Montar tu entorno para verificar cada resultado con Python.

## Aprende construyendo

### Tema 1: El mapa del curso · Básico · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► CÓMO FUNCIONA

El cálculo se construye en capas, y cada una usa la anterior:

1. **Límites y continuidad** — la idea de "acercarse a". Es el cimiento.
2. **Derivadas** — el ritmo de cambio instantáneo (la pendiente). Nace del límite.
3. **Integrales** — la acumulación (el área). Es la operación inversa de la derivada.
4. **Cálculo multivariable** — las mismas ideas con varias variables (parciales y gradiente).

**Prerrequisitos:** álgebra (factorización, fracciones), funciones y gráficas, trigonometría básica y logaritmos. Si alguno te falla, repásalo en el curso de **Fundamentos** antes de seguir: en cálculo se paga caro arrastrar huecos de álgebra.

- **En lenguaje técnico:** el curso sigue un orden acumulativo; cada tema solo usa herramientas ya introducidas.
- **En lenguaje sencillo:** no te saltes módulos — cada ladrillo se apoya en el de abajo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación

A lo largo del curso usarás **SymPy** (matemática simbólica) para comprobar lo que haces a mano. Verifica que tu entorno funciona:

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

```bash
python3 verificacion.py
```

Si imprime la versión y los tres resultados (`4`, `2*x`, `x**2`), ya estás listo para empezar por el Módulo 1.

</details>

### Tema 2: El método de estudio · Básico · 15 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► CÓMO FUNCIONA

Para cada módulo: **(1)** lee la Capa 1 (la teoría), **(2)** ejecuta la Capa 2 (el código) y comprueba que el resultado coincide, **(3)** resuelve a mano los ejercicios, y **(4)** vuelve a verificarlos con Python. La clave es **lápiz y papel + verificación**: hacer el cálculo tú y luego contrastarlo fija el aprendizaje mucho mejor que solo leer.

- **En lenguaje técnico:** alternar derivación manual y comprobación simbólica cierra el ciclo de retroalimentación.
- **En lenguaje sencillo:** primero lo haces tú, después le preguntas al computador si acertaste.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación

Patrón que repetirás todo el curso: resolver a mano y confirmar.

```python
# verificacion.py
from sympy import Symbol, diff
x = Symbol('x')
# A mano: la derivada de 3x^2 es 6x. Lo confirmamos:
print("derivada de 3x^2:", diff(3*x**2, x))
```

```bash
python3 verificacion.py
```

Debe imprimir `6*x`: el mismo resultado que obtienes con la regla de la potencia.

</details>
