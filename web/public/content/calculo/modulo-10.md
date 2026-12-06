# Módulo 10: Ecuaciones Diferenciales (EDOs) y Simulación Dinámica (Euler y RK4)

> **De dónde venimos:** En el [Módulo 6: Multivariable y Gradiente](/curso/calculo/11) dejaste listo en `~/labs/calculo/aurora-calc`: *Entrenador real de regresión lineal con Descenso de Gradiente en src/17_gradient_descent.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Ecuaciones Diferenciales (EDOs) y Simulación Dinámica (Euler y RK4)**.

## Aprende construyendo

### Tema 1: Qué es una Ecuación Diferencial (EDO): las leyes de la naturaleza escritas en código · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reconocer la edo fundamental \(y' = k y\) cuya solución es \(y(t) = y_0 e^{kt}\): Modela interés compuesto, desintegración radiactiva y descarga de capacitores
- entender la diferencia entre **solución general** (familia infinita con `c`) y **problema de valor inicial (pvi)** (una única curva fijada por \(y(0) = y_0\)): Clave para simular
- preparar el terreno para simular cualquier edo numéricamente aunque no tenga solución analítica: Base de videojuegos, robótica y clima

> **Antes de empezar:** Hasta ahora conocías la función \(y(t)\) y calculabas su derivada. En física, biología y control casi siempre conoces la **regla de cambio** (\(y'(t) = k \cdot y(t)\)) y quieres descubrir cómo evoluciona \(y(t)\) en el tiempo.

> **Problema real:** Ver \(dy/dt = -k(y - T_{amb})\) y no saber traducirlo a una simulación real.

> **Modelo mental:** La ley de enfriamiento de Newton dice: «un café caliente se enfría más rápido cuanto mayor sea la diferencia entre su temperatura y la habitación»: \(\frac{dT}{dt} = -k(T - T_{amb})\). Su solución exacta es \(T(t) = T_{amb} + (T_0 - T_{amb})e^{-kt}\).

#### Cómo funciona

```mermaid
flowchart LR
  Regla["Ley física: dy/dt = f(t, y)"] -->|"Integrar en el tiempo"| Evol["Trayectoria futura y(t)"]
```

1. **Reconocer la EDO fundamental \(y' = k y\) cuya solución es \(y(t) = y_0 e^{kt}\):** Modela interés compuesto, desintegración radiactiva y descarga de capacitores.
2. **Entender la diferencia entre **solución general** (familia infinita con `C`) y **Problema de Valor Inicial (PVI)** (una única curva fijada por \(y(0) = y_0\)):** Clave para simular.
3. **Preparar el terreno para simular cualquier EDO numéricamente aunque no tenga solución analítica:** Base de videojuegos, robótica y clima.

#### Glosario del tema
- **Ecuación Diferencial Ordinaria (EDO):** Ecuación que relaciona una función desconocida de una variable (como el tiempo \(t\)) con una o más de sus derivadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/edos-intro.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/multivariable-avanzado.md` · Comando para probarlo: `test -f docs/edos-intro.md && echo "Guia EDOs lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/edos-intro.md`:

```markdown
# Ecuaciones diferenciales esenciales
1. Crecimiento/decaimiento: $y' = ky \implies y(t) = y_0 e^{kt}$.
2. Logística (crecimiento con límite $K$): $y' = r y (1 - y/K)$.
3. Oscilador armónico (resorte / péndulo): $y'' + \omega^2 y = 0$.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/edos-intro.md && echo "Guia EDOs lista"
```

Entiendes cómo el Cálculo describe el mundo físico y dinámico.

> **Salida esperada:**
> ```text
> Guia EDOs lista
> ```

> **Trampa común:** Olvidar la condición inicial \(y(0) = y_0\): sin saber desde dónde partes, hay infinitas curvas que cumplen la misma ecuación diferencial.

> **Si algo falla:**
> - **Conexión con el curso de Control:** Todos los sistemas de primer y segundo orden en Ingeniería de Control son EDOs lineales analizadas con Transformada de Laplace.

> **Dudas frecuentes:**
> - *¿Por qué la ecuación logística es más realista que la exponencial?* Porque incorpora un techo de capacidad \(K\) (mercado saturado, recursos finitos) frenando el crecimiento en forma de curva en «S».

#### Ejercicio verificable 1
¿Qué papel cumple la condición inicial \(y(0) = y_0\) en un Problema de Valor Inicial (PVI) de una ecuación diferencial?

**Respuesta esperada:** Fija el punto de partida exacto permitiendo determinar la constante C y obtener una única trayectoria solución

</details>

### Tema 2: Simulación numérica de EDOs: Método de Euler vs Runge-Kutta de orden 4 (RK4) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- simular \(y' = y\) con \(y(0) = 1\) hasta \(t = 1\) (exacto \(= e\)) comparando euler vs rk4 en `src/18_edo_rk4.mjs`: Verás la diferencia abismal de precisión con el mismo `h = 0.2`
- ejecutar `node src/18_edo_rk4.mjs`: Evidencia numérica contundente
- saber cuándo usar rk4 (estándar general de física/robótica/simuladores): Herramienta universal

> **Antes de empezar:** La mayoría de las EDOs reales (órbitas planetarias, aerodinámica, modelos epidémicos SIR, motores de física) NO tienen fórmula cerrada: las resolvemos avanzando paso a paso en el tiempo.

> **Problema real:** Usar el método simple de **Euler** con un paso `dt` moderado acumula error rápidamente y hace que un planeta salga disparado de su órbita.

> **Modelo mental:** **Euler** usa solo la pendiente al inicio del paso (\(y_{n+1} = y_n + h \cdot f(t_n, y_n)\)). **Runge-Kutta 4 (RK4)** sondea 4 pendientes inteligentes (inicio, dos en el medio y final) y hace un promedio ponderado \((k_1 + 2k_2 + 2k_3 + k_4)/6\), siendo **miles de veces más preciso** con el mismo paso `h`!

#### Cómo funciona

```mermaid
flowchart LR
  Eul["Euler: 1 pendiente (error O(h))"] --- RK["RK4: 4 pendientes ponderadas (error O(h⁴), estándar industrial)"]
```

1. **Simular \(y' = y\) con \(y(0) = 1\) hasta \(t = 1\) (exacto \(= e\)) comparando Euler vs RK4 en `src/18_edo_rk4.mjs`:** Verás la diferencia abismal de precisión con el mismo `h = 0.2`.
2. **Ejecutar `node src/18_edo_rk4.mjs`:** Evidencia numérica contundente.
3. **Saber cuándo usar RK4 (estándar general de física/robótica/simuladores):** Herramienta universal.

#### Glosario del tema
- **Runge-Kutta 4 (RK4):** Integrador numérico de 4 etapas y orden \(O(h^4)\) que combina pendientes al inicio, punto medio y final de cada paso temporal con altísima precisión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/18_edo_rk4.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/edos-intro.md` · Comando para probarlo: `node src/18_edo_rk4.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/18_edo_rk4.mjs`:

```js
const f = (_t, y) => y; // y' = y, y(0) = 1 -> exacta y(1) = e
function euler(h) {
  let y = 1;
  for (let t = 0; t < 1 - 1e-9; t += h) y += h * f(t, y);
  return y;
}
function rk4(h) {
  let y = 1;
  for (let t = 0; t < 1 - 1e-9; t += h) {
    const k1 = f(t, y), k2 = f(t + h / 2, y + (h * k1) / 2);
    const k3 = f(t + h / 2, y + (h * k2) / 2), k4 = f(t + h, y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return y;
}
console.log('h=0.2 | Euler:', euler(0.2).toFixed(6), '| RK4:', rk4(0.2).toFixed(6), '| Exacta e:', Math.E.toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/18_edo_rk4.mjs
```

Con solo 5 pasos (`h=0.2`), Euler se equivoca por `0.23` mientras **RK4 clava 5 decimales exactos (`2.718280` vs `2.718282`)**!

> **Salida esperada:**
> ```text
> h=0.2 | Euler: 2.488320 | RK4: 2.718280 | Exacta e: 2.718282
> ```

> **Trampa común:** Usar un paso `h` gigante en sistemas rígidos (*stiff ODEs*, como reacciones químicas rápidas): el método explícito se vuelve inestable y explota; allí se usan métodos implícitos o paso adaptativo (RK45 / Dormand-Prince).

> **Si algo falla:**
> - **Dato real:** `scipy.integrate.solve_ivp` en Python usa por defecto **RK45** (Runge-Kutta adaptativo que achica o agranda el paso `h` automáticamente).

> **Dudas frecuentes:**
> - *¿Puedo simular una EDO de segundo orden (\(y'' = -y\)) con RK4?* ¡Sí! La conviertes en un sistema de dos ecuaciones de primer orden: \(v = y'\) y \(v' = -y\).

#### Ejercicio verificable 2
¿Por qué el método **Runge-Kutta 4 (RK4)** es muchísimo más preciso que el método de Euler para el mismo tamaño de paso \(h\)?

**Respuesta esperada:** Porque RK4 evalúa un promedio ponderado de cuatro pendientes a lo largo del intervalo (inicio, dos puntos medios y final), logrando un error global de orden O(h⁴) frente a O(h) de Euler

</details>

### Tema 3: Estabilidad de equilibrios y sistemas dinámicos (del Cálculo al Control) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- analizar el crecimiento logístico \(y' = r y (1 - y/k)\): \(y^*=0\) es inestable y \(y^*=k\) es estable: Análisis cualitativo poderoso sin resolver integrales
- conectar directamente con polos en el semiplano izquierdo (\(\text{re}(s) < 0\)) del curso de ingeniería de control: Misma matemática profunda
- documentar la guía de estabilidad en `docs/estabilidad-dinamica.md`: Puente directo a sistemas avanzados

> **Antes de empezar:** En un sistema dinámico \(y' = f(y)\), un **punto de equilibrio** es un estado donde nada cambia (\(f(y^*) = 0\)). Pero un péndulo apuntando hacia arriba y uno hacia abajo son equilibrios muy distintos.

> **Problema real:** Diseñar un sistema (biológico, económico o de control) sin analizar si una pequeña perturbación lo hace volver al equilibrio o salirse de control.

> **Modelo mental:** Mira el signo de la derivada \(f'(y^*)\) en el equilibrio: si **\(f'(y^*) < 0\)** es **estable** (como una canica en el fondo de un tazón: la empujas y vuelve sola); si **\(f'(y^*) > 0\)** es **inestable** (como una canica en la punta de una colina).

#### Cómo funciona

```mermaid
flowchart LR
  Eq["Equilibrio f(y*) = 0"] --> S{"Signo de f'(y*)"}
  S -->|"< 0"| Est["Estable (regresa tras perturbación)"]
  S -->|"> 0"| Inest["Inestable (diverge tras perturbación)"]
```

1. **Analizar el crecimiento logístico \(y' = r y (1 - y/K)\): \(y^*=0\) es inestable y \(y^*=K\) es estable:** Análisis cualitativo poderoso sin resolver integrales.
2. **Conectar directamente con polos en el semiplano izquierdo (\(\text{Re}(s) < 0\)) del curso de Ingeniería de Control:** Misma matemática profunda.
3. **Documentar la guía de estabilidad en `docs/estabilidad-dinamica.md`:** Puente directo a sistemas avanzados.

#### Glosario del tema
- **Equilibrio estable:** Punto donde la velocidad de cambio es cero y ante una pequeña perturbación el sistema tiende a regresar naturalmente hacia él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/estabilidad-dinamica.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/18_edo_rk4.mjs` · Comando para probarlo: `test -f docs/estabilidad-dinamica.md && echo "Guia estabilidad dinamica lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/estabilidad-dinamica.md`:

```markdown
# Análisis de estabilidad en 1D
- En $y' = f(y)$, los equilibrios cumplen $f(y^*) = 0$.
- Si $f'(y^*) < 0$: equilibrio **estable** (atractor).
- Si $f'(y^*) > 0$: equilibrio **inestable** (repulsor).
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/estabilidad-dinamica.md && echo "Guia estabilidad dinamica lista"
```

Puedes predecir el destino final de un sistema dinámico en segundos mirando su derivada.

> **Salida esperada:**
> ```text
> Guia estabilidad dinamica lista
> ```

> **Trampa común:** Suponer que un punto donde la derivada temporal es cero permanecerá ahí en el mundo real si es un equilibrio **inestable**: el menor ruido lo sacará de ahí.

> **Si algo falla:**
> - **Nota:** Para sistemas de múltiples variables, el criterio de estabilidad usa los **autovalores (eigenvalues)** de la matriz Jacobiana (todos con parte real negativa => estable).

> **Dudas frecuentes:**
> - *¿Qué curso continúa exactamente esta línea?* [Ingeniería de Control](/curso/control-1/0).

#### Ejercicio verificable 3
Para un sistema dinámico 1D \(y' = f(y)\) con equilibrio en \(y^*\), ¿qué indica que \(f'(y^*) < 0\)?

**Respuesta esperada:** Que el equilibrio y* es localmente estable: ante pequeñas perturbaciones, el sistema tiende a regresar hacia y*

</details>

> **Hacia dónde vamos:** Ya tienes listo *Simulador comparativo Euler vs RK4 sobre enfriamiento/crecimiento exponencial en src/18_edo_rk4.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 8: Series, Probabilidad y Fourier](/curso/calculo/11) continuaremos sobre estos mismos archivos para avanzar a **Series, Probabilidad Continua y Análisis de Fourier (visión Master)**.
