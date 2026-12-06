# Módulo 2: Límites y Continuidad: acercarse infinitamente sin chocar

> **De dónde venimos:** En el [Módulo 1: Funciones Esenciales](/curso/calculo/1) dejaste listo en `~/labs/calculo/aurora-calc`: *Comparador ejecutable de tasas de crecimiento en src/04_familias_funciones.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Límites y Continuidad: acercarse infinitamente sin chocar**.

## Aprende construyendo

### Tema 1: Qué es un límite explicado sin sustos: «¿hacia dónde camina la curva?» · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- evaluar el acercamiento por izquierda (\(a - h\)) y derecha (\(a + h\)): Si ambos lados van al mismo número \(L\), el límite existe y vale \(L\)
- resolver indeterminaciones `0/0` factorizando o simplificando: Destapa el valor real escondido bajo el hueco
- verificar el límite de \((x^2 - 4)/(x - 2)\) y \((\sin x)/x\) en `src/07_limites.mjs`: Verás la convergencia exacta a `4` y `1`

> **Antes de empezar:** Un límite NO pregunta cuánto vale la función exactamente en el punto \(x = a\) (a veces ahí hay un hueco); pregunta **a qué altura se acercan los pasos cuando caminas hacia \(a\) por la izquierda y por la derecha**.

> **Problema real:** Ver `0 / 0` en \(\frac{x^2 - 4}{x - 2}\) cuando \(x = 2\) y pensar que «no tiene respuesta» sin simplificar.

> **En palabras sencillas:** Si caminas hacia un puente al que le falta una sola tablita en \(x = 2\), sabes exactamente a qué altura está el puente aunque no puedas pisar la tablita faltante: \(\frac{x^2 - 4}{x - 2} = \frac{(x-2)(x+2)}{x-2} = x + 2 \to 4\).

#### Cómo funciona

```mermaid
flowchart LR
  Izq["x = 1.999 -> 3.999"] --> Lim["Límite en x -> 2 vale 4"]
  Der["x = 2.001 -> 4.001"] --> Lim
```

1. **Evaluar el acercamiento por izquierda (\(a - h\)) y derecha (\(a + h\)):** Si ambos lados van al mismo número \(L\), el límite existe y vale \(L\).
2. **Resolver indeterminaciones `0/0` factorizando o simplificando:** Destapa el valor real escondido bajo el hueco.
3. **Verificar el límite de \((x^2 - 4)/(x - 2)\) y \((\sin x)/x\) en `src/07_limites.mjs`:** Verás la convergencia exacta a `4` y `1`.

#### Glosario del tema
- **Límite \(\lim_{x \to a} f(x) = L\):** Valor \(L\) al que se aproxima \(f(x)\) arbitrariamente cuando \(x\) se acerca a \(a\) desde ambos lados, sin importar si \(f(a)\) está definido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/07_limites.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/06_trigonometria.mjs` · Comando para probarlo: `node src/07_limites.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/07_limites.mjs`:

```js
const g = (x) => (x * x - 4) / (x - 2);
const sinc = (x) => Math.sin(x) / x;
for (const h of [0.1, 0.001, 0.00001]) {
  console.log(`h=${h} | g(2-h)=${g(2 - h).toFixed(5)} | g(2+h)=${g(2 + h).toFixed(5)} | sin(h)/h=${sinc(h).toFixed(6)}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/07_limites.mjs
```

Por ambos lados `g(x)` converge exactamente a `4.00000` y `sin(h)/h` converge a `1.000000`.

> **Salida esperada:**
> ```text
> h=0.1 | g(2-h)=3.90000 | g(2+h)=4.10000 | sin(h)/h=0.998334
> ...
> h=0.00001 | g(2-h)=3.99999 | g(2+h)=4.00001 | sin(h)/h=1.000000
> ```

> **Trampa común:** Creer que si \(f(a)\) existe, el límite siempre coincide con \(f(a)\): en funciones a trozos con saltos, el límite lateral izquierdo y derecho pueden ser distintos (entonces el límite global NO existe).

> **Si algo falla:**
> - **Regla de oro:** El límite existe si y solo si el límite por la izquierda y el límite por la derecha existen y son iguales.

> **Dudas frecuentes:**
> - *¿Qué significa un límite al infinito (\(x \to \infty\))?* Describe el comportamiento a largo plazo (asíntota horizontal), clave para estabilidad de sistemas y complejidad Big-O.

#### Ejercicio verificable 1
¿Cuándo existe el límite bilateral \(\lim_{x \to a} f(x)\)?

**Respuesta esperada:** Cuando tanto el límite por la izquierda como el límite por la derecha existen y se aproximan al mismo valor finito L

</details>

### Tema 2: Continuidad: «dibujar sin levantar el lápiz» y el Teorema del Valor Intermedio · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- comprobar las 3 condiciones de continuidad en funciones a trozos: Sencillo y sin memorización vacía
- usar el teorema del valor intermedio para encontrar raíces numéricamente (bisección): Así hallan raíces las calculadoras científicas
- ejecutar el buscador de raíz \(\sqrt{2}\) por bisección en `src/08_biseccion.mjs`: Verás la continuidad resolviendo \(x^2 - 2 = 0\)

> **Antes de empezar:** Una función es **continua** en un punto si no tiene huecos, saltos ni disparos al infinito: puedes recorrerla sin levantar el lápiz del papel.

> **Problema real:** Un algoritmo de búsqueda de raíz (*Bisección*) falla si la función salta bruscamente de `-1` a `+1` sin cruzar jamás por `0`.

> **En palabras sencillas:** Formalmente, \(f\) es continua en \(a\) si se cumplen 3 cosas simples: 1) \(f(a)\) existe, 2) el límite en \(a\) existe y 3) **ambos son iguales**. Si \(f\) es continua y cambia de signo entre \(a\) y \(b\), el **Teorema del Valor Intermedio** garantiza que cruza por cero en algún punto intermedio (base del método de Bisección).

#### Cómo funciona

```mermaid
flowchart LR
  A["f(a) < 0 (abajo)"] -->|"Continua (sin saltos)"| C["Cruza f(c) = 0 seguro"] --> B["f(b) > 0 (arriba)"]
```

1. **Comprobar las 3 condiciones de continuidad en funciones a trozos:** Sencillo y sin memorización vacía.
2. **Usar el Teorema del Valor Intermedio para encontrar raíces numéricamente (Bisección):** Así hallan raíces las calculadoras científicas.
3. **Ejecutar el buscador de raíz \(\sqrt{2}\) por bisección en `src/08_biseccion.mjs`:** Verás la continuidad resolviendo \(x^2 - 2 = 0\).

#### Glosario del tema
- **Continuidad:** Propiedad de una función donde el valor en el punto coincide exactamente con el límite al acercarse al punto (sin huecos ni saltos).
- **Teorema del Valor Intermedio (TVI):** Si una función continua toma valores de signo opuesto en los extremos de \([a,b]\), garantiza que existe al menos un punto \(c\) donde \(f(c) = 0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/08_biseccion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/07_limites.mjs` · Comando para probarlo: `node src/08_biseccion.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/08_biseccion.mjs`:

```js
function biseccion(f, a, b, pasos = 30) {
  for (let i = 0; i < pasos; i++) {
    const m = (a + b) / 2;
    if (f(a) * f(m) <= 0) b = m; else a = m;
  }
  return (a + b) / 2;
}
const raiz2 = biseccion((x) => x * x - 2, 1, 2);
console.log('Raiz de 2 por TVI/Biseccion:', raiz2.toFixed(6), '| Math.SQRT2:', Math.SQRT2.toFixed(6));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/08_biseccion.mjs
```

En apenas 30 divisiones a la mitad, el Teorema del Valor Intermedio calcula \(\sqrt{2} = 1.414214\) con 6 decimales exactos.

> **Salida esperada:**
> ```text
> Raiz de 2 por TVI/Biseccion: 1.414214 | Math.SQRT2: 1.414214
> ```

> **Trampa común:** Aplicar bisección en un intervalo donde \(f(a)\) y \(f(b)\) tienen el mismo signo o donde hay una asíntota vertical en medio.

> **Si algo falla:**
> - **Nota:** Bisección es literalmente **Binary Search** aplicado a funciones continuas reales.

> **Dudas frecuentes:**
> - *¿Toda función continua es derivable?* ¡No! Por ejemplo \(f(x) = |x|\) es continua en `0` (no levantas el lápiz), pero tiene una esquina puntiaguda en `0` donde la pendiente cambia de golpe de `-1` a `+1`.

#### Ejercicio verificable 2
¿Qué garantiza el *Teorema del Valor Intermedio* para una función continua \(f(x)\) en \([a, b]\) si \(f(a) < 0\) y \(f(b) > 0\)?

**Respuesta esperada:** Garantiza que existe al menos un punto c entre a y b donde f(c) = 0

</details>

### Tema 3: Límites al infinito y comportamiento asintótico (la matemática detrás de Big-O) · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- dividir numerador y denominador por la mayor potencia para resolver límites al infinito: Técnica infalible
- memorizar la jerarquía de crecimiento: logarítmico < polinomial < exponencial: Útil tanto en Cálculo como en algoritmos
- documentar la tabla de límites clave en `docs/limites-clave.md`: Referencia rápida del curso

> **Antes de empezar:** Cuando analizas qué pasa a largo plazo (\(t \to \infty\) en un circuito o \(n \to \infty\) en un algoritmo), los términos pequeños se vuelven despreciables frente al término dominante.

> **Problema real:** Creer que \(500n + 10000\) es más lento que \(0.01 n^2\) para entradas grandes.

> **En palabras sencillas:** Al calcular \(\lim_{n \to \infty} \frac{500n + 10000}{0.01 n^2} = 0\), demuestras que el término \(n^2\) siempre termina aplastando al lineal: exactamente por eso en informática descartamos constantes y nos quedamos con \(O(n^2)\) vs \(O(n)\).

#### Cómo funciona

```mermaid
flowchart LR
  Dom["Jerarquía al infinito: ln(n) << n << n log n << n² << 2ⁿ"]
```

1. **Dividir numerador y denominador por la mayor potencia para resolver límites al infinito:** Técnica infalible.
2. **Memorizar la jerarquía de crecimiento: logarítmico < polinomial < exponencial:** Útil tanto en Cálculo como en algoritmos.
3. **Documentar la tabla de límites clave en `docs/limites-clave.md`:** Referencia rápida del curso.

#### Glosario del tema
- **Asíntota horizontal:** Línea horizontal \(y = L\) a la que una función se acerca cada vez más cuando \(x \to \infty\) o \(x \to -\infty\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `docs/limites-clave.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `docs/` · Comando para probarlo: `test -f docs/limites-clave.md && echo "Limites fundamentales listos"`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `docs/limites-clave.md`:

```markdown
# Límites fundamentales de referencia
- $\lim_{x \to 0} \frac{\sin x}{x} = 1$
- $\lim_{n \to \infty} (1 + 1/n)^n = e$
- Jerarquía al infinito: $\ln(x) \ll x^p \ll e^x$
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
test -f docs/limites-clave.md && echo "Limites fundamentales listos"
```

Con estos 3 límites dominas la base teórica de toda la derivación e integración.

> **Salida esperada:**
> ```text
> Limites fundamentales listos
> ```

> **Trampa común:** Pensar que \(\infty - \infty = 0\) o \(\infty / \infty = 1\): son formas indeterminadas que dependen de qué infinito crece más rápido.

> **Si algo falla:**
> - **Adelanto:** Cuando veamos derivadas aprenderás la **Regla de L’Hôpital**, que resuelve `0/0` e `∞/∞` en 1 paso.

> **Dudas frecuentes:**
> - *¿Por qué es importante el límite al infinito en Ingeniería de Control?* Porque el valor final en estado estacionario de un sistema es \(\lim_{t \to \infty} y(t)\).

#### Ejercicio verificable 3
Si \(\lim_{n \to \infty} \frac{f(n)}{g(n)} = 0\), ¿qué nos dice eso sobre la velocidad de crecimiento de \(f(n)\) frente a \(g(n)\)?

**Respuesta esperada:** Que g(n) crece estrictamente más rápido que f(n) a medida que n tiende a infinito

</details>


> **Problema real de agilidad:** Calcula \(\lim_{x\to 1}\frac{\sin(x - 1)}{2x^2 - 7x + 5}\). Al evaluar en \(x=1\) da \(0/0\). Factoriza el denominador: \(2x^2 - 7x + 5 = (2x - 5)(x - 1)\). Separa \(\frac{\sin(x-1)}{x-1} \cdot \frac{1}{2x-5}\): cuando \(x\to 1\), el primer factor tiende a \(1\) y el segundo a \(\frac{1}{-3}\), dando exactamente **\(-\frac{1}{3}\)**.

> **Hacia dónde vamos:** Ya tienes listo *Evaluador numérico de límites bilaterales e indeterminaciones en src/07_limites.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 3: La Derivada](/curso/calculo/3) continuaremos sobre estos mismos archivos para avanzar a **La Derivada: velocidad instantánea, pendiente tangente y reglas básicas**.
