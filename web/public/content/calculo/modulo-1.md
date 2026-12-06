# Módulo 1: Familia de funciones esenciales: lineales, cuadráticas, exponenciales y logaritmos

> **De dónde venimos:** En el [Módulo 0: Funciones desde cero](/curso/calculo/0) dejaste listo en `~/labs/calculo/aurora-calc`: *Carpeta viva ~/labs/calculo/aurora-calc con evaluador verificable de funciones*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Familia de funciones esenciales: lineales, cuadráticas, exponenciales y logaritmos**.

## Aprende construyendo

### Tema 1: Lineales vs Cuadráticas vs Polinomios: entender forma, vértice y raíces · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reconocer pendiente `m` e intercepto `b` en \(y = mx + b\): Base de la regresión lineal
- encontrar el vértice de una parábola para saber dónde alcanza su mínimo o máximo: Primer contacto con optimización
- comparar crecimiento real en `src/04_familias_funciones.mjs`: Verás la brecha explosiva entre funciones

> **Antes de empezar:** Una **lineal** (\(mx + b\)) crece siempre igual; una **cuadrática** (\(ax^2 + bx + c\)) dibuja una parábola con un punto más alto o más bajo (**vértice**) y cruces con el eje X (**raíces**).

> **Problema real:** No reconocer cuándo un costo o tiempo de ejecución es lineal \(O(n)\) vs cuadrático \(O(n^2)\) lleva a elegir algoritmos que se congelan al crecer los datos.

> **En palabras sencillas:** Si duplicas los datos (`n -> 2n`): una función lineal tarda el **doble** (`2×`), mientras una cuadrática tarda **4 veces más** (`4×`). El vértice de \(ax^2 + bx + c\) siempre está en \(x = -b/(2a)\).

#### Cómo funciona

```mermaid
flowchart LR
  Lin["Lineal: 2x (crecimiento constante)"] --- Cuad["Cuadrática: x² (acelera y tiene vértice)"]
```

1. **Reconocer pendiente `m` e intercepto `b` en \(y = mx + b\):** Base de la regresión lineal.
2. **Encontrar el vértice de una parábola para saber dónde alcanza su mínimo o máximo:** Primer contacto con optimización.
3. **Comparar crecimiento real en `src/04_familias_funciones.mjs`:** Verás la brecha explosiva entre funciones.

#### Glosario del tema
- **Vértice:** Punto más bajo (si \(a > 0\)) o más alto (si \(a < 0\)) de una parábola cuadrática.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/04_familias_funciones.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/03_tasa_cambio.mjs` · Comando para probarlo: `node src/04_familias_funciones.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/04_familias_funciones.mjs`:

```js
for (const n of [10, 100, 1000]) {
  console.log(`n=${n} | log2=${Math.log2(n).toFixed(1)} | lineal=${n} | cuadratica=${n * n}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/04_familias_funciones.mjs
```

Con `n = 1000`, `log2(n)` es apenas `10`, lineal es `1 000` y cuadrática explota a `1 000 000`!

> **Salida esperada:**
> ```text
> n=10 | log2=3.3 | lineal=10 | cuadratica=100
> n=100 | log2=6.6 | lineal=100 | cuadratica=10000
> n=1000 | log2=10.0 | lineal=1000 | cuadratica=1000000
> ```

> **Trampa común:** Confundir \(2^x\) (exponencial, donde la variable está arriba) con \(x^2\) (cuadrática, donde la variable es la base).

> **Si algo falla:**
> - **En ingeniería de software:** Esta tabla explica exactamente por qué la búsqueda binaria (\(O(\log n)\)) es millones de veces más rápida que un doble bucle (\(O(n^2)\)).

> **Dudas frecuentes:**
> - *¿Cómo sé si una parábola abre hacia arriba o hacia abajo?* Mira el signo de \(a\) en \(ax^2\): si \(a > 0\) sonríe (tiene mínimo); si \(a < 0\) está triste (tiene máximo).

#### Ejercicio verificable 1
Si duplicas el tamaño de entrada \(n\) en un proceso con costo cuadrático \(f(n) = n^2\), ¿por cuánto se multiplica el costo?

**Respuesta esperada:** Se multiplica por 4 (2² = 4)

</details>

### Tema 2: Exponenciales (e^x) y Logaritmos (ln(x)): interés compuesto, decaimiento e IA · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular el número \(e\) como límite de \((1 + 1/n)^n\) cuando \(n\) crece: Entenderás de dónde sale `2.71828...` de verdad
- usar propiedades de logaritmos para despejar exponentes y trabajar en escalas logarítmicas: Vital en Machine Learning (entropía cruzada / *log-loss*)
- probar la aproximación de \(e\) y la inversión \(\ln(e^x) = x\) en `src/05_exp_log.mjs`: Verificación numérica directa

> **Antes de empezar:** Un logaritmo no es un monstruo misterioso: simplemente responde **«¿a qué exponente elevo la base para obtener este número?»** (\(\log_2(8) = 3\) porque \(2^3 = 8\)).

> **Problema real:** Muchos estudiantes memorizan propiedades de logaritmos sin entender que \(\ln(x)\) es simplemente la función inversa de \(e^x\).

> **En palabras sencillas:** El número **\(e \approx 2.71828\)** aparece en toda la naturaleza y finanzas cuando algo crece de forma continua proporcional a su tamaño actual (interés compuesto continuo, bacterias, radiación). Y \(\ln(x)\) convierte multiplicaciones enormes en sumas manejables: \(\ln(a \cdot b) = \ln a + \ln b\).

#### Cómo funciona

```mermaid
flowchart LR
  Exp["eˣ (crece explosivo)"] <-->|"Son inversas exactas"| Log["ln(x) (comprime escalas gigantes)"]
```

1. **Calcular el número \(e\) como límite de \((1 + 1/n)^n\) cuando \(n\) crece:** Entenderás de dónde sale `2.71828...` de verdad.
2. **Usar propiedades de logaritmos para despejar exponentes y trabajar en escalas logarítmicas:** Vital en Machine Learning (entropía cruzada / *log-loss*).
3. **Probar la aproximación de \(e\) y la inversión \(\ln(e^x) = x\) en `src/05_exp_log.mjs`:** Verificación numérica directa.

#### Glosario del tema
- **Número de Euler \(e\):** Constante matemática \(\approx 2.71828\) que surge del crecimiento continuo al 100 % y tiene la propiedad única de que la derivada de \(e^x\) es ella misma.
- **Logaritmo natural \(\ln(x)\):** Logaritmo en base \(e\); responde a qué potencia hay que elevar \(e\) para obtener \(x\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/05_exp_log.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/04_familias_funciones.mjs` · Comando para probarlo: `node src/05_exp_log.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/05_exp_log.mjs`:

```js
const aproxE = (n) => (1 + 1 / n) ** n;
console.log('n=100:', aproxE(100).toFixed(5), '| n=100000:', aproxE(100000).toFixed(5), '| Math.E:', Math.E.toFixed(5));
console.log('ln(e^3.5):', Math.log(Math.exp(3.5)));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/05_exp_log.mjs
```

Al aumentar el número de capitalizaciones por año de 100 a 100 000, `(1 + 1/n)^n` converge suavemente al famoso `2.71828`.

> **Salida esperada:**
> ```text
> n=100: 2.70481 | n=100000: 2.71827 | Math.E: 2.71828
> ln(e^3.5): 3.5
> ```

> **Trampa común:** Intentar calcular \(\ln(0)\) o \(\ln(-5)\): el logaritmo real solo existe para números estrictamente positivos (\(x > 0\)).

> **Si algo falla:**
> - **Dato IA:** La función sigmoide \(\sigma(z) = \frac{1}{1 + e^{-z}}\) usa \(e^x\) para aplastar cualquier número real en una probabilidad entre `0` y `1`.

> **Dudas frecuentes:**
> - *¿Por qué en ML sumamos log-probabilidades en vez de multiplicar probabilidades?* Multiplicar 1000 probabilidades pequeñas (`0.1^1000`) produce *underflow* (`0.0`) en la computadora; sumar sus logaritmos mantiene precisión perfecta.

#### Ejercicio verificable 2
¿Qué significa matemáticamente que \(\log_2(32) = 5\)?

**Respuesta esperada:** Que la base 2 elevada al exponente 5 da como resultado 32 (2⁵ = 32)

</details>

### Tema 3: Funciones trigonométricas (seno y coseno) en radianes: ondas, ciclos y rotaciones · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- trabajar siempre en **radianes** en cálculo y programación (\(\text{rad} = \text{grados} \cdot \pi / 180\)): Todas las derivadas trigonométricas simples requieren radianes
- comprobar \(\sin^2(\theta) + \cos^2(\theta) = 1\) numéricamente: Identidad pitagórica fundamental
- explorar valores clave (`0`, `π/2`, `π`) en `src/06_trigonometria.mjs`: Confirmación directa

> **Antes de empezar:** El seno y el coseno no son solo para triángulos del colegio: describen cualquier movimiento circular, señal de audio, onda Wi-Fi, péndulo o rotación 3D en videojuegos.

> **Problema real:** Un programa mezcla grados (`90`) en una función `Math.sin` que espera **radianes** (`Math.PI / 2`) y obtiene resultados erróneos.

> **En palabras sencillas:** En un círculo de radio `1`, para cualquier ángulo \(\theta\) (en **radianes**, donde una vuelta completa \(360^\circ = 2\pi\)), **`cos(θ)` es la coordenada horizontal `x`** y **`sin(θ)` es la altura vertical `y`**. Por Pitágoras siempre se cumple \(\sin^2(\theta) + \cos^2(\theta) = 1\).

#### Cómo funciona

```mermaid
flowchart LR
  Ang["Ángulo θ (radianes)"] --> Circ["Círculo unitario"] --> XY["x = cos(θ), y = sin(θ)"]
```

1. **Trabajar siempre en **radianes** en Cálculo y programación (\(\text{rad} = \text{grados} \cdot \pi / 180\)):** Todas las derivadas trigonométricas simples requieren radianes.
2. **Comprobar \(\sin^2(\theta) + \cos^2(\theta) = 1\) numéricamente:** Identidad pitagórica fundamental.
3. **Explorar valores clave (`0`, `π/2`, `π`) en `src/06_trigonometria.mjs`:** Confirmación directa.

#### Glosario del tema
- **Radián:** Unidad natural de ángulo en Cálculo donde un círculo completo mide \(2\pi\) radianes (\(180^\circ = \pi\) rad).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/06_trigonometria.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/05_exp_log.mjs` · Comando para probarlo: `node src/06_trigonometria.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/06_trigonometria.mjs`:

```js
const aRad = (deg) => (deg * Math.PI) / 180;
for (const deg of [0, 30, 90, 180]) {
  const r = aRad(deg);
  const s = Math.sin(r), c = Math.cos(r);
  console.log(`${deg}° -> sin=${s.toFixed(3)}, cos=${c.toFixed(3)}, sin²+cos²=${(s*s + c*c).toFixed(3)}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/06_trigonometria.mjs
```

Para todos los ángulos, `sin² + cos²` resulta siempre exactamente `1.000`.

> **Salida esperada:**
> ```text
> 0° -> sin=0.000, cos=1.000, sin²+cos²=1.000
> 30° -> sin=0.500, cos=0.866, sin²+cos²=1.000
> ...
> ```

> **Trampa común:** Pasar `90` directo a `Math.sin(90)` esperando `1`: en radianes `Math.sin(90)` es `0.8939...`!

> **Si algo falla:**
> - **Conexión con Control e Ingeniería:** Las Series de Fourier descomponen cualquier señal compleja (música, sensores, control PID) en sumas de senos y cosenos.

> **Dudas frecuentes:**
> - *¿Por qué el Cálculo exige radianes?* Porque solo en radianes el límite fundamental \(\lim_{x \to 0} \frac{\sin x}{x} = 1\) (y por eso la derivada de \(\sin x\) es limpiamente \(\cos x\) sin factores extraños de \(\pi/180\)).

#### Ejercicio verificable 3
En el círculo unitario de radio 1, ¿qué coordenadas representan \(\cos(\theta)\) y \(\sin(\theta)\)?

**Respuesta esperada:** cos(θ) representa la coordenada horizontal x, y sin(θ) representa la coordenada vertical y

</details>

> **Hacia dónde vamos:** Ya tienes listo *Comparador ejecutable de tasas de crecimiento en src/04_familias_funciones.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 2: Límites y Continuidad](/curso/calculo/2) continuaremos sobre estos mismos archivos para avanzar a **Límites y Continuidad: acercarse infinitamente sin chocar**.
