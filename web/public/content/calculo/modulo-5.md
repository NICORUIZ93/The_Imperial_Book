# Módulo 5: La Integral definida: acumulación, área bajo la curva y Teorema Fundamental

> **De dónde venimos:** En el [Módulo 4: Optimización Aplicada](/curso/calculo/4) dejaste listo en `~/labs/calculo/aurora-calc`: *Optimizador de precios y método de Newton-Raphson ejecutable en src/12_optimizacion.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **La Integral definida: acumulación, área bajo la curva y Teorema Fundamental**.

## Aprende construyendo

### Tema 1: Qué es una integral explicado fácil: de velocidad a distancia acumulada · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- visualizar la integral definida \(\int_a^b f(x)\,dx\) como **área con signo** (positiva arriba del eje x, negativa abajo): Intuición geométrica limpia
- aproximar \(\int_0^1 x^2\,dx\) con la regla del trapecio en `src/15_integral.mjs`: Verás la convergencia exacta hacia `1/3 = 0.333333`
- relacionar integración con energía total (integral de potencia), ingresos acumulados y probabilidad (área bajo la campana): Aplicaciones reales en todas las ciencias

> **Antes de empezar:** Si la derivada te dice «qué tan rápido está entrando agua a un tanque en cada segundo», la **integral** responde lo contrario: **«¿cuánta agua total se acumuló en el tanque entre las 2:00 y las 4:00?»**.

> **Problema real:** Creer que integrar es solo «buscar antiderivadas raras en una tabla» sin entender qué mide físicamente.

> **Modelo mental:** Si la curva es irregular, partimos el intervalo \([a, b]\) en \(N\) rectángulos finitos de ancho \(\Delta x\) (**Suma de Riemann**) y sumamos sus áreas. Al hacer \(N \to \infty\), la suma se convierte en la integral exacta \(\int_a^b f(x)\,dx\).

#### Cómo funciona

```mermaid
flowchart LR
  Vel["Velocidad v(t) en cada instante"] -->|"Integrar ∫ v(t) dt"| Dist["Distancia total acumulada (Área bajo la curva)"]
```

1. **Visualizar la integral definida \(\int_a^b f(x)\,dx\) como **área con signo** (positiva arriba del eje X, negativa abajo):** Intuición geométrica limpia.
2. **Aproximar \(\int_0^1 x^2\,dx\) con la Regla del Trapecio en `src/15_integral.mjs`:** Verás la convergencia exacta hacia `1/3 = 0.333333`.
3. **Relacionar integración con energía total (integral de potencia), ingresos acumulados y probabilidad (área bajo la campana):** Aplicaciones reales en todas las ciencias.

#### Glosario del tema
- **Integral definida \(\int_a^b f(x)\,dx\):** Límite de la suma de infinitos rectángulos infinitesimales que mide la acumulación total (área con signo) de \(f(x)\) desde \(a\) hasta \(b\).
- **Suma de Riemann:** Aproximación de una integral definida sumando el área de \(N\) rectángulos de ancho \(\Delta x = (b-a)/N\).


[Laboratorio visual interactivo: Sumas de Riemann e Integral bajo la curva](/visuals/temas/calculo/derivada-integral-gradiente.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/15_integral.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/14_taylor.mjs` · Comando para probarlo: `node src/15_integral.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/15_integral.mjs`:

```js
export function integrarTrapecio(f, a, b, n = 1000) {
  const h = (b - a) / n;
  let suma = 0.5 * (f(a) + f(b));
  for (let i = 1; i < n; i++) suma += f(a + i * h);
  return suma * h;
}
console.log('∫_0^1 x² dx -> Trapecio:', integrarTrapecio((x) => x * x, 0, 1).toFixed(6), '| Exacta 1/3:', (1 / 3).toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/15_integral.mjs
```

Sumando 1 000 pequeños trapecios obtienes `0.333334`, casi idéntico al valor exacto `1/3`.

> **Salida esperada:**
> ```text
> ∫_0^1 x² dx -> Trapecio: 0.333334 | Exacta 1/3: 0.333333
> ```

> **Trampa común:** Olvidar que el área debajo del eje X resta: \(\int_0^{2\pi} \sin(x)\,dx = 0\) porque la loma positiva y la loma negativa se cancelan exactamente.

> **Si algo falla:**
> - **Nota:** Si quieres el área física total sin cancelaciones, integra el valor absoluto \(\int_a^b |f(x)|\,dx\).

> **Dudas frecuentes:**
> - *¿Cómo funciona la Regla de Simpson?* En vez de unir puntos con techos rectos (trapecios), los une con pequeñas parábolas, logrando precisión brutal con muy pocos pasos.

#### Ejercicio verificable 1
Físicamente, si conoces la función de velocidad \(v(t)\) de un vehículo, ¿qué representa la integral definida \(\int_0^{10} v(t)\,dt\)?

**Respuesta esperada:** El desplazamiento total acumulado del vehículo entre t = 0 y t = 10

</details>

### Tema 2: El Teorema Fundamental del Cálculo (TFC): el puente mágico entre derivar e integrar · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dominar las antiderivadas básicas: \(\int x^n dx = \frac{x^{n+1}}{n+1} + c\) (\(n \ne -1\)), \(\int \frac{1}{x} dx = \ln|x| + c\), \(\int e^x dx = e^x + c\): Cubre la mayoría de integrales prácticas
- recordar siempre la constante de integración `+ c` en integrales indefinidas: Porque la derivada de cualquier constante es 0
- verificar el tfc en `docs/teorema-fundamental.md`: Síntesis cristalina

> **Antes de empezar:** Durante siglos, calcular pendientes tangentes y calcular áreas bajo curvas parecían dos problemas completamente distintos. Newton y Leibniz descubrieron que son **operaciones inversas exactas**.

> **Problema real:** Intentar calcular a mano límites de sumas de Riemann para cada integral.

> **Modelo mental:** El **Teorema Fundamental del Cálculo** dice: si \(F'(x) = f(x)\) (\(F\) es una **antiderivada / primitiva**), entonces \(\int_a^b f(x)\,dx = F(b) - F(a)\). Para integrar \(x^2\) de `0` a `1`, solo necesitas saber que \((x^3/3)' = x^2\), y evalúas \(1^3/3 - 0^3/3 = 1/3\) en 2 segundos!

#### Cómo funciona

```mermaid
flowchart LR
  F["Primitiva F(x) = x³/3"] -->|"Derivar"| f["f(x) = x²"]
  f -->|"Integrar de a a b"| Res["F(b) - F(a)"]
```

1. **Dominar las antiderivadas básicas: \(\int x^n dx = \frac{x^{n+1}}{n+1} + C\) (\(n \ne -1\)), \(\int \frac{1}{x} dx = \ln|x| + C\), \(\int e^x dx = e^x + C\):** Cubre la mayoría de integrales prácticas.
2. **Recordar siempre la constante de integración `+ C` en integrales indefinidas:** Porque la derivada de cualquier constante es 0.
3. **Verificar el TFC en `docs/teorema-fundamental.md`:** Síntesis cristalina.

#### Glosario del tema
- **Teorema Fundamental del Cálculo:** Teorema central que establece que derivación e integración son procesos inversos y permite evaluar integrales definidas mediante \(F(b) - F(a)\).
- **Antiderivada (Primitiva):** Función \(F(x)\) cuya derivada devuelve exactamente la función original \(f(x)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/teorema-fundamental.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/15_integral.mjs` · Comando para probarlo: `test -f docs/teorema-fundamental.md && echo "TFC documentado"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/teorema-fundamental.md`:

```markdown
# Teorema Fundamental del Cálculo
1. $\frac{d}{dx} \int_a^x f(t)\,dt = f(x)$
2. $\int_a^b f(x)\,dx = F(b) - F(a)$ donde $F'(x) = f(x)$.
- Ejemplo: $\int_0^3 2x\,dx = [x^2]_0^3 = 9 - 0 = 9$.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/teorema-fundamental.md && echo "TFC documentado"
```

Comprendes el resultado más poderoso de toda la matemática aplicada moderna.

> **Salida esperada:**
> ```text
> TFC documentado
> ```

> **Trampa común:** Usar la regla de potencia en \(\int x^{-1}\,dx\) obteniendo \(x^0 / 0\): el caso \(n = -1\) (\(\frac{1}{x}\)) es el único caso especial y su integral es \(\ln|x| + C\).

> **Si algo falla:**
> - **Comprobación infalible:** Si dudas de una integral indefinida que calculaste, **deriva tu respuesta**: si regresa a la función original, es 100 % correcta.

> **Dudas frecuentes:**
> - *¿Todas las funciones continuas tienen una antiderivada elemental simple?* No: por ejemplo \(e^{-x^2}\) (la campana de Gauss!) no tiene primitiva elemental; por eso los métodos numéricos (Trapecio/Simpson/Monte Carlo) son tan importantes.

#### Ejercicio verificable 2
Según el Teorema Fundamental del Cálculo, si \(F'(x) = f(x)\), ¿cómo se calcula el valor exacto de \(\int_a^b f(x)\,dx\)?

**Respuesta esperada:** Restando la primitiva evaluada en los límites: F(b) - F(a)

</details>

### Tema 3: Técnicas clave de integración: Sustitución (u-sub), Por Partes e Integración Numérica (Simpson) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar sustitución \(u\) cuando ves una función interna junto a su derivada: Simplifica al instante
- usar la regla de simpson 1/3 para integrar la campana de gauss \(e^{-x^2}\) en `src/16_simpson.mjs`: Verás el poder de la integración numérica real
- ejecutar `node src/16_simpson.mjs`: Comprobación contra \(\sqrt{\pi}/2\)

> **Antes de empezar:** Cuando una integral no es inmediata, dos técnicas analíticas (inversas de la Cadena y del Producto) y un método numérico (Simpson) cubren casi todo.

> **Problema real:** Quedarse atascado ante integrales como \(\int 2x \cos(x^2)\,dx\) o \(\int x e^x\,dx\) sin reconocer qué técnica aplica.

> **Modelo mental:** **Sustitución (\(u\)-sub)** deshace la Regla de la Cadena (tomas \(u = x^2\), \(du = 2x\,dx\)). **Integración por partes** (\(\int u\,dv = uv - \int v\,du\)) deshace la Regla del Producto. Y cuando no hay fórmula cerrada (como la campana normal \(e^{-x^2}\)), **Simpson** te da 10 decimales al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Int["Integral difícil"] --> T1["¿Compuesta? -> Sustitución u"] & T2["¿Producto? -> Por partes"] & T3["¿Sin primitiva? -> Simpson numérico"]
```

1. **Aplicar Sustitución \(u\) cuando ves una función interna junto a su derivada:** Simplifica al instante.
2. **Usar la Regla de Simpson 1/3 para integrar la campana de Gauss \(e^{-x^2}\) en `src/16_simpson.mjs`:** Verás el poder de la integración numérica real.
3. **Ejecutar `node src/16_simpson.mjs`:** Comprobación contra \(\sqrt{\pi}/2\).

#### Glosario del tema
- **Regla de Simpson 1/3:** Método de integración numérica que aproxima cada pareja de subintervalos con arcos parabólicos logrando precisión de orden \(O(h^4)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/16_simpson.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/teorema-fundamental.md` · Comando para probarlo: `node src/16_simpson.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/16_simpson.mjs`:

```js
export function simpson(f, a, b, n = 100) {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  return (s * h) / 3;
}
// Integral gaussiana en [0, 5] aproxima sqrt(pi)/2 = 0.886227
console.log('Gaussiana [0,5] Simpson:', simpson((x) => Math.exp(-x * x), 0, 5).toFixed(6), '| sqrt(pi)/2:', (Math.sqrt(Math.PI) / 2).toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/16_simpson.mjs
```

Simpson calcula la famosa integral gaussiana (imposible de expresar con funciones elementales) con 6 decimales exactos en apenas 100 pasos.

> **Salida esperada:**
> ```text
> Gaussiana [0,5] Simpson: 0.886227 | sqrt(pi)/2: 0.886227
> ```

> **Trampa común:** Usar la Regla de Simpson 1/3 con un número **impar** de subintervalos `n`: exige siempre `n` **par**.

> **Si algo falla:**
> - **En Ciencia de Datos:** Toda la probabilidad continua (distribución normal, chi-cuadrado) es el área bajo una curva de densidad integrada numéricamente.

> **Dudas frecuentes:**
> - *¿Qué es la integración por Monte Carlo?* En 100 dimensiones los rectángulos/Simpson explotan exponencialmente; Monte Carlo muestrea puntos aleatorios y estima el volumen/integral incluso en dimensiones altísimas.

#### Ejercicio verificable 3
¿De qué regla de derivación proviene exactamente la técnica de *Integración por Partes* (\(\int u\,dv = uv - \int v\,du\))?

**Respuesta esperada:** De la Regla del Producto para derivadas: (u·v)' = u'v + uv'

</details>


> **Problema real de agilidad (Granville pág. 239 #59):** Calcula \(\int \left(\sqrt{5x} + \frac{5}{\sqrt{5x}}\right)\,dx\). Reescribe con potencias fraccionarias: \(\sqrt{5}\,x^{1/2} + \sqrt{5}\,x^{-1/2}\). Integrando término a término obtienes \(\frac{2\sqrt{5}}{3}x^{3/2} + 2\sqrt{5}\,x^{1/2} + C\).

> **Hacia dónde vamos:** Ya tienes listo *Integrador numérico (Trapecio y Simpson) comparado con primitiva exacta en src/15_integral.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 6: Multivariable y Gradiente](/curso/calculo/6) continuaremos sobre estos mismos archivos para avanzar a **Cálculo Multivariable: derivadas parciales, Gradiente y Descenso de Gradiente en IA**.
