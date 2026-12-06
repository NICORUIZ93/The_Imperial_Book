# Módulo 11: Series, Probabilidad Continua y Análisis de Fourier (visión Master)

> **De dónde venimos:** En el [Módulo 7: Ecuaciones Diferenciales](/curso/calculo/10) dejaste listo en `~/labs/calculo/aurora-calc`: *Simulador comparativo Euler vs RK4 sobre enfriamiento/crecimiento exponencial en src/18_edo_rk4.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Series, Probabilidad Continua y Análisis de Fourier (visión Master)**.

## Aprende construyendo

### Tema 1: Series infinitas y criterio práctico de convergencia (¿cuándo suma algo finito?) · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar la fórmula \(\frac{a}{1-r}\) en cálculos de valor presente, amortizaciones y análisis de algoritmos recursivos: Resultado exacto en 1 línea
- recordar que \(\lim a_n = 0\) es condición **necesaria pero no suficiente** para converger (ejemplo: la serie armónica \(\sum 1/n\) diverge): Trampa clásica de exámenes y entrevistas
- comprobar la convergencia geométrica en código: Verificación numérica directa

> **Antes de empezar:** ¿Cómo puede una suma de infinitos números positivos dar un resultado finito? Si caminas la mitad de un cuarto (`1/2`), luego la mitad de lo que falta (`1/4`), luego `1/8`... recorres infinitos pasos pero la suma total es exactamente **`1`**!

> **Problema real:** Sumar una serie armónica \(1 + 1/2 + 1/3 + 1/4 + \dots\) pensando que converge solo porque los términos tienden a cero (¡en realidad diverge a infinito!).

> **Modelo mental:** Una **serie geométrica** \(\sum_{n=0}^{\infty} a r^n\) converge a \(\frac{a}{1 - r}\) si y solo si **\(|r| < 1\)** (fundamental en finanzas: valor presente neto y perpetuidades, y en filtros digitales IIR).

#### Cómo funciona

```mermaid
flowchart LR
  Geom["Serie geométrica Σ a·rⁿ"] --> Chk{"¿|r| < 1?"}
  Chk -->|"Sí"| Conv["Converge exactamente a a / (1 - r)"]
  Chk -->|"No"| Div["Diverge"]
```

1. **Usar la fórmula \(\frac{a}{1-r}\) en cálculos de valor presente, amortizaciones y análisis de algoritmos recursivos:** Resultado exacto en 1 línea.
2. **Recordar que \(\lim a_n = 0\) es condición **necesaria pero NO suficiente** para converger (ejemplo: la serie armónica \(\sum 1/n\) diverge):** Trampa clásica de exámenes y entrevistas.
3. **Comprobar la convergencia geométrica en código:** Verificación numérica directa.

#### Glosario del tema
- **Serie geométrica:** Suma infinita donde cada término se obtiene multiplicando el anterior por una razón fija \(r\); converge a \(a/(1-r)\) cuando \(|r| < 1\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/series-convergencia.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/estabilidad-dinamica.md` · Comando para probarlo: `test -f docs/series-convergencia.md && echo "Guia series lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/series-convergencia.md`:

```markdown
# Convergencia práctica de series
- **Geométrica** ($|r| < 1$): $\sum_{n=0}^\infty a r^n = \frac{a}{1 - r}$.
- **Serie $p$** ($\sum 1/n^p$): converge si $p > 1$, diverge si $p \le 1$ (la armónica $p=1$ diverge!).
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/series-convergencia.md && echo "Guia series lista"
```

Dominas el criterio que separa procesos convergentes estables de sumas divergentes.

> **Salida esperada:**
> ```text
> Guia series lista
> ```

> **Trampa común:** Asumir que porque el término \(n\)-ésimo tiende a 0 la suma infinita será finita: siempre recuerda el contraejemplo \(\sum 1/n = \infty\).

> **Si algo falla:**
> - **Conexión con programación:** El costo total de redimensionar un arreglo dinámico (`ArrayList` / `Vec`) duplicando capacidad es una serie geométrica que suma \(2n\), demostrando costo amortizado \(O(1)\)!

> **Dudas frecuentes:**
> - *¿Por qué `1 + 1/2 + 1/4 + ... = 2` explica los arrays dinámicos?* Porque aunque las copias crecen, el trabajo acumulado de todas las copias previas juntas nunca supera al de la última copia.

#### Ejercicio verificable 1
¿Para qué valores de la razón \(r\) converge la serie geométrica \(\sum_{n=0}^{\infty} a r^n\), y cuál es su suma exacta?

**Respuesta esperada:** Converge cuando |r| < 1, y su suma exacta es a / (1 - r)

</details>

### Tema 2: Probabilidad continua (PDF y CDF) + Transformada de Fourier (DFT) con código real · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular la probabilidad \(p(-1 \le z \le 1) \approx 68.27\%\) de la campana normal integrando con simpson: Comprobarás la famosa regla empírica 68-95-99.7 por ti mismo
- detectar una frecuencia exacta (`3 hz`) oculta dentro de una señal usando una dft real en `src/19_fourier_prob.mjs`: Fourier en 10 líneas sin cajas negras
- ejecutar `node src/19_fourier_prob.mjs`: Dos pilares de ingeniería verificados en vivo

> **Antes de empezar:** Dos pilares de la ciencia de datos y el procesamiento de señales nacen directo de la integral: **probabilidad continua** y **análisis de frecuencias de Fourier**.

> **Problema real:** Creer que \(f(x)\) en una distribución normal es «la probabilidad de sacar exactamente \(x\)» (en variables continuas la probabilidad en un punto exacto es `0`; solo tienen probabilidad los **intervalos** \(\int_a^b f(x)\,dx\)).

> **Modelo mental:** La **PDF** es la curva de densidad (cuya integral total vale `1`); la **CDF** es su integral acumulada \(P(X \le x)\). Y la **Transformada de Fourier** proyecta una señal temporal contra ondas seno/coseno para revelar exactamente **qué frecuencias viven dentro de la señal** (como un ecualizador de audio).

#### Cómo funciona

```mermaid
flowchart LR
  Sig["Señal en el tiempo x(t)"] -->|"Fourier (FFT / DFT)"| Freq["Espectro de frecuencias (Hz)"]
```

1. **Calcular la probabilidad \(P(-1 \le Z \le 1) \approx 68.27\%\) de la campana normal integrando con Simpson:** Comprobarás la famosa regla empírica 68-95-99.7 por ti mismo.
2. **Detectar una frecuencia exacta (`3 Hz`) oculta dentro de una señal usando una DFT real en `src/19_fourier_prob.mjs`:** Fourier en 10 líneas sin cajas negras.
3. **Ejecutar `node src/19_fourier_prob.mjs`:** Dos pilares de ingeniería verificados en vivo.

#### Glosario del tema
- **PDF y CDF:** Función de Densidad de Probabilidad (cuya área sobre \([a,b]\) da \(P(a \le X \le b)\)) y Función de Distribución Acumulada (\(F(x) = \int_{-\infty}^x f(t)\,dt\)).
- **Transformada de Fourier (DFT/FFT):** Operación que descompone una señal temporal en las frecuencias sinusoidales que la componen.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/19_fourier_prob.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/16_simpson.mjs`, `docs/series-convergencia.md` · Comando para probarlo: `node src/19_fourier_prob.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/19_fourier_prob.mjs`:

```js
import { simpson } from './16_simpson.mjs';
const normalPdf = (z) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
const p1Sigma = simpson(normalPdf, -1, 1, 100);

// DFT simple sobre señal pura de 3 Hz muestreada a N=32 puntos en 1 segundo
const N = 32;
const senal = Array.from({ length: N }, (_, n) => Math.cos((2 * Math.PI * 3 * n) / N));
const magFreq = (k) => {
  let re = 0, im = 0;
  for (let n = 0; n < N; n++) {
    const ang = (2 * Math.PI * k * n) / N;
    re += senal[n] * Math.cos(ang);
    im -= senal[n] * Math.sin(ang);
  }
  return Math.hypot(re, im) / (N / 2);
};
console.log('P(-1<=Z<=1):', (p1Sigma * 100).toFixed(2) + '% | Mag 1Hz:', magFreq(1).toFixed(2), '| Mag 3Hz:', magFreq(3).toFixed(2));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/19_fourier_prob.mjs
```

Verificaste que \(\pm 1\sigma\) contiene el `68.27%` del área normal y que la DFT detecta `Mag 3Hz = 1.00` y `Mag 1Hz = 0.00`!

> **Salida esperada:**
> ```text
> P(-1<=Z<=1): 68.27% | Mag 1Hz: 0.00 | Mag 3Hz: 1.00
> ```

> **Trampa común:** Confundir el valor de la densidad \(f(x)\) con una probabilidad: la densidad puede incluso superar `1.0` en intervalos estrechos siempre que el área total \(\int f(x)\,dx = 1\).

> **Si algo falla:**
> - **Algoritmo FFT (Fast Fourier Transform):** Calcula exactamente la misma DFT en \(O(N \log N)\) en vez de \(O(N^2)\), haciendo posibles MP3, JPEG, 5G, Wi-Fi y resonancias magnéticas.

> **Dudas frecuentes:**
> - *¿Cómo se relaciona la PDF con la CDF?* Exactamente por el Teorema Fundamental del Cálculo: la PDF es la **derivada** de la CDF, y la CDF es la **integral** de la PDF!

#### Ejercicio verificable 2
En probabilidad continua, ¿cómo se calcula la probabilidad de que una variable aleatoria \(X\) caiga entre \(a\) y \(b\) a partir de su función de densidad (PDF) \(f(x)\)?

**Respuesta esperada:** Calculando la integral definida (el área bajo la curva de densidad) entre a y b: ∫ₐᵇ f(x) dx

</details>

### Tema 3: Cálculo Vectorial panorámico: Gradiente, Divergencia, Rotacional y dónde seguir · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- asociar cada operador vectorial con su imagen física intuitiva (subida, fuente/sumidero, remolino): Nunca más se olvida
- saber que los teoremas de green, stokes y gauss (divergencia) son versiones multidimensionales del teorema fundamental del cálculo: Toda la matemática encaja en una sola gran idea
- guardar la guía resumen en `docs/calculo-vectorial.md`: Cierre teórico completo de nivel universitario Master

> **Antes de empezar:** En 3D (fluidos, electromagnetismo, simulaciones gráficas) los campos asignan un vector a cada punto del espacio; el operador \(\nabla\) resume toda su física en 3 conceptos intuitivos.

> **Problema real:** Memorizar fórmulas de divergencia y rotacional sin ninguna intuición física de qué miden.

> **Modelo mental:** Piensa en agua fluyendo por un río: **Gradiente (\(\nabla f\))** indica hacia dónde sube más una altura/temperatura; **Divergencia (\(\nabla \cdot \vec{F}\))** mide si un punto es un **grifo** (sale agua, positivo) o un **desagüe** (entra agua, negativo); **Rotacional (\(\nabla \times \vec{F}\))** mide si un pequeño molinete puesto en el agua **gira** (remolinos).

#### Cómo funciona

```mermaid
flowchart LR
  Op["Operador ∇ en 3D"] --> G["Gradiente: dirección de subida"] & D["Divergencia: grifo / desagüe"] & R["Rotacional: remolino / giro"]
```

1. **Asociar cada operador vectorial con su imagen física intuitiva (subida, fuente/sumidero, remolino):** Nunca más se olvida.
2. **Saber que los teoremas de Green, Stokes y Gauss (Divergencia) son versiones multidimensionales del Teorema Fundamental del Cálculo:** Toda la matemática encaja en una sola gran idea.
3. **Guardar la guía resumen en `docs/calculo-vectorial.md`:** Cierre teórico completo de nivel universitario Master.

#### Glosario del tema
- **Divergencia y Rotacional:** Operadores vectoriales que miden respectivamente la tendencia de un campo a expandirse/contraerse en un punto (fuente/sumidero) y su tendencia a rotar formando remolinos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/calculo-vectorial.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/19_fourier_prob.mjs` · Comando para probarlo: `test -f docs/calculo-vectorial.md && echo "Guia calculo vectorial lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/calculo-vectorial.md`:

```markdown
# Intuición de Cálculo Vectorial (3D)
- **Gradiente** $\nabla f$: dirección y magnitud de máximo crecimiento de un campo escalar.
- **Divergencia** $\nabla \cdot \vec{F}$: flujo neto saliendo de un punto (fuente > 0, sumidero < 0).
- **Rotacional** $\nabla \times \vec{F}$: intensidad y eje de giro local del campo.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/calculo-vectorial.md && echo "Guia calculo vectorial lista"
```

Tienes la visión panorámica completa desde `f(x)=2x+1` hasta Cálculo Vectorial y Fourier.

> **Salida esperada:**
> ```text
> Guia calculo vectorial lista
> ```

> **Trampa común:** Aprender las derivadas parciales en coordenadas sin visualizar primero el significado geométrico/físico de flujo y rotación.

> **Si algo falla:**
> - **Dato:** Las 4 ecuaciones de Maxwell (que explican toda la luz, electricidad, radio y Wi-Fi) están escritas íntegramente con Divergencia y Rotacional.

> **Dudas frecuentes:**
> - *¿Qué une a Gauss, Stokes y el Teorema Fundamental del Cálculo?* Todos dicen lo mismo: «la suma de los cambios pequeños en el interior de una región equivale a lo que ocurre en su frontera».

#### Ejercicio verificable 3
Usando la analogía de un fluido en movimiento, ¿qué mide intuitivamente la **divergencia** de un campo vectorial en un punto?

**Respuesta esperada:** Mide si ese punto actúa como una fuente donde el flujo nace/se expande (positiva) o como un sumidero donde el flujo se concentra/desaparece (negativa)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Calculadora ejecutable de probabilidad normal y Transformada Discreta de Fourier en src/19_fourier_prob.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 9: Proyecto final Master](/curso/calculo/13) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final Master: Motor Científico Verificable de Cálculo Aplicado**.
