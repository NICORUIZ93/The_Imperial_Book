# Módulo 1: Límites y continuidad

Antes de derivar o integrar necesitas dominar una sola idea: **acercarse**. No es teoría abstracta — en control, el valor en el que un sistema se *estabiliza* (el régimen permanente) es exactamente un límite. Aquí vas a *entenderlo*, no a memorizarlo.

**Al terminar este módulo podrás:**

- Explicar qué es un límite con una imagen mental, no con una definición de memoria.
- Resolver el caso que confunde a todos (\(0/0\)) sabiendo *por qué* funciona.
- Reconocer de un vistazo cuándo un límite **no** existe.
- Decidir si una función es continua, y conectar la idea con tu carrera.

## Aprende construyendo

### Tema 1: La idea de "acercarse" · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► La intuición (primero la imagen, después el símbolo)

Imagina que caminas hacia una pared y en cada paso avanzas **la mitad** de lo que falta. Nunca la tocas… pero no hay duda de **hacia dónde te acercas**: la pared. Un **límite** es justo eso: *a qué valor te acercas*, sin importar si llegas o no.

![Acercándose a un punto por los dos lados](content/figures/calculo/limite-acercarse.svg)

En símbolos: \( \lim_{x\to a} f(x) = L \) se lee "cuando \(x\) se acerca a \(a\), \(f(x)\) se acerca a \(L\)". Lo potente: \(L\) puede existir **aunque** \(f(a)\) no esté definido, porque miramos *alrededor* del punto, no el punto exacto.

**Dónde lo usarás:** cuando un motor arranca, su velocidad sube y se *estabiliza* en un valor final. Ese valor final es un límite (\(t\to\infty\)). Todo "¿en qué valor termina esto?" es un límite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación

Un caso que no se puede "evaluar" pero sí tiene límite: \(\sin(x)/x\) cuando \(x\to 0\). Nos acercamos y vemos a qué apunta.

```python
# verificacion.py
from sympy import sin, limit, Symbol, N
x = Symbol('x')
for v in [0.5, 0.1, 0.01]:
    print(f"x={v}:  sin(x)/x = {N(sin(v)/v, 6)}")
print("se acerca a:", limit(sin(x)/x, x, 0))
```

```bash
python3 verificacion.py
```

Verás los valores acercándose a **1**, y el límite confirma `1`. Nunca sustituiste \(x=0\) (daría \(0/0\)): solo te *acercaste*.

</details>

### Tema 2: El caso 0/0 (el que confunde a todos) · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► Resuelto pensando en voz alta

Queremos \( \displaystyle\lim_{x\to 3}\frac{x^2-9}{x-3} \).

- **Primer instinto:** sustituir \(x=3\). Da \( \frac{9-9}{3-3}=\frac{0}{0} \).
- ⚠️ **El error que comete casi todo el mundo:** creer que \(0/0\) significa "no existe" o "es 0". **Falso.** \(0/0\) es un semáforo que dice: *"simplifica primero"*.
- **El truco:** factoriza arriba. \(x^2-9=(x-3)(x+3)\). Entonces \( \frac{(x-3)(x+3)}{x-3} \), y el \((x-3)\) de arriba y abajo **se cancelan**.
- Queda \(x+3\), que *sí* puedo evaluar: \(3+3=\mathbf{6}\).

La función tenía un "hueco" en \(x=3\), pero alrededor del hueco apuntaba limpiamente a 6. Eso es el límite.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Ahora tú (inténtalo antes de abrir)

Calcula \( \displaystyle\lim_{x\to 2}\frac{x^2-4}{x-2} \) con el mismo método.

<details>
<summary>Ver la solución</summary>

Factoriza: \(x^2-4=(x-2)(x+2)\). Cancela \((x-2)\). Queda \(x+2\). Evalúa en 2: **4**.

</details>

#### Verifica con Python

```python
# verificacion.py
from sympy import Symbol, limit, factor
x = Symbol('x')
print("factor:", factor(x**2 - 4))          # (x-2)(x+2)
print("limite:", limit((x**2-4)/(x-2), x, 2)) # 4
```

```bash
python3 verificacion.py
```

</details>

### Tema 3: Cuándo NO existe, y continuidad · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### ► La regla de los dos lados

Un límite existe **solo si** al acercarte por la **izquierda** y por la **derecha** llegas al **mismo** valor. Si cada lado te lleva a un sitio distinto, hay un *salto* y el límite **no existe**.

Ejemplo visual: la función \(|x|/x\) vale \(-1\) a la izquierda de 0 y \(+1\) a la derecha. Los dos lados no coinciden → sin límite en 0.

#### ► Continuidad (el concepto gemelo)

Una función es **continua** en \(a\) si la puedes dibujar sin levantar el lápiz ahí. Formalmente, tres cosas: existe \(f(a)\), existe el límite, y **coinciden**:

\[ \lim_{x\to a} f(x) = f(a) \]

**Dónde lo usarás:** una señal continua no tiene saltos bruscos; un salto (discontinuidad) en un circuito suele significar un problema físico real (una conmutación, un corte).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Código y verificación

```python
# verificacion.py
from sympy import Symbol, limit, Abs
x = Symbol('x', real=True)
izq = limit(Abs(x)/x, x, 0, '-')
der = limit(Abs(x)/x, x, 0, '+')
print("izquierda:", izq, "| derecha:", der, "| existe:", izq == der)
```

```bash
python3 verificacion.py
```

Como da `-1` y `1`, el límite bilateral **no existe**: justo lo que dice la imagen de los dos lados.

</details>
