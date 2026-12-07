# Módulo 5: React Router — navegación

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **React Router — navegación**, comprobando su comportamiento con pruebas reproducibles.

**Servidor del módulo:** cada ejemplo se sirve con `npm run dev` dentro del proyecto `aurora-react` del módulo 0; abre `http://localhost:5173` para ver el resultado y ejecuta `npm test` para las pruebas (Vitest, configurado una sola vez en «Prepara las pruebas» del módulo 0). Si el puerto cambia, usa el que imprima la terminal.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Rutas anidadas y layouts compartidos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **React Router — navegación**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
React modela la interfaz como una función pura del estado: `UI = f(estado)`. En lugar de mutar el DOM manualmente, describes un árbol virtual declarativo; cuando cambia el estado mediante `setState`/hooks, React reconcilia diferencias (*reconciliation*) usando las `key` para identificar nodos estables y sincroniza efectos secundarios tras el render. En este módulo aplicas exactamente ese principio al trabajar con **React Router — navegación**.

**Ficha conceptual (las 5 preguntas clave para React Router — navegación):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **React Router — navegación** dentro de `react`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **React Router — navegación** en proyectos de react. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `react`. |
| **Por qué se aplica aquí** | Porque dominar **React Router — navegación** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **React Router — navegación**. |


### Tema 1: Rutas anidadas y layouts compartidos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Definir rutas anidadas con `createBrowserRouter` (`index: true` y `path: ':id'`) bajo un layout compartido (`LayoutEnvios`).
- Insertar `<Outlet />` para renderizar la ruta hija activa manteniendo montado el layout padre y su estado local (`zona`).
- Leer segmentos dinámicos de la URL en `DetalleEnvio` mediante `useParams()` y navegar sin recargar con `<Link>`.

**Problema real:** Un equipo repite la barra de filtro de zona dentro de `ListaEnvios` y de `DetalleEnvio` como rutas separadas. Cuando el operador filtra por «Sur» y entra a ver el detalle `/envios/RF-4471`, el componente de la barra se desmonta y remonta, perdiendo el filtro seleccionado y volviendo a «Norte».

**Modelo mental:** Las rutas anidadas reflejan la jerarquía visual de la página en el árbol de React: la ruta padre (`/envios`) permanece montada mientras el usuario navega entre sus hijas (`/envios` y `/envios/RF-4471`), y React Router solo intercambia el subárbol que se proyecta dentro de `<Outlet />`.

#### Conceptos clave
- **Outlet:** Marcador de posición en un componente de layout donde React Router renderiza el elemento de la ruta hija coincidente.
- **Ruta index (`index: true`):** Ruta hija por defecto que se renderiza dentro del `<Outlet />` cuando la URL coincide exactamente con la ruta padre.
- **Parámetro dinámico (`:id`):** Segmento variable de una ruta accesible dentro del componente mediante el hook `useParams()`.

#### CÓMO FUNCIONA
```mermaid
graph TD
    A["Ruta padre: /envios<br/>LayoutEnvios"]
    B["Barra de filtro<br/>zona"]
    C["Outlet para hijas"]
    
    D["Ruta hija 1<br/>index: true<br/>ListaEnvios"]
    E["Ruta hija 2<br/>path: id<br/>DetalleEnvio"]
    
    A -->|contiene| B
    A -->|contiene| C
    
    D -->|renderiza en| C
    E -->|renderiza en| C
    
    F["navegación /envios → /envios/1"] -->|LayoutEnvios permanece<br/>Barra no se recrea| G["Solo Outlet cambia"]
    
    style A fill:#fff3e0
    style B fill:#e8f5e9
    style G fill:#e8f5e9
```

1. **Ruta padre persistente con `<Outlet />`:** La ruta `/envios` monta `LayoutEnvios`, que renderiza la barra de filtro de zona y reserva un hueco `<Outlet />` donde React Router inyectará la ruta hija activa.
2. **Intercambio exclusivo del contenido hijo:** Las rutas hijas (`index: true` con `ListaEnvios` y `path: ':id'` con `DetalleEnvio`) se montan dentro de ese `<Outlet />` según la URL actual.
3. **Preservación de estado al navegar:** Al pasar de `/envios` a `/envios/1`, `LayoutEnvios` nunca se desmonta ni recrea, por lo que la barra de filtro conserva su texto y estado intactos mientras solo cambia el interior del `<Outlet />`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
const router = createBrowserRouter([
  {
    path: '/tareas',
    element: <LayoutTareas />, // navbar compartida
    children: [
      { index: true, element: <ListaTareas /> },
      { path: ':id', element: <DetalleTarea /> },
    ],
  },
]);
```

```jsx
import { useState } from 'react';
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider, useParams } from 'react-router';

function LayoutEnvios() {
  const [zona, setZona] = useState('norte'); // estado del layout compartido
  return (
    <main>
      <label>
        Zona{' '}
        <select value={zona} onChange={e => setZona(e.target.value)}>
          <option value="norte">Norte</option>
          <option value="sur">Sur</option>
        </select>
      </label>
      <nav>
        <Link to="/envios">Lista</Link> · <Link to="/envios/RF-4471">RF-4471</Link>
      </nav>
      <Outlet /> {/* aquí se renderiza la ruta hija activa */}
    </main>
  );
}

function ListaEnvios() {
  return <p>Lista de envíos</p>;
}

function DetalleEnvio() {
  const { id } = useParams();
  return <p>Detalle del envío {id}</p>;
}

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/envios" replace /> },
  {
    path: '/envios',
    element: <LayoutEnvios />, // barra de filtro de zona compartida
    children: [
      { index: true, element: <ListaEnvios /> },
      { path: ':id', element: <DetalleEnvio /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```

```bash
npm install react-router@8
npm run dev
```

> **Trampa común:** Olvidar colocar `<Outlet />` dentro de `LayoutEnvios` o escribir `<a href="/envios/RF-4471">` en vez de `<Link to="/envios/RF-4471">`: sin `<Outlet />` las rutas hijas nunca se muestran, y con `<a>` el navegador recarga toda la página y destruye el estado `zona` del layout.

#### Ejercicio verificable 1

En `LayoutEnvios`, si cambias el `<select>` de zona a «Sur» y luego haces clic en el `<Link to="/envios/RF-4471">`, ¿qué valor conserva el `<select>` y qué muestra `<Outlet />`?

**Respuesta esperada:** El `<select>` conserva «Sur» porque `LayoutEnvios` no se desmonta al navegar entre rutas hijas, y `<Outlet />` pasa a renderizar `<DetalleEnvio />` mostrando «Detalle del envío RF-4471».

</details>

### Tema 2: Loaders — datos antes de renderizar · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Declarar una función `loader` (`cargarEnvio`) en una ruta para iniciar la carga de datos en cuanto cambia la URL, antes de montar el componente.
- Consumir los datos precargados en `DetalleEnvio` mediante `useLoaderData()` eliminando el estado manual de carga inicial en `useEffect`.
- Validar respuestas HTTP y `content-type` dentro del loader para lanzar errores explícitos cuando un recurso no existe.

**Problema real:** Un componente `DetalleEnvio` hace `fetch` dentro de `useEffect`, pero su padre también hace un `fetch` antes de renderizarlo (waterfall). El usuario ve una secuencia de spinners encadenados y parpadeos de «Cargando…» cada vez que entra a un envío, además de que si pide un ID inexistente Vite devuelve `index.html` y `respuesta.json()` falla con un críptico `Unexpected token '<'`.

**Modelo mental:** Con data routers, React Router desacopla la obtención de datos del montaje del componente: al hacer clic en un `<Link>`, el router ejecuta primero el `loader` de la ruta destino con `{ params }` y solo renderiza `DetalleEnvio` cuando los datos ya están listos para `useLoaderData()`.

#### Conceptos clave
- **Loader:** Función asíncrona asociada a una ruta que obtiene los datos necesarios antes de renderizar el componente de esa ruta.
- **useLoaderData:** Hook de React Router que devuelve el resultado resuelto por el `loader` de la ruta actual.
- **Waterfall de red:** Cadena secuencial de peticiones en la que un componente hijo no empieza a pedir sus datos hasta que el padre termina los suyos y se monta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
{
  path: '/tareas/:id',
  loader: ({ params }) => fetch(`/api/tareas/${params.id}`),
  element: <DetalleTarea />,
}
// dentro del componente:
const tarea = useLoaderData();
```

```jsx
import { createBrowserRouter, Link, Outlet, RouterProvider, useLoaderData } from 'react-router';

async function cargarEnvio({ params }) {
  const respuesta = await fetch(`/api/envios/${params.id}.json`);
  const tipo = respuesta.headers.get('content-type') ?? '';
  // Vite responde index.html (HTML, no JSON) a un archivo que no existe en public/.
  if (!respuesta.ok || !tipo.includes('application/json')) {
    throw new Error(`No existe el envío ${params.id}`);
  }
  return respuesta.json();
}

function LayoutEnvios() {
  return (
    <main>
      <nav>
        <Link to="/envios">Lista</Link> · <Link to="/envios/RF-4471">RF-4471</Link>
      </nav>
      <Outlet />
    </main>
  );
}

function DetalleEnvio() {
  const envio = useLoaderData(); // ya está cargado cuando el componente se monta
  return <p>{envio.id}: {envio.estado}, destino {envio.direccion}</p>;
}

const router = createBrowserRouter([
  {
    path: '/envios',
    element: <LayoutEnvios />,
    children: [
      { index: true, element: <p>Elige un envío.</p> },
      { path: ':id', loader: cargarEnvio, element: <DetalleEnvio /> },
    ],
  },
  { path: '*', element: <Link to="/envios">Ir a envíos</Link> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```

```json
{ "id": "RF-4471", "estado": "en ruta", "direccion": "Calle 170 # 8-20" }
```

```bash
npm run dev
```

> **Trampa común:** No comprobar `respuesta.ok` ni el encabezado `content-type` en un proyecto Vite al servir archivos desde `public/`: para rutas inexistentes el servidor de desarrollo responde `200 OK` con `index.html`, causando un fallo confuso al intentar parsear HTML como JSON.

#### Ejercicio verificable 2

En `DetalleEnvio`, el código accede directamente a `envio.id`, `envio.estado` y `envio.direccion` sin comprobar `if (!envio)`. ¿Por qué es seguro hacerlo con `useLoaderData()` y qué ocurre si navegas a `/envios/RF-9999`?

**Respuesta esperada:** Es seguro porque React Router espera a que `cargarEnvio` resuelva antes de montar `DetalleEnvio`, garantizando que `envio` ya tiene datos. Si navegas a `/envios/RF-9999`, `cargarEnvio` detecta que la respuesta no es JSON válido y lanza un `Error`, evitando renderizar `DetalleEnvio` con datos rotos (y activando el `errorElement` de React Router).

</details>

### Tema 3: Rutas protegidas · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Implementar un componente guardián (`RutaProtegida`) que lea el rol desde `SesionContext` y redirija con `<Navigate to="/" replace />` si el operador no tiene permisos.
- Explicar el papel de la prop `replace` en `<Navigate>` para no atrapar al usuario en un bucle al pulsar el botón Atrás del navegador.
- Distinguir la protección de rutas en el cliente (UX) de la autorización real que debe imponerse siempre en el servidor.

**Problema real:** Un equipo confía únicamente en `RutaProtegida` en React para restringir `/admin` a supervisores, sin validar el rol en los endpoints del backend. Cualquier usuario con rol `'conductor'` puede abrir la pestaña Network o ejecutar `curl` contra `DELETE /api/conductores/12` con su propio token y ejecutar acciones administrativas sin pasar por la UI.

**Modelo mental:** Una ruta protegida en React es un filtro de interfaz: decide si renderizar `children` o devolver `<Navigate to="/" replace />` para ofrecer una experiencia limpia. Como todo el código JavaScript y el estado de React corren en el navegador del usuario, el control de seguridad real pertenece siempre al servidor en cada petición.

#### Conceptos clave
- **Ruta protegida (guard):** Componente envoltorio (o `loader` con `redirect`) que verifica autenticación o rol antes de mostrar una vista privada.
- **Navigate con `replace`:** Componente de redirección declarativa que sustituye la entrada actual del historial en vez de apilarla, evitando bucles con el botón Atrás.
- **Autorización en servidor:** Verificación obligatoria en el backend de que el usuario autenticado posee permisos reales para leer o modificar el recurso solicitado.

#### CÓMO FUNCIONA
```mermaid
graph LR
    A["Usuario navega<br/>a /admin"]
    B["RutaProtegida<br/>verifica rol"]
    C{Es supervisor?}
    D["Renderiza Admin"]
    E["Redirige a /"]

    A --> B
    B --> C
    C -->|Sí| D
    C -->|No| E

    style D fill:#e8f5e9
    style E fill:#ffebee
```

1. **Intercepción en la capa de rutas:** Cuando un usuario navega a `/admin`, React Router evalúa primero el envoltorio `RutaProtegida` en lugar de renderizar directamente `<Admin />`.
2. **Evaluación del rol en sesión:** `RutaProtegida` consulta el rol actual; si corresponde a supervisor devuelve `children` (`<Admin />`), y si no, devuelve `<Navigate to="/" replace />` para redirigir sin dejar la URL prohibida en el historial.
3. **Recordatorio de seguridad real:** Este flujo mejora la experiencia de navegación en el cliente, pero nunca sustituye la validación de autorización en los endpoints del backend porque el código del navegador es inspeccionable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```jsx
export default function Admin() {
  return <h1>Administración de conductores</h1>;
}
```

```jsx
import { createContext, useContext, useState } from 'react';
import { createBrowserRouter, Link, Navigate, Outlet, RouterProvider } from 'react-router';
import Admin from './Admin.jsx';

const SesionContext = createContext(null);

function RutaProtegida({ children }) {
  const { operador } = useContext(SesionContext);
  // Solo experiencia de usuario: el servidor debe repetir esta verificación.
  return operador.rol === 'supervisor' ? children : <Navigate to="/" replace />;
}

function Layout() {
  return (
    <main>
      <nav><Link to="/">Inicio</Link> · <Link to="/admin">Administración</Link></nav>
      <Outlet />
    </main>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <p>Panel del operador</p> },
      {
        path: 'admin',
        element: (
          <RutaProtegida>
            <Admin />
          </RutaProtegida>
        ),
      },
    ],
  },
]);

export default function App() {
  // Cambia 'conductor' por 'supervisor' para probar los dos casos.
  const [operador] = useState({ nombre: 'Ana', rol: 'conductor' });
  return (
    <SesionContext value={{ operador }}>
      <RouterProvider router={router} />
    </SesionContext>
  );
}
```

```bash
npm install react-router@8
npm run dev
```

**Trampa común:** Omitir `replace` en `<Navigate to="/" />`: si el usuario sin permisos entra a `/admin` y es redirigido a `/`, al pulsar «Atrás» el navegador vuelve a `/admin`, que lo vuelve a redirigir a `/`, dejándolo atrapado en el historial.

#### Ejercicio verificable 3

En `App`, con `operador = { nombre: 'Ana', rol: 'conductor' }`, ¿qué sucede cuando Ana hace clic en «Administración» (`/admin`), y por qué cambiar el rol en DevTools no debería darle acceso real a los datos de conductores?

**Respuesta esperada:** `RutaProtegida` evalúa `operador.rol === 'supervisor'` como `false` y devuelve `<Navigate to="/" replace />`, redirigiendo a Ana a `/`. Aunque alguien alterara el estado de React en DevTools para forzar el render de `<Admin />`, las API del backend deben verificar el rol en la sesión o token del servidor y rechazar con `403 Forbidden`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Rutas anidadas y layouts compartidos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **React Router — navegación** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Al actualizar estado con `items.push(x); setItems(items);` React no re-renderiza. Explica la regla de inmutabilidad por referencia.

#### Procedimiento recomendado antes de programar (React Router — navegación)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **React Router — navegación** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **React Router — navegación** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **React Router — navegación** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **React Router — navegación** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En React, los componentes funcionales renderizan de forma pura a partir de `props` y estado (`useState`/`useReducer`), sincronizando efectos externos en `useEffect` con función de limpieza explícita.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Verifica en React Testing Library que el render inicial, eventos de usuario y limpieza al desmontar funcionen sin re-renders infinitos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **React Router — navegación** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **React Router — navegación** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 4](/curso/react/4) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 6](/curso/react/6).
