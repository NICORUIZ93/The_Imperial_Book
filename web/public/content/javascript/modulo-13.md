# Módulo 13: Proyecto integrador — SPA sin framework

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto integrador — SPA sin framework**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Routing manual con History API**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto integrador — SPA sin framework**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
JavaScript es un lenguaje de **un solo hilo de ejecución** apoyado en un **Event Loop**, Call Stack, Web APIs y colas de microtareas (Promises) y macrotareas (`setTimeout`). Los objetos se enlazan por cadena de prototipos, las funciones forman clausuras (*closures*) sobre su ámbito léxico y nunca debes bloquear el hilo principal con cómputo síncrono pesado. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto integrador — SPA sin framework**.

**Ficha conceptual (las 5 preguntas clave para Proyecto integrador — SPA sin framework):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto integrador — SPA sin framework** dentro de `javascript`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto integrador — SPA sin framework** en proyectos de javascript. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `javascript`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto integrador — SPA sin framework** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto integrador — SPA sin framework**. |


### Tema 1: Routing manual con History API · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar una función pura `resolverRuta(pathname)` capaz de distinguir rutas estáticas, parámetros codificados (`decodeURIComponent`) y rutas no encontradas, verificándola con Vitest.
- Construir un router de SPA con `history.pushState`, evento `popstate` y delegación de clics en `a[data-link]` que respete teclas modificadoras (`Cmd`/`Ctrl`/clic central).
- Exponer un método `destroy()` que retire los listeners globales de `window` y `document`.

**Problema real:** Un router casero intercepta todos los clics en enlaces sin verificar `metaKey`/`ctrlKey`/`button !== 0`, rompiendo la posibilidad de abrir páginas en una pestaña nueva, y falla con 404 o no decodifica `%2D` cuando el usuario navega con los botones Atrás/Adelante del navegador.

**Modelo mental:** La History API cambia la URL visible sin solicitar un nuevo documento HTML al servidor: `history.pushState` apila una entrada nueva (sin disparar `popstate`, por eso el router llama a `renderActual()`), mientras que los botones Atrás/Adelante del navegador sí disparan `popstate` para que la aplicación vuelva a derivar la vista a partir de `location.pathname`.

#### Conceptos clave
- **History API (`pushState` / `popstate`):** Interfaz del navegador para manipular la pila del historial de sesión y reaccionar a navegaciones sin recargar la página.
- **Ruta parametrizada:** Patrón de URL (como `/guias/:numero`) que captura segmentos dinámicos y los decodifica con `decodeURIComponent`.
- **Navegación modificada:** Clic con botón central o teclas `Ctrl`/`Cmd`/`Shift`/`Alt` que el router debe ignorar para preservar el comportamiento nativo del navegador.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-history-router
cd ejemplo-history-router
npm init -y
npm install -D vitest vite
npm pkg set scripts.test="vitest run" scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview"
mkdir src
```

```js
export function resolverRuta(pathname) {
  if (pathname === "/") return { vista: "inicio", parametros: {} };
  if (pathname === "/guias") return { vista: "guias", parametros: {} };
  const detalle = pathname.match(/^\/guias\/([^/]+)$/);
  if (detalle) return { vista: "detalle", parametros: { numero: decodeURIComponent(detalle[1]) } };
  return { vista: "no-encontrada", parametros: {} };
}

export function crearRouter({ renderizar }) {
  const renderActual = () => renderizar(resolverRuta(location.pathname));
  const navegar = (ruta) => { history.pushState({}, "", ruta); renderActual(); };
  const alClick = (evento) => {
    const enlace = evento.target.closest("a[data-link]");
    if (!enlace || evento.defaultPrevented || evento.button !== 0 ||
        evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    navegar(enlace.pathname);
  };
  addEventListener("popstate", renderActual);
  document.addEventListener("click", alClick);
  return { navegar, iniciar: renderActual, destroy: () => {
    removeEventListener("popstate", renderActual);
    document.removeEventListener("click", alClick);
  } };
}
```

```js
import { describe, it, expect } from "vitest";
import { resolverRuta } from "./router.js";

describe("resolverRuta", () => {
  it("resuelve las rutas estáticas", () => {
    expect(resolverRuta("/").vista).toBe("inicio");
    expect(resolverRuta("/guias").vista).toBe("guias");
  });

  it("extrae y decodifica el número del detalle", () => {
    expect(resolverRuta("/guias/RF%2D101")).toEqual({
      vista: "detalle",
      parametros: { numero: "RF-101" },
    });
  });

  it("devuelve no-encontrada ante una ruta desconocida", () => {
    expect(resolverRuta("/otra").vista).toBe("no-encontrada");
  });
});
```

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>Guías</title>
  </head>
  <body>
    <nav>
      <a href="/" data-link>Inicio</a>
      <a href="/guias" data-link>Guías</a>
      <a href="/guias/RF-101" data-link>RF-101</a>
    </nav>
    <main id="app"></main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

```js
import { crearRouter } from "./router.js";

const raiz = document.querySelector("#app");
const router = crearRouter({
  renderizar: ({ vista, parametros }) => {
    raiz.textContent = vista === "detalle" ? `Detalle de ${parametros.numero}` : `Vista: ${vista}`;
  },
});
router.iniciar();
```

```bash
npm test -- src/router.test.js
npm run dev
```

> **Trampa común:** Olvidar configurar fallback a `index.html` en el servidor de producción o llamar a `history.pushState` esperando que dispare `popstate` automáticamente: `pushState` nunca emite `popstate`, y una recarga directa en `/guias/RF-101` devolverá 404 si el servidor estático no redirige rutas desconocidas a `index.html`.

#### Ejercicio verificable 1

En `crearRouter`, ¿por qué la condición de `alClick` comprueba `evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey` antes de llamar a `evento.preventDefault()`?

**Respuesta esperada:** Para interceptar únicamente el clic izquierdo normal; si el usuario pulsa `Cmd`/`Ctrl` + clic o el botón central para abrir el enlace en una pestaña o ventana nueva, el router hace `return` y deja que el navegador ejecute su comportamiento nativo.

</details>

### Tema 2: Estado de aplicación con un store propio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un store mínimo (`getState`, `setState`, `subscribe`) que acepte tanto objetos parciales como actualizaciones funcionales `(estado) => ...`.
- Garantizar inmutabilidad superficial en cada cambio usando `Object.freeze({ ...estado, ...parcial })` para producir referencias nuevas y predecibles.
- Verificar con Vitest el orden de notificaciones, la creación de nuevas referencias y la limpieza efectiva tras invocar `unsubscribe()`.

**Problema real:** Dos componentes mutan directamente propiedades de un objeto global compartido (`estado.filtro = "EN_RUTA"`): una vista no se entera del cambio porque no hubo notificación y los tests se contaminan entre sí al compartir referencias mutables.

**Modelo mental:** El store encapsula el estado dentro de un closure privado y expone un flujo unidireccional: `setState` nunca muta el objeto anterior sino que produce una instantánea congelada nueva (`Object.freeze`) y notifica a cada suscriptor registrado en un `Set`, devolviendo una función de desuscripción que elimina el callback en $O(1)$.

#### Conceptos clave
- **Store:** Contenedor centralizado de estado con API explícita de lectura (`getState`), escritura (`setState`) y observación (`subscribe`).
- **Actualización funcional:** Patrón `setState((estado) => ...)` que deriva el siguiente estado a partir del estado más reciente, evitando condiciones de carrera con valores obsoletos.
- **Inmutabilidad por referencia:** Creación de un nuevo objeto en cada actualización (`store.getState() !== anterior`) que permite detectar cambios comparando referencias.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant A as Acción
    participant S as Store
    participant V as Vista
    V->>S: subscribe(render)
    A->>S: setState(cambio)
    S-->>V: estado nuevo
    V->>S: unsubscribe() al destruirse
```

1. **Suscripción de la vista al store:** Al montarse, la vista registra su función `render` con `store.subscribe(render)` para enterarse de futuros cambios sin acoplar el store a detalles del DOM.
2. **Actualización unidireccional e inmutable:** Cuando ocurre una acción, se invoca `store.setState(cambio)`; el store genera una nueva instantánea congelada (`Object.freeze`) sin mutar la anterior y notifica a todos los suscriptores con el nuevo estado.
3. **Desuscripción al desmontar:** Al destruirse la vista, invoca `unsubscribe()` para retirar su callback del store, evitando fugas de memoria y renders sobre nodos DOM eliminados.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-store
cd ejemplo-store
npm init -y
npm install -D vitest
npm pkg set scripts.test="vitest run"
mkdir src test
```

```js
export function crearStore(estadoInicial) {
  let estado = estadoInicial;
  const listeners = new Set();
  return {
    getState: () => estado,
    setState: (actualizacion) => {
      const parcial = typeof actualizacion === "function"
        ? actualizacion(estado)
        : actualizacion;
      // Crea referencia nueva para que cambios sean observables y predecibles.
      estado = Object.freeze({ ...estado, ...parcial });
      listeners.forEach((listener) => listener(estado));
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
```

```js
import { describe, it, expect, vi } from "vitest";
import { crearStore } from "../src/store.js";

describe("crearStore", () => {
  it("notifica, crea una referencia nueva y respeta la desuscripción", () => {
    const store = crearStore({ filtro: "TODAS" });
    const cabecera = vi.fn();
    const lista = vi.fn();
    store.subscribe(cabecera);
    const desuscribirLista = store.subscribe(lista);
    const anterior = store.getState();

    store.setState({ filtro: "EN_RUTA" });
    expect(cabecera).toHaveBeenCalledTimes(1);
    expect(lista).toHaveBeenCalledTimes(1);
    expect(store.getState()).not.toBe(anterior);

    desuscribirLista();
    store.setState((estado) => ({ filtro: `${estado.filtro}-URGENTE` }));
    expect(cabecera).toHaveBeenCalledTimes(2);
    expect(lista).toHaveBeenCalledTimes(1);
    expect(store.getState().filtro).toBe("EN_RUTA-URGENTE");
  });
});
```

```bash
npm test -- test/store.test.js
```

> **Trampa común:** Congelar el estado con `Object.freeze` en `setState` pero mutar una propiedad anidada (como un array dentro del estado con `.push()`): `Object.freeze` es superficial (*shallow*), por lo que cualquier colección anidada debe copiarse también de forma inmutable al actualizarla.

#### Ejercicio verificable 2

En el test `crearStore`, tras llamar a `desuscribirLista()` y ejecutar `store.setState((estado) => ({ filtro: `${estado.filtro}-URGENTE` }))`, ¿por qué `cabecera` acumula 2 llamadas y `lista` permanece en 1?

**Respuesta esperada:** Porque `subscribe(lista)` devolvió `() => listeners.delete(lista)`; al invocar `desuscribirLista()`, el callback `lista` se eliminó del `Set` interno, de modo que la segunda notificación solo invocó a `cabecera` con el nuevo estado `{ filtro: "EN_RUTA-URGENTE" }`.

</details>

### Tema 3: Consumo de una API real con manejo de errores · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Modelar el estado remoto como una unión discriminada de estados mutuamente excluyentes (`idle`, `loading`, `success`, `error`) en lugar de booleanos sueltos contradictorios.
- Validar la frontera de red comprobando `respuesta.ok`, la estructura del JSON (`Array.isArray`) y cada elemento mediante `parsearGuia`.
- Manejar cancelaciones con `AbortController` ignorando `AbortError` sin sobrescribir la UI con un falso mensaje de error, y cubrir los tres caminos con pruebas unitarias inyectando `fetchImpl`.

**Problema real:** Una pantalla usa dos booleanos independientes (`cargando: true` y `error: "Falló"` simultáneamente) mostrando un spinner junto a un mensaje de error, y además considera válida una respuesta HTTP 500 porque `fetch` no rechaza ante códigos 4xx/5xx.

**Modelo mental:** `fetch` solo rechaza por fallos de red o cancelación (`AbortError`), nunca por estatus HTTP 4xx/5xx; por eso el cliente debe validar tres fronteras en cadena (`respuesta.ok` → forma del JSON → contrato de cada entidad) y publicar un único objeto discriminado `{ tipo: ... }` para que estados imposibles sean irrepresentables.

#### Conceptos clave
- **Estados mutuamente excluyentes:** Modelado mediante un campo discriminador (`tipo: "loading" | "success" | "error"`) que impide combinaciones inválidas de banderas booleanas.
- **Inyección de dependencias (`fetchImpl`):** Parámetro opcional con valor por defecto `fetch` que permite probar el cliente con respuestas simuladas (`new Response(...)`) sin acceder a la red.
- **`AbortError`:** `DOMException` lanzada por `fetch` cuando se cancela la señal de un `AbortController`, indicando cancelación intencional y no un fallo que deba mostrarse al usuario.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-api-client
cd ejemplo-api-client
npm init -y
npm install -D vitest
npm pkg set scripts.test="vitest run"
mkdir src test
```

```js
export function parsearGuia(valor) {
  if (typeof valor?.numero !== "string" || typeof valor?.estado !== "string") {
    throw new TypeError("Guía inválida");
  }
  return { numero: valor.numero, estado: valor.estado };
}
```

```js
import { parsearGuia } from "./parsear-guia.js";

export async function cargarGuias(store, { fetchImpl = fetch, signal } = {}) {
  store.setState({ remoto: { tipo: "loading" } });
  try {
    const respuesta = await fetchImpl("/api/guias.json", { signal });
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const json = await respuesta.json();
    if (!Array.isArray(json)) throw new TypeError("Respuesta de guías inválida");
    // parsearGuia valida cada frontera antes de entrar al dominio.
    const guias = json.map(parsearGuia);
    store.setState({ remoto: { tipo: "success", guias } });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    console.error("Carga de guías", error);
    store.setState({ remoto: {
      tipo: "error",
      mensaje: "No pudimos cargar las entregas. Intenta de nuevo.",
    } });
  }
}
```

```js
import { describe, it, expect, vi } from "vitest";
import { cargarGuias } from "../src/cargar.js";

function crearStoreFalso() {
  const tipos = [];
  return { tipos, setState: (cambio) => tipos.push(cambio.remoto.tipo) };
}

const responder = (status, cuerpo) => async () =>
  new Response(JSON.stringify(cuerpo), { status });

describe("cargarGuias", () => {
  it("pasa de loading a success con datos válidos", async () => {
    const store = crearStoreFalso();
    await cargarGuias(store, { fetchImpl: responder(200, [{ numero: "RF-101", estado: "EN_RUTA" }]) });
    expect(store.tipos).toEqual(["loading", "success"]);
  });

  it("trata un HTTP 500 como error aunque el cuerpo sea JSON", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const store = crearStoreFalso();
    await cargarGuias(store, { fetchImpl: responder(500, []) });
    expect(store.tipos).toEqual(["loading", "error"]);
  });

  it("trata un JSON con forma inválida como error", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const store = crearStoreFalso();
    await cargarGuias(store, { fetchImpl: responder(200, { guias: [] }) });
    expect(store.tipos).toEqual(["loading", "error"]);
  });
});
```

```bash
npm test -- test/cargar.test.js
```

**Trampa común:** Tratar el `AbortError` dentro del `catch` como un error normal y ejecutar `store.setState({ remoto: { tipo: "error", ... } })`: al cancelar una petición cuando el usuario cambia de ruta, se contaminaría el estado global con un error falso de la vista abandonada.

#### Ejercicio verificable 3

En `cargarGuias`, ¿por qué el test `"trata un HTTP 500 como error aunque el cuerpo sea JSON"` pasa a pesar de que `responder(500, [])` devuelve una promesa resuelta con un array JSON válido?

**Respuesta esperada:** Porque `cargarGuias` verifica explícitamente `if (!respuesta.ok) throw new Error(\`HTTP ${respuesta.status}\`)` antes de leer el cuerpo; al ser `500`, `respuesta.ok` es `false`, entra al `catch` y registra la transición `["loading", "error"]`.

</details>

### Tema 4: Conectando todo — el patrón completo de una SPA · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Ensamblar router, store, vistas y cliente de API en un *composition root* (`crearAplicacion`) sin dependencias globales ocultas.
- Garantizar el ciclo de vida limpio de cada vista ejecutando `vistaActual.destroy()` y `raiz.replaceChildren()` antes de montar la ruta siguiente.
- Gestionar el foco accesible al cambiar de ruta (`titulo.tabIndex = -1; titulo.focus()`) y cancelar tanto la suscripción al store como el `fetch` activo al abandonar `/guias`.

**Problema real:** Al navegar repetidamente entre `/guias` y `/`, cada visita deja una suscripción viva en el store y una petición `fetch` sin cancelar; tras diez cambios de ruta, una sola actualización del store ejecuta diez callbacks sobre nodos DOM desconectados y la respuesta tardía de `/guias` pisa el estado actual.

**Modelo mental:** En una SPA sin framework, la navegación es un ciclo explícito de *desmontar → limpiar contenedor → montar*: el *composition root* posee la referencia a `vistaActual` y exige que toda vista devuelva `{ destroy() }`, asegurando simetría perfecta entre los recursos adquiridos al entrar (`subscribe`, `AbortController`) y los liberados al salir.

#### Conceptos clave
- **Composition root:** Punto único de entrada (`crearAplicacion`) donde se instancian e inyectan todas las dependencias de la aplicación.
- **Ciclo de vida de vista (`destroy()`):** Contrato de limpieza que toda vista expone para cancelar peticiones en curso, desuscribirse del store y liberar listeners antes de desmontarse.
- **Gestión de foco en SPA:** Movimiento explícito del foco al `<h1>` de la nueva vista (`tabIndex = -1`) para que usuarios de teclado y lectores de pantalla sepan que la pantalla cambió.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    ROUTER["URL y router"] --> VIEW["vista activa"] --> ACTION["acción del usuario"] --> API["caso de uso / API"] --> STORE["store inmutable"] --> VIEW
```

1. **Enrutamiento y ciclo de vida de la vista:** El `router` interpreta la URL, ejecuta `destroy()` sobre la vista anterior (limpiando listeners, suscripciones y `AbortController`) y monta la nueva vista activa en el contenedor.
2. **Flujo de acción hacia el backend y el store:** Una interacción del usuario dispara un caso de uso o llamada a la API; con la respuesta, se actualiza el store inmutable en un solo punto.
3. **Cierre reactivo del ciclo:** El store notifica a la vista activa, que vuelve a renderizar el estado actualizado cerrando un bucle unidireccional predecible sin dependencias de frameworks.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
mkdir ejemplo-spa-completa
cd ejemplo-spa-completa
npm init -y
npm install -D vite
npm pkg set scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview"
mkdir -p src/router src/estado src/api src/vistas public/api
cp ../ejemplo-history-router/src/router.js src/router/router.js
cp ../ejemplo-store/src/store.js src/estado/store.js
cp ../ejemplo-api-client/src/cargar.js src/api/cargar.js
cp ../ejemplo-api-client/src/parsear-guia.js src/api/parsear-guia.js
```

```json
[
  { "numero": "RF-101", "estado": "EN_RUTA" },
  { "numero": "RF-102", "estado": "ENTREGADA" }
]
```

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>SPA de guías</title>
  </head>
  <body>
    <nav>
      <a href="/" data-link>Inicio</a>
      <a href="/guias" data-link>Guías</a>
      <a href="/no-existe" data-link>Ruta rota</a>
    </nav>
    <main id="app"></main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

```js
function crearTitulo(raiz, texto) {
  const titulo = document.createElement("h1");
  titulo.textContent = texto;
  titulo.tabIndex = -1;
  raiz.append(titulo);
  titulo.focus();
}

export function crearVistaInicio(raiz) {
  crearTitulo(raiz, "Seguimiento de guías");
  return { destroy() {} };
}

export function crearVistaGuias(raiz, { store, cliente }) {
  crearTitulo(raiz, "Guías");
  const contenido = document.createElement("div");
  contenido.setAttribute("aria-live", "polite");
  raiz.append(contenido);

  const pintar = ({ remoto }) => {
    if (remoto.tipo === "loading") contenido.textContent = "Cargando…";
    if (remoto.tipo === "error") contenido.textContent = remoto.mensaje;
    if (remoto.tipo === "success") {
      const lista = document.createElement("ul");
      for (const guia of remoto.guias) {
        const item = document.createElement("li");
        item.textContent = `${guia.numero}: ${guia.estado}`;
        lista.append(item);
      }
      contenido.replaceChildren(lista);
    }
  };

  const desuscribir = store.subscribe(pintar);
  const controlador = new AbortController();
  cliente.cargarGuias(store, { signal: controlador.signal });
  // destroy deja de escuchar el store y cancela la petición en curso.
  return { destroy() { controlador.abort(); desuscribir(); } };
}

export function crearVista404(raiz) {
  crearTitulo(raiz, "Página no encontrada");
  return { destroy() {} };
}
```

```js
import { crearRouter } from "./router/router.js";
import { crearStore } from "./estado/store.js";
import { crearVistaGuias, crearVistaInicio, crearVista404 } from "./vistas/index.js";

export function crearAplicacion(raiz, dependencias) {
  const store = crearStore({ remoto: { tipo: "idle" }, filtro: "TODAS" });
  let vistaActual = { destroy() {} };

  const renderizar = (ruta) => {
    // El ciclo de vida anterior termina antes de montar el siguiente.
    vistaActual.destroy();
    raiz.replaceChildren();
    if (ruta.vista === "inicio") vistaActual = crearVistaInicio(raiz);
    else if (ruta.vista === "guias") {
      vistaActual = crearVistaGuias(raiz, { store, cliente: dependencias.cliente });
    } else vistaActual = crearVista404(raiz);
  };

  const router = crearRouter({ renderizar });
  router.iniciar();
  return { destroy() { vistaActual.destroy(); router.destroy(); } };
}
```

**Trampa común:** Llamar a `cliente.cargarGuias(store, ...)` antes de suscribir la vista al store (`store.subscribe(pintar)`): la transición síncrona `{ tipo: "loading" }` ocurre antes de registrar `pintar`, por lo que el usuario nunca ve el indicador `"Cargando…"`.

#### Ejercicio verificable 4

En `crearVistaGuias`, ¿qué dos recursos se liberan dentro de `destroy()` y qué problema ocurriría si olvidaras `controlador.abort()` al navegar rápidamente desde `/guias` hacia `/`?

**Respuesta esperada:** Se liberan la petición HTTP en curso (`controlador.abort()`) y la suscripción al store (`desuscribir()`); sin `controlador.abort()`, la petición seguiría descargando datos innecesarios y al completarse actualizaría el store en segundo plano pese a haber abandonado la vista.

</details>

#### Comprueba lo construido

Verifica en el navegador que navegar entre rutas crea una vista nueva y desmonta la anterior limpiando todos sus listeners (`destroy()`), evitando fugas de memoria al alternar rutas repetidamente:

```bash
npm run build
npm test
```

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Routing manual con History API**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto integrador — SPA sin framework** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucle `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 10)` imprime `3, 3, 3`. ¿Qué cambia si reemplazas `var` por `let` y por qué?

#### Procedimiento recomendado antes de programar (Proyecto integrador — SPA sin framework)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto integrador — SPA sin framework** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto integrador — SPA sin framework** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — SPA sin framework** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Proyecto integrador — SPA sin framework** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Proyecto integrador — SPA sin framework** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Proyecto integrador — SPA sin framework** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 12](/curso/javascript/12) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **javascript**.
