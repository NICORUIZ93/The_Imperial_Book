# Módulo 4: Optimización con derivadas: Máximos, Mínimos, Convexidad y Newton-Raphson

> **De dónde venimos:** En el [Módulo 3: La Derivada](/curso/calculo/3) dejaste listo en `~/labs/calculo/aurora-calc`: *Calculadora de derivada numérica (diferencia centrada) comparada con derivadas exactas en src/09_derivada.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/calculo/aurora-calc`** de **Cálculo Aplicado (aurora-calc)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Optimización con derivadas: Máximos, Mínimos, Convexidad y Newton-Raphson**.

## Aprende construyendo

### Tema 1: Puntos críticos, prueba de la segunda derivada y convexidad · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- resolver un problema real de tienda aurora: hallar el precio óptimo que maximiza la ganancia \(g(p) = (p - 20)(100 - p)\): Ganancia = margen unitario × unidades vendidas
- confirmar con \(g''(p) = -2 < 0\) que es un máximo verdadero: Verificación rigurosa
- comprobar numéricamente el precio óptimo en `src/12_optimizacion.mjs`: Verás que `p = 60` maximiza la utilidad

> **Antes de empezar:** Cuando una curva llega a la cima de una montaña (máximo) o al fondo de un valle (mínimo), por un instante la pendiente es completamente plana: **\(f'(x) = 0\)**.

> **Problema real:** Encontrar un punto donde \(f'(x) = 0\) y asumir que es un máximo cuando en realidad era un mínimo (o un punto silla como \(x^3\) en `0`).

> **Modelo mental:** Usa la **segunda derivada \(f''(x)\)** para confirmar: si \(f''(x) > 0\) la curva sonríe (cóncava hacia arriba -> **mínimo**); si \(f''(x) < 0\) la curva está triste (cóncava hacia abajo -> **máximo**). Las funciones **convexas** tienen un único mínimo global: el sueño de todo optimizador.

#### Cómo funciona

```mermaid
flowchart LR
  Crit["Paso 1: Resolver f'(x) = 0"] --> C2{"Paso 2: Signo de f''(x)"}
  C2 -->|"> 0 (valle)"| Min["Mínimo local"]
  C2 -->|"< 0 (cima)"| Max["Máximo local"]
```

1. **Resolver un problema real de Tienda Aurora: hallar el precio óptimo que maximiza la ganancia \(G(p) = (p - 20)(100 - p)\):** Ganancia = margen unitario × unidades vendidas.
2. **Confirmar con \(G''(p) = -2 < 0\) que es un máximo verdadero:** Verificación rigurosa.
3. **Comprobar numéricamente el precio óptimo en `src/12_optimizacion.mjs`:** Verás que `p = 60` maximiza la utilidad.

#### Glosario del tema
- **Punto crítico:** Valor de \(x\) donde \(f'(x) = 0\) o la derivada no existe; todo extremo interior de una función ocurre en un punto crítico.
- **Función convexa:** Función con forma de cuenco (\(f''(x) \ge 0\) en todo su dominio) que garantiza que cualquier mínimo local es también el mínimo global.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/12_optimizacion.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/11_regla_cadena.mjs` · Comando para probarlo: `node src/12_optimizacion.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/12_optimizacion.mjs`:

```js
// Utilidad G(p) = (p - 20)(100 - p) = -p^2 + 120p - 2000 -> G'(p) = -2p + 120 = 0 => p = 60
const ganancia = (p) => (p - 20) * (100 - p);
for (const p of [40, 55, 60, 65, 80]) {
  console.log(`Precio $${p} -> Ganancia: $${ganancia(p)}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/12_optimizacion.mjs
```

Exactamente en `p = 60` (donde `G'(60) = 0`) la ganancia alcanza su máximo de `$1600`; cualquier precio más alto o más bajo gana menos.

> **Salida esperada:**
> ```text
> Precio $40 -> Ganancia: $1200
> Precio $55 -> Ganancia: $1575
> Precio $60 -> Ganancia: $1600
> Precio $65 -> Ganancia: $1575
> Precio $80 -> Ganancia: $1200
> ```

> **Trampa común:** Olvidar revisar los **extremos del intervalo** \([a, b]\): a veces el máximo absoluto está en la frontera (ej. capacidad máxima de fábrica) y no en un punto plano interior.

> **Si algo falla:**
> - **Nota:** Si \(f''(x_0) = 0\), la prueba de la segunda derivada no decide (ej. \(x^3\) tiene punto silla y \(x^4\) tiene mínimo): revisa el cambio de signo de \(f'(x)\) antes y después.

> **Dudas frecuentes:**
> - *¿Por qué en Machine Learning nos encantan las funciones de pérdida convexas?* Porque garantizan que el descenso de gradiente siempre encuentra la mejor solución global sin quedarse atrapado en valles falsos.

#### Ejercicio verificable 1
Si en un punto crítico \(x_0\) se cumple \(f'(x_0) = 0\) y \(f''(x_0) > 0\), ¿qué tipo de extremo es \(x_0\)?

**Respuesta esperada:** Un mínimo local (la gráfica es cóncava hacia arriba como un valle)

</details>

### Tema 2: Método de Newton-Raphson: encontrar raíces a velocidad vertiginosa usando tangentes · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- implementar newton-raphson para \(f(x) = x^2 - 2\) en `src/13_newton.mjs`: Verás 15 decimales en 5 iteraciones
- conocer sus límites: falla si \(f'(x_n) = 0\) (tangente horizontal) o con mal punto inicial: Por eso las librerías combinan Newton + respaldo de Bisección
- ejecutar `node src/13_newton.mjs`: Confirmación directa

> **Antes de empezar:** Con Bisección (Módulo 2) tardamos 30 pasos en sacar 6 decimales de \(\sqrt{2}\); usando la derivada podemos lograr **15 decimales exactos en apenas 5 pasos**.

> **Problema real:** Resolver ecuaciones no lineales complejas (tasas internas de retorno TIR, intersecciones, física) donde despejar \(x\) a mano es imposible.

> **Modelo mental:** **Newton-Raphson** traza la recta tangente en tu estimación actual \(x_n\) y salta justo a donde esa tangente corta el eje X: \(x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}\). Cada paso duplica aproximadamente los dígitos exactos!

#### Cómo funciona

```mermaid
flowchart LR
  Xn["Estimación xₙ"] -->|"xₙ₊₁ = xₙ - f(xₙ)/f'(xₙ)"| Next["Salto guiado por la tangente (convergencia cuadrática)"]
```

1. **Implementar Newton-Raphson para \(f(x) = x^2 - 2\) en `src/13_newton.mjs`:** Verás 15 decimales en 5 iteraciones.
2. **Conocer sus límites: falla si \(f'(x_n) = 0\) (tangente horizontal) o con mal punto inicial:** Por eso las librerías combinan Newton + respaldo de Bisección.
3. **Ejecutar `node src/13_newton.mjs`:** Confirmación directa.

#### Glosario del tema
- **Método de Newton-Raphson:** Algoritmo iterativo que usa la derivada para aproximar raíces de \(f(x)=0\) con convergencia cuadrática mediante \(x_{n+1} = x_n - f(x_n)/f'(x_n)\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/13_newton.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/12_optimizacion.mjs` · Comando para probarlo: `node src/13_newton.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/13_newton.mjs`:

```js
let x = 1.5;
for (let i = 1; i <= 5; i++) {
  x = x - (x * x - 2) / (2 * x);
  console.log(`Paso ${i}: ${x.toFixed(12)}`);
}
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/13_newton.mjs
```

En el paso 4 ya tiene las 12 cifras decimales idénticas a `Math.SQRT2`!

> **Salida esperada:**
> ```text
> Paso 1: 1.416666666667
> Paso 2: 1.414215686275
> Paso 3: 1.414213562375
> Paso 4: 1.414213562373
> Paso 5: 1.414213562373
> ```

> **Trampa común:** Arrancar Newton-Raphson justo en un punto donde \(f'(x_0) = 0\): produce división entre cero.

> **Si algo falla:**
> - **Dato curioso:** Así es exactamente como las CPUs y librerías matemáticas calculan raíces cuadradas e inversas a altísima velocidad.

> **Dudas frecuentes:**
> - *¿Puedo usar Newton para encontrar mínimos en vez de raíces?* ¡Sí! Aplicas Newton a \(f'(x) = 0\), lo que da \(x_{n+1} = x_n - f'(x_n)/f''(x_n)\) (método de Newton para optimización).

#### Ejercicio verificable 2
¿Por qué el método de Newton-Raphson converge muchísimo más rápido que el método de Bisección cerca de una raíz?

**Respuesta esperada:** Porque utiliza la información de la pendiente (derivada) para proyectar directamente hacia el cruce con cero, logrando convergencia cuadrática (duplica dígitos exactos por paso)

</details>

### Tema 3: Aproximación lineal y Series de Taylor: cómo calcula tu computadora sin(x) y e^x · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender la aproximación lineal \(f(a+h) \approx f(a) + f'(a)h\) como el primer orden de taylor: Recta tangente local
- programar la serie de taylor de \(e^x\) en `src/14_taylor.mjs` y compararla con `math.exp(1)`: Verás la magia del análisis matemático
- saber que en física e ingeniería \(\sin(\theta) \approx \theta\) para ángulos pequeños viene directo de taylor orden 1: Conexión inmediata con Control y Física

> **Antes de empezar:** Una CPU solo sabe sumar, restar, multiplicar y dividir. Entonces, ¿cómo diablos calcula `Math.sin(0.5)` o `Math.exp(1)` con 16 decimales?

> **Problema real:** Pensar que `sin(x)` o `e^x` son tablas mágicas imposibles de calcular a mano.

> **Modelo mental:** La **Serie de Taylor** aproxima cualquier función suave cerca de un punto usando un polinomio hecho con sus derivadas: \(e^x \approx 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \cdots\). Con apenas 8 términos obtienes una precisión asombrosa.

#### Cómo funciona

```mermaid
flowchart LR
  Curva["Función compleja (eˣ, sin x)"] -->|"Polinomio de Taylor"| Poly["1 + x + x²/2! + x³/3! + ... (solo sumas y productos)"]
```

1. **Entender la aproximación lineal \(f(a+h) \approx f(a) + f'(a)h\) como el primer orden de Taylor:** Recta tangente local.
2. **Programar la serie de Taylor de \(e^x\) en `src/14_taylor.mjs` y compararla con `Math.exp(1)`:** Verás la magia del análisis matemático.
3. **Saber que en física e ingeniería \(\sin(\theta) \approx \theta\) para ángulos pequeños viene directo de Taylor orden 1:** Conexión inmediata con Control y Física.

#### Glosario del tema
- **Serie de Taylor:** Representación de una función suave como suma infinita de potencias construida a partir de sus derivadas sucesivas en un punto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Cálculo Aplicado (aurora-calc)** · Carpeta única `~/labs/calculo/aurora-calc` · Archivo que creas o editas ahora: `src/14_taylor.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/calculo/aurora-calc`: `src/13_newton.mjs` · Comando para probarlo: `node src/14_taylor.mjs`.

Asegúrate de estar dentro de `~/labs/calculo/aurora-calc` y crea o actualiza `src/14_taylor.mjs`:

```js
function expTaylor(x, terminos = 10) {
  let suma = 1, termino = 1;
  for (let n = 1; n < terminos; n++) {
    termino *= x / n;
    suma += termino;
  }
  return suma;
}
console.log('Taylor e^1 (10 terms):', expTaylor(1, 10).toFixed(7), '| Math.exp(1):', Math.exp(1).toFixed(7));
```

Ejecuta en tu terminal dentro de `~/labs/calculo/aurora-calc`:

```bash
node src/14_taylor.mjs
```

Con solo 10 sumas y multiplicaciones elementales igualas a `Math.exp(1)` hasta el sexto decimal.

> **Salida esperada:**
> ```text
> Taylor e^1 (10 terms): 2.7182815 | Math.exp(1): 2.7182818
> ```

> **Trampa común:** Usar una aproximación de Taylor de orden 1 centrada en `x = 0` para evaluar lejos (ej. `x = 10`): el error crece rápido lejos del centro.

> **Si algo falla:**
> - **Nota:** En física y control, linealizar un sistema no lineal alrededor de un punto de equilibrio significa tomar su serie de Taylor de primer orden.

> **Dudas frecuentes:**
> - *¿Qué es la Serie de Maclaurin?* Simplemente el nombre que recibe la Serie de Taylor cuando se centra en \(a = 0\).

#### Ejercicio verificable 3
¿Para qué sirve la *Serie de Taylor* en computación científica e ingeniería?

**Respuesta esperada:** Permite aproximar funciones complejas (como sin(x), cos(x), e^x) usando polinomios simples hechos solo de sumas y multiplicaciones, y linealizar sistemas no lineales cerca de un punto

</details>

> **Hacia dónde vamos:** Ya tienes listo *Optimizador de precios y método de Newton-Raphson ejecutable en src/12_optimizacion.mjs* dentro de `~/labs/calculo/aurora-calc`. En el [Módulo 5: La Integral](/curso/calculo/5) continuaremos sobre estos mismos archivos para avanzar a **La Integral definida: acumulación, área bajo la curva y Teorema Fundamental**.
