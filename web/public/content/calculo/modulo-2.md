# Módulo 2: La derivada: de la recta secante a la tasa de cambio instantánea

> **Tu punto de partida real:** Ya dominas límites y tasas promedio. Ahora combinas ambos conceptos para crear la herramienta central del análisis de cambio y la optimización: **la derivada**. Verás nacer la derivada desde el cociente incremental, deducirás sus reglas fundamentales (potencia, producto, cociente) y dominarás exponenciales, logaritmos y funciones trigonométricas con SymPy.

> **De dónde venimos:** En el [Módulo 1: Límites y continuidad](/curso/calculo/1) cerraste *Cuaderno de límites resueltos analíticamente y validados con sympy.limit*. Ahora abres `~/labs/calculo/m2` dentro del proyecto **Laboratorio interactivo de cálculo y optimización** para dar el siguiente paso lógico: **La derivada: de la recta secante a la tasa de cambio instantánea**.

## Aprende construyendo

### Tema 1: Del cociente incremental (recta secante) a la derivada como límite (recta tangente) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- definir la **derivada \(f'(x)\)** exactamente como el límite del cociente incremental cuando \(h \to 0\);
- interpretar \(f'(a)\) geométricamente (pendiente de la **recta tangente**) y físicamente (tasa de cambio instantánea);
- identificar cuándo una función continua **no es derivable** (picos, tangentes verticales).

> **Antes de seguir:** La derivada no es una regla mágica sacada de una tabla; cada fórmula de la tabla es simplemente el resultado precalculado de aplicar un límite \(\frac{0}{0}\) al cociente incremental.

> **Problema real:** Un coche autónomo necesita saber su aceleración instantánea en \(t = 4\text{ s}\) a partir de su función de posición \(s(t) = 5t^2\), o un algoritmo de entrenamiento necesita saber hacia dónde y con qué inclinación baja la función de pérdida en el punto exacto actual.

> **Modelo mental:** Toma la recta secante que une \((x, f(x))\) y \((x+h, f(x+h))\). A medida que reduces el paso \(h\) hacia cero, el segundo punto resbala por la curva hacia el primero hasta que ambos casi se funden en un solo punto: la secante se convierte en la **recta tangente** que roza la curva en ese instante exacto:

\[
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
\]

#### Cómo funciona

```mermaid
flowchart LR
  Sec["Recta Secante: pendiente (f(x+h) - f(x)) / h"] -->|"Tomar límite cuando h -> 0"| Tan["Derivada f'(x): pendiente de Recta Tangente"]
  Tan --> Sign{"Signo de f'(a)"}
  Sign -->|"> 0"| Up["Función creciendo en a"]
  Sign -->|"< 0"| Down["Función decreciendo en a"]
```

1. **Notaciones equivalentes:** Lagrange usa \(f'(x)\); Leibniz usa \(\frac{df}{dx}\) o \(\frac{dy}{dx}\), recordándonos qué variable cambia abajo y cuál arriba (útil en unidades físicas como \(\text{m/s}\)).
2. **Derivabilidad implica continuidad:** Si \(f\) tiene derivada finita en \(a\), obligatoriamente es continua en \(a\). Pero lo inverso es falso: \(|x|\) es continua en `0`, mas no derivable porque por la izquierda su pendiente es `-1` y por la derecha `+1`.
3. **Ecuación de la recta tangente:** En el punto \((a, f(a))\), la recta tangente vale \(y = f(a) + f'(a)(x - a)\).

#### Glosario del tema
- **Derivada (\(f'(x)\)):** Límite del cociente incremental \(\frac{f(x+h)-f(x)}{h}\) cuando \(h \to 0\); mide la tasa de cambio instantánea y la pendiente de la recta tangente.
- **Recta tangente:** Mejor aproximación lineal local a una curva derivable en un punto dado \((a, f(a))\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m2` · Archivo/entorno terminal en `~/labs/calculo/m2` · Estado previo: arrancas limpio en `~/labs/calculo/m2` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Calcula en Python la derivada de \(f(x) = x^3 - 2x\) directamente desde el límite de la definición formal y comprueba que coincide exactamente con `sp.diff`:

```bash
python3 - << 'EOF'
import sympy as sp

x, h = sp.symbols('x h')
f = x**3 - 2*x

cociente = (f.subs(x, x + h) - f) / h
derivada_por_limite = sp.limit(cociente, h, 0)
derivada_sympy = sp.diff(f, x)

print("Cociente simplificado:", sp.simplify(cociente))
print("Derivada por límite:  ", derivada_por_limite)
print("Derivada sp.diff:     ", derivada_sympy)
assert sp.simplify(derivada_por_limite - derivada_sympy) == 0
EOF
```

> **Salida esperada:** Imprime el cociente simplificado `h**2 + 3*h*x + 3*x**2 - 2`, toma `h -> 0` quedando `3*x**2 - 2` y confirma igualdad exacta con `sp.diff`.

> **Trampa común:** Olvidar poner paréntesis alrededor de `- f(x)` al sustituir en el cociente incremental: si \(f(x) = x^2 - 2x\), restar `f(x)` es `-(x**2 - 2*x) = -x**2 + 2*x`, nunca `-x**2 - 2*x`.

> **Si algo falla:**
> - **En cálculo numérico en NumPy, elegir `h = 1e-16` da derivada `0`:** En `float64` la precisión máquina ronda `2.2e-16`; si quieres aproximar derivadas numéricas (*finite differences*), usa diferencias centradas \(\frac{f(x+h)-f(x-h)}{2h}\) con \(h \approx 10^{-5}\) o \(10^{-6}\).

> **Dudas frecuentes:**
> - *¿Por qué \(|x|\) no tiene derivada en \(x = 0\)?* Porque el límite por la izquierda del cociente vale `-1` y por la derecha vale `+1`: al no coincidir, no existe una recta tangente única en el vértice.

#### Ejercicio verificable 1
Usando la ecuación de la recta tangente en \(a = 2\) para \(f(x) = x^2\) (donde \(f(2) = 4\) y \(f'(2) = 4\)), ¿cuál es la ecuación simplificada \(y = mx + b\) de la recta tangente?

**Respuesta esperada:** y = 4x - 4|4x - 4
</details>

### Tema 2: Reglas fundamentales de derivación: constantes, potencias, sumas, producto y cociente · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar con fluidez las reglas de **constante**, **potencia** (\(x^n \to n x^{n-1}\)) y **linealidad**;
- aplicar la **regla del producto** \((u \cdot v)' = u'v + u v'\) evitando el error típico de multiplicar derivadas;
- aplicar la **regla del cociente** \(\left(\frac{u}{v}\right)' = \frac{u'v - u v'}{v^2}\).

> **Antes de seguir:** No necesitas repetir el límite \(\lim_{h \to 0}\) en cada ejercicio del mundo: las reglas de derivación son atajos exactos demostrados de una vez por todas a partir de ese límite.

> **Problema real:** Al derivar un producto \(x^2 \cdot \sin(x)\) o una fracción de costos \(\frac{x + 1}{x^2 + 4}\), muchos estudiantes escriben \(2x \cdot \cos(x)\), obteniendo resultados completamente erróneos en simulaciones o gradientes.

> **Modelo mental:** Imagina un rectángulo de ancho \(u(t)\) y alto \(v(t)\) que crece con el tiempo: el área total es \(u \cdot v\). Si ambos lados crecen un poquito (\(\Delta u\) y \(\Delta v\)), el área nueva que aparece son **dos tiras**: una tira de ancho \(u\) creciendo en alto (`u * v'`) y otra tira de alto \(v\) creciendo en ancho (`u' * v`). Por eso la derivada del producto suma ambos cambios cruzados:

\[
(u \cdot v)' = u' v + u v', \qquad \left(\frac{u}{v}\right)' = \frac{u' v - u v'}{v^2}
\]

#### Cómo funciona

```mermaid
flowchart LR
  Expr["Expresión f(x)"] -->|"c·u + d·v"| Lin["Linealidad: c·u' + d·v'"]
  Expr -->|"x^n (cualquier n real)"| Pow["Potencia: n · x^(n-1)"]
  Expr -->|"u(x) · v(x)"| Prod["Producto: u'·v + u·v'"]
  Expr -->|"u(x) / v(x)"| Quot["Cociente: (u'·v - u·v') / v^2"]
```

1. **Linealidad siempre:** Constantes multiplicativas salen fuera y la derivada de una suma es la suma de derivadas; la derivada de una constante aislada vale `0`.
2. **Regla de la potencia universal:** Sirve igual para exponentes negativos (\(x^{-2} \to -2x^{-3}\)) y fraccionarios (\(\sqrt{x} = x^{1/2} \to \frac{1}{2}x^{-1/2}\)).
3. **Orden estricto en el cociente:** En el numerador va **`u'v - uv'`** (primero deriva el de arriba, menos el de arriba por la derivada del de abajo); invertir la resta cambia el signo de toda la derivada.

#### Glosario del tema
- **Regla del producto:** Fórmula \((uv)' = u'v + uv'\) para derivar la multiplicación de dos funciones derivables.
- **Regla del cociente:** Fórmula \(\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}\) para derivar la división de dos funciones con \(v(x) \neq 0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m2` · Archivo/entorno terminal en `~/labs/calculo/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/calculo/m2` · Ejecución: `python3 - << 'EOF'`.

Verifica en SymPy dos derivadas de producto y cociente resueltas manualmente comparando tu expresión manual contra `sp.factor(sp.diff(...))`:

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x')

# 1. Producto: (x**2 + 1) * (3*x - 2) -> u'v + uv' = 2x(3x-2) + (x^2+1)(3)
prod_expr = (x**2 + 1) * (3*x - 2)
mi_prod = 2*x*(3*x - 2) + (x**2 + 1)*3
print("Producto coincide:", sp.simplify(mi_prod - sp.diff(prod_expr, x)) == 0)

# 2. Cociente: (x + 1) / (x**2 + 4) -> (1*(x^2+4) - (x+1)*(2x)) / (x^2+4)^2
coc_expr = (x + 1) / (x**2 + 4)
mi_coc = (1*(x**2 + 4) - (x + 1)*(2*x)) / (x**2 + 4)**2
print("Cociente coincide:", sp.simplify(mi_coc - sp.diff(coc_expr, x)) == 0)
print("Forma simplificada:", sp.factor(sp.diff(coc_expr, x)))
EOF
```

> **Salida esperada:** Imprime `Producto coincide: True`, `Cociente coincide: True` y muestra la forma simplificada `-(x**2 + 2*x - 4)/(x**2 + 4)**2`.

> **Trampa común:** Usar la regla del cociente para cosas simples como \(\frac{x^3}{5}\): dividir entre una constante es simplemente \(\frac{1}{5} x^3\), cuya derivada inmediata es \(\frac{3}{5} x^2\) sin perder tiempo con cocientes!

> **Si algo falla:**
> - **`sp.simplify(...)` no da exactamente `0` por error en tu fórmula manual:** Evalúa tanto `mi_coc` como `sp.diff(...)` en `x = 2` con `.subs(x, 2)` y revisa por partes tus derivadas \(u'\) y \(v'\) separadamente.

> **Dudas frecuentes:**
> - *¿Puedo evitar la regla del cociente reescribiendo \(\frac{u}{v} = u \cdot v^{-1}\)?* Sí, combinando regla del producto y de la cadena (que veremos en el Módulo 3) obtienes exactamente la misma expresión.

#### Ejercicio verificable 2
Calcula a mano usando la regla del producto la derivada de \(f(x) = x^2 \cdot (x + 5)\) y exprésala como polinomio simplificado.

**Respuesta esperada:** 3x^2 + 10x|3*x**2 + 10*x
</details>

### Tema 3: Derivadas de funciones exponenciales, logarítmicas y trigonométricas en SymPy · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué el número **`e` (\(\approx 2.71828\))** es la base natural del cálculo: \(\frac{d}{dx}(e^x) = e^x\);
- derivar logaritmos naturales (\(\ln x \to \frac{1}{x}\)) y bases arbitrarias (\(a^x \to a^x \ln a\));
- memorizar con intuición geométrica las derivadas trigonométricas básicas (\(\sin x\), \(\cos x\), \(\tan x\)).

> **Antes de seguir:** En informática, física y aprendizaje automático casi todo modelo de crecimiento, probabilidad (log-verosimilitud, entropía cruzada) y activación (sigmoide, softmax) vive construido sobre \(e^x\) y \(\ln(x)\).

> **Problema real:** Entrenas un clasificador logístico usando entropía cruzada \(L = -\ln(p)\) o función sigmoide \(\sigma(x) = \frac{1}{1 + e^{-x}}\) y necesitas la derivada analítica exacta para calcular gradientes rápidos sin explosión numérica.

> **Modelo mental:** La función exponencial \(e^x\) es el «camaleón perfecto» del cálculo: en cualquier punto \(x\), **su pendiente vale exactamente lo mismo que su altura** (\(e^x\)). Su función inversa, el logaritmo natural \(\ln(x)\), tiene derivada \(\frac{1}{x}\): a medida que \(x\) se hace enorme, crecer un poco en \(\ln(x)\) avanza cada vez más lento. Y en el círculo unitario (radianes), la tasa de cambio vertical del ángulo (\(\sin x\)) es la coordenada horizontal (\(\cos x\)), mientras que al girar la coordenada horizontal (\(\cos x\)) disminuye al inicio (`-sin x`).

#### Cómo funciona

```mermaid
flowchart LR
  Exp["d/dx (e^x) = e^x"] --> Inv["Inversa: d/dx (ln x) = 1/x (x > 0)"]
  Trig["Ciclo trigonométrico: sin(x) -> cos(x) -> -sin(x) -> -cos(x) -> sin(x)"]
```

1. **Exponenciales y logaritmos:** \(\frac{d}{dx}(e^x) = e^x\); para otra base positiva \(a^x\), aparece el factor \(\ln(a)\): \(\frac{d}{dx}(2^x) = 2^x \ln 2\). Para \(\ln(x)\) (\(x > 0\)), su derivada es \(\frac{1}{x}\).
2. **Trigonométricas en radianes:** \(\frac{d}{dx}(\sin x) = \cos x\), \(\frac{d}{dx}(\cos x) = -\sin x\) y \(\frac{d}{dx}(\tan x) = \sec^2 x = \frac{1}{\cos^2 x}\).
3. **Regla nemotécnica de signo:** Todas las funciones trigonométricas que empiezan por **«co-»** (`cos`, `cot`, `csc`) llevan **signo negativo** en su derivada.

#### Glosario del tema
- **Exponencial natural (\(e^x\)):** Única familia de funciones no nulas proporcionales a su propia derivada, base del crecimiento continuo.
- **Logaritmo natural (\(\ln x\)):** Función inversa de \(e^x\) cuya derivada vale \(\frac{1}{x}\) para \(x > 0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Laboratorio interactivo de cálculo y optimización** · Carpeta `~/labs/calculo/m2` · Archivo/entorno terminal en `~/labs/calculo/m2` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/calculo/m2` · Ejecución: `python3 - << 'EOF'`.

Comprueba en SymPy las derivadas de \(e^x\), \(2^x\), \(\ln(x)\), \(\sin(x)\), \(\cos(x)\) y \(\tan(x)\) junto a la derivada de la función sigmoide \(\frac{1}{1+e^{-x}}\):

```bash
python3 - << 'EOF'
import sympy as sp

x = sp.Symbol('x')
funciones = [sp.exp(x), 2**x, sp.log(x), sp.sin(x), sp.cos(x), sp.tan(x)]
for fn in funciones:
    print(f"d/dx({str(fn):6}) = {sp.diff(fn, x)}")

sigmoide = 1 / (1 + sp.exp(-x))
deriv_sig = sp.simplify(sp.diff(sigmoide, x))
# Identidad famosa en ML: sigma'(x) = sigma(x) * (1 - sigma(x))
print("¿Sigmoide'(x) == sig*(1-sig)?:", sp.simplify(deriv_sig - sigmoide * (1 - sigmoide)) == 0)
EOF
```

> **Salida esperada:** Imprime cada derivada exacta (recuerda que `sp.log` en SymPy es logaritmo natural \(\ln\)) y confirma la célebre identidad de redes neuronales `¿Sigmoide'(x) == sig*(1-sig)?: True`.

> **Trampa común:** En Python/SymPy escribir `sp.log(x)` creyendo que es base 10: tanto en SymPy (`sp.log`) como en NumPy (`np.log`) y C/JS (`Math.log`), **`log` siempre significa logaritmo natural \(\ln\)** (para base 10 usa `np.log10` o `sp.log(x, 10)`).

> **Si algo falla:**
> - **La derivada de \(\sin(x)\) da otro factor raro cuando metes grados:** Convierte primero a radianes (`x * pi / 180`); toda fórmula limpia de cálculo exige radianes.

> **Dudas frecuentes:**
> - *¿Cuánto vale la derivada de \(\ln(5x)\)?* Por propiedades de logaritmos \(\ln(5x) = \ln 5 + \ln x\), así que su derivada es \(0 + \frac{1}{x} = \frac{1}{x}\) (también lo confirmarás con la regla de la cadena).

#### Ejercicio verificable 3
Si derivas cuatro veces seguidas la función \(f(x) = \sin(x)\), ¿qué función obtienes como cuarta derivada \(f^{(4)}(x)\)?

**Respuesta esperada:** sin(x)|sen(x)
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra el Módulo 2 comprobando a mano y en SymPy:
1. Halla la derivada de \(f(x) = x^2 + 3x\) desde la definición formal \(\lim_{h \to 0} \frac{f(x+h)-f(x)}{h}\).
2. Deriva \(g(x) = \frac{e^x}{x^2 + 1}\) aplicando la regla del cociente y confirma con `sp.simplify`.
3. Calcula la ecuación de la recta tangente a \(h(x) = \ln(x)\) en \(x = 1\).

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Script verificador de cociente incremental, reglas básicas y derivadas elementales* en `~/labs/calculo/m2`. En el [Módulo 3: Cadena, implícita y Taylor](/curso/calculo/3) tomarás exactamente esta base para construir **Regla de la cadena, diferenciación implícita y aproximación lineal**.
