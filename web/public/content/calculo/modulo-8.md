# Módulo 8: Cálculo Multivariable: derivadas parciales, Gradiente y Descenso de Gradiente en IA

> **De dónde venimos:** En el [Módulo 5: La Integral](/curso/calculo/5) dejaste listo en `~/labs/calculo/aurora-calc`: *Integrador numérico (Trapecio y Simpson) comparado con primitiva exacta en src/15_integral.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Cálculo Multivariable: derivadas parciales, Gradiente y Descenso de Gradiente en IA**.

## Aprende construyendo

### Tema 1: Funciones de varias variables y Derivadas Parciales (∂f/∂x) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- practicar derivadas parciales congelando el resto de variables: Las mismas reglas de 1 variable funcionan sin cambios
- interpretar geométricamente \(\partial f / \partial x\) como la pendiente al caminar hacia el este en una montaña 3d, y \(\partial f / \partial y\) hacia el norte: Imagen mental inolvidable
- unir todas las derivadas parciales en el vector **gradiente** \(\nabla f = (\partial f/\partial x, \partial f/\partial y)\): La brújula del Cálculo Multivariable

> **Antes de empezar:** En la vida real casi nada depende de una sola variable: el precio de una casa depende de `metros`, `habitaciones` y `ubicación`; una red neuronal depende de millones de pesos \(w_1, w_2, \dots, w_n\).

> **Problema real:** Asustarse con el símbolo \(\partial\) pensando que es una derivada totalmente nueva y complicada.

> **Modelo mental:** Una **derivada parcial** \(\frac{\partial f}{\partial x}\) es facilísima: **derivas respecto a `x` tratando a todas las demás variables (`y`, `z`) como si fueran números constantes congelados**.

#### Cómo funciona

```mermaid
flowchart LR
  F["f(x, y) = x² + 3xy + y²"] --> Px["∂f/∂x = 2x + 3y (y congelada)"]
  F --> Py["∂f/∂y = 3x + 2y (x congelada)"]
```

1. **Practicar derivadas parciales congelando el resto de variables:** Las mismas reglas de 1 variable funcionan sin cambios.
2. **Interpretar geométricamente \(\partial f / \partial x\) como la pendiente al caminar hacia el Este en una montaña 3D, y \(\partial f / \partial y\) hacia el Norte:** Imagen mental inolvidable.
3. **Unir todas las derivadas parciales en el vector **Gradiente** \(\nabla f = (\partial f/\partial x, \partial f/\partial y)\):** La brújula del Cálculo Multivariable.

#### Glosario del tema
- **Derivada parcial \(\frac{\partial f}{\partial x}\):** Tasa de cambio de una función multivariable respecto a una sola variable mientras todas las demás se mantienen constantes.
- **Gradiente \(\nabla f\):** Vector formado por todas las derivadas parciales de \(f\); siempre apunta en la dirección de **máximo ascenso** de la superficie.


[Laboratorio visual interactivo: Descenso de Gradiente y Learning Rate en vivo](/visuals/temas/calculo/derivada-integral-gradiente.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/parciales-gradiente.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/16_simpson.mjs` · Comando para probarlo: `test -f docs/parciales-gradiente.md && echo "Guia gradiente lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/parciales-gradiente.md`:

```markdown
# Derivadas parciales y Gradiente
- Para $f(x, y) = x^2 + y^2$: $\nabla f(x, y) = (2x, 2y)$.
- **Propiedad clave:** $+\nabla f$ apunta cuesta arriba (máximo aumento); **$-\nabla f$ apunta cuesta abajo (máximo descenso)**.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/parciales-gradiente.md && echo "Guia gradiente lista"
```

Ya conoces la brújula exacta que guía a todos los algoritmos modernos de Inteligencia Artificial.

> **Salida esperada:**
> ```text
> Guia gradiente lista
> ```

> **Trampa común:** Confundir el Gradiente (un **vector** con dirección) con una derivada simple (un número escalar).

> **Si algo falla:**
> - **Dato extra:** Si quieres saber la pendiente en cualquier dirección unitaria \(\vec{u}\), calculas la **derivada direccional** como el producto punto \(\nabla f \cdot \vec{u}\).

> **Dudas frecuentes:**
> - *¿Qué son el Jacobiano y el Hessiano?* El **Jacobiano** es la matriz de primeras derivadas parciales para funciones vectoriales; el **Hessiano** es la matriz de segundas derivadas parciales (curvatura multivariable).

#### Ejercicio verificable 1
Geométricamente, ¿en qué dirección exacta apunta el vector negativo del gradiente (\(-\nabla f\)) en una superficie de error?

**Respuesta esperada:** En la dirección de descenso más empinado (máxima disminución local de la función)

</details>

### Tema 2: Descenso de Gradiente (Gradient Descent): bajar la montaña del error paso a paso · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir una función de pérdida mse (error cuadrático medio) sobre datos reales `(x, y)`: Mide qué tan mal predice tu recta `y = wx + b`
- programar descenso de gradiente desde cero en `src/17_gradient_descent.mjs` (0 librerías!): Verás cómo aprende `w ≈ 2` y `b ≈ 1` por sí solo desde `0`
- ejecutar `node src/17_gradient_descent.mjs`: Tu primer modelo de Machine Learning puramente con Cálculo

> **Antes de empezar:** Imagina que estás en una montaña con niebla espesa buscando el punto más bajo del valle: miras bajo tus pies hacia dónde baja más empinado (\(-\nabla f\)) y das un paso de tamaño \(\eta\) (**learning rate**).

> **Problema real:** Elegir un *learning rate* \(\eta\) demasiado grande hace que saltes de un lado a otro del valle y explotes a infinito; uno demasiado diminuto tarda horas en avanzar.

> **Modelo mental:** La fórmula más famosa de la IA moderna es una sola línea: **`w = w - learningRate * gradiente`**. Repites ese paso y el algoritmo converge automáticamente al mínimo error sin despejar ecuaciones gigantes.

#### Cómo funciona

```mermaid
flowchart LR
  W["Parámetros actuales (w, b)"] --> Grad["Calcular ∇Loss(w, b)"] --> Step["Actualizar: w <- w - η · ∂Loss/∂w"] --> W
```

1. **Definir una función de pérdida MSE (Error Cuadrático Medio) sobre datos reales `(x, y)`:** Mide qué tan mal predice tu recta `y = wx + b`.
2. **Programar Descenso de Gradiente desde cero en `src/17_gradient_descent.mjs` (0 librerías!):** Verás cómo aprende `w ≈ 2` y `b ≈ 1` por sí solo desde `0`.
3. **Ejecutar `node src/17_gradient_descent.mjs`:** Tu primer modelo de Machine Learning puramente con Cálculo.

#### Glosario del tema
- **Descenso de Gradiente:** Algoritmo iterativo de optimización que actualiza parámetros en dirección opuesta al gradiente para minimizar una función de costo.
- **Learning Rate (\(\eta\)):** Hiperparámetro que controla el tamaño de cada paso durante el descenso de gradiente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/17_gradient_descent.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/parciales-gradiente.md` · Comando para probarlo: `node src/17_gradient_descent.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/17_gradient_descent.mjs`:

```js
// Datos reales que siguen y = 2x + 1
const datos = [{ x: 1, y: 3 }, { x: 2, y: 5 }, { x: 3, y: 7 }, { x: 4, y: 9 }];
let w = 0, b = 0;
const lr = 0.05;
for (let epoca = 0; epoca < 400; epoca++) {
  let dw = 0, db = 0;
  for (const { x, y } of datos) {
    const err = (w * x + b) - y;
    dw += (2 / datos.length) * err * x;
    db += (2 / datos.length) * err;
  }
  w -= lr * dw;
  b -= lr * db;
}
console.log(`Aprendido -> w=${w.toFixed(3)} (real 2.000), b=${b.toFixed(3)} (real 1.000)`);
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/17_gradient_descent.mjs
```

Partiendo de cero absoluto (`w=0, b=0`), el cálculo multivariable descubrió por sí solo la regla `y = 2x + 1`!

> **Salida esperada:**
> ```text
> Aprendido -> w=2.000 (real 2.000), b=1.000 (real 1.000)
> ```

> **Trampa común:** Poner `lr = 1.0` en este script: los pesos oscilan y se disparan a `NaN` (divergencia).

> **Si algo falla:**
> - **En LLMs y Deep Learning:** Se usa **Stochastic Gradient Descent (SGD)** por mini-lotes + optimizadores adaptativos como **Adam / AdamW** que ajustan el paso usando momento y curvatura estimada.

> **Dudas frecuentes:**
> - *¿Por qué normalizamos las entradas `x` antes de entrenar?* Porque si una variable va de `0..1` y otra de `0..100000`, el valle queda muy alargado y el gradiente zigzaguea lentamente.

#### Ejercicio verificable 2
¿Qué sucede durante el Descenso de Gradiente si el *learning rate* (\(\eta\)) es demasiado grande?

**Respuesta esperada:** Los pasos saltan más allá del mínimo de un lado al otro del valle provocando oscilaciones violentas o divergencia hacia infinito

</details>

### Tema 3: Integrales múltiples y multiplicadores de Lagrange (optimización con restricciones) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender una integral doble como el volumen bajo una superficie 3d (o probabilidad conjunta 2d): Generalización directa de 1D
- interpretar el multiplicador \(\lambda\) como el «precio sombra»: cuánto mejora tu objetivo si te dan `$1` más de presupuesto: Oro puro en economía e ingeniería de operaciones
- documentar ambos conceptos en `docs/multivariable-avanzado.md`: Referencia limpia

> **Antes de empezar:** Dos extensiones clave en ingeniería: calcular volúmenes/masas sobre áreas 2D (**integrales dobles**) y optimizar una función **respetando un presupuesto máximo** (**Lagrange**).

> **Problema real:** Optimizar ganancia sin respetar la restricción de presupuesto o capacidad de producción.

> **Modelo mental:** En una **integral doble** \(\iint f(x, y)\,dx\,dy\) integras primero una variable (congelando la otra) y luego la segunda. En **Multiplicadores de Lagrange**, el óptimo restringido ocurre exactamente donde los contornos de tu objetivo y tu restricción son tangentes: \(\nabla f = \lambda \nabla g\).

#### Cómo funciona

```mermaid
flowchart LR
  Lag["Optimizar f(x,y) sujeto a g(x,y)=c"] --> Eq["∇f = λ · ∇g (curvas de nivel tangentes)"]
```

1. **Entender una integral doble como el volumen bajo una superficie 3D (o probabilidad conjunta 2D):** Generalización directa de 1D.
2. **Interpretar el multiplicador \(\lambda\) como el «precio sombra»: cuánto mejora tu objetivo si te dan `$1` más de presupuesto:** Oro puro en economía e ingeniería de operaciones.
3. **Documentar ambos conceptos en `docs/multivariable-avanzado.md`:** Referencia limpia.

#### Glosario del tema
- **Multiplicador de Lagrange \(\lambda\):** Escalar que relaciona el gradiente de la función objetivo con el de la restricción (\(\nabla f = \lambda \nabla g\)) e indica la sensibilidad del óptimo ante relajar la restricción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/multivariable-avanzado.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/17_gradient_descent.mjs` · Comando para probarlo: `test -f docs/multivariable-avanzado.md && echo "Guia multivariable avanzada lista"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/multivariable-avanzado.md`:

```markdown
# Integrales múltiples y Lagrange
- **Integral doble:** suma de volúmenes infinitesimales $f(x,y)\,dx\,dy$ (ej. probabilidad conjunta en 2 variables).
- **Lagrange:** para maximizar $f(x,y)$ sujeto a $g(x,y) = c$, resolver $\nabla f = \lambda \nabla g$ junto a $g(x,y) = c$.
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/multivariable-avanzado.md && echo "Guia multivariable avanzada lista"
```

Ya tienes el mapa completo del Cálculo Multivariable usado en ciencia, finanzas e IA.

> **Salida esperada:**
> ```text
> Guia multivariable avanzada lista
> ```

> **Trampa común:** Intentar optimizar un problema con restricciones igualando \(\nabla f = 0\) e ignorando la restricción \(g(x,y) = c\): el óptimo suele estar pegado a la frontera de la restricción.

> **Si algo falla:**
> - **Nota:** Para restricciones con desigualdades (\(g(x) \le c\)) el estándar avanzado son las condiciones **KKT (Karush-Kuhn-Tucker)**.

> **Dudas frecuentes:**
> - *¿Dónde se usan las integrales dobles en gráficos 3D?* En *Physically Based Rendering (PBR)* para integrar la luz incidente sobre toda una semiesfera (ecuación de renderizado).

#### Ejercicio verificable 3
En el método de Multiplicadores de Lagrange, ¿qué condición geométrica cumplen los gradientes \(\nabla f\) y \(\nabla g\) en el punto óptimo restringido?

**Respuesta esperada:** Son paralelos (∇f = λ∇g), lo que significa que la curva de nivel del objetivo es tangente a la curva de la restricción

</details>

> **Hacia dónde vamos:** Ya tienes listo *Entrenador real de regresión lineal con Descenso de Gradiente en src/17_gradient_descent.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 7: Ecuaciones Diferenciales](/curso/calculo/10) continuaremos sobre estos mismos archivos para avanzar a **Ecuaciones Diferenciales (EDOs) y Simulación Dinámica (Euler y RK4)**.
