# Módulo 0: Qué es una función desde cero: entradas, salidas, tablas y gráficas

> **De dónde venimos:** Empiezas desde cero absoluto: no necesitas haber programado antes ni conocer palabras técnicas. Trabajaremos todo el curso en una sola carpeta viva `~/labs/calculo/aurora-calc` construyendo paso a paso **Cálculo Aplicado (aurora-calc)**, empezando por algo muy pequeño y creciendo poco a poco hasta nivel profesional.

## Aprende construyendo

### Tema 1: Qué es una función f(x) explicado como a un niño (la máquina de transformar números) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear tu carpeta viva `~/labs/calculo/aurora-calc`: Un solo laboratorio evolutivo donde verificarás cada concepto de Cálculo con código ejecutable
- escribir tu primera función matemática en `src/01_funciones.mjs`: Verás la tabla de valores `(x, f(x))` al instante
- ejecutar `node src/01_funciones.mjs`: Comprobarás que el cálculo y la programación hablan exactamente el mismo idioma

> **Antes de empezar:** Mucha gente le teme a \(f(x)\) solo por las letras, pero una función es simplemente una **máquina con una regla fija**: metes un número `x` por arriba y siempre sale un único resultado por abajo.

> **Problema real:** Memorizar fórmulas sin entender qué entra y qué sale hace que el cálculo parezca magia incomprensible.

> **En palabras sencillas:** Imagina una máquina de jugo: si metes `x` naranjas y la regla es «cada naranja da 2 vasos», entonces \(f(x) = 2x\). Metes `3` -> salen `6`; metes `5` -> salen `10`. Nunca metes `3` y un día sale `6` y otro día sale `99`: esa consistencia es lo que define una función.

#### Cómo funciona

```mermaid
flowchart LR
  In["Entrada x = 3"] --> Maq["Máquina f(x) = 2x + 1"] --> Out["Salida única y = 7"]
```

1. **Crear tu carpeta viva `~/labs/calculo/aurora-calc`:** Un solo laboratorio evolutivo donde verificarás cada concepto de Cálculo con código ejecutable.
2. **Escribir tu primera función matemática en `src/01_funciones.mjs`:** Verás la tabla de valores `(x, f(x))` al instante.
3. **Ejecutar `node src/01_funciones.mjs`:** Comprobarás que el cálculo y la programación hablan exactamente el mismo idioma.

#### Glosario del tema
- **Función \(f(x)\):** Regla que asigna a cada valor de entrada \(x\) (en el dominio) exactamente un único valor de salida \(y = f(x)\).
- **Dominio y Rango:** Dominio es el conjunto de entradas permitidas (ej. no dividir entre 0); Rango es el conjunto de salidas posibles.


[Laboratorio visual interactivo: Derivada tangente, Integral de Riemann y Descenso de Gradiente](/visuals/temas/calculo/derivada-integral-gradiente.html)


> **En 60 segundos:** **Qué resuelve:** entender matemáticamente cómo cambian las cosas (derivadas), cómo se acumulan (integrales) y cómo optimizar sistemas reales e IA (gradientes y EDOs). **Úsalo** visualizando gráficas antes de memorizar fórmulas. **Evita** hacer derivadas mecánicas sin saber qué miden.

> **Sí vs No:**
> - Sí — Traduce cada concepto a una imagen geométrica (derivada = pendiente tangente, integral = área acumulada, \(-\nabla f\) = descenso más empinado) y compruébalo con código.
> - No — Memorizar tablas de derivadas e integrales sin entender qué representan físicamente ni usar grados en vez de radianes en `sin`/`cos`.

> **Predice antes de ejecutar:** Si en un entrenamiento de Machine Learning el gradiente en tu peso actual `w` es **positivo** (+4), ¿hacia dónde debes mover `w` para reducir el error: sumar o restar?
>
> Respuesta: **Restar** (`w = w - lr * gradiente`): si la pendiente sube hacia la derecha (+4), el fondo del valle está hacia la izquierda!

> **Consejo de comunidad y producción:** La serie **Essence of Calculus de 3Blue1Brown** es unánimemente votada como el mejor recurso visual de cálculo en internet: prioriza siempre la intuición geométrica antes del álgebra. Referente en YouTube: [3Blue1Brown (Essence of Calculus)](https://www.youtube.com/@3blue1brown).

#### Instalación del ambiente desde cero (Windows, macOS y Linux)

No damos por instalada ninguna herramienta en tu equipo. Instala **Node.js 22 LTS (para los scripts .mjs) y Python 3 + SymPy (verificación simbólica)** según tu sistema operativo:

| Sistema Operativo | Comando oficial de instalación |
|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id OpenJS.NodeJS.LTS Python.Python.3.12` |
| **macOS** (Terminal + Homebrew) | `brew install node python` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y nodejs python3 python3-venv` |

**Verificación rápida en tu terminal:**
```bash
node -v && python3 --version
```

> **Si la terminal dice "comando no encontrado" (`PATH`):** cierra y abre una terminal nueva tras instalar; en Windows verifica *Variables de entorno → Path*, y en macOS Apple Silicon comprueba que `/opt/homebrew/bin` esté cargado en `~/.zshrc`.


[Laboratorio visual interactivo de Ingeniería: Exponenciales, Carga RC y Resonancia](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/01_funciones.mjs` · Qué tienes listo antes de este paso: carpeta nueva `~/labs/calculo/aurora-calc` (todavía vacía: la creas ahora mismo en el Paso 1) · Comando para probarlo: `node src/01_funciones.mjs`.

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p ~/labs/calculo/aurora-calc/src ~/labs/calculo/aurora-calc/docs ~/labs/calculo/aurora-calc/scripts && cd ~/labs/calculo/aurora-calc && echo '{"name":"aurora-calc","type":"module"}' > package.json
```

**Paso 2 — Escribe `src/01_funciones.mjs`** dentro de `~/labs/calculo/aurora-calc`:

```js
export const f = (x) => 2 * x + 1;
for (const x of [0, 1, 2, 3, 4]) {
  console.log(`x=${x} -> f(x)=${f(x)}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/01_funciones.mjs
```

Cada vez que `x` aumenta en `1`, la salida `f(x)` sube exactamente `2` (esa es la pendiente!).

> **Salida esperada:**
> ```text
> x=0 -> f(x)=1
> x=1 -> f(x)=3
> x=2 -> f(x)=5
> x=3 -> f(x)=7
> x=4 -> f(x)=9
> ```

> **Trampa común:** Confundir \(f(x)\) con una multiplicación «`f` por `x`»: \(f(x)\) se lee «`f` evaluada en `x`».

> **Si algo falla:**
> - **Truco visual:** En una gráfica, si una línea vertical corta la curva en 2 puntos distintos, NO es una función (una entrada tendría dos salidas).

> **Dudas frecuentes:**
> - *¿Por qué programar ayuda tanto a aprender Cálculo?* Porque puedes probar números reales, comprobar límites y verificar derivadas e integrales al instante sin adivinar.

#### Ejercicio verificable 1
¿Qué condición fundamental debe cumplir una regla matemática para ser considerada una función \(f(x)\)?

**Respuesta esperada:** Que a cada valor válido de entrada x le corresponda exactamente un único valor de salida f(x)

</details>

### Tema 2: Dominio, restricciones reales (división por cero y raíces) y composición de funciones · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- detectar divisiones por cero y raíces negativas antes de evaluar: Pensamiento analítico y programación segura a la vez
- componer dos funciones `g(f(x))` y comprobar que el orden sí importa (`g(f(x)) != f(g(x))`): Preparación clave para la Regla de la Cadena (Módulo 4)
- ejecutar `src/02_dominio_composicion.mjs`: Comprobación numérica inmediata

> **Antes de empezar:** No toda máquina acepta cualquier ingrediente: no puedes dividir una pizza entre 0 personas ni sacar raíz cuadrada real de un número negativo.

> **Problema real:** Un modelo o script explota con `Infinity` o `NaN` porque nadie revisó el dominio permitido de la fórmula.

> **En palabras sencillas:** El **Dominio** te dice qué `x` son legales: para \(1/(x-2)\) se prohíbe \(x = 2\); para \(\sqrt{x}\) exigimos \(x \ge 0\). Y **componer funciones** \(g(f(x))\) es encadenar dos máquinas: la salida de la primera entra en la segunda.

#### Cómo funciona

```mermaid
flowchart LR
  X["x = 4"] --> F["f(x) = x + 1 -> 5"] --> G["g(u) = u² -> 25"]
```

1. **Detectar divisiones por cero y raíces negativas antes de evaluar:** Pensamiento analítico y programación segura a la vez.
2. **Componer dos funciones `g(f(x))` y comprobar que el orden SÍ importa (`g(f(x)) != f(g(x))`):** Preparación clave para la Regla de la Cadena (Módulo 4).
3. **Ejecutar `src/02_dominio_composicion.mjs`:** Comprobación numérica inmediata.

#### Glosario del tema
- **Composición \((g \circ f)(x)\):** Aplicar primero \(f\) a \(x\) y luego aplicar \(g\) al resultado: \(g(f(x))\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/02_dominio_composicion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/01_funciones.mjs` · Comando para probarlo: `node src/02_dominio_composicion.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/02_dominio_composicion.mjs`:

```js
const f = (x) => x + 1;
const g = (u) => u * u;
const seguroInverso = (x) => {
  if (x === 2) return 'FUERA_DE_DOMINIO';
  return 1 / (x - 2);
};
console.log('g(f(4)):', g(f(4)), '| f(g(4)):', f(g(4)), '| inv(2):', seguroInverso(2));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/02_dominio_composicion.mjs
```

Ves claramente que `g(f(4)) = 25` mientras `f(g(4)) = 17` (el orden importa) y que `x = 2` está fuera del dominio de `1/(x-2)`.

> **Salida esperada:**
> ```text
> g(f(4)): 25 | f(g(4)): 17 | inv(2): FUERA_DE_DOMINIO
> ```

> **Trampa común:** Asumir que \(g(f(x))\) siempre da lo mismo que \(f(g(x))\): casi nunca son iguales.

> **Si algo falla:**
> - **Conexión con programación:** En JavaScript/Kotlin/Java encadenar `.map(f).map(g)` es literalmente composición de funciones.

> **Dudas frecuentes:**
> - *¿Qué es una función inversa \(f^{-1}(x)\)?* La máquina al revés: si \(f(x) = 2x + 1\) convierte `3 -> 7`, entonces \(f^{-1}(y) = (y - 1)/2\) convierte `7 -> 3`.

#### Ejercicio verificable 2
Para la función \(h(x) = \frac{1}{x - 5}\), ¿qué valor de \(x\) queda excluido de su dominio real?

**Respuesta esperada:** x = 5, porque anula el denominador provocando una división por cero

</details>

### Tema 3: Pendiente y tasa de cambio promedio: el puente directo hacia el Cálculo · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- calcular tasas de cambio promedio en rectas (constante) y curvas (cambia en cada tramo): Entenderás por qué en curvas necesitamos el límite
- probar la tasa de cambio de \(f(t) = t^2\) en intervalos cada vez más pequeños: Primer guiño intuitivo a la derivada
- ejecutar `src/03_tasa_cambio.mjs`: Verás la convergencia en vivo

> **Antes de empezar:** Imagina un viaje en auto: si recorriste `120 km` en `2 horas`, tu velocidad promedio fue `60 km/h`. Acabas de calcular una **tasa de cambio promedio**.

> **Problema real:** Creer que el Cálculo es algo desconectado de la vida cotidiana cuando nace precisamente de medir velocidades y pendientes.

> **En palabras sencillas:** La tasa de cambio promedio entre dos puntos \(a\) y \(b\) es simplemente «cuánto subió `y` dividido entre cuánto avanzó `x`»: \(\frac{f(b) - f(a)}{b - a}\).

#### Cómo funciona

```mermaid
flowchart LR
  P1["Punto A: (t=0h, d=0km)"] -->|"Pendiente = Δd / Δt = 60 km/h"| P2["Punto B: (t=2h, d=120km)"]
```

1. **Calcular tasas de cambio promedio en rectas (constante) y curvas (cambia en cada tramo):** Entenderás por qué en curvas necesitamos el límite.
2. **Probar la tasa de cambio de \(f(t) = t^2\) en intervalos cada vez más pequeños:** Primer guiño intuitivo a la derivada.
3. **Ejecutar `src/03_tasa_cambio.mjs`:** Verás la convergencia en vivo.

#### Glosario del tema
- **Tasa de cambio promedio:** Cociente \(\frac{f(b)-f(a)}{b-a}\) que mide cuánto cambia en promedio la salida por cada unidad de avance en la entrada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/03_tasa_cambio.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/02_dominio_composicion.mjs` · Comando para probarlo: `node src/03_tasa_cambio.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/03_tasa_cambio.mjs`:

```js
const distancia = (t) => t * t;
const tasaPromedio = (f, a, b) => (f(b) - f(a)) / (b - a);
console.log('De t=2 a t=3:', tasaPromedio(distancia, 2, 3));
console.log('De t=2 a t=2.01:', tasaPromedio(distancia, 2, 2.01).toFixed(4));
console.log('De t=2 a t=2.0001:', tasaPromedio(distancia, 2, 2.0001).toFixed(4));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/03_tasa_cambio.mjs
```

Observa la magia: al achicar el intervalo alrededor de `t = 2`, la tasa promedio se pega cada vez más a exactamente `4`!

> **Salida esperada:**
> ```text
> De t=2 a t=3: 5
> De t=2 a t=2.01: 4.0100
> De t=2 a t=2.0001: 4.0001
> ```

> **Trampa común:** Intentar evaluar directamente con `b = a` (`0 / 0`): eso da indeterminado; el truco del cálculo es acercarse tanto como queramos SIN igualar a cero.

> **Si algo falla:**
> - **¡Acabas de descubrir el corazón de la derivada!** En el Módulo 2 formalizamos ese acercamiento con Límites.

> **Dudas frecuentes:**
> - *¿Por qué es distinta la velocidad promedio de la velocidad instantánea?* Si promedias `60 km/h` en un viaje, en semáforos ibas a `0 km/h` y en autopista a `100 km/h`; la velocidad instantánea es lo que marca el velocímetro en ese preciso segundo.

#### Ejercicio verificable 3
En el ejemplo \(f(t) = t^2\), al calcular la tasa de cambio promedio entre \(t = 2\) y \(t = 2 + h\) haciendo \(h\) cada vez más pequeño, ¿hacia qué valor exacto se acerca?

**Respuesta esperada:** Hacia 4 (que es precisamente la derivada 2t evaluada en t = 2)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Carpeta viva ~/labs/calculo/aurora-calc con evaluador verificable de funciones* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 1: Funciones Esenciales](/curso/calculo/1) continuaremos sobre estos mismos archivos para avanzar a **Familia de funciones esenciales: lineales, cuadráticas, exponenciales y logaritmos**.
