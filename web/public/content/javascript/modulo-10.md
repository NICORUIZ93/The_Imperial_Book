# Módulo 10: Patrones avanzados y rendimiento

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Patrones avanzados y rendimiento**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Debounce y throttle**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Patrones avanzados y rendimiento**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Patrones avanzados y rendimiento**.

**Ficha conceptual (las 5 preguntas clave para Patrones avanzados y rendimiento):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Patrones avanzados y rendimiento** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Patrones avanzados y rendimiento** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Patrones avanzados y rendimiento** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Patrones avanzados y rendimiento**. |


### Tema 1: Debounce y throttle · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar `debounce` con soporte de cancelación (`cancel()`) y `throttle` con ventana de enfriamiento, eligiendo cada uno según la semántica de la interacción.
- Probar ambas utilidades de forma determinista con Vitest sin depender de esperas reales prolongadas.
- Cancelar temporizadores pendientes al desmontar vistas para evitar ejecuciones tardías sobre nodos eliminados.

**Problema real:** Un buscador de entregas dispara una petición HTTP en cada pulsación de tecla saturando el backend con respuestas fuera de orden, y al cambiar de pantalla antes de que expire el `setTimeout` de `debounce` la función intenta escribir resultados en un DOM ya desmontado.

**Modelo mental:** Tanto `debounce` como `throttle` envuelven una función mediante un closure que controla un temporizador en el *event loop*: `debounce` agrupa ráfagas reiniciando la cuenta atrás en cada llamada hasta que haya silencio durante `esperaMs`, mientras que `throttle` abre una puerta periódica dejando pasar a lo sumo una invocación cada `intervaloMs`.

#### Conceptos clave
- **Debounce:** Técnica que pospone la ejecución de una función hasta que transcurre un período de inactividad sin nuevas invocaciones.
- **Throttle:** Técnica que limita la frecuencia máxima de ejecución de una función a una vez por cada ventana de tiempo definida.
- **Cancelación (`cancel()`):** Operación que ejecuta `clearTimeout` sobre el temporizador pendiente para impedir invocaciones tras desmontar un componente.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant E as Eventos
    participant D as debounce
    participant T as throttle
    E->>D: escribir, escribir, escribir
    D-->>D: reinicia espera
    D-->>E: ejecuta tras la pausa
    E->>T: scroll continuo
    T-->>E: ejecuta una vez por ventana
```

1. **Agrupación por silencio con `debounce`:** Cada vez que llegan eventos seguidos de escritura, `debounce` cancela el `setTimeout` previo y reinicia el temporizador; la función solo se dispara una vez cuando el usuario hace una pausa completa (ideal para búsquedas en API).
2. **Cadencia acotada con `throttle`:** Ante eventos continuos como `scroll` o `resize`, `throttle` permite ejecutar la función como máximo una vez por ventana de tiempo, descartando llamadas intermedias sin esperar a que el movimiento termine.
3. **Limpieza obligatoria:** Como ambos dependen de temporizadores vivos dentro de un closure, exponer un método `.cancel()` al desmontar la vista evita que callbacks pendientes corran sobre pantallas ya cerradas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-frecuencia
cd ejemplo-frecuencia
npm init -y
npm install -D vitest
mkdir src test
```

```js
export function debounce(funcion, esperaMs) {
  let temporizador;
  function aplazada(...argumentos) {
    clearTimeout(temporizador);
    // Cada llamada sustituye la ejecución pendiente por la más reciente.
    temporizador = setTimeout(() => funcion(...argumentos), esperaMs);
  }
  aplazada.cancel = () => clearTimeout(temporizador);
  return aplazada;
}

export function throttle(funcion, intervaloMs) {
  let habilitada = true;
  return (...argumentos) => {
    if (!habilitada) return;
    habilitada = false;
    // La primera llamada se ejecuta; las demás esperan otra ventana.
    funcion(...argumentos);
    setTimeout(() => { habilitada = true; }, intervaloMs);
  };
}
```

```bash
npm test -- src/utilidades/frecuencia.test.js
```

> **Trampa común:** Usar `debounce` en lugar de `throttle` para eventos continuos como `scroll` o seguimiento de posición en un mapa: mientras el usuario siga desplazándose sin parar, `debounce` reinicia el temporizador indefinidamente y la interfaz parece congelada hasta que suelta por completo.

#### Ejercicio verificable 1

Con `debounce(fn, 300)` y `throttle(fn, 300)` del ejemplo, si un usuario dispara 5 llamadas consecutivas separadas por 100 ms cada una (en `t = 0, 100, 200, 300, 400` ms), ¿cuántas veces se ejecuta `fn` en cada caso?

**Respuesta esperada:** Con `debounce`, `fn` se ejecuta **1 sola vez** en `t = 700` ms (300 ms después de la última llamada); con `throttle`, `fn` se ejecuta **2 veces**: inmediatamente en `t = 0` ms y de nuevo en `t = 300` ms (o `400` ms según cuándo se libere `habilitada`).

</details>

### Tema 2: Memoización · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar una función `memoize(fn, limite)` respaldada por un `Map` acotado que expulse la entrada más antigua antes de exceder su presupuesto de memoria.
- Instrumentar aciertos de caché (`estadisticas()`) para medir si la memoización realmente ahorra cómputo en escenarios repetitivos.
- Reconocer cuándo una función impura, dependiente del tiempo o con entradas de alta cardinalidad no debe memoizarse.

**Problema real:** Una caché en memoria sin límite de entradas crece durante horas en una aplicación de despacho hasta agotar el heap del navegador, o devuelve tarifas obsoletas porque memoizó una función que dependía de una tasa externa mutable en lugar de solo sus argumentos.

**Modelo mental:** En JavaScript, `Map` preserva el orden de inserción, de modo que `cache.keys().next().value` entrega en $O(1)$ la clave más antigua para aplicar expulsión FIFO; sin embargo, la memoización solo es matemáticamente válida para funciones puras (mismos argumentos → mismo resultado) cuyo coste de ejecución supere al de serializar la clave (`JSON.stringify(args)`).

#### Conceptos clave
- **Memoización:** Caché de resultados de una función pura indexada por sus argumentos para evitar recalcular llamadas idénticas.
- **Caché acotada (evicción FIFO):** Estructura con un límite máximo de entradas que descarta la más antigua cuando alcanza su capacidad.
- **Cardinalidad de entradas:** Cantidad de combinaciones distintas de argumentos que recibe la función; si casi ninguna se repite, la caché solo añade consumo de memoria y latencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-memoizacion
cd ejemplo-memoizacion
npm init -y
mkdir src
```

```js
export function memoize(fn, limite = 100) {
  const cache = new Map();
  let aciertos = 0;
  function memoizada(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      aciertos += 1;
      return cache.get(key);
    }
    const resultado = fn(...args);
    // Elimina la entrada más antigua antes de superar el presupuesto.
    if (cache.size >= limite) cache.delete(cache.keys().next().value);
    cache.set(key, resultado);
    return cache.get(key);
  }
  memoizada.estadisticas = () => ({ entradas: cache.size, aciertos });
  return memoizada;
}
```

```bash
node src/performance/medir-tarifa.js
```

> **Trampa común:** Usar `JSON.stringify(args)` como clave con objetos que tienen las mismas propiedades en distinto orden (`{ a: 1, b: 2 }` vs `{ b: 2, a: 1 }`) o con valores que `JSON.stringify` no distingue bien (`undefined`, `NaN`, funciones), provocando fallos de caché o colisiones silenciosas.

#### Ejercicio verificable 2

En `memoize(fn, limite = 100)`, si llamas a la función memoizada con `limite = 2` usando las entradas `("A")`, `("B")`, `("C")` y luego otra vez `("A")`, ¿cuál es el valor de `estadisticas()` al final?

**Respuesta esperada:** `{ entradas: 2, aciertos: 0 }`, porque al insertar `"C"` la caché alcanzó el límite y eliminó `"A"` (la entrada más antigua en el `Map`), de modo que la segunda llamada con `"A"` vuelve a calcular `fn("A")` sin registrar acierto.

</details>

### Tema 3: Web Workers para trabajo pesado · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Delegar un ordenamiento o cálculo intensivo en CPU a un Web Worker ESM (`{ type: "module" }`) sin congelar el hilo principal de la interfaz.
- Intercambiar mensajes tipados con `solicitudId`, gestionar errores y garantizar el cierre del worker con `finally(() => worker.terminate())`.
- Exponer una función `cancelar()` que aborte cálculos obsoletos cuando el usuario cambia los parámetros antes de recibir la respuesta.

**Problema real:** Al ordenar decenas de miles de distancias de rutas en el hilo principal, los botones y animaciones de la página se congelan durante cientos de milisegundos, y al lanzar un segundo cálculo sin terminar el anterior se acumulan workers activos consumiendo RAM.

**Modelo mental:** Un Web Worker corre en un hilo separado del sistema operativo con su propio *event loop* y heap de V8, sin acceso al DOM; `postMessage` serializa los datos mediante el algoritmo *Structured Clone* (o transfiere `ArrayBuffer` sin copiar) y `worker.terminate()` detiene de inmediato el hilo y libera su memoria.

#### Conceptos clave
- **Web Worker:** Hilo de ejecución en segundo plano aislado del DOM que permite ejecutar JavaScript intensivo en CPU sin bloquear el renderizado.
- **Structured Clone:** Algoritmo usado por `postMessage` para copiar estructuras de datos (objetos, arrays, `Map`, `Date`) entre hilos de forma segura.
- **Terminación (`worker.terminate()`):** Cierre inmediato de un worker desde el hilo principal para liberar recursos o cancelar trabajo obsoleto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-web-worker
cd ejemplo-web-worker
npm init -y
mkdir src
```

```js
self.onmessage = ({ data }) => {
  // El worker recibe una copia estructurada y nunca toca el DOM.
  const ordenadas = [...data.distancias].sort((a, b) => a - b);
  self.postMessage({ solicitudId: data.solicitudId, ordenadas });
};
```

```js
export function optimizarRuta(distancias, solicitudId) {
  const worker = new Worker(
    new URL("./optimizar-ruta.worker.js", import.meta.url),
    { type: "module" },
  );

  const resultado = new Promise((resolve, reject) => {
    worker.addEventListener("message", ({ data }) => resolve(data), { once: true });
    worker.addEventListener("error", reject, { once: true });
  }).finally(() => worker.terminate());

  worker.postMessage({ distancias, solicitudId });
  return { resultado, cancelar: () => worker.terminate() };
}
```

```bash
npm run dev
```

**Trampa común:** Mover tareas triviales a un Web Worker creando un `new Worker(...)` por cada pequeña llamada sin medir: el coste de arrancar el hilo y clonar datos grandes con `postMessage` puede superar al tiempo del propio cálculo si no se justifica o no se reutiliza el worker.

#### Ejercicio verificable 3

En `optimizarRuta(distancias, solicitudId)`, ¿por qué el worker ordena `[...data.distancias].sort((a, b) => a - b)` en vez de usar `data.distancias.sort()` sin comparador?

**Respuesta esperada:** Porque `Array.prototype.sort()` sin función comparadora convierte los números a strings y los ordena lexicográficamente (colocando `10` antes que `2`), y además el spread `[...data.distancias]` evita mutar el array recibido.

</details>

### Tema 4: Profiling con DevTools · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Instrumentar bloques de código críticos con la User Timing API (`performance.mark` y `performance.measure`) para localizarlos por nombre en el flame chart de DevTools.
- Aplicar el ciclo disciplinado de profiling (grabar escenario reproducible → localizar cuello real → aplicar un solo cambio → volver a medir y comparar).
- Distinguir una tarea larga (*Long Task* > 50 ms) de optimizaciones prematuras sin evidencia numérica.

**Problema real:** Un equipo reescribe una función auxiliar suponiendo que es lenta, pero la aplicación sigue tardando 180 ms por pulsación porque el cuello real en el flame chart era el re-renderizado completo de 10 000 nodos DOM en cada tecla y no el filtro en memoria.

**Modelo mental:** El panel **Performance** de DevTools muestrea la pila de llamadas de V8 y las fases de renderizado (Scripting, Layout, Paint) en una línea de tiempo; `performance.measure("filtro-app", ...)` inserta una barra etiquetada en la pista *Timings* para cruzar exactamente tus marcas de negocio con los picos de CPU.

#### Conceptos clave
- **Flame chart:** Gráfica temporal donde el eje horizontal muestra la duración y el vertical la profundidad de la pila de llamadas de funciones.
- **User Timing API (`performance.mark` / `measure`):** API estándar de alta resolución para registrar marcas personalizadas visibles en DevTools y telemetría.
- **Long Task:** Tarea del hilo principal que supera los 50 ms y retrasa la respuesta a interacciones del usuario.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    RECORD["1. Grabar el mismo escenario"] --> FIND["2. Identificar cuello real"] --> CHANGE["3. Aplicar un cambio"] --> COMPARE["4. Repetir y comparar"]
    COMPARE -->|"sin mejora"| FIND
```

1. **Medición inicial reproducible:** Graba siempre el mismo escenario de interacción en el panel Performance de DevTools (apoyándote en `performance.mark`/`performance.measure`) para establecer una línea base objetiva.
2. **Diagnóstico sobre el *flame chart*:** Examina las barras más anchas de Scripting, Layout o Paint para detectar el verdadero cuello de botella (por ejemplo, reconstruir 10 000 nodos DOM) en vez de optimizar funciones rápidas por intuición.
3. **Ciclo experimental de un solo cambio:** Aplica exactamente un cambio por iteración y vuelve a grabar el mismo escenario; si las métricas no mejoran, regresas a investigar el perfil en lugar de acumular optimizaciones ciegas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-profiling
cd ejemplo-profiling
npm init -y
mkdir src
touch index.html
```

```js
export function crearGuias(cantidad = 10_000) {
  return Array.from({ length: cantidad }, (_, indice) => ({
    numero: `RF-${String(indice).padStart(5, "0")}`,
    estado: indice % 2 === 0 ? "CREADA" : "EN_RUTA",
  }));
}

export function filtrarGuias(guias, termino) {
  performance.mark("filtro-inicio");
  // Este trabajo deliberadamente simple será localizable por nombre y medida.
  const resultado = guias.filter((guia) => guia.numero.includes(termino));
  performance.mark("filtro-fin");
  performance.measure("filtro-app", "filtro-inicio", "filtro-fin");
  return resultado;
}
```

```bash
mkdir ejemplo-devtools
cd ejemplo-devtools
npm init -y
mkdir src docs
```

```bash
npm run dev
```

**Trampa común:** Hacer profiling con varias pestañas pesadas abiertas, extensiones de Chrome activas o aplicando tres cambios a la vez antes de volver a medir: el ruido externo y los cambios múltiples impiden saber qué modificación mejoró o empeoró realmente la métrica.

#### Ejercicio verificable 4

En `filtrarGuias(guias, termino)`, ¿qué ventaja aporta añadir `performance.mark("filtro-inicio")`, `performance.mark("filtro-fin")` y `performance.measure("filtro-app", ...)` frente a usar únicamente `console.time`?

**Respuesta esperada:** `performance.measure` registra entradas estructuradas en el timeline del panel **Performance** de DevTools (pista *Timings*) y en `performance.getEntriesByName("filtro-app")`, lo que permite correlacionar visualmente la duración exacta del filtro con el layout, el pintado y la pila de llamadas en el mismo gráfico.

</details>

### Tema 5: Core Web Vitals · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Instrumentar `LCP`, `CLS` e `INP` en producción local mediante la librería `web-vitals` sin exponer datos personales del usuario.
- Relacionar cada métrica con su síntoma observable (carga del elemento principal, saltos de layout y latencia de interacción).
- Diferenciar datos de laboratorio (Lighthouse / DevTools) de datos de campo (RUM) recogidos en dispositivos reales.

**Problema real:** Una aplicación obtiene 98 en Lighthouse en el portátil del desarrollador, pero los usuarios en móviles reales sufren saltos bruscos de pantalla (`CLS` alto) al cargarse un banner sin altura reservada y botones que tardan 400 ms en responder (`INP` pobre) cuando interactúan con la lista.

**Modelo mental:** Los Core Web Vitals traducen la física del navegador en tres umbrales centrados en el usuario: **LCP** mide cuándo se pinta el bloque principal visible (objetivo ≤ 2.5 s), **CLS** acumula desplazamientos inesperados de elementos ya pintados (objetivo ≤ 0.1) e **INP** mide la peor latencia desde un clic o tecla hasta el siguiente frame pintado (objetivo ≤ 200 ms).

#### Conceptos clave
- **LCP (Largest Contentful Paint):** Tiempo desde el inicio de la navegación hasta que se renderiza el elemento de contenido más grande visible en el viewport.
- **CLS (Cumulative Layout Shift):** Puntuación acumulada de desplazamientos visuales inesperados que ocurren durante la vida de la página.
- **INP (Interaction to Next Paint):** Latencia representativa entre una interacción del usuario (clic, toque, tecla) y la actualización visual resultante en pantalla.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
    UX["Experiencia observable"] --> LCP["LCP: contenido principal"]
    UX --> CLS["CLS: estabilidad visual"]
    UX --> INP["INP: respuesta a interacción"]
```

1. **LCP (Largest Contentful Paint — carga percibida):** Mide cuánto tarda en pintarse el elemento principal visible del viewport (objetivo ≤ 2.5 s), reflejando cuándo el usuario percibe que la página realmente cargó.
2. **CLS (Cumulative Layout Shift — estabilidad visual):** Suma los desplazamientos inesperados de contenido ya pintado (como un banner sin altura reservada que empuja un botón bajo el dedo del usuario), con objetivo ≤ 0.1.
3. **INP (Interaction to Next Paint — fluidez interactiva):** Mide la latencia desde que el usuario hace clic o teclea hasta que el navegador pinta la respuesta visual (objetivo ≤ 200 ms), evaluando el bloqueo real del hilo principal en dispositivos reales.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-web-vitals
cd ejemplo-web-vitals
npm init -y
npm install web-vitals
mkdir -p src/observabilidad
```

```bash
npm install web-vitals
```

```js
import { onCLS, onINP, onLCP } from "web-vitals";

function informar(metrica) {
  // No adjuntamos dirección, número de guía ni identidad del operador.
  console.table({ nombre: metrica.name, valor: metrica.value, id: metrica.id });
}

export function iniciarWebVitals() {
  onLCP(informar);
  onCLS(informar);
  onINP(informar);
}
```

```bash
npm run build
npm run preview
```

**Trampa común:** Medir Core Web Vitals únicamente en modo desarrollo (`npm run dev`) o enviar en el payload de telemetría datos sensibles como direcciones o números de guía: el servidor de desarrollo no refleja el peso real de los chunks minificados y la telemetría de rendimiento nunca debe contener PII.

#### Ejercicio verificable 5

Si al cargar la vista previa de producción insertas dinámicamente un aviso de 60 px de altura encima del listado de guías 500 ms después del primer pintado sin reservar su espacio previo, ¿cuál de las tres métricas (`LCP`, `CLS`, `INP`) empeorará directamente y cómo se corrige?

**Respuesta esperada:** Empeorará **CLS** (*Cumulative Layout Shift*), porque el contenido ya pintado se desplaza bruscamente hacia abajo; se corrige reservando la altura mínima del contenedor desde el CSS inicial o mostrando el aviso sin empujar el flujo existente.

</details>

#### Comprueba lo construido

Genera el bundle de producción y levanta la vista previa para confirmar que el código dividido en chunks carga bajo demanda y los assets conservan hashes deterministas:

```bash
npm run build
npm run preview
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Debounce y throttle**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Patrones avanzados y rendimiento** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Una función `async` llama `datos = fetch('/api/user')` olvidando `await` y luego lee `datos.json()`. ¿Qué objeto recibe `datos` en realidad?

#### Procedimiento recomendado antes de programar (Patrones avanzados y rendimiento)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Patrones avanzados y rendimiento** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Patrones avanzados y rendimiento** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Patrones avanzados y rendimiento** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Patrones avanzados y rendimiento** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Patrones avanzados y rendimiento** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Patrones avanzados y rendimiento** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/javascript/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/javascript/11).
