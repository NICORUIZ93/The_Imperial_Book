# Módulo 7: Gestión de estado global

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Gestión de estado global**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Zustand — stores mínimos sin boilerplate**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Gestión de estado global**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Gestión de estado global**.

**Ficha conceptual (las 5 preguntas clave para Gestión de estado global):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Gestión de estado global** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Gestión de estado global** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Gestión de estado global** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Gestión de estado global**. |


### Tema 1: Zustand — stores mínimos sin boilerplate · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un store global minimalista con `create` de Zustand (`useFiltroStore`) que agrupe estado y acciones sin necesidad de `<Provider>`.
- Suscribir componentes (`BarraFiltro`, `PanelEnvios`) únicamente a la porción de estado que necesitan mediante selectores (`state => state.zona`).
- Comparar el rendimiento de suscripción selectiva de Zustand frente a un Context API compartido.

**Problema real:** Un componente consume el store haciendo `const { zona } = useFiltroStore()` sin selector. Aunque ese componente solo muestra `zona`, cada vez que otra parte de la app actualiza un contador o notificación en el mismo store, el componente se re-renderiza innecesariamente porque está suscrito al objeto completo del store.

**Modelo mental:** Un store de Zustand vive fuera del árbol de React y expone un hook basado en `useSyncExternalStore`. Cuando pasas un selector (`state => state.zona`), Zustand compara el valor seleccionado anterior con el nuevo y solo re-renderiza ese componente si su porción específica cambió.

#### Conceptos clave
- **Store:** Contenedor externo al árbol de componentes que mantiene estado compartido y funciones (`set`, `get`) para actualizarlo.
- **Selector:** Función (`state => state.zona`) pasada al hook del store que extrae un subconjunto mínimo del estado para lograr re-renders selectivos.
- **Sin Provider:** Característica de Zustand donde cualquier componente puede importar y usar el hook del store directamente sin envolver la aplicación en proveedores de contexto.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Estado global necesario"]
    
    B["Complexity?"]
    B -->|Mínimo| C["Zustand<br/>create, sin Provider<br/>Suscripción selectiva"]
    B -->|Máximo| D["Redux Toolkit<br/>Slices, Actions<br/>Mucho boilerplate"]
    
    E["¿Es React?"]
    E -->|Sí, estado pequeño| F["Context API<br/>Provider + Hook<br/>Nativo de React"]
    
    style C fill:#e8f5e9
    style F fill:#e8f5e9
    style D fill:#fff3e0
```

1. **Store externo sin boilerplate (`Zustand`):** Cuando el estado global necesita ser compartido entre muchas ramas sin envolver la app en múltiples Providers, `create((set, get) => ...)` define estado y acciones en un bloque compacto fuera del árbol de React.
2. **Suscripción granular por selector:** Al consumir con `useCarrito(state => state.items)`, Zustand compara solo la porción seleccionada mediante `useSyncExternalStore` y únicamente re-renderiza ese componente cuando `items` cambia, a diferencia de Context API que re-renderiza a todos los consumidores.
3. **Criterio frente a Context y Redux Toolkit:** Deja Context para datos pequeños y poco cambiantes (tema, idioma), Zustand para estado global ágil con selectores y Redux Toolkit solo cuando el proyecto exige convenciones estrictas y ecosistema de slices/middleware a gran escala.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const useCarrito = create((set, get) => ({
  items: [],
  agregar: (item) => set(state => ({ items: [...state.items, item] })),
  total: () => get().items.reduce((s, i) => s + i.precio, 0),
}));

function Carrito() {
  const items = useCarrito(state => state.items); // solo re-renderiza si `items` cambia
  return <ul>{items.map(i => <li key={i.id}>{i.nombre}</li>)}</ul>;
}
```

```jsx
import { create } from 'zustand';

const useFiltroStore = create((set) => ({
  zona: 'todas',
  setZona: (zona) => set({ zona }),
}));

function BarraFiltro() {
  const zona = useFiltroStore(state => state.zona); // solo re-renderiza si `zona` cambia
  const setZona = useFiltroStore(state => state.setZona);
  return (
    <select value={zona} onChange={e => setZona(e.target.value)} aria-label="Zona">
      <option value="todas">Todas</option>
      <option value="norte">Norte</option>
      <option value="sur">Sur</option>
    </select>
  );
}

function PanelEnvios() {
  const zona = useFiltroStore(state => state.zona);
  return <p>Mostrando envíos de: {zona}</p>;
}

export default function App() {
  // Sin Provider: los dos componentes leen el mismo store.
  return (
    <main>
      <BarraFiltro />
      <PanelEnvios />
    </main>
  );
}
```

```bash
npm install zustand
npm run dev
```

> **Trampa común:** Devolver un objeto literal nuevo dentro de un selector (`useFiltroStore(state => ({ zona: state.zona, setZona: state.setZona }))`) sin `useShallow`: en cada cambio del store se crea un objeto con nueva referencia, causando re-renders infinitos o innecesarios. Prefiere llamadas separadas por valor primitivo o usa `useShallow`.

#### Ejercicio verificable 1

En `BarraFiltro`, el código usa dos llamadas separadas a `useFiltroStore` (`state => state.zona` y `state => state.setZona`) en lugar de `const { zona, setZona } = useFiltroStore()`. Si mañana agregas un campo `busqueda` al store, ¿qué ventaja tiene mantener selectores individuales?

**Respuesta esperada:** Cuando cambie `busqueda`, `BarraFiltro` y `PanelEnvios` no se re-renderizarán porque sus selectores solo observan `zona` y `setZona` (que no cambiaron); sin selector, ambos se re-renderizarían ante cualquier cambio en el store.

</details>

### Tema 2: Redux Toolkit — slices y ceremonia · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir un slice con `createSlice` (`filtroSlice`), configurar el store con `configureStore` y conectarlo a React mediante `<Provider>`.
- Leer y actualizar estado global desde `BarraFiltro` y `PanelEnvios` usando `useSelector` y `useDispatch`.
- Evaluar el equilibrio entre la estructura y trazabilidad de Redux Toolkit (acciones tipadas, DevTools, middleware) y la menor ceremonia de Zustand.

**Problema real:** Un equipo adopta Redux Toolkit para un único filtro de zona en una app pequeña y termina manteniendo archivos de slices, actions, store y `<Provider>` por cada pequeño estado de UI; a la inversa, en un equipo grande con flujos complejos y auditoría de acciones, omitir una arquitectura predecible con acciones nombradas dificulta rastrear qué evento mutó el estado en Redux DevTools.

**Modelo mental:** Redux Toolkit organiza el estado global en un único árbol dividido en *slices* (porciones por dominio). Los componentes nunca modifican el estado directamente: despachan objetos de acción (`dispatch(setZona('norte'))`) que el reducer procesa de forma predecible usando Immer por debajo para producir un nuevo estado inmutable.

#### Conceptos clave
- **Slice:** Módulo creado con `createSlice` que agrupa el nombre, el `initialState`, los reducers y los action creators de un dominio específico.
- **Immer:** Librería integrada en Redux Toolkit que permite escribir sintaxis aparentemente mutable (`state.zona = action.payload`) dentro de los reducers mientras genera actualizaciones inmutables seguras.
- **useDispatch / useSelector:** Hooks de `react-redux` para enviar acciones al store y suscribirse selectivamente a una porción del estado global.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const carritoSlice = createSlice({
  name: 'carrito',
  initialState: { items: [] },
  reducers: {
    agregar: (state, action) => { state.items.push(action.payload); }, // Immer permite "mutar" de forma segura
  },
});
```

```jsx
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';

const filtroSlice = createSlice({
  name: 'filtro',
  initialState: { zona: 'todas' },
  reducers: {
    setZona: (state, action) => { state.zona = action.payload; }, // Immer permite "mutar" de forma segura
  },
});
const { setZona } = filtroSlice.actions;
const store = configureStore({ reducer: { filtro: filtroSlice.reducer } });

function BarraFiltro() {
  const zona = useSelector(state => state.filtro.zona);
  const dispatch = useDispatch();
  return (
    <select value={zona} onChange={e => dispatch(setZona(e.target.value))} aria-label="Zona">
      <option value="todas">Todas</option>
      <option value="norte">Norte</option>
      <option value="sur">Sur</option>
    </select>
  );
}

function PanelEnvios() {
  const zona = useSelector(state => state.filtro.zona);
  return <p>Mostrando envíos de: {zona}</p>;
}

export default function App() {
  return (
    <Provider store={store}>
      <BarraFiltro />
      <PanelEnvios />
    </Provider>
  );
}
```

```bash
npm install @reduxjs/toolkit react-redux
npm run dev
```

> **Trampa común:** Escribir en un reducer de `createSlice` tanto una mutación directa (`state.zona = action.payload`) como un `return` de un nuevo objeto en la misma rama: Immer lanza un error porque cada reducer debe o mutar el borrador `state` o devolver un estado nuevo, nunca ambas cosas a la vez.

#### Ejercicio verificable 2

En `filtroSlice`, la línea `setZona: (state, action) => { state.zona = action.payload; }` parece mutar `state` directamente, lo cual en React y Redux clásico rompería la detección de cambios. ¿Por qué funciona correctamente dentro de `createSlice`?

**Respuesta esperada:** Porque `createSlice` envuelve automáticamente los reducers con Immer, que intercepta las asignaciones sobre un proxy borrador (`draft`) y produce un objeto de estado nuevo e inmutable para que `useSelector` detecte el cambio.

</details>

### Tema 3: Estado de servidor vs estado de cliente, y cuándo no necesitas nada de esto · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Clasificar cada dato de una aplicación React según su naturaleza: estado de servidor (TanStack Query), estado global de cliente (Zustand/Context) o estado local de UI (`useState`).
- Diagnosticar los problemas ocultos de copiar respuestas de API dentro de un store de cliente como `useFiltroStore`.
- Evitar la sobre-ingeniería manteniendo en `useState` local todo estado que solo concierne a un componente o su subárbol inmediato.

**Problema real:** Un equipo guarda la lista `envios` proveniente de la API dentro de `useFiltroStore` en Zustand. Al poco tiempo aparecen datos desactualizados cuando otro operador entrega un paquete, no hay deduplicación ni revalidación al volver a la pestaña, y el equipo termina reimplementando manualmente caché, `isLoading`, `error` y timeouts que TanStack Query ya resolvía.

**Modelo mental:** El estado de servidor es una **caché local de datos ajenos** que pueden cambiar sin que tu navegador lo sepa (necesita frescura, invalidación y reintentos); el estado de cliente es **propiedad exclusiva del navegador** (tema, filtros globales, modal abierto). Usar la herramienta adecuada para cada categoría evita duplicar fuentes de verdad.

#### Conceptos clave
- **Estado de servidor:** Datos persistidos remotamente de los que el cliente solo mantiene una copia temporal susceptible de quedar obsoleta (requiere caché e invalidación).
- **Estado global de cliente:** Estado puramente de UI compartido por ramas lejanas del árbol sin respaldo en servidor (como el filtro de zona activo o el tema visual).
- **Estado local de UI:** Estado efímero que solo afecta a un componente (como si un modal o menú desplegable está abierto) y pertenece a `useState`.

#### REGLA PRÁCTICA
Si el dato vive en un servidor remoto y necesita cache/revalidación (la lista de envíos), usa TanStack Query; si es estado de UI compartido entre componentes lejanos sin servidor detrás (un filtro global), usa Zustand; si solo un componente lo necesita (un modal abierto), usa `useState` local.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```
Estado de servidor (API, cache, expiración) → TanStack Query
Estado de cliente puro (modal abierto, tema) → Zustand / Context / useState local
Estado usado en un único componente → useState local, sin ninguna librería global
```

```jsx
import { create } from 'zustand';

// Mal: mezclar estado de servidor dentro del store de cliente
const useFiltroStore = create((set) => ({
  zona: 'todas',
  envios: [], // esto no debería vivir aquí
  setEnvios: (envios) => set({ envios }),
}));

export default function App() {
  const envios = useFiltroStore(state => state.envios);
  const setEnvios = useFiltroStore(state => state.setEnvios);
  return (
    <main>
      <button onClick={() => setEnvios([{ id: 'RF-4471' }])}>Cargar una vez</button>
      <ul>{envios.map(envio => <li key={envio.id}>{envio.id}</li>)}</ul>
      <p>Nadie vuelve a pedir esta lista: no hay caché por zona, ni revalidación, ni invalidación.</p>
    </main>
  );
}
```

```bash
npm install zustand
npm run dev
```

**Trampa común:** Subir un estado puramente local (como `modalConfirmacionAbierto`) a un store global de Zustand «por si acaso»: eso acopla un componente sencillo al store global y hace que el modal se quede abierto si el usuario navega a otra pantalla y regresa sin resetearlo manualmente.

#### Ejercicio verificable 3

En el panel de RutaFlow tienes tres datos: (1) la lista de envíos devuelta por `/api/envios`, (2) la zona seleccionada que leen tanto `BarraFiltro` en la cabecera como `PanelEnvios`, y (3) si el modal de confirmación de un envío concreto está abierto. ¿Dónde debe vivir cada uno?

**Respuesta esperada:** (1) La lista de envíos en **TanStack Query** (estado de servidor con caché e invalidación); (2) la zona seleccionada en **Zustand** o Context (estado global de cliente compartido entre ramas); y (3) el modal abierto en **`useState` local** dentro del componente que lo muestra.

</details>

### Tema 4: Jotai y XState como alternativas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Modelar un flujo estricto de confirmación de entrega (`inactivo`, `confirmando`, `exito`, `error`) como una máquina de estados finitos con `createMachine` y `useMachine` de XState.
- Comprobar cómo XState ignora estructuralmente transiciones inválidas (como recibir `EXITO` estando en `inactivo`).
- Construir estado atómico y átomos derivados con `atom`, `useAtom` y `useAtomValue` de Jotai como alternativa descentralizada a un store único.

**Problema real:** En un flujo de confirmación implementado con `useReducer`, un doble clic o una respuesta tardía despacha `EXITO` cuando la UI ya volvió a `inactivo` o `CONFIRMAR` cuando ya está en `confirmando`, disparando dos peticiones simultáneas de entrega porque el reducer acepta cualquier acción en cualquier estado.

**Modelo mental:** Jotai descompone el estado global en piezas mínimas (átomos) que se componen de abajo hacia arriba con dependencias reactivas automáticas. XState, en cambio, restringe el espacio de estados a un grafo explícito: cada estado declara exactamente qué eventos acepta y a qué estado transita, haciendo imposibles los estados inválidos por diseño.

#### Conceptos clave
- **Máquina de estados finitos (FSM):** Modelo matemático con un conjunto finito de estados y transiciones explícitas disparadas por eventos, donde estar en exactamente un estado a la vez garantiza reglas estrictas de flujo.
- **Átomo (Jotai):** Unidad mínima e independiente de estado global (`atom(valor)`) a la que los componentes se suscriben de forma granular sin selectores manuales.
- **Átomo derivado:** Átomo de solo lectura (`atom(get => ...)`) cuyo valor se recalcula automáticamente cuando cambian los átomos de los que depende.

#### LA ANALOGÍA
XState modela estado como una máquina de estados finitos con transiciones explícitamente definidas; un estado solo puede alcanzarse desde las transiciones que la máquina efectivamente declara, rechazando cualquier otra.
**Conceptos clave:** modelo atómico frente a store centralizado, máquinas de estado explícitas.

Jotai modela el estado global como átomos independientes y pequeños (`const contadorAtom = atom(0)`) en vez de un único store centralizado grande, permitiendo componer átomos derivados a partir de otros átomos como valores calculados a partir de otros, con una granularidad de suscripción naturalmente fina dado que cada átomo es independiente por diseño. Quizá encuentres Recoil en proyectos antiguos, con un modelo parecido de "atoms" y "selectors": no lo uses en código nuevo, porque ya no se mantiene (su última versión en npm es de febrero de 2024 y un mantenedor lo confirmó en [el issue #2288](https://github.com/facebookexperimental/Recoil/issues/2288)); Jotai cubre el mismo modelo atómico.

XState modela estado como una máquina de estados finitos explícita, con estados nombrados y transiciones explícitamente definidas entre ellos (por ejemplo, un estado "inactivo" que solo puede transicionar a "cargando" ante cierto evento, que a su vez solo puede transicionar a "éxito" o "error"), apropiado específicamente para flujos con reglas de transición complejas y estrictas donde ciertos estados simplemente no deberían ser alcanzables desde ciertos otros estados, una garantía estructural que un simple `useState`/`useReducer` no impone por sí solo (nada impide, en un reducer simple, escribir una transición de estado lógicamente inválida por error, mientras que una máquina de estados de XState rechaza explícitamente transiciones no definidas).

**Analogía:** Jotai es como gestionar el inventario mediante etiquetas individuales pequeñas e independientes en cada producto, en vez de un único gran libro de inventario centralizado; XState es como un diagrama de flujo estricto de un proceso de fábrica, donde cada estación solo puede recibir el producto desde ciertas estaciones anteriores específicas, rechazando explícitamente cualquier secuencia de transición no contemplada en el diagrama.

**¿Por qué es importante?** Jotai ofrece un modelo atómico con granularidad fina por diseño; XState aporta garantías estructurales sobre qué transiciones de estado son válidas, apropiado para flujos con reglas de transición complejas y estrictas.

**Diagrama:**

```mermaid
stateDiagram-v2
    [*] --> Inactivo
    Inactivo --> Confirmando: CONFIRMAR
    Confirmando --> Exito: EXITO
    Confirmando --> Error: ERROR
    Error --> Confirmando: CONFIRMAR
    Exito --> [*]
    
    note right of Inactivo
        No acepta EXITO ni ERROR
    end note
    note right of Confirmando
        Solo transita a Exito o Error
    end note
```

---

#### CÓMO FUNCIONA

1. **Transiciones estrictamente permitidas:** La máquina creada con `createMachine` arranca en `Inactivo` y declara explícitamente qué eventos acepta cada estado; `Inactivo` solo reacciona a `CONFIRMAR` para pasar a `Confirmando` e ignora por completo eventos fuera de lugar como `EXITO` o `ERROR`.
2. **Resolución controlada y recuperación:** Desde `Confirmando`, únicamente puede salir hacia `Exito` (estado final) o hacia `Error`; si llega a `Error`, volver a despachar `CONFIRMAR` permite reintentar de forma predecible sin estados contradictorios.
3. **Prevención de estados imposibles:** A diferencia de múltiples booleanos o un `useReducer` permisivo donde un doble clic dispara peticiones simultáneas, XState descarta eventos no declarados para el estado actual (mientras Jotai resuelve otro problema: componer estado reactivo atómico de abajo hacia arriba).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
import { createMachine } from 'xstate';
import { useMachine } from '@xstate/react';

const maquinaConfirmacion = createMachine({
  initial: 'inactivo',
  states: {
    inactivo: { on: { CONFIRMAR: 'confirmando' } },
    confirmando: { on: { EXITO: 'exito', ERROR: 'error' } },
    exito: {},
    error: { on: { CONFIRMAR: 'confirmando' } },
  },
});

export default function App() {
  const [estado, enviar] = useMachine(maquinaConfirmacion);
  return (
    <main>
      <p>Estado actual: {String(estado.value)}</p>
      <button onClick={() => enviar({ type: 'CONFIRMAR' })}>CONFIRMAR</button>
      <button onClick={() => enviar({ type: 'EXITO' })}>EXITO</button>
      <button onClick={() => enviar({ type: 'ERROR' })}>ERROR</button>
    </main>
  );
}
```

```bash
npm install xstate @xstate/react
npm run dev
```

```jsx
import { atom, useAtom, useAtomValue } from 'jotai';

const zonaAtom = atom('norte');
const etiquetaAtom = atom(get => `Zona seleccionada: ${get(zonaAtom).toUpperCase()}`); // átomo derivado

function SelectorZona() {
  const [zona, setZona] = useAtom(zonaAtom);
  return (
    <select value={zona} onChange={e => setZona(e.target.value)} aria-label="Zona">
      <option value="norte">Norte</option>
      <option value="sur">Sur</option>
    </select>
  );
}

function Etiqueta() {
  return <p>{useAtomValue(etiquetaAtom)}</p>;
}

export default function App() {
  // Sin Provider explícito, Jotai usa un almacén por defecto.
  return (
    <main>
      <SelectorZona />
      <Etiqueta />
    </main>
  );
}
```

**Trampa común:** Crear un `atom(...)` o `createMachine(...)` dentro del cuerpo de un componente funcional en lugar de a nivel de módulo: en cada render se crea una instancia nueva del átomo o la máquina, reiniciando su estado y rompiendo la compartición entre componentes.

#### Ejercicio verificable 4

En `maquinaConfirmacion`, si la aplicación acaba de cargar (`estado.value === 'inactivo'`) y el usuario pulsa los botones `EXITO` y luego `ERROR`, ¿qué ocurre con `estado.value` y cuál es el único botón que puede sacar a la máquina de `'inactivo'`?

**Respuesta esperada:** `estado.value` permanece en `'inactivo'` porque ese estado solo declara la transición `CONFIRMAR: 'confirmando'` e ignora `EXITO` y `ERROR`; únicamente pulsar `CONFIRMAR` hace transicionar la máquina a `'confirmando'`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Zustand — stores mínimos sin boilerplate**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Gestión de estado global** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `useEffect(() => { fetchData(userId); }, [])` omite `userId` del array de dependencias y al cambiar de usuario muestra datos viejos (*stale closure*). ¿Cómo lo corriges?

#### Procedimiento recomendado antes de programar (Gestión de estado global)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Gestión de estado global** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Gestión de estado global** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Gestión de estado global** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Gestión de estado global** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Gestión de estado global** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Gestión de estado global** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/react/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/react/8).
