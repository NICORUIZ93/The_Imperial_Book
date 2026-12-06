# Módulo 3: La Derivada: velocidad instantánea, pendiente tangente y reglas básicas

> **De dónde venimos:** En el [Módulo 2: Límites y Continuidad](/curso/calculo/2) dejaste listo en `~/labs/calculo/aurora-calc`: *Evaluador numérico de límites bilaterales e indeterminaciones en src/07_limites.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **La Derivada: velocidad instantánea, pendiente tangente y reglas básicas**.

## Aprende construyendo

### Tema 1: Qué es la derivada f'(x): el velocímetro instantáneo y la recta tangente · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- interpretar el signo de \(f'(x)\): positivo = crece, negativo = decrece, cero = punto plano (candidato a máximo/mínimo): Lectura visual instantánea
- aproximar derivadas con diferencia centrada \(\frac{f(x+h) - f(x-h)}{2h}\) (mucho más precisa que la adelantada): Estándar de cálculo numérico
- comparar derivada numérica vs exacta de \(x^3\) y \(\sin(x)\) en `src/09_derivada.mjs`: Comprobarás 10 decimales de acuerdo

> **Antes de empezar:** En el Módulo 0 acercamos dos puntos de \(f(t) = t^2\) hasta que la tasa promedio se pegó a `4`. Esa tasa instantánea es exactamente la **derivada**.

> **Problema real:** Derivar mecánicamente fórmulas sin saber qué significa el número que obtuviste.

> **Modelo mental:** La derivada \(f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}\) tiene dos lecturas idénticas: **1) Física:** la velocidad instantánea de cambio en ese instante; **2) Geométrica:** la pendiente de la recta tangente que roza la curva en `x`. Si \(f'(x) > 0\), la función sube; si \(f'(x) < 0\), baja; si \(f'(x) = 0\), está plana.

#### Cómo funciona

```mermaid
flowchart LR
  F["Función f(x) (posición)"] -->|"Derivar f'(x)"| V["Velocidad / Pendiente tangente"] -->|"Derivar f''(x)"| A["Aceleración / Concavidad"]
```

1. **Interpretar el signo de \(f'(x)\): positivo = crece, negativo = decrece, cero = punto plano (candidato a máximo/mínimo):** Lectura visual instantánea.
2. **Aproximar derivadas con diferencia centrada \(\frac{f(x+h) - f(x-h)}{2h}\) (mucho más precisa que la adelantada):** Estándar de cálculo numérico.
3. **Comparar derivada numérica vs exacta de \(x^3\) y \(\sin(x)\) en `src/09_derivada.mjs`:** Comprobarás 10 decimales de acuerdo.

#### Glosario del tema
- **Derivada \(f'(x)\):** Tasa de cambio instantánea de \(f\) respecto a \(x\), igual a la pendiente de la recta tangente en ese punto.
- **Segunda derivada \(f''(x)\):** Derivada de la derivada: mide la aceleración o curvatura (concavidad) de la gráfica.


[Laboratorio visual interactivo: De la recta secante a la tangente (Derivada en vivo)](/visuals/temas/calculo/derivada-integral-gradiente.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/09_derivada.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/08_biseccion.mjs` · Comando para probarlo: `node src/09_derivada.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/09_derivada.mjs`:

```js
export const derivarNum = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const f1 = (x) => x ** 3; // exacta: 3x^2
console.log('d/dx(x^3) en x=2 -> num:', derivarNum(f1, 2).toFixed(6), '| exacta:', 3 * 2 * 2);
console.log('d/dx(sin x) en x=0 -> num:', derivarNum(Math.sin, 0).toFixed(6), '| exacta cos(0):', Math.cos(0));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/09_derivada.mjs
```

La diferencia centrada coincide hasta el sexto decimal con la regla exacta `3x² = 12` y `cos(0) = 1`.

> **Salida esperada:**
> ```text
> d/dx(x^3) en x=2 -> num: 12.000000 | exacta: 12
> d/dx(sin x) en x=0 -> num: 1.000000 | exacta cos(0): 1
> ```

> **Trampa común:** Elegir `h` demasiado diminuto (`1e-16`) en punto flotante: provoca error de cancelación catastrófica por precisión IEEE-754; para diferencia centrada `h = 1e-5` es el punto óptimo.

> **Si algo falla:**
> - **En Deep Learning:** Las redes neuronales usan **Diferenciación Automática (Autograd)** (como PyTorch), que calcula derivadas exactas sin error de `h`.

> **Dudas frecuentes:**
> - *¿Por qué la diferencia centrada es mejor que `(f(x+h)-f(x))/h`?* Porque su error disminuye proporcionalmente a \(h^2\) en vez de \(h\), dando miles de veces más precisión con el mismo paso.

#### Ejercicio verificable 1
Geométricamente, ¿qué significa que \(f'(x_0) = 0\) en una curva suave?

**Respuesta esperada:** Que la recta tangente en x₀ es completamente horizontal (pendiente cero), lo cual marca un candidato a máximo local, mínimo local o punto de inflexión

</details>

### Tema 2: Reglas esenciales de derivación: Potencia, Constante, Suma, Producto y Cociente · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- derivar polinomios al instante con la regla de la potencia: Ej. \((4x^3 - 2x + 7)' = 12x^2 - 2\)
- aplicar correctamente la regla del producto \(f'g + fg'\): Nunca multipliques derivadas sueltas
- verificar la regla del producto en `src/10_reglas_derivacion.mjs`: Confirmación numérica exacta

> **Antes de empezar:** No tienes que calcular el límite desde cero cada vez: unas pocas reglas algebraicas te permiten derivar cualquier expresión en segundos.

> **Problema real:** Creer equivocadamente que la derivada de un producto \(f \cdot g\) es \(f' \cdot g'\) (uno de los errores más frecuentes).

> **Modelo mental:** Las 5 reglas de oro: 1) **Constante:** \((c)' = 0\); 2) **Potencia:** \((x^n)' = n x^{n-1}\); 3) **Linealidad:** \((af + bg)' = af' + bg'\); 4) **Producto:** \((fg)' = f'g + fg'\); 5) **Cociente:** \((f/g)' = (f'g - fg')/g^2\).

#### Cómo funciona

```mermaid
flowchart LR
  R["Reglas"] --> P["(xⁿ)' = n·xⁿ⁻¹"] & Pr["(f·g)' = f'g + fg'"] & E["(eˣ)' = eˣ · (ln x)' = 1/x"]
```

1. **Derivar polinomios al instante con la regla de la potencia:** Ej. \((4x^3 - 2x + 7)' = 12x^2 - 2\).
2. **Aplicar correctamente la regla del producto \(f'g + fg'\):** Nunca multipliques derivadas sueltas.
3. **Verificar la regla del producto en `src/10_reglas_derivacion.mjs`:** Confirmación numérica exacta.

#### Glosario del tema
- **Regla de la potencia:** Fórmula \(\frac{d}{dx}(x^n) = n x^{n-1}\), válida para cualquier exponente real \(n\) (incluyendo raíces como \(x^{1/2}\) y fracciones \(x^{-1}\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/10_reglas_derivacion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/09_derivada.mjs` · Comando para probarlo: `node src/10_reglas_derivacion.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/10_reglas_derivacion.mjs`:

```js
import { derivarNum } from './09_derivada.mjs';
const f = (x) => x * x;
const g = (x) => Math.exp(x);
const prod = (x) => f(x) * g(x);
const exactaProd = (x) => (2 * x) * Math.exp(x) + (x * x) * Math.exp(x);
console.log('Producto en x=1 -> num:', derivarNum(prod, 1).toFixed(6), '| regla f'g+fg':', exactaProd(1).toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/10_reglas_derivacion.mjs
```

La regla `f'g + fg'` clava exactamente el valor numérico `3e ≈ 8.154845`.

> **Salida esperada:**
> ```text
> Producto en x=1 -> num: 8.154845 | regla f'g+fg': 8.154845
> ```

> **Trampa común:** Escribir \((x^2 \cdot e^x)' = 2x \cdot e^x\) olvidando el segundo término \(+ x^2 e^x\).

> **Si algo falla:**
> - **Truco para raíces y fracciones:** Reescribe \(\sqrt{x}\) como \(x^{1/2}\) y \(\frac{1}{x^2}\) como \(x^{-2}\) para usar la misma regla de potencia sin memorizar fórmulas extra.

> **Dudas frecuentes:**
> - *¿Por qué es tan famosa la derivada de \(e^x\)?* Porque \((e^x)' = e^x\): es la única familia de funciones igual a su propia velocidad de cambio.

#### Ejercicio verificable 2
¿Cuál es la derivada correcta del producto de dos funciones \(f(x) \cdot g(x)\)?

**Respuesta esperada:** f'(x)·g(x) + f(x)·g'(x)

</details>

### Tema 3: La Regla de la Cadena (Chain Rule): el motor matemático de Backpropagation en IA · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- identificar siempre «función externa» \(g(u)\) y «función interna» \(u = f(x)\): Derivas afuera evaluado en lo de adentro, y multiplicas por la derivada de lo de adentro
- verificar la regla de la cadena en `src/11_regla_cadena.mjs`: Confirmación directa contra derivada numérica
- entender que **backpropagation** en redes neuronales es literalmente la regla de la cadena aplicada capa por capa hacia atrás: Conexión directa con IA moderna

> **Antes de empezar:** ¿Cómo derivas una función dentro de otra, como \(h(x) = \sin(x^2)\) o las capas de una red neuronal \(L(w) = \text{error}(\text{capa}_2(\text{capa}_1(x)))\)?

> **Problema real:** Olvidar multiplicar por la derivada de «lo de adentro» (`sin(x²)' != cos(x²)`, falta el `· 2x`!).

> **Modelo mental:** La **Regla de la Cadena** funciona como engranajes encadenados: si `y` cambia `3×` más rápido que `u`, y `u` cambia `2×` más rápido que `x`, entonces `y` cambia `3 × 2 = 6×` más rápido que `x`: \(\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}\).

#### Cómo funciona

```mermaid
flowchart LR
  X["x"] -->|"du/dx = 2x"| U["u = x²"] -->|"dy/du = cos(u)"| Y["y = sin(u)"]
  X -.->|"dy/dx = cos(x²) · 2x"| Y
```

1. **Identificar siempre «función externa» \(g(u)\) y «función interna» \(u = f(x)\):** Derivas afuera evaluado en lo de adentro, y multiplicas por la derivada de lo de adentro.
2. **Verificar la Regla de la Cadena en `src/11_regla_cadena.mjs`:** Confirmación directa contra derivada numérica.
3. **Entender que **Backpropagation** en redes neuronales es literalmente la Regla de la Cadena aplicada capa por capa hacia atrás:** Conexión directa con IA moderna.

#### Glosario del tema
- **Regla de la Cadena:** Fórmula para derivar funciones compuestas: \(\frac{d}{dx}[g(f(x))] = g'(f(x)) \cdot f'(x)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/11_regla_cadena.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/10_reglas_derivacion.mjs` · Comando para probarlo: `node src/11_regla_cadena.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/11_regla_cadena.mjs`:

```js
import { derivarNum } from './09_derivada.mjs';
const h = (x) => Math.sin(x * x);
const hPrimaExacta = (x) => Math.cos(x * x) * (2 * x);
console.log('x=1.5 -> num:', derivarNum(h, 1.5).toFixed(6), '| cadena:', hPrimaExacta(1.5).toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/11_regla_cadena.mjs
```

El producto `cos(x²) · 2x` reproduce exactamente la derivada real de la función compuesta.

> **Salida esperada:**
> ```text
> x=1.5 -> num: -1.884528 | cadena: -1.884528
> ```

> **Trampa común:** Derivar \(e^{3x}\) como \(e^{3x}\) olvidando multiplicar por la derivada del exponente `3` (respuesta correcta: \(3e^{3x}\)).

> **Si algo falla:**
> - **Truco nemotécnico:** «Pela la cebolla de afuera hacia adentro, multiplicando en cada capa».

> **Dudas frecuentes:**
> - *¿Qué es la Regla de L’Hôpital?* Si un límite da `0/0` o `∞/∞`, puedes derivar numerador y denominador por separado: \(\lim \frac{f(x)}{g(x)} = \lim \frac{f'(x)}{g'(x)}\).

#### Ejercicio verificable 3
¿Por qué la Regla de la Cadena es fundamental en el entrenamiento de redes neuronales (Deep Learning)?

**Respuesta esperada:** Porque una red neuronal es una composición de múltiples capas y el algoritmo Backpropagation aplica la Regla de la Cadena para calcular cuánto influye cada peso en el error final

</details>

> **Hacia dónde vamos:** Ya tienes listo *Calculadora de derivada numérica (diferencia centrada) comparada con derivadas exactas en src/09_derivada.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 4: Optimización Aplicada](/curso/calculo/4) continuaremos sobre estos mismos archivos para avanzar a **Optimización con derivadas: Máximos, Mínimos, Convexidad y Newton-Raphson**.
