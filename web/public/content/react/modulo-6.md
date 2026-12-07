# Módulo 6: Data fetching moderno

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Data fetching moderno**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev`; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0 dentro de `aurora-react`). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **useQuery y el problema que resuelve**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Data fetching moderno**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **Data fetching moderno**.

**Ficha conceptual (las 5 preguntas clave para Data fetching moderno):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Data fetching moderno** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Data fetching moderno** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **Data fetching moderno** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Data fetching moderno**. |


### Tema 1: useQuery y el problema que resuelve · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Sustituir el patrón manual `useState` + `useEffect` por `useQuery` con `QueryClientProvider` para gestionar carga, errores y caché de servidor.
- Compartir y deduplicar peticiones entre múltiples componentes (`Panel de envíos` y `Resumen de zona`) usando la misma `queryKey: ['envios', zona]`.
- Controlar la frescura de los datos en caché con `staleTime` y verificar en la pestaña Network que no se duplican llamadas HTTP.

**Problema real:** Dos widgets en la misma pantalla (`Panel de envíos` y `Resumen de zona`) hacen `fetch('/envios-norte.json')` cada uno en su propio `useEffect`. Al abrir la página salen dos peticiones HTTP idénticas, al cambiar de pestaña y volver se dispara un tercer `fetch` con parpadeo de «Cargando…», y si una falla cada widget muestra un estado distinto.

**Modelo mental:** TanStack Query mantiene una caché indexada por `queryKey` fuera del árbol de componentes (`const client = new QueryClient()`). Cuando varios componentes llaman a `useQuery` con la misma `queryKey`, se suscriben a la misma entrada de caché: solo sale una petición de red y ambos reciben el mismo estado (`isPending`, `isError`, `data`).

#### Conceptos clave
- **queryKey:** Array serializable (como `['envios', zona]`) que identifica de forma única una entrada en la caché; cambiar cualquier elemento del array dispara una nueva consulta.
- **Deduplicación de peticiones:** Mecanismo por el cual múltiples componentes montados simultáneamente con la misma `queryKey` comparten una única petición de red en vuelo.
- **staleTime:** Tiempo en milisegundos durante el cual los datos en caché se consideran frescos y no se vuelven a pedir al servidor al remontar componentes.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["PanelEnvios<br/>useQuery['envios', 'norte']"]
    B["ResumenZona<br/>useQuery['envios', 'norte']"]
    
    C["TanStack Query cache: envios/norte"]
    
    D["Network: una peticion"]
    E["Ambos reciben el mismo resultado cacheado"]
    
    A -->|queryKey| C
    B -->|queryKey| C
    
    C -->|primera vez| D
    D -->|almacenar| C
    
    C -->|segunda vez| E
    
    style D fill:#fff3e0
    style E fill:#e8f5e9
```

1. **Suscripción compartida por `queryKey`:** Tanto `PanelEnvios` como `ResumenZona` llaman a `useQuery` usando exactamente la misma `queryKey: ['envios', 'norte']`, apuntando a una única entrada dentro de `QueryClient`.
2. **Deduplicación de red en el primer montaje:** Aunque ambos componentes se monten a la vez, TanStack Query detecta que ya existe una consulta activa para `['envios', 'norte']` y dispara una sola petición HTTP.
3. **Reutilización instantánea desde caché:** Al llegar la respuesta se almacena en caché y ambos widgets reciben el mismo resultado (y cualquier montaje posterior reutiliza los datos cacheados sin duplicar llamadas).

#### Vista previa visual: Optimistic Update con reversión ante fallo

```preview
<style>
  .card { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 8px; }
  button { padding: 5px 10px; border-radius: 6px; border: 0; background: var(--accent); color: #fff; cursor: pointer; font-weight: 600; }
  label { font-size: 12px; display: flex; gap: 6px; align-items: center; }
</style>
<div class="card">
  <span>Pedido RF-4471 · Prioridad: <strong id="prio">Normal</strong></span>
  <button id="btn">Cambiar prioridad</button>
</div>
<label><input type="checkbox" id="fail" /> Simular error del servidor (activar rollback)</label>
<div id="log" style="font-size:12px;margin-top:6px;opacity:.85"></div>
<script>
  let prio = 'Normal';
  const prioEl = document.getElementById('prio'), log = document.getElementById('log');
  document.getElementById('btn').onclick = () => {
    const anterior = prio;
    prio = prio === 'Normal' ? 'Urgente' : 'Normal';
    prioEl.textContent = prio;
    log.textContent = '⚡ UI actualizada al instante (optimista)... esperando servidor.';
    const falla = document.getElementById('fail').checked;
    setTimeout(() => {
      if (falla) { prio = anterior; prioEl.textContent = prio; log.textContent = '↩ Error 500: estado revertido a ' + anterior + '.'; }
      else { log.textContent = '✓ Servidor confirmó prioridad: ' + prio + '.'; }
    }, 650);
  };
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const { data, isLoading, error } = useQuery({
  queryKey: ['tareas'],
  queryFn: () => fetch('/api/tareas').then(r => r.json()),
});
```

```bash
npm create vite@8 consulta-envios -- --template react
cd consulta-envios
npm install
npm install @tanstack/react-query@5
```

```jsx
import { useState } from 'react';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';

const client = new QueryClient(); // Una caché compartida, fuera del render.
function Panel({ zona, titulo }) {
  const query = useQuery({
    queryKey: ['envios', zona],
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/envios-${zona}.json`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
  });
  if (query.isPending) return <p role="status">Cargando {titulo}</p>;
  if (query.isError) return <p role="alert">{query.error.message}</p>;
  return <section><h2>{titulo}</h2>
    <ul>{query.data.map(envio => <li key={envio.id}>{envio.id}</li>)}</ul>
  </section>;
}
export default function App() {
  const [zona, setZona] = useState('norte');
  return <QueryClientProvider client={client}><main>
    <h1>Envíos por zona</h1><label htmlFor="zona">Zona</label>
    <select id="zona" value={zona} onChange={e => setZona(e.target.value)}>
      <option value="norte">Norte</option><option value="sur">Sur</option>
    </select>
    <Panel zona={zona} titulo="Panel de envíos" />
    <Panel zona={zona} titulo="Resumen de zona" />
  </main></QueryClientProvider>;
}
```

```bash
npm run dev
```

> **Trampa común:** Crear `const client = new QueryClient()` dentro del cuerpo de `App` en lugar de fuera del componente (o en un `useState`): en cada re-render de `App` se instanciaría un `QueryClient` vacío, borrando toda la caché y repitiendo todas las peticiones.

#### Ejercicio verificable 1

En `App`, se montan dos instancias de `<Panel>` con la misma `zona="norte"` y `staleTime: 60_000`. ¿Cuántas peticiones HTTP a `/envios-norte.json` aparecen en la pestaña Network al cargar la página, y cuántas al cambiar a «Sur» y volver a «Norte» 5 segundos después?

**Respuesta esperada:** Al cargar la página sale solo **1** petición a `/envios-norte.json` (deduplicada entre ambos paneles). Al cambiar a «Sur» sale 1 petición a `/envios-sur.json`, y al volver a «Norte» 5 segundos después salen **0** peticiones nuevas porque los datos siguen frescos dentro del `staleTime` de 60 segundos.

</details>

### Tema 2: Mutations e invalidación · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Ejecutar operaciones de escritura (`crearEnvio`) con `useMutation` aprovechando su estado `isPending` para evitar envíos duplicados.
- Invalidar entradas de caché tras una mutación exitosa usando `queryClient.invalidateQueries({ queryKey: ['envios'] })` en `onSuccess`.
- Explicar cómo funciona la invalidación por prefijo de `queryKey` cuando conviven varias listas filtradas por zona.

**Problema real:** Un operador registra un envío nuevo mediante `POST /api/envios`, recibe `201 Created`, pero `PanelEnvios` sigue mostrando la lista antigua hasta que el usuario pulsa F5 porque nada avisó a la caché de que los datos del servidor cambiaron.

**Modelo mental:** Mientras `useQuery` declara cómo **leer** estado de servidor, `useMutation` modela **escribir** cambios imperativos en el servidor. Al completarse la escritura en `onSuccess`, `invalidateQueries` marca las queries coincidentes como obsoletas y TanStack Query refetchea automáticamente todas las que están activas en pantalla.

#### Conceptos clave
- **useMutation:** Hook para operaciones con efectos secundarios en el servidor (`POST`, `PUT`, `DELETE`) que expone `mutate`, `isPending`, `isError` y callbacks de ciclo de vida (`onSuccess`, `onError`).
- **Invalidación por prefijo:** Comportamiento por defecto de `invalidateQueries({ queryKey: ['envios'] })` que invalida cualquier query cuya clave comience con `'envios'` (como `['envios', 'norte']` y `['envios', 'sur']`).
- **Refetch automático:** Nueva ejecución en segundo plano de las queries activas marcadas como obsoletas para resincronizar la UI con la fuente real del servidor.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Usuario: Crear envío nuevo"]
    
    B["useMutation ejecuta"]
    C["POST /api/envios<br/>crea en servidor"]
    
    D["onSuccess:<br/>invalidateQueries"]
    E["PanelEnvios<br/>queryKey: ['envios']"]
    
    F["queryClient marca obsoleto"]
    G["Refetch automático<br/>GET /api/envios"]
    
    H["PanelEnvios<br/>muestra nuevo envío"]
    
    A -->|dispara| B
    B -->|ejecuta| C
    C -->|exitoso| D
    D -->|invalida| E
    E -->|dispara| F
    F -->|causa| G
    G -->|resultado| H
    
    style C fill:#fff3e0
    style H fill:#e8f5e9
```

1. **Escritura imperativa con `useMutation`:** Cuando el usuario crea un envío nuevo, `useMutation` ejecuta `mutationFn` enviando el `POST /api/envios` al servidor.
2. **Invalidación declarativa en `onSuccess`:** Al confirmarse el alta en el servidor, el callback `onSuccess` llama a `queryClient.invalidateQueries({ queryKey: ['envios'] })`, marcando como obsoleta la entrada de caché usada por `PanelEnvios`.
3. **Refetch automático y UI sincronizada:** TanStack Query detecta que `PanelEnvios` está suscrito a esa clave obsoleta, lanza automáticamente `GET /api/envios` en segundo plano y actualiza la lista en pantalla sin que el usuario recargue la página.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const queryClient = useQueryClient();
const crear = useMutation({
  mutationFn: (tarea) => fetch('/api/tareas', { method: 'POST', body: JSON.stringify(tarea) }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tareas'] }), // refetch automático
});
```

```jsx
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// «Servidor» simulado en memoria: el proyecto Vite no tiene API propia.
const baseDeDatos = [
  { id: 'RF-4471', zona: 'norte' },
  { id: 'RF-5101', zona: 'sur' },
];
const esperar = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function obtenerEnvios(zona) {
  await esperar(300);
  return baseDeDatos.filter(envio => envio.zona === zona);
}

async function crearEnvio(envio) {
  await esperar(300);
  baseDeDatos.push(envio);
  return envio;
}

const client = new QueryClient();

function PanelEnvios({ zona }) {
  const { data, isPending } = useQuery({ queryKey: ['envios', zona], queryFn: () => obtenerEnvios(zona) });
  if (isPending) return <p role="status">Cargando {zona}…</p>;
  return (
    <section>
      <h2>Zona {zona}</h2>
      <ul>{data.map(envio => <li key={envio.id}>{envio.id}</li>)}</ul>
    </section>
  );
}

function BotonRegistrar() {
  const queryClient = useQueryClient();
  const registrar = useMutation({
    mutationFn: crearEnvio,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['envios'] }),
  });
  const nuevoEnvio = { id: `RF-${4500 + baseDeDatos.length}`, zona: 'norte' };
  return (
    <button onClick={() => registrar.mutate(nuevoEnvio)} disabled={registrar.isPending}>
      Registrar envío en norte
    </button>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <BotonRegistrar />
      <PanelEnvios zona="norte" />
      <PanelEnvios zona="sur" />
    </QueryClientProvider>
  );
}
```

```bash
npm install @tanstack/react-query@5
npm run dev
```

> **Trampa común:** Usar `invalidateQueries({ queryKey: ['envios'] })` olvidando que por defecto invalida por prefijo y dispara refetch tanto de `['envios', 'norte']` como de `['envios', 'sur']` aunque solo hayas creado un envío en `'norte'`; si quieres acotar el refetch, pasa `queryKey: ['envios', nuevoEnvio.zona]`.

#### Ejercicio verificable 2

En `BotonRegistrar`, `onSuccess` llama a `queryClient.invalidateQueries({ queryKey: ['envios'] })`. Si en pantalla están montados `<PanelEnvios zona="norte" />` y `<PanelEnvios zona="sur" />`, ¿qué paneles vuelven a ejecutar `obtenerEnvios` tras pulsar el botón y cómo limitarías el refetch solo a la zona afectada?

**Respuesta esperada:** Ambos paneles (`norte` y `sur`) vuelven a ejecutar `obtenerEnvios` porque `['envios']` coincide por prefijo con `['envios', 'norte']` y `['envios', 'sur']`. Para refrescar solo `'norte'`, habría que pasar `queryKey: ['envios', envioCreado.zona]` usando el primer argumento de `onSuccess(envioCreado)`.

</details>

### Tema 3: Optimistic updates · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aplicar una actualización optimista en caché dentro de `onMutate` (`cancelQueries`, `getQueryData`, `setQueryData`) para reflejar «entregado» al instante.
- Revertir la caché al snapshot anterior en `onError` usando el `contexto` devuelto por `onMutate` cuando el servidor rechaza la operación.
- Reconciliar siempre con la verdad del servidor en `onSettled` mediante `invalidateQueries`.

**Problema real:** Un operador marca `RF-4472` como entregado y la UI actualiza la caché optimísticamente, pero sin llamar a `cancelQueries` ni guardar un snapshot. Primero, un refetch en curso llega 200 ms después y pisa el cambio optimista; segundo, cuando el servidor rechaza la mutación («Otro operador ya entregó RF-4472»), la pantalla se queda mintiendo con «entregado» porque no hubo rollback en `onError`.

**Modelo mental:** Una actualización optimista es una apuesta reversible sobre la caché local: 1) `cancelQueries` detiene refetches en vuelo que podrían pisar tu apuesta; 2) guardas `anterior` y aplicas el cambio con `setQueryData`; 3) si falla, `onError` restaura `contexto.anterior`; 4) `onSettled` invalida para converger con el servidor tanto en éxito como en error.

#### Conceptos clave
- **Actualización optimista:** Técnica de reflejar en la UI el resultado esperado de una mutación antes de recibir la confirmación del servidor para eliminar latencia percibida.
- **Snapshot de rollback:** Copia previa de los datos de caché (`queryClient.getQueryData`) devuelta desde `onMutate` para restaurar la UI si la mutación falla.
- **onSettled:** Callback de `useMutation` que se ejecuta al finalizar la mutación sin importar si tuvo éxito o error, ideal para invalidar y resincronizar con el servidor.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant U as Usuario
    participant C as Cache (React Query)
    participant S as Servidor
    U->>C: onMutate actualiza cache optimista
    C-->>U: UI refleja cambio instantáneo
    C->>S: mutationFn envía petición real
    alt Servidor confirma
        S-->>C: éxito
        C-->>U: estado final confirmado
    else Servidor rechaza
        S-->>C: error
        C->>C: onError revierte a "anterior"
        C-->>U: UI vuelve al estado previo + notificación
    end
```

1. **Apuesta instantánea en `onMutate`:** Antes de que salga la petición HTTP, `onMutate` cancela refetches en vuelo (`cancelQueries`), guarda una copia del estado previo (`anterior`) y escribe el cambio directamente en la caché con `setQueryData`, dando respuesta visual inmediata.
2. **Ejecución real en el servidor:** A continuación `mutationFn` envía el cambio al backend; si el servidor confirma, el estado optimista queda validado (y se reconcilia con los datos oficiales en `onSettled`).
3. **Rollback determinista en `onError`:** Si el servidor rechaza la operación, `onError` restaura la caché exacta con `setQueryData(..., context.anterior)` y notifica el fallo, evitando que la interfaz muestre un cambio que nunca existió.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
useMutation({
  mutationFn: actualizarTarea,
  onMutate: async (nuevaTarea) => {
    await queryClient.cancelQueries({ queryKey: ['tareas'] });
    const anterior = queryClient.getQueryData(['tareas']);
    queryClient.setQueryData(['tareas'], (old) => actualizarEnLista(old, nuevaTarea)); // UI optimista
    return { anterior };
  },
  onError: (err, vars, contexto) => queryClient.setQueryData(['tareas'], contexto.anterior), // revierte si falla
});
```

```bash
npm test -- useMarcarEntregado
```

```jsx
import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// «Servidor» simulado en memoria: RF-4472 ya lo entregó otro operador.
const baseDeDatos = [
  { id: 'RF-4471', estado: 'en ruta' },
  { id: 'RF-4472', estado: 'en ruta' },
];
const esperar = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function obtenerEnvios() {
  await esperar(300);
  return baseDeDatos.map(envio => ({ ...envio }));
}

async function marcarEntregado(envioId) {
  await esperar(1500); // latencia visible para apreciar el cambio optimista
  if (envioId === 'RF-4472') throw new Error('Otro operador ya entregó RF-4472');
  baseDeDatos.find(envio => envio.id === envioId).estado = 'entregado';
}

const client = new QueryClient();

function PanelEnvios() {
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery({ queryKey: ['envios'], queryFn: obtenerEnvios });
  const marcar = useMutation({
    mutationFn: marcarEntregado,
    onMutate: async (envioId) => {
      await queryClient.cancelQueries({ queryKey: ['envios'] });
      const anterior = queryClient.getQueryData(['envios']);
      queryClient.setQueryData(['envios'], old => old.map(e => e.id === envioId ? { ...e, estado: 'entregado' } : e));
      return { anterior };
    },
    onError: (err, envioId, contexto) => queryClient.setQueryData(['envios'], contexto.anterior),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['envios'] }),
  });

  if (isPending) return <p role="status">Cargando…</p>;
  return (
    <ul>
      {data.map(envio => (
        <li key={envio.id}>
          {envio.id}: {envio.estado}{' '}
          <button onClick={() => marcar.mutate(envio.id)} disabled={envio.estado === 'entregado'}>
            Marcar entregado
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={client}>
      <PanelEnvios />
    </QueryClientProvider>
  );
}
```

```bash
npm install @tanstack/react-query@5
npm run dev
```

**Trampa común:** Mutar el array `old` en sitio dentro de `setQueryData` (por ejemplo `old.find(...).estado = 'entregado'; return old;`): eso contamina también la referencia guardada en `anterior` (rompiendo el rollback) y puede impedir que React detecte el cambio. Devuelve siempre copias nuevas con `.map()` y `{ ...e }`.

#### Ejercicio verificable 3

En `PanelEnvios`, ¿qué observa el usuario exactamente durante los 1500 ms posteriores a pulsar «Marcar entregado» en `RF-4472` y qué ocurre justo después de esos 1500 ms?

**Respuesta esperada:** Al instante, `RF-4472` pasa a mostrar `entregado` y su botón se deshabilita gracias a `onMutate`. A los 1500 ms, `marcarEntregado` lanza el error, `onError` restaura `contexto.anterior` devolviendo `RF-4472` a `en ruta` (con el botón habilitado de nuevo), y `onSettled` invalida `['envios']` para resincronizar con el servidor.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **useQuery y el problema que resuelve**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Data fetching moderno** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al renderizar una lista editable con `key={index}`, al insertar un elemento al inicio los inputs conservan el texto de la fila anterior. ¿Por qué `key` debe ser un ID estable del dominio?

#### Procedimiento recomendado antes de programar (Data fetching moderno)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Data fetching moderno** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Data fetching moderno** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Data fetching moderno** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Data fetching moderno** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Data fetching moderno** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Data fetching moderno** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/react/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/react/7).
