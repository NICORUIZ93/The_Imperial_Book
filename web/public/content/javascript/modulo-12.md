# Módulo 12: JavaScript Master: TypeScript, WASM y cómputo emergente

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **JavaScript Master: TypeScript, WASM y cómputo emergente**, comprobando su comportamiento con pruebas reproducibles.

**Preparación del módulo:** cada tema comienza en una carpeta vacía e independiente con Node 24 LTS. Crearás el proyecto, el manifiesto, los puntos de entrada y todos los archivos indicados; las rutas son relativas a esa carpeta. Conserva cada laboratorio para comparar los cambios posteriores sin depender de archivos prefabricados.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **TypeScript avanzado**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **JavaScript Master: TypeScript, WASM y cómputo emergente**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **JavaScript Master: TypeScript, WASM y cómputo emergente**.

**Ficha conceptual (las 5 preguntas clave para JavaScript Master: TypeScript, WASM y cómputo emergente):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **JavaScript Master: TypeScript, WASM y cómputo emergente** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **JavaScript Master: TypeScript, WASM y cómputo emergente** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **JavaScript Master: TypeScript, WASM y cómputo emergente** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **JavaScript Master: TypeScript, WASM y cómputo emergente**. |


### Tema 1: TypeScript avanzado · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Modelar estados mutuamente excluyentes del dominio mediante uniones discriminadas (`DeliveryStatus`) bajo `"strict": true`.
- Garantizar exhaustividad en tiempo de compilación con una función auxiliar `assertNever(value: never): never`.
- Verificar contratos de tipos con `tsc --noEmit` sin recurrir a `any` ni aserciones inseguras (`as`).

**Problema real:** Un equipo añade un nuevo estado `'cancelled'` al dominio de entregas, pero olvida actualizar el `switch` que genera la etiqueta visible en pantalla; sin verificación exhaustiva, la función devuelve `undefined` silenciosamente en producción.

**Modelo mental:** El *type checker* de TypeScript realiza análisis de flujo de control (*control-flow narrowing*): en cada `case` de `status.kind` estrecha la unión al miembro exacto, de modo que al llegar al `default` el tipo residual es `never`; si alguien agrega una variante nueva y omite su `case`, el tipo residual deja de ser asignable a `never` y `tsc` detiene la compilación antes de desplegar.

#### Conceptos clave
- **Unión discriminada:** Tipo unión cuyos miembros comparten una propiedad literal común (como `kind`) que permite a TypeScript distinguir cada variante de forma segura.
- **Exhaustividad con `never`:** Patrón que fuerza al compilador a fallar si existe algún caso de una unión discriminada sin rama correspondiente.
- **`tsc --noEmit`:** Ejecución del compilador de TypeScript exclusivamente para validar tipos sin generar archivos JavaScript de salida.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  A["DeliveryStatus.kind"] --> B{switch}
  B -->|assigned| C[rama tipada: courierId]
  B -->|in-transit| D[rama tipada: lat/lng]
  B -->|delivered| E[rama tipada: receivedBy]
  B -->|caso nuevo sin rama| F["assertNever: error de compilación"]
```

1. **Discriminante en una unión etiquetada:** `DeliveryStatus` modela cada estado posible con una propiedad literal `kind` (`'assigned'`, `'in-transit'`, `'delivered'`) y campos exclusivos de ese estado.
2. **Estrechamiento por rama (`narrowing`):** En cada `case` del `switch (status.kind)`, TypeScript estrecha el tipo al miembro exacto, permitiéndote leer `courierId`, `lat/lng` o `receivedBy` con autocompletado y sin *casts* inseguros.
3. **Exhaustividad garantizada con `assertNever`:** En el `default`, el tipo residual debe ser `never`; si mañana alguien añade `kind: 'cancelled'` y olvida su `case`, `assertNever(status)` falla en compilación en vez de devolver `undefined` en producción.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-1
cd ejemplo-js-modulo-14-tema-1
npm init -y
npm install --save-dev typescript tsx
```

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

```ts
// La unión discriminada obliga a tratar cada estado de la entrega.
export type DeliveryStatus =
  | { kind: 'assigned'; courierId: string }
  | { kind: 'in-transit'; latitude: number; longitude: number }
  | { kind: 'delivered'; receivedBy: string };

export function statusLabel(status: DeliveryStatus): string {
  switch (status.kind) {
    case 'assigned': return `Asignada a ${status.courierId}`;
    case 'in-transit': return `En ruta: ${status.latitude}, ${status.longitude}`;
    case 'delivered': return `Recibida por ${status.receivedBy}`;
    default: return assertNever(status); // Falla al compilar si aparece un estado nuevo.
  }
}

function assertNever(value: never): never {
  throw new Error(`Estado no soportado: ${JSON.stringify(value)}`);
}
```

```ts
import { statusLabel } from './domain/delivery-status.js';

console.log(statusLabel({ kind: 'assigned', courierId: 'Ana' }));
console.log(statusLabel({ kind: 'in-transit', latitude: 4.6, longitude: -74.1 }));
console.log(statusLabel({ kind: 'delivered', receivedBy: 'Luis' }));
```

```bash
npx tsc --noEmit
npx tsx src/demo.ts
```

> **Trampa común:** Añadir un `default: return "Desconocido"` genérico en vez de `assertNever(status)`: aunque parece defensivo, silencia el aviso del compilador cuando se introduce un nuevo estado y oculta pantallas incompletas hasta que llegan a producción.

#### Ejercicio verificable 1

Si añades `| { kind: 'cancelled'; reason: string }` al tipo `DeliveryStatus` sin modificar `statusLabel`, ¿en qué línea exactamente falla `npx tsc --noEmit` y qué mensaje conceptual produce?

**Respuesta esperada:** Falla en `default: return assertNever(status);` porque el tipo de `status` en la rama `default` ya no es `never`, sino `{ kind: 'cancelled'; reason: string }`, que no es asignable al parámetro `value: never`.

</details>

### Tema 2: Workers y ejecución fuera del hilo principal · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir un protocolo de mensajes discriminado (`RouteResponse`) entre el hilo principal y un Web Worker en TypeScript.
- Validar la estructura real de `event.data` en tiempo de ejecución dentro del worker (`MessageEvent<unknown>`) sin confiar ciegamente en los tipos compilados.
- Comprobar la fluidez interactiva de la UI mientras el worker procesa y terminar el worker en `pagehide`.

**Problema real:** Un worker tipa su entrada como `MessageEvent<{ segments: number[] }>` y llama directamente a `event.data.segments.reduce(...)`; cuando un mensaje malformado o una versión desfasada llega por `postMessage`, el worker falla con `TypeError` no controlado porque los tipos de TypeScript se borran al compilar.

**Modelo mental:** TypeScript solo verifica tipos en tiempo de compilación (*type erasure*), mientras que `postMessage` cruza una frontera de serialización entre dos hilos de ejecución; tratar `event.data` como `unknown` y aplicar *type guards* en tiempo de ejecución convierte el worker en una frontera defensiva que siempre responde con un resultado discriminado `{ kind: "success" | "error" }`.

#### Conceptos clave
- **Type erasure (borrado de tipos):** Eliminación completa de las anotaciones de TypeScript al emitirse JavaScript ejecutable, por lo que no validan datos externos en runtime.
- **Protocolo discriminado:** Contrato de mensajes estructurados con campo `kind` (`"success"` o `"error"`) que hace explícito el éxito y el fallo en la comunicación asíncrona.
- **Evento `pagehide`:** Evento del ciclo de vida de la página recomendado para limpiar recursos como `worker.terminate()` sin romper el *back/forward cache* (bfcache).

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
  participant UI as Hilo principal
  participant W as Worker
  UI->>W: postMessage(payload) — tipo solo en compilación
  W->>W: valida forma real del payload
  alt payload inválido
    W-->>UI: postMessage({kind: "error", ...})
  else payload válido
    W-->>UI: postMessage({kind: "success", ...})
  end
```

1. **Cruce de frontera por `postMessage`:** El hilo principal envía `payload` al Web Worker con `postMessage`, pero los tipos de TypeScript se borran al compilar (*type erasure*), así que el worker recibe datos serializados sin garantía en tiempo de ejecución.
2. **Validación en runtime dentro del Worker:** Tratando `event.data` como `unknown`, el worker verifica con *type guards* que la estructura real del mensaje sea válida antes de operar sobre ella.
3. **Respuesta discriminada hacia la UI:** Si el payload es inválido devuelve `{ kind: 'error', ... }` sin crashear el worker; si es válido ejecuta el cálculo pesado fuera del hilo principal y retorna `{ kind: 'success', ... }` manteniendo la interfaz fluida.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-2
cd ejemplo-js-modulo-14-tema-2
npm create vite@latest . -- --template vanilla-ts
npm install
```

```ts
// route.worker.ts: el cálculo pesado ocurre fuera del hilo de la interfaz.
self.onmessage = (event: MessageEvent<unknown>) => {
  const data = event.data;
  if (typeof data !== "object" || data === null ||
      !("segments" in data) || !Array.isArray(data.segments) ||
      !data.segments.every((value) => typeof value === "number")) {
    self.postMessage({ kind: "error", message: "Segmentos inválidos" });
    return;
  }
  const total = data.segments.reduce((distance, segment) => distance + segment, 0);
  self.postMessage({ kind: "success", total });
};
```

```ts
type RouteResponse =
  | { kind: 'success'; total: number }
  | { kind: 'error'; message: string };

export function createRouteClient(output: HTMLElement) {
  const worker = new Worker(new URL('./workers/route.worker.ts', import.meta.url), { type: 'module' });
  worker.onmessage = (event: MessageEvent<RouteResponse>) => {
    output.textContent = event.data.kind === 'success'
      ? `Distancia planificada: ${event.data.total} km`
      : event.data.message;
  };
  return {
    calculate(segments: number[]) { worker.postMessage({ segments }); },
    destroy() { worker.terminate(); },
  };
}
```

```ts
import { createRouteClient } from './route-client';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <h1>Planificador</h1>
  <button id="calculate">Calcular</button>
  <button id="pulse">Comprobar UI: 0</button>
  <p id="result" role="status"></p>
`;
const client = createRouteClient(document.querySelector('#result')!);
document.querySelector('#calculate')!.addEventListener('click', () => client.calculate([2.4, 3.1, 1.5]));
let clicks = 0;
document.querySelector('#pulse')!.addEventListener('click', (event) => {
  (event.currentTarget as HTMLButtonElement).textContent = `Comprobar UI: ${++clicks}`;
});
window.addEventListener('pagehide', () => client.destroy(), { once: true });
```

```bash
npm run dev
```

> **Trampa común:** Olvidar `{ type: 'module' }` al instanciar `new Worker(new URL('./workers/route.worker.ts', import.meta.url), { type: 'module' })` en Vite, o asumir que el tipado `MessageEvent<RouteResponse>` protege contra mensajes corruptos en tiempo de ejecución.

#### Ejercicio verificable 2

En `route.worker.ts`, ¿qué mensaje envía el worker de vuelta al hilo principal si recibe `worker.postMessage({ segments: [2.4, "3.1"] })` y qué se muestra en `#result`?

**Respuesta esperada:** La guarda `!data.segments.every((value) => typeof value === "number")` detecta el string `"3.1"`, el worker responde `{ kind: "error", message: "Segmentos inválidos" }` y `#result` muestra el texto `Segmentos inválidos`.

</details>

### Tema 3: Bundlers y optimización · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Configurar `manualChunks` y `sourcemap: false` en `vite.config.ts` para separar una dependencia pesada (`maplibre-gl`) en su propio chunk.
- Cargar el módulo de mapa bajo demanda mediante `await import('./map-view')` con degradación elegante si falla la red.
- Auditar la salida de `npm run build` para verificar que el chunk de mapas no se descarga en la carga inicial por un import estático accidental.

**Problema real:** Un desarrollador añade `manualChunks: { maps: ['maplibre-gl'] }` y un `await import('./map-view')`, pero deja un `import 'maplibre-gl/dist/maplibre-gl.css'` o un import estático de `maplibre-gl` en `main.ts`, provocando que el navegador descargue recursos del mapa incluso cuando el usuario nunca pulsa "Abrir mapa".

**Modelo mental:** `manualChunks` le indica a Rollup en qué archivo agrupar un paquete, pero **no** cambia cuándo se descarga: solo un borde exclusivamente dinámico (`await import(...)`) sin ningún `import` estático paralelo en el grafo inicial hace que el chunk sea realmente diferido (*lazy*).

#### Conceptos clave
- **`manualChunks`:** Opción de Rollup/Vite que agrupa dependencias específicas en un archivo chunk dedicado para mejorar caché y separación de peso.
- **Sourcemap de producción:** Mapa que vincula código minificado con el código fuente original; desactivarlo en artefactos públicos evita exponer el código fuente sin control.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  M[main.ts] -->|import estático| Maps[maplibre-gl]
  V[vista-mapa.ts] -->|import dinámico await import| Maps
  Maps -. "si M también lo importa estático" .-> Bundle["incluido en el bundle inicial igual"]
```

1. **Intención de carga diferida con `await import()`:** `vista-mapa.ts` importa `maplibre-gl` dinámicamente para que el navegador solo descargue esa librería pesada cuando el usuario abra la vista del mapa.
2. **Efecto del `import` estático paralelo:** Si `main.ts` mantiene un `import` estático hacia `maplibre-gl` (o hacia su CSS), el bundler ve una dependencia obligatoria desde el punto de entrada y arrastra igualmente la librería al arranque inicial.
3. **Condición real para *code-splitting*:** `manualChunks` solo agrupa archivos, no difiere su descarga; para sacar `maplibre-gl` del bundle inicial debes eliminar toda ruta estática desde `main.ts` y dejar exclusivamente bordes dinámicos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-3
cd ejemplo-js-modulo-14-tema-3
npm create vite@latest . -- --template vanilla-ts
npm install
npm install maplibre-gl
```

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Crea un artefacto inspeccionable y evita mapas de producción accidentales.
    sourcemap: false,
    rollupOptions: {
      output: {
        // Separa el mapa: solo se descarga cuando la pantalla lo necesita.
        manualChunks: { maps: ['maplibre-gl'] },
      },
    },
  },
});
```

```ts
export async function mountMap(container: HTMLElement) {
  const { Map } = await import('maplibre-gl');
  return new Map({
    container,
    style: 'https://demotiles.maplibre.org/style.json',
    center: [-74.1, 4.6],
    zoom: 4,
  });
}
```

```ts
import 'maplibre-gl/dist/maplibre-gl.css';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <h1>Seguimiento</h1>
  <p>La entrega está en tránsito.</p>
  <button id="open-map">Abrir mapa</button>
  <p id="map-status" role="status"></p>
  <div id="map" style="height: 320px"></div>
`;
document.querySelector('#open-map')!.addEventListener('click', async () => {
  const status = document.querySelector<HTMLElement>('#map-status')!;
  status.textContent = 'Cargando mapa…';
  try {
    const { mountMap } = await import('./map-view');
    await mountMap(document.querySelector<HTMLElement>('#map')!);
    status.textContent = 'Mapa listo';
  } catch {
    status.textContent = 'No se pudo cargar el mapa; el estado textual sigue disponible.';
  }
});
```

```bash
npm run build
npm run preview
```

**Trampa común:** Creer que `manualChunks` convierte automáticamente una dependencia en *lazy-loaded*: si cualquier archivo del bundle inicial importa estáticamente `maplibre-gl`, el navegador igualmente descarga el chunk `maps-*.js` al abrir la página.

#### Ejercicio verificable 3

Observa `main.ts` del ejemplo: `import 'maplibre-gl/dist/maplibre-gl.css'` está en la línea 1 de `main.ts`, mientras que `mountMap` se carga con `await import('./map-view')`. ¿Qué ocurre con el CSS del mapa en la carga inicial y cómo harías que también se descargue solo al pulsar `#open-map`?

**Respuesta esperada:** Al estar importado estáticamente en `main.ts`, el CSS de `maplibre-gl` se descarga desde el arranque inicial; para diferirlo también, habría que mover `import 'maplibre-gl/dist/maplibre-gl.css'` dentro de `map-view.ts` para que Vite lo asocie al chunk dinámico.

</details>

### Tema 4: Accesibilidad web · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Usar controles HTML semánticos (`<button>`) que proveen teclado (`Enter`/`Espacio`), foco y rol nativo sin reimplementarlos sobre `<div>`.
- Gestionar el estado ocupado de una acción asíncrona con `button.disabled`, `aria-busy="true"` y anuncios en una región viva (`role="status"`, `aria-live="polite"`).
- Verificar el comportamiento accesible y el bloqueo de dobles envíos mediante pruebas automatizadas con Vitest y `jsdom`.

**Problema real:** Una confirmación de entrega implementada con `<div onclick>` no puede activarse con teclado ni aparece como botón para lectores de pantalla; además, al no deshabilitarse mientras responde la API, un doble clic registra la entrega dos veces y el usuario ciego nunca recibe confirmación de éxito o error.

**Modelo mental:** El navegador expone un **Árbol de Accesibilidad** paralelo al DOM que consumen lectores de pantalla y navegación por teclado: un `<button>` nativo publica automáticamente su rol, foco y activación por teclado, `aria-busy="true"` indica operación en curso y actualizar `textContent` en un `<p role="status" aria-live="polite">` dispara el anuncio auditivo sin robar el foco.

#### Conceptos clave
- **Árbol de accesibilidad:** Representación semántica del DOM (roles, nombres accesibles y estados ARIA) que el navegador expone a las tecnologías de asistencia.
- **`aria-busy="true"`:** Atributo ARIA que señala que un control o región está procesando una actualización asíncrona.
- **Región viva (`aria-live="polite"`):** Contenedor cuyos cambios de texto son anunciados por lectores de pantalla en cuanto terminan la locución actual.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  B["&lt;button&gt; nativo"] --> K["Teclado: Enter/Espacio ya funcionan"]
  B --> F["Foco visible ya funciona"]
  B --> R["Rol semántico ya existe"]
  D["&lt;div onclick&gt;"] -.->|hay que reimplementar manualmente| K
  D -.-> F
  D -.-> R
```

1. **Comportamiento incorporado en `<button>`:** Usar un `<button>` nativo entrega de serie activación por teclado (`Enter` y `Espacio`), manejo de foco visible en el orden de tabulación y rol semántico `button` en el Árbol de Accesibilidad.
2. **Deuda oculta de `<div onclick>`:** Un `<div>` con clic carece de foco, rol y soporte de teclado; para igualar al botón nativo tendrías que reimplementar manualmente `tabindex`, `role="button"`, `keydown` y gestión de estado `disabled`/`aria-busy`.
3. **Beneficio directo:** Elegir primero los elementos HTML semánticos reduce código frágil y garantiza compatibilidad inmediata con teclado y lectores de pantalla.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-4
cd ejemplo-js-modulo-14-tema-4
npm create vite@latest . -- --template vanilla-ts
npm install
npm install --save-dev vitest jsdom
npm pkg set scripts.test="vitest run"
```

```html
<div id="app">
  <h1>Entrega RF-101</h1>
  <button id="confirm-delivery">Confirmar entrega</button>
  <p id="delivery-feedback" role="status" aria-live="polite"></p>
</div>
```

```ts
export function mountDeliveryButton(button: HTMLButtonElement, feedback: HTMLElement,
  confirmDelivery: () => Promise<void>) {
  const onClick = async () => {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    feedback.textContent = 'Confirmando entrega…';
    try {
      await confirmDelivery();
      feedback.textContent = 'Entrega confirmada';
    } catch { feedback.textContent = 'No se pudo confirmar. Intenta nuevamente.'; }
    finally { button.disabled = false; button.removeAttribute('aria-busy'); }
  };
  button.addEventListener('click', onClick);
  return () => button.removeEventListener('click', onClick);
}
```

```ts
import { mountDeliveryButton } from './ui/delivery-button';

mountDeliveryButton(
  document.querySelector<HTMLButtonElement>('#confirm-delivery')!,
  document.querySelector<HTMLElement>('#delivery-feedback')!,
  () => new Promise<void>((resolve) => setTimeout(resolve, 300)),
);
```

```ts
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mountDeliveryButton } from './delivery-button';

describe('confirmación accesible', () => {
  it('bloquea duplicados y anuncia el resultado', async () => {
    document.body.innerHTML = '<button></button><p role="status"></p>';
    const button = document.querySelector<HTMLButtonElement>('button')!;
    const feedback = document.querySelector<HTMLElement>('p')!;
    let resolve!: () => void;
    const pending = new Promise<void>((done) => { resolve = done; });
    const unmount = mountDeliveryButton(button, feedback, () => pending);
    button.click();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    resolve();
    await pending;
    await Promise.resolve();
    expect(feedback.textContent).toBe('Entrega confirmada');
    expect(button.disabled).toBe(false);
    unmount();
  });
});
```

**Trampa común:** Quitar el contorno de foco con `outline: none` sin ofrecer un `:focus-visible` alternativo o usar `<div>` con `click` en lugar de `<button>`: ambos rompen la operación con teclado y generan fallos críticos de accesibilidad WCAG.

#### Ejercicio verificable 4

En el test de `delivery-button`, ¿por qué después de llamar a `resolve()` y `await pending` se incluye además `await Promise.resolve()` antes de comprobar `expect(feedback.textContent).toBe('Entrega confirmada')`?

**Respuesta esperada:** Porque `await confirmDelivery()` dentro de `onClick` agenda la continuación del bloque `try`/`finally` en la cola de microtasks; hacer `await Promise.resolve()` cede un turno adicional de microtask para asegurar que `onClick` haya terminado de actualizar `feedback.textContent` y `button.disabled = false` antes de las aserciones.

</details>

### Tema 5: Web3 y machine learning en navegador · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar una función de puntuación local y explicable (`deliveryRisk`) que opera 100 % en el navegador sin enviar telemetría sensible a servidores externos.
- Evaluar límites numéricos, sesgos potenciales y explicabilidad de los factores antes de justificar ML en cliente o tecnologías Web3.
- Diseñar señales de riesgo que asistan a una revisión humana en lugar de ejecutar sanciones automáticas opacas.

**Problema real:** Un equipo integra un modelo de caja negra de varios megabytes (o intenta grabar eventos en blockchain sin necesidad real) para penalizar automáticamente a repartidores cuando su GPS pierde señal en un túnel, generando sanciones injustas y exponiendo datos de ubicación a terceros.

**Modelo mental:** Antes de introducir ML pesado en navegador o infraestructura descentralizada, una heurística determinista y local (*pure function*) ofrece latencia cero, privacidad por diseño (los datos nunca salen del dispositivo) y total trazabilidad de qué factor (`batteryRisk`, `gpsRisk`, `delayRisk`) contribuyó al puntaje final.

#### Conceptos clave
- **Modelo explicable:** Algoritmo cuya puntuación puede descomponerse en factores comprensibles y auditables por una persona.
- **Inferencia local (on-device):** Ejecución del cálculo directamente en el navegador del usuario sin transmitir entradas sensibles por la red.
- **Human-in-the-loop:** Principio de diseño donde una señal automática apoya la decisión de una persona en lugar de aplicar consecuencias irreversibles sin supervisión.

#### CÓMO FUNCIONA
```mermaid
flowchart TD
  I[battery, accuracy, minutesLate] --> R["deliveryRisk(): cálculo 100% local"]
  R --> S["score + factores explicables"]
  S --> H["Revisión humana, nunca sanción automática"]
  R -.->|nunca sale del navegador| Net["red/servidor externo"]
```

1. **Entrada y evaluación 100 % local:** La función pura `deliveryRisk()` recibe `battery`, `accuracyMeters` y `minutesLate` directamente en el navegador y calcula el resultado con latencia cero sin cargar modelos ML de varios megabytes.
2. **Salida auditable en vez de caja negra:** Devuelve un `score` acompañado de los factores explicables exactos que lo produjeron, facilitando entender por qué se disparó una alerta (por ejemplo mala precisión GPS en un túnel).
3. **Privacidad y criterio humano:** Los datos nunca abandonan el navegador hacia servidores externos y el resultado se usa como señal para revisión humana, nunca para aplicar sanciones automáticas injustas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-6
cd ejemplo-js-modulo-14-tema-6
npm init -y
npm install --save-dev tsx typescript
```

```ts
interface RiskInput { battery: number; accuracyMeters: number; minutesLate: number }

export function deliveryRisk(input: RiskInput): number {
  // Modelo local explicable; no envía ubicación ni batería a un tercero.
  const batteryRisk = input.battery < 15 ? 0.35 : 0;
  const gpsRisk = input.accuracyMeters > 80 ? 0.35 : 0;
  const delayRisk = Math.min(input.minutesLate / 120, 0.3);
  return Number((batteryRisk + gpsRisk + delayRisk).toFixed(2));
}

console.log(deliveryRisk({ battery: 10, accuracyMeters: 120, minutesLate: 30 }));
```

```bash
npx tsx src/risk/delivery-risk.ts
```

**Trampa común:** Acotar el techo de `delayRisk` con `Math.min(input.minutesLate / 120, 0.3)` sin validar entradas negativas (`minutesLate < 0`), lo que permitiría que una entrega adelantada produzca un término negativo que enmascare una batería crítica o un GPS impreciso.

#### Ejercicio verificable 5

¿Qué valor numérico imprime `deliveryRisk({ battery: 10, accuracyMeters: 120, minutesLate: 30 })` y cómo se descompone cada factor?

**Respuesta esperada:** Imprime `0.95`: `batteryRisk` aporta `0.35` (10 < 15), `gpsRisk` aporta `0.35` (120 > 80) y `delayRisk` aporta `Math.min(30 / 120, 0.3) = 0.25`, sumando `0.35 + 0.35 + 0.25 = 0.95`.

</details>

### Tema 6: Geolocalización, permisos y precisión GPS · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Solicitar seguimiento continuo con `navigator.geolocation.watchPosition` únicamente tras una acción explícita del usuario y ofrecer entrada manual como fallback ante permisos denegados.
- Tratar la precisión (`coords.accuracy`) y el instante de captura (`timestamp`) como parte inseparable de cada coordenada.
- Cancelar el observador con `navigator.geolocation.clearWatch(id)` al reiniciar el seguimiento o al dispararse `pagehide`.

**Problema real:** Una app de entregas solicita geolocalización al cargar la página (lo que provoca rechazo inmediato del permiso), marca automáticamente una entrega como "en destino" con una lectura de antena celular de ±1 200 m de error, y deja `watchPosition` activo drenando la batería tras cerrar la vista.

**Modelo mental:** La Geolocation API no devuelve un punto exacto sino un círculo de incertidumbre (`latitude`, `longitude`, `accuracyMeters`) válido en un instante (`capturedAt`); además, cada llamada a `watchPosition` registra una suscripción de hardware en el navegador que debe emparejarse con `clearWatch(id)` para no duplicar observadores ni agotar la batería.

#### Conceptos clave
- **`watchPosition` / `clearWatch`:** Pareja de métodos de la Geolocation API para iniciar y detener la observación continua de cambios de ubicación.
- **`coords.accuracy`:** Radio de incertidumbre en metros con un nivel de confianza aproximado del 95 % alrededor de la coordenada reportada.
- **Fallback manual:** Alternativa de entrada explícita que mantiene operable el flujo cuando el usuario deniega el permiso o el sensor falla.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ACTION["persona inicia seguimiento"] --> PERMISSION{"permiso"}
    PERMISSION -->|"granted"| WATCH["watchPosition"] --> VALIDATE["precisión + antigüedad"] --> MAP["actualizar mapa"]
    PERMISSION -->|"denied"| FALLBACK["entrada manual / explicación"]
```

1. **Solicitud de permiso bajo acción explícita:** El seguimiento solo pide permiso de geolocalización cuando la persona inicia la acción (no al cargar la página), reduciendo rechazos inmediatos.
2. **Validación de calidad cuando se concede (`granted`):** `watchPosition` emite lecturas continuas que se filtran por precisión (`accuracyMeters`) y antigüedad antes de mover el marcador en el mapa, evitando falsas llegadas por antenas celulares imprecisas (y limpiando el `watchId` al terminar).
3. **Plan B digno ante rechazo (`denied`):** Si el usuario niega el permiso, la interfaz muestra una explicación clara y ofrece entrada manual de ubicación en vez de quedar bloqueada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-7
cd ejemplo-js-modulo-14-tema-7
npm create vite@latest . -- --template vanilla
npm install
```

```js
export function iniciarUbicacion({ onPosition, onError }) {
  if (!('geolocation' in navigator)) throw new Error('Geolocalización no disponible');
  const id = navigator.geolocation.watchPosition(
    ({ coords, timestamp }) => onPosition({
      // Precisión y captura viajan con la coordenada; no son metadatos opcionales.
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracyMeters: coords.accuracy,
      capturedAt: new Date(timestamp).toISOString(),
    }),
    onError,
    { enableHighAccuracy: true, timeout: 10_000, maximumAge: 5_000 },
  );
  return () => navigator.geolocation.clearWatch(id);
}
```

```js
import { iniciarUbicacion } from './location/watch-location';

document.querySelector('#app').innerHTML = `
  <h1>Seguimiento de entrega</h1>
  <button id="share">Compartir ubicación</button>
  <p id="position" role="status">Ubicación no compartida</p>
  <label>Coordenada manual <input id="manual" placeholder="4.6, -74.1"></label>
`;
let detener = () => {};
document.querySelector('#share').addEventListener('click', () => {
  detener();
  detener = iniciarUbicacion({
    onPosition: ({ latitude, longitude, accuracyMeters, capturedAt }) => {
      document.querySelector('#position').textContent =
        `${latitude}, ${longitude}; precisión ±${accuracyMeters} m; ${capturedAt}`;
    },
    onError: (error) => {
      document.querySelector('#position').textContent =
        `No se pudo obtener la ubicación (${error.code}); usa la entrada manual.`;
    },
  });
});
window.addEventListener('pagehide', () => detener(), { once: true });
```

```bash
npm run dev
```

**Trampa común:** Volver a llamar a `iniciarUbicacion(...)` al hacer clic repetidas veces en `#share` sin ejecutar primero `detener()`: se acumulan múltiples `watchPosition` simultáneos disparando callbacks duplicados y consumiendo GPS innecesariamente.

#### Ejercicio verificable 6

En el ejemplo de `main.js`, ¿por qué `detener()` se invoca tanto al inicio del evento `click` en `#share` como dentro del listener `pagehide`?

**Respuesta esperada:** Llamar a `detener()` en el `click` cancela cualquier `watchPosition` previo antes de crear uno nuevo (evitando observadores duplicados), y llamarlo en `pagehide` asegura liberar el sensor GPS cuando el usuario abandona la página.

</details>

### Tema 7: sessionStorage, cookies e IndexedDB · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Seleccionar entre `sessionStorage`, `localStorage`, cookies (`HttpOnly`) e `IndexedDB` según alcance de pestaña, volumen de datos, consultas estructuradas y exposición a XSS.
- Implementar un borrador temporal en `sessionStorage` (`saveDraft`/`loadDraft`) con recuperación segura ante JSON corrupto.
- Explicar por qué las credenciales de sesión nunca deben guardarse en almacenamientos legibles por JavaScript.

**Problema real:** Una aplicación guarda tokens JWT en `localStorage` o `sessionStorage`, permitiendo que cualquier dependencia comprometida o XSS robe la sesión con una sola línea, o guarda borradores en `localStorage` haciendo que dos pestañas abiertas del mismo operador se sobrescriban mutuamente.

**Modelo mental:** Cada mecanismo de almacenamiento del navegador tiene un límite de aislamiento distinto: `sessionStorage` vive aislado por pestaña y se borra al cerrarla (ideal para borradores); `localStorage` persiste entre pestañas del mismo origen; `IndexedDB` ofrece transacciones asíncronas para volúmenes grandes y búsquedas por índice; y las cookies con `HttpOnly` + `Secure` + `SameSite` son el único canal inaccesible desde `document.cookie` para sesiones autenticadas.

#### Conceptos clave
- **`sessionStorage`:** Almacenamiento síncrono clave-valor acotado al ciclo de vida de una única pestaña del navegador.
- **Cookie `HttpOnly`:** Cookie que el navegador envía automáticamente en peticiones HTTP pero oculta a JavaScript para mitigar robo de sesión por XSS.
- **`IndexedDB`:** Base de datos transaccional asíncrona integrada en el navegador, apta para grandes volúmenes de datos estructurados y trabajo offline.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-8
cd ejemplo-js-modulo-14-tema-8
npm create vite@latest . -- --template vanilla
npm install
```

```js
const KEY = 'app:delivery-draft';
export const saveDraft = (draft) => sessionStorage.setItem(KEY, JSON.stringify(draft));
export function loadDraft() {
  try {
    // Incluso el almacenamiento propio se trata como dato externo al leer.
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    sessionStorage.removeItem(KEY);
    return null;
  }
}
```

```js
import { loadDraft, saveDraft } from './storage/delivery-draft';

document.querySelector('#app').innerHTML = `
  <h1>Borrador de entrega</h1>
  <label>Destinatario <input id="recipient" autocomplete="off"></label>
  <p id="storage-status" role="status"></p>
`;
const input = document.querySelector('#recipient');
input.value = loadDraft()?.recipient ?? '';
input.addEventListener('input', () => {
  saveDraft({ recipient: input.value });
  document.querySelector('#storage-status').textContent = 'Borrador guardado en esta pestaña';
});
```

```bash
npm run dev
```

**Trampa común:** Asumir que lo leído de `sessionStorage` siempre es JSON válido del esquema actual: sin un `try/catch` en `loadDraft()`, un valor corrupto o editado manualmente rompe el arranque de toda la pantalla.

#### Ejercicio verificable 7

Si escribes `"Ana Pérez"` en `#recipient`, recargas esa misma pestaña y luego abres la misma URL en una segunda pestaña nueva, ¿qué aparece en `#recipient` en cada pestaña y por qué?

**Respuesta esperada:** En la primera pestaña recargada sigue apareciendo `"Ana Pérez"` porque `sessionStorage` sobrevive a recargas dentro de la misma pestaña; en la segunda pestaña aparece vacío (`""`) porque cada pestaña tiene su propio `sessionStorage` independiente.

</details>

### Tema 8: Expresiones regulares avanzadas y Unicode · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Construir expresiones regulares estrictas con anclas (`^...$`), grupos nombrados (`(?<nombre>...)`), bandera Unicode (`u`) y normalización previa `normalize('NFC')`.
- Escapar entradas dinámicas de usuario de forma segura con `RegExp.escape()` para evitar inyección de metacaracteres en patrones construidos en runtime.
- Reconocer riesgos de *catastrophic backtracking* (ReDoS) y cuándo reemplazar una regex compleja por un parser explícito.

**Problema real:** Una expresión regular sin anclas (`/[A-Z]{2}-\d{4}-\d{6}/`) acepta cadenas con basura alrededor como `"prefijo-CO-2026-000123"`, y construir `new RegExp(busqueda)` sin escapar falla o altera el significado cuando la búsqueda del usuario contiene paréntesis como `"CO-2026 (urgente)"`.

**Modelo mental:** El motor de expresiones regulares de V8 (Irregexp) evalúa patrones mediante retroceso (*backtracking*): las anclas `^` y `$` obligan a validar la cadena completa, `normalize('NFC')` unifica representaciones equivalentes de caracteres Unicode antes de comparar y `RegExp.escape` neutraliza metacaracteres como `(`, `)`, `*` o `+` cuando la búsqueda proviene del usuario.

#### Conceptos clave
- **Grupos de captura nombrados (`(?<country>...)`):** Subpatrones accesibles por nombre en `match.groups`, mejorando legibilidad frente a índices posicionales.
- **Normalización Unicode (`NFC`):** Conversión de secuencias Unicode equivalentes (por ejemplo `e` + acento combinante) a su forma compuesta canónica antes de validar o comparar.
- **Catastrophic backtracking (ReDoS):** Explosión exponencial del tiempo de evaluación de una regex con cuantificadores anidados ambiguos frente a entradas adversarias.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
const busqueda = 'CO-2026 (urgente)';
const patronSeguro = new RegExp(RegExp.escape(busqueda), 'u');
patronSeguro.test('código: CO-2026 (urgente) recibido'); // true, sin que "(" actúe como grupo
```

```bash
mkdir ejemplo-js-modulo-14-tema-9
cd ejemplo-js-modulo-14-tema-9
npm init -y
npm install --save-dev tsx typescript
```

```js
const TRACKING_CODE = /^(?<country>[A-Z]{2})-(?<year>\d{4})-(?<sequence>\d{6})$/u;
export function parseTrackingCode(value) {
  // Las anclas obligan a que toda la entrada cumpla la gramática.
  const match = TRACKING_CODE.exec(value.normalize('NFC'));
  if (!match?.groups) throw new TypeError('Código esperado: CO-2026-000123');
  return { ...match.groups, year: Number(match.groups.year) };
}
```

```ts
import { parseTrackingCode } from './validation/tracking-code.js';

console.log(parseTrackingCode('CO-2026-000123'));
for (const invalid of ['prefijo-CO-2026-000123', 'CO-2026-123']) {
  try {
    parseTrackingCode(invalid);
  } catch (error) {
    console.log(`${invalid}: ${(error as Error).message}`);
  }
}
```

```bash
npx tsx src/demo.ts
```

**Trampa común:** Omitir las anclas `^` y `$` en validadores de formato o usar cuantificadores anidados como `(a+)+$` sobre entradas no confiables: lo primero deja pasar prefijos/sufijos inválidos y lo segundo puede congelar el hilo principal por *backtracking* exponencial.

#### Ejercicio verificable 8

En `parseTrackingCode`, ¿por qué `'prefijo-CO-2026-000123'` lanza `TypeError` si contiene la subcadena válida `CO-2026-000123`?

**Respuesta esperada:** Porque el patrón `/^(?<country>[A-Z]{2})-(?<year>\d{4})-(?<sequence>\d{6})$/u` incluye las anclas `^` y `$`, que exigen que toda la cadena —de principio a fin— coincida con la gramática y rechazan cualquier prefijo o sufijo adicional.

</details>

### Tema 9: Patrones Factory, Strategy, Observer y Pub/Sub · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar el patrón Strategy en JavaScript moderno usando funciones intercambiables (`strategies.fastest`, `strategies.lowBattery`) y `toSorted()` sin mutar los datos de entrada.
- Reconocer cuándo aplicar Factory, Strategy, Observer y Pub/Sub en arquitecturas de frontend.
- Justificar por qué la inyección de dependencias explícita evita el acoplamiento y los problemas de testing de un Singleton global.

**Problema real:** Un planificador de rutas acumula un bloque `if/else if` gigante acoplado a todas las políticas de negocio, muta `delivery.routes` in-place con `.sort()` afectando otras vistas, y guarda la estrategia activa en un Singleton global que contamina los tests paralelos.

**Modelo mental:** En JavaScript las funciones son valores de primera clase: el patrón Strategy se reduce a pasar una función pura que cumple un contrato común `(delivery) => route`, mientras que `toSorted()` devuelve una copia ordenada sin mutar el array original y pasar las dependencias como argumentos elimina el estado global oculto.

#### Conceptos clave
- **Strategy:** Patrón de comportamiento que encapsula algoritmos intercambiables detrás de una interfaz común (en JS, una función) para elegirlos en tiempo de ejecución.
- **Observer / Pub-Sub:** Patrones de notificación donde los productores publican cambios o eventos sin acoplarse a la implementación concreta de los consumidores.
- **Inyección explícita frente a Singleton:** Pasar dependencias por parámetro facilita sustituir implementaciones y aislar pruebas, a diferencia de una instancia global compartida.

#### CÓMO FUNCIONA
```mermaid
classDiagram
    class RoutePlanner { +plan(delivery, strategy) }
    class FastestStrategy { +calculate(delivery) }
    class LowBatteryStrategy { +calculate(delivery) }
    RoutePlanner --> FastestStrategy
    RoutePlanner --> LowBatteryStrategy
```

1. **Contrato común intercambiable:** `FastestStrategy` y `LowBatteryStrategy` comparten la misma firma `calculate(delivery)`, encapsulando cada política de ordenamiento o selección de ruta sin mezclarlas en un `if/else` monolítico.
2. **Inyección en tiempo de ejecución:** `RoutePlanner.plan(delivery, strategy)` recibe la estrategia como parámetro (o función pura en JavaScript) en lugar de depender de un singleton global mutable, facilitando añadir nuevas políticas sin modificar el planificador.
3. **Aislamiento de pruebas y datos:** Al combinar estrategias puras con copias inmutables (`toSorted()`), puedes probar cada estrategia de forma independiente sin contaminar el objeto `delivery` original.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-10
cd ejemplo-js-modulo-14-tema-10
npm init -y
npm install --save-dev tsx typescript
```

```js
export const strategies = {
  fastest: ({ routes }) => routes.toSorted((a, b) => a.minutes - b.minutes)[0],
  lowBattery: ({ routes }) => routes.toSorted((a, b) => a.energy - b.energy)[0],
};
export function planRoute(delivery, strategy) {
  // El planificador depende del contrato función, no de estrategias concretas.
  if (typeof strategy !== 'function') throw new TypeError('Strategy requerida');
  return strategy(delivery);
}
```

```ts
import { planRoute, strategies } from './routing/route-strategy.js';

const delivery = {
  routes: [
    { id: 'rápida', minutes: 20, energy: 40 },
    { id: 'ahorro', minutes: 35, energy: 12 },
  ],
};
console.log(planRoute(delivery, strategies.fastest).id);
console.log(planRoute(delivery, strategies.lowBattery).id);
```

```bash
npx tsx src/demo.ts
```

**Trampa común:** Usar `routes.sort(...)` en lugar de `routes.toSorted(...)` dentro de una estrategia: `.sort()` muta el array `delivery.routes` original como efecto lateral, alterando el orden que reciben otras partes de la aplicación.

#### Ejercicio verificable 9

Con `delivery` y `strategies` del ejemplo, ¿qué imprime `planRoute(delivery, strategies.fastest).id` y `planRoute(delivery, strategies.lowBattery).id`, y el array `delivery.routes` cambia de orden tras ambas llamadas?

**Respuesta esperada:** Imprime `'rápida'` (20 min) y `'ahorro'` (12 de energía), y `delivery.routes` conserva exactamente su orden original porque ambas estrategias utilizan `toSorted()` en lugar de mutar el array in-place.

</details>

### Tema 10: WebSocket y comunicación en tiempo real · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Abrir y cerrar limpiamente una conexión `WebSocket` con cierre explícito (`socket.close(1000, 'view-unmounted')`) al desmontar o salir de la página (`pagehide`).
- Validar cada mensaje recibido con `JSON.parse` dentro de `try/catch` y comprobar su contrato (`id`, `type`) antes de pasarlo a la UI.
- Diseñar estrategias de *heartbeat* y reconexión con *backoff* exponencial evitando duplicar listeners o suscripciones.

**Problema real:** Un cliente WebSocket asume que todo mensaje del servidor autenticado es JSON válido y confía en el evento `open` sin cerrar sockets previos al reconectar: un mensaje malformado derriba el manejador y cada microcorte de red crea una nueva conexión paralela que duplica cada notificación en pantalla.

**Modelo mental:** Un WebSocket mantiene una conexión TCP persistente bidireccional cuyo estado (`connecting`, `connected`, `disconnected`) debe modelarse explícitamente: incluso en un canal autenticado, cada trama entrante es una frontera externa no confiable que debe validarse, y el cierre ordenado con código `1000` evita fugas de sockets en el servidor.

#### Conceptos clave
- **WebSocket:** Protocolo full-duplex sobre una única conexión TCP que permite al servidor empujar eventos al navegador con baja latencia.
- **Heartbeat (ping/pong):** Intercambio periódico de mensajes livianos para detectar conexiones "zombi" caídas silenciosamente por proxies o redes móviles.
- **Backoff exponencial con jitter:** Espera progresivamente mayor con variación aleatoria entre reintentos de reconexión para evitar saturar el servidor tras un reinicio masivo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-12
cd ejemplo-js-modulo-14-tema-12
npm create vite@latest . -- --template vanilla
npm install
npm install --save-dev ws
npm pkg set scripts.socket="node server/socket.mjs"
```

```js
export function connectTracking(url, { onEvent, onState }) {
  const socket = new WebSocket(url);
  socket.addEventListener('open', () => onState('connected'));
  socket.addEventListener('message', ({ data }) => {
    try {
      const event = JSON.parse(data); // El canal autenticado sigue enviando datos no confiables.
      if (typeof event.id !== 'string' || typeof event.type !== 'string') return;
      onEvent(event);
    } catch { onState('invalid-message'); }
  });
  socket.addEventListener('close', () => onState('disconnected'));
  socket.addEventListener('error', () => socket.close());
  return () => socket.close(1000, 'view-unmounted');
}
```

```js
import { WebSocketServer } from 'ws';

const server = new WebSocketServer({ port: 8080 });
server.on('connection', (socket) => {
  socket.send(JSON.stringify({
    id: 'evt-1',
    type: 'tracking.updated',
    status: 'in-transit',
  }));
  socket.on('message', (message) => socket.send(message.toString()));
});
console.log('WebSocket local en ws://localhost:8080');
```

```js
import { connectTracking } from './realtime/tracking-socket';

document.querySelector('#app').innerHTML = `
  <h1>Seguimiento en vivo</h1>
  <p id="connection" role="status">connecting</p>
  <ul id="events"></ul>
`;
const disconnect = connectTracking('ws://localhost:8080', {
  onState: (state) => { document.querySelector('#connection').textContent = state; },
  onEvent: (event) => {
    const item = document.createElement('li');
    item.textContent = `${event.id}: ${event.type}`;
    document.querySelector('#events').append(item);
  },
});
window.addEventListener('pagehide', disconnect, { once: true });
```

```bash
npm run socket
```

```bash
npm run dev
```

**Trampa común:** Volver a crear `new WebSocket(url)` en un reintento sin cerrar ni limpiar la instancia anterior, o insertar los datos del evento con `innerHTML`: lo primero duplica eventos en pantalla y lo segundo abre XSS si algún campo del evento proviene de otro usuario.

#### Ejercicio verificable 10

En `connectTracking`, ¿qué ocurre si el servidor envía una cadena que no es JSON válido (por ejemplo `"ping"`) y qué ocurre si envía `{"id": 123, "type": "tracking.updated"}`?

**Respuesta esperada:** Con `"ping"`, `JSON.parse` lanza un `SyntaxError`, el `catch` invoca `onState('invalid-message')` y la conexión no se rompe; con `{"id": 123, ...}`, `typeof event.id !== 'string'` hace `return` descartando silenciosamente el evento sin llamar a `onEvent`.

</details>

### Tema 11: Typed Arrays, ArrayBuffer y DataView · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Distinguir el búfer de bytes crudos (`ArrayBuffer`) de las vistas tipadas (`Uint8Array`, `DataView`) que interpretan su contenido.
- Decodificar un paquete binario GPS de 8 bytes validando su instancia y longitud exacta (`buffer.byteLength !== 8`) antes de leer.
- Especificar explícitamente el *endianness* (`false` para *big-endian*) con `DataView.getInt32` para que el protocolo no dependa de la arquitectura de CPU.

**Problema real:** Un rastreador GPS envía coordenadas en formato binario *big-endian* (orden de red), pero el cliente JavaScript las lee con `new Int32Array(buffer)`: en procesadores x86/ARM (*little-endian*) los bytes se interpretan al revés y las entregas aparecen en medio del océano.

**Modelo mental:** `ArrayBuffer` es únicamente un bloque contiguo de bytes sin tipo ni orden; los *Typed Arrays* (`Int32Array`, `Float64Array`) leen usando el *endianness* nativo de la máquina (rápidos para cómputo numérico homogéneo), mientras que `DataView` permite leer campos heterogéneos en desplazamientos arbitrarios declarando explícitamente *big-endian* (`false`) o *little-endian* (`true`).

#### Conceptos clave
- **`ArrayBuffer`:** Bloque fijo de memoria binaria cruda que no se lee directamente, sino a través de una vista.
- **`DataView`:** Vista flexible sobre un `ArrayBuffer` que lee y escribe enteros y flotantes en cualquier desplazamiento con *endianness* explícito.
- **Endianness (big-endian / little-endian):** Orden en el que se almacenan los bytes de un número multibyte (byte más significativo primero en big-endian, estándar en protocolos de red).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-13
cd ejemplo-js-modulo-14-tema-13
npm init -y
npm install --save-dev tsx typescript
```

```js
export function decodeGps(buffer) {
  if (!(buffer instanceof ArrayBuffer) || buffer.byteLength !== 8) {
    throw new RangeError('Paquete GPS esperado: 8 bytes');
  }
  const view = new DataView(buffer);
  return {
    // false declara big-endian; el protocolo no depende de la máquina.
    latitudeE6: view.getInt32(0, false),
    longitudeE6: view.getInt32(4, false),
  };
}
```

```ts
import { decodeGps } from './binary/decode-gps.js';

const buffer = new ArrayBuffer(8);
const view = new DataView(buffer);
view.setInt32(0, 4_600_000, false);
view.setInt32(4, -74_100_000, false);
console.log(decodeGps(buffer));
try {
  decodeGps(new ArrayBuffer(7));
} catch (error) {
  console.log((error as Error).message);
}
```

```bash
npx tsx src/demo.ts
```

**Trampa común:** Usar `Int32Array` para decodificar un protocolo de red sin controlar el *endianness* o leer sin comprobar `buffer.byteLength`: lo primero corrompe los valores en arquitecturas con distinto orden de bytes y lo segundo lanza un `RangeError` inesperado o lee basura parcial.

#### Ejercicio verificable 11

En `decodeGps(buffer)`, ¿por qué el segundo argumento de `view.getInt32(0, false)` y `view.getInt32(4, false)` es `false`, y qué ocurre al invocar `decodeGps(new ArrayBuffer(7))`?

**Respuesta esperada:** El argumento `false` fija lectura en *big-endian* independientemente de la CPU del dispositivo; al pasar un `ArrayBuffer` de 7 bytes, la guardia `buffer.byteLength !== 8` lanza `RangeError('Paquete GPS esperado: 8 bytes')` antes de intentar leer.

</details>

### Tema 12: ECMAScript moderno, Temporal e iterator helpers · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Evaluar el estado de estandarización TC39 y el soporte real en navegadores/Node antes de adoptar APIs modernas como `Temporal`, `Array.fromAsync` o *iterator helpers*.
- Aislar capacidades emergentes detrás de un adaptador propio (`formatDeliveryInstant`, `supportsTemporal`) con fallback estable sobre `Date` + `Intl.DateTimeFormat`.
- Consumir generadores asíncronos con `Array.fromAsync()` y validar instantes ISO antes de formatearlos.

**Problema real:** Un proyecto adopta `Temporal` directamente en veinte componentes sin adaptador ni comprobación de soporte; en navegadores que todavía no lo implementan nativamente la aplicación falla con `ReferenceError: Temporal is not defined`, y cargar un polyfill completo sin evaluar su peso infla el bundle inicial innecesariamente.

**Modelo mental:** Las propuestas de ECMAScript recorren etapas TC39 (Stage 0 → Stage 4) y llegan de forma escalonada a V8, SpiderMonkey y JavaScriptCore: encapsular el formato temporal en un adaptador (`src/platform/time.js`) respaldado por `Date` + `Intl` permite aprovechar nuevas APIs cuando existan (`typeof globalThis.Temporal !== 'undefined'`) sin romper los entornos objetivo.

#### Conceptos clave
- **TC39:** Comité técnico de ECMA responsable de evolucionar el estándar ECMAScript mediante etapas de madurez (Stage 0 a Stage 4).
- **`Temporal`:** API moderna de fechas, horas y zonas horarias inmutables diseñada para superar las limitaciones históricas de `Date`.
- **`Array.fromAsync()`:** Método estándar que materializa un iterable asíncrono (como un `async function*`) en un array resolviendo cada elemento en orden.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    NEED["necesidad"] --> STATUS["estado TC39 / estándar"] --> SUPPORT["soporte objetivo"] --> COST["polyfill y tamaño"] --> ADAPTER["adaptador con fallback"]
```

1. **Evaluación disciplinada de propuestas modernas:** Ante una necesidad real (como fechas civiles o `Temporal`), revisas primero su etapa en TC39 y la matriz de soporte de tus navegadores/runtimes objetivo.
2. **Análisis de costo de *polyfill*:** Mides el impacto en kilobytes y rendimiento de incluir un polyfill frente a usar APIs ya estables en todos tus clientes (como `Date` + `Intl` o `Array.fromAsync` donde exista soporte).
3. **Encapsulación detrás de un adaptador:** Ocultas la elección en un módulo propio (`src/platform/time.js`) con *fallback*, de modo que puedas migrar a la API nativa cuando madure el soporte sin reescribir veinte componentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```javascript
async function* paginasDeEntregas() {
  yield { codigo: 'RF-101' };
  yield { codigo: 'RF-102' };
}

const entregas = await Array.fromAsync(paginasDeEntregas());
console.log(entregas.length); // 2
```

```bash
mkdir ejemplo-js-modulo-14-tema-14
cd ejemplo-js-modulo-14-tema-14
npm init -y
npm install --save-dev tsx typescript
```

```js
export function formatDeliveryInstant(iso, timeZone, locale = 'es-CO') {
  const instant = new Date(iso);
  // Date + Intl constituye el fallback estable del contrato de presentación.
  if (Number.isNaN(instant.getTime())) throw new TypeError('Instante inválido');
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(instant);
}

export const supportsTemporal = () => typeof globalThis.Temporal !== 'undefined';
```

```ts
import { formatDeliveryInstant, supportsTemporal } from './platform/time.js';

const iso = '2026-07-15T18:30:00Z';
console.log('Bogotá:', formatDeliveryInstant(iso, 'America/Bogota'));
console.log('Madrid:', formatDeliveryInstant(iso, 'Europe/Madrid'));
console.log('Temporal disponible:', supportsTemporal());
```

```bash
npx tsx src/demo.ts
```

**Trampa común:** Construir `new Date(iso)` y pasarlo directamente a `Intl.DateTimeFormat.format()` sin validar `Number.isNaN(instant.getTime())`: una cadena malformada produce un `Invalid Date` que lanza un `RangeError` genérico lejos de donde entró el dato inválido.

#### Ejercicio verificable 12

En `formatDeliveryInstant(iso, timeZone, locale = 'es-CO')`, ¿qué pasa si se invoca con `formatDeliveryInstant('fecha-invalida', 'America/Bogota')` y por qué `supportsTemporal()` comprueba `typeof globalThis.Temporal !== 'undefined'`?

**Respuesta esperada:** `new Date('fecha-invalida').getTime()` devuelve `NaN`, por lo que `formatDeliveryInstant` lanza `TypeError('Instante inválido')`; `supportsTemporal()` usa `typeof globalThis.Temporal !== 'undefined'` para detectar la capacidad de forma segura sin lanzar `ReferenceError` en runtimes donde `Temporal` aún no existe.

</details>

### Tema 13: Gestión explícita de recursos: using, await using y DisposableStack · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar recursos gestionados síncronos (`[Symbol.dispose]`) y asíncronos (`[Symbol.asyncDispose]`) compatibles con `using` y `await using`.
- Garantizar la liberación determinista de múltiples recursos en orden inverso (LIFO) mediante `DisposableStack`, `use()` y `defer()`.
- Predecir el orden exacto de cierre al salir de un bloque por `return`, finalización normal o excepción.

**Problema real:** Una función que abre una conexión a base de datos, un archivo temporal y una caché usa varios `try/finally` anidados; al añadir un `return` temprano o lanzarse una excepción en el segundo paso, el primer recurso queda abierto fugando descriptores de archivo hasta tumbar el proceso Node.js.

**Modelo mental:** `using` y `await using` ligan la vida de un recurso al alcance léxico del bloque (similar a RAII en C++/Rust o `with` en Python): cuando el bloque termina —sea por `return` o por `throw`—, el motor invoca automáticamente `[Symbol.dispose]()` o `await [Symbol.asyncDispose]()` en estricto orden inverso al de declaración (LIFO), y `DisposableStack` agrupa recursos dinámicos y callbacks `defer()` bajo la misma garantía.

#### Conceptos clave
- **`using` / `await using`:** Declaraciones léxicas de ECMAScript que invocan automáticamente el método de limpieza de un recurso al salir de su bloque.
- **`Symbol.dispose` / `Symbol.asyncDispose`:** Símbolos bien conocidos que definen el contrato de liberación síncrona y asíncrona de un objeto.
- **`DisposableStack`:** Contenedor LIFO que registra varios recursos (`use`) y funciones de limpieza (`defer`) para liberarlos todos juntos al salir del ámbito.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant F as exportar()
    participant A as archivo (await using)
    participant P as pila (DisposableStack)
    F->>A: abre reporte.csv
    F->>P: use(cache) y defer(borrar temporales)
    Note over F: termina el bloque
    F->>P: libera en orden inverso: cierra cache, borra temporales
    F->>A: await cierra reporte.csv
```

1. **Adquisición ligada al alcance del bloque:** Dentro de `exportar()`, declaras `await using archivo = ...` para abrir `reporte.csv` y registras en un `DisposableStack` tanto `use(cache)` como `defer(borrarTemporales)`.
2. **Cierre automático al salir del bloque:** Sin importar si la función termina normalmente, con un `return` temprano o lanzando una excepción, el motor dispara la limpieza automáticamente sin anidar `try/finally`.
3. **Liberación en orden LIFO (inverso):** Primero el `DisposableStack` ejecuta `[Symbol.dispose]()` en orden inverso (cierra `cache` y borra temporales) y finalmente `await using` espera a que `archivo[Symbol.asyncDispose]()` cierre `reporte.csv` de forma segura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
class Conexion {
  constructor(nombre) {
    this.nombre = nombre;
    console.log(`abre ${nombre}`);
  }
  consultar() {
    return `datos de ${this.nombre}`;
  }
  [Symbol.dispose]() {
    console.log(`cierra ${this.nombre}`);
  }
}

class Archivo {
  constructor(ruta) {
    this.ruta = ruta;
    console.log(`abre ${ruta}`);
  }
  async [Symbol.asyncDispose]() {
    await new Promise((listo) => setTimeout(listo, 10)); // simula vaciar el búfer a disco
    console.log(`cierra ${this.ruta}`);
  }
}

function leerRuta() {
  using db = new Conexion('rutas-db');
  return db.consultar(); // db se cierra después de calcular el valor de retorno
}

async function exportar() {
  await using archivo = new Archivo('reporte.csv');
  using pila = new DisposableStack();
  pila.defer(() => console.log('borra temporales'));
  const cache = pila.use(new Conexion('cache'));
  console.log(cache.consultar());
}

console.log(leerRuta());
await exportar();
```

```bash
cd academia-labs/javascript/recursos
node recursos.mjs
```

```text
abre rutas-db
cierra rutas-db
datos de rutas-db
abre reporte.csv
abre cache
datos de cache
cierra cache
borra temporales
cierra reporte.csv
```

**Trampa común:** Declarar un recurso con `[Symbol.asyncDispose]()` usando `using` en vez de `await using`: `using` busca únicamente `[Symbol.dispose]()` y falla con `TypeError`, dejando sin esperar el vaciado asíncrono del recurso.

#### Ejercicio verificable 13

En la salida de `recursos.mjs`, ¿por qué `cierra rutas-db` se imprime **antes** que `datos de rutas-db`, y por qué dentro de `exportar()` se imprime `cierra cache` antes que `borra temporales` y `cierra reporte.csv`?

**Respuesta esperada:** En `leerRuta()`, `db.consultar()` calcula el string `'datos de rutas-db'` y, al salir del bloque por el `return`, `using` ejecuta `db[Symbol.dispose]()` (`cierra rutas-db`) antes de que el llamador imprima el valor retornado; en `exportar()`, los recursos se liberan en orden inverso (LIFO): primero `pila` cierra `cache` (último registrado con `use`) y luego ejecuta `defer` (`borra temporales`), y finalmente `await using` cierra `archivo` (`reporte.csv`).

</details>

### Tema 14: WebAssembly con Rust o C · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Compilar una función pura en Rust a WebAssembly con `wasm-bindgen` e instanciarla de forma asíncrona desde TypeScript (`await init()`).
- Envolver la invocación WASM con un fallback en JavaScript puro para que un fallo al descargar o instanciar el `.wasm` nunca rompa la aplicación.
- Evaluar el coste fijo de carga e instanciación frente al volumen de cómputo antes de decidir si WASM supera a JavaScript optimizado por V8.

**Problema real:** Un equipo reescribe una fórmula aritmética sencilla en Rust/WASM esperando "velocidad nativa", pero el tiempo de descarga, compilación e instanciación del `.wasm` más el cruce de la frontera JS↔WASM hace que la pantalla tarde más que con una sola línea en JavaScript puro.

**Modelo mental:** WebAssembly ejecuta bytecode compilado a código máquina con rendimiento predecible para bucles numéricos densos, procesamiento binario, audio/video o codecs, pero conlleva un coste fijo de carga (`init()`) y serialización al cruzar entre memoria lineal de WASM y el heap de V8; solo compensa cuando el cómputo amortiza ese coste fijo, y siempre conviene mantener un fallback JS para degradación segura.

#### Conceptos clave
- **WebAssembly (WASM):** Formato binario portable de bajo nivel que se ejecuta junto a JavaScript en el navegador o Node.js dentro de un entorno aislado con memoria lineal.
- **`wasm-bindgen`:** Herramienta del ecosistema Rust que genera los enlaces JavaScript/TypeScript necesarios para llamar funciones Rust compiladas a `.wasm`.
- **Fallback JavaScript:** Implementación equivalente en JS que se ejecuta dentro del `catch` si el módulo `.wasm` no puede cargarse o instanciarse.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  L["Carga + instanciación (costo fijo)"] --> C{"¿Suficientes iteraciones para compensar?"}
  C -->|sí| W[WASM gana]
  C -->|no| J[JS puro gana]
  F[".wasm falla o no carga"] --> FB["Fallback JS: funcionalidad no se rompe"]
```

1. **Peaje inicial de carga e instanciación:** Cargar el archivo `.wasm`, compilarlo e instanciarlo —sumado al cruce de memoria JS↔WASM— introduce un coste fijo que puede superar el tiempo total de una operación simple.
2. **Punto de equilibrio por carga de trabajo:** Solo cuando ejecutas suficientes iteraciones de cómputo numérico denso o procesamiento binario amortizas ese coste fijo y WebAssembly supera claramente a JavaScript puro; para cálculos cortos, JS puro gana.
3. **Resiliencia con *fallback* JS:** Si el binario `.wasm` falla al descargarse o el entorno restringe su compilación, la aplicación cae de forma transparente a la implementación en JavaScript para que la funcionalidad nunca se rompa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-5
cd ejemplo-js-modulo-14-tema-5
npm create vite@latest . -- --template vanilla-ts
npm install
cargo init --lib wasm
```

```toml
[package]
name = "route_score"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib", "rlib"]

[dependencies]
wasm-bindgen = "0.2"
```

```rust
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn route_score(distance_km: f64, late_stops: u32) -> f64 {
    // Función pura: fácil de comparar contra la implementación JavaScript.
    distance_km + f64::from(late_stops) * 5.0
}
```

```ts
import init, { route_score } from '../../wasm/pkg/route_score.js';

export async function routeScore(distanceKm: number, lateStops: number) {
  try {
    await init(); // Instancia el módulo antes de invocar sus exportaciones.
    return route_score(distanceKm, lateStops);
  } catch (error) {
    console.warn('WASM no disponible; se usa el fallback JavaScript', error);
    return distanceKm + lateStops * 5;
  }
}
```

```ts
import { routeScore } from './wasm/route-score';

const output = document.querySelector<HTMLOutputElement>('#score')!;
output.value = String(await routeScore(12.5, 2));
```

**Trampa común:** Llamar a `route_score(...)` antes de completar `await init()`, o invocar `await init()` sin comprobar si el coste del cruce JS↔WASM y la descarga del `.wasm` realmente mejoran el rendimiento para un cálculo trivial.

#### Ejercicio verificable 14

En `routeScore(distanceKm, lateStops)`, si el archivo `.wasm` falla al descargarse por un error de red o política CSP, ¿qué valor devuelve `await routeScore(12.5, 2)` y qué queda registrado en consola?

**Respuesta esperada:** El bloque `catch` registra una advertencia (`console.warn('WASM no disponible; se usa el fallback JavaScript', error)`) y calcula el resultado con el fallback JavaScript `12.5 + 2 * 5`, devolviendo `22.5` sin romper la interfaz.

</details>

### Tema 15: Service Workers, PWA y estrategias de caché · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Registrar un Service Worker únicamente en producción (`import.meta.env.PROD`) tras el evento `load` para no competir con la carga inicial.
- Implementar el ciclo de vida completo (`install` para precachear el shell y assets, `activate` para limpiar cachés obsoletas y `fetch` con estrategia *network-first* y fallback `503`).
- Distinguir entre conservar el último estado conocido offline y emitir una confirmación falsa cuando no hay red.

**Problema real:** Un Service Worker cachea indefinidamente `/index.html` con estrategia *cache-first* sin versionar la caché ni limpiar versiones viejas en `activate`: tras desplegar una actualización, los usuarios cargan el HTML antiguo que apunta a chunks JS con hashes que ya no existen en el servidor.

**Modelo mental:** Un Service Worker actúa como un proxy programable en un hilo separado entre la aplicación web, la red y `Cache Storage`: durante `install` prepara la nueva caché versionada (`academia-lab-shell-v1`), durante `activate` elimina cachés de versiones anteriores, y en `fetch` decide por petición si priorizar la red (*network-first*) o la caché (*cache-first*), devolviendo una respuesta explícita `503` si ambos fallan.

#### Conceptos clave
- **Service Worker:** Worker dirigido por eventos que intercepta peticiones de red del origen y gestiona caché offline de forma independiente a la pestaña.
- **Cache Storage API:** Almacenamiento de pares `Request`/`Response` versionable por nombre de caché para servir assets y respuestas offline.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    APP["App web"] --> SW["Service Worker"]
    SW --> CACHE["Cache Storage"]
    SW --> NETWORK["API / red"]
    SW --> QUEUE["cola offline idempotente"]
```

1. **Intercepción centralizada en el Service Worker:** El `Service Worker` corre en un hilo separado y se interpone entre la app web y la red mediante el evento `fetch`.
2. **Enrutamiento según estrategia de caché:** Para el *app shell* versionado (`install`/`activate` limpiando versiones viejas) consulta `Cache Storage`; para datos frescos contacta a la API/red aplicando políticas como *network-first* o *stale-while-revalidate*.
3. **Resiliencia offline con cola idempotente:** Cuando el usuario realiza escrituras sin conexión, el Service Worker o la app las encola localmente con claves idempotentes para reenviarlas sin duplicados cuando vuelve la red.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-js-modulo-14-tema-11
cd ejemplo-js-modulo-14-tema-11
npm create vite@latest . -- --template vanilla-ts
npm install
```

```js
const CACHE = 'academia-lab-shell-v1';
self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const response = await fetch('/index.html');
  const html = await response.text();
  const assets = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((p) => p.startsWith('/assets/'));
  await cache.addAll(['/', '/index.html', ...assets]);
})()));
self.addEventListener('activate', (event) => event.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('academia-lab-shell-') && key !== CACHE).map((key) => caches.delete(key))))
));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).catch(async () =>
    (await caches.match(event.request)) ?? new Response('Sin conexión; recurso no disponible', { status: 503 })));
});
```

```ts
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('No se pudo registrar el Service Worker', error);
    });
  }, { once: true });
}
```

```ts
import { registerServiceWorker } from './pwa/register-service-worker';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <h1>Seguimiento público</h1>
  <p id="tracking">Último estado disponible: en tránsito.</p>
  <button id="refresh">Actualizar estado</button>
`;
document.querySelector('#refresh')!.addEventListener('click', async () => {
  const output = document.querySelector<HTMLElement>('#tracking')!;
  try {
    const response = await fetch('/api/tracking');
    if (!response.ok) throw new Error('API no disponible');
    output.textContent = await response.text();
  } catch {
    output.textContent = 'Sin conexión; se conserva el último estado disponible, no una confirmación nueva.';
  }
});
registerServiceWorker();
```

```bash
npm run build
npm run preview
```

**Trampa común:** Registrar el Service Worker en modo desarrollo (`npm run dev`) o interceptar peticiones `POST` y orígenes de terceros dentro del evento `fetch`: en desarrollo la caché interfiere con HMR de Vite, y cachear mutaciones `POST` puede corromper operaciones no idempotentes.

#### Ejercicio verificable 15

En el manejador `fetch` del Service Worker del ejemplo, ¿por qué comienza con `if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;` y qué devuelve si el usuario está sin conexión y pide un recurso que no estaba en caché?

**Respuesta esperada:** Esa guarda deja pasar sin interceptar peticiones que modifican estado (`POST`/`PUT`/`DELETE`) y peticiones hacia otros orígenes; si una petición `GET` del mismo origen falla sin red y `caches.match(event.request)` devuelve `undefined`, responde con `new Response('Sin conexión; recurso no disponible', { status: 503 })`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **TypeScript avanzado**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **JavaScript Master: TypeScript, WASM y cómputo emergente** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
En un validador alguien escribe `if (cantidad == false)` y acepta `'0'` como válido sin querer. ¿Por qué `==` provoca esa coerción y qué cambia con `===`?

#### Procedimiento recomendado antes de programar (JavaScript Master: TypeScript, WASM y cómputo emergente)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **JavaScript Master: TypeScript, WASM y cómputo emergente** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **JavaScript Master: TypeScript, WASM y cómputo emergente** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JavaScript Master: TypeScript, WASM y cómputo emergente** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **JavaScript Master: TypeScript, WASM y cómputo emergente** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **JavaScript Master: TypeScript, WASM y cómputo emergente** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **JavaScript Master: TypeScript, WASM y cómputo emergente** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/javascript/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/javascript/13).
